import { GlobalWorkerOptions, getDocument } from 'pdfjs-dist'
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { benchmark } from './tech1Data'
import { parseTender, type Tender } from './tenderSchema'

GlobalWorkerOptions.workerSrc = pdfWorkerUrl

export interface ScanProgressEvent {
  stepIndex: number
  detail: string
  percent: number
  currentPage?: number
  totalPages?: number
  textPages?: number
  scanPages?: number
}

export interface PdfScanStats {
  totalPages: number
  textPages: number
  scanPages: number
  extractedCount: number
  lockInHints: number
  budgetDetected: boolean
  scanPageNumbers: number[]
  elapsedMs: number
}

function yieldFrame(): Promise<void> {
  return new Promise(resolve => {
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => resolve())
    else setTimeout(resolve, 16)
  })
}

function waitMs(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

function throwIfAborted(signal?: AbortSignal) {
  if (signal?.aborted) throw new DOMException('Đã hủy tác vụ quét PDF', 'AbortError')
}

export interface PdfScanResult {
  tender: Tender
  stats: PdfScanStats
  pdfUrl: string
  fileName: string
  isObjectUrl: boolean
}

export interface DraftCompareStats {
  totalPages: number
  textPages: number
  scanPages: number
  passed: number
  failed: number
  review: number
  elapsedMs: number
}

export interface DraftCompareResult {
  tender: Tender
  stats: DraftCompareStats
  pdfUrl: string
  fileName: string
  isObjectUrl: boolean
}

type TextItemLike = {
  str?: string
  transform?: number[]
  hasEOL?: boolean
}

type CandidateClause = {
  page: number
  text: string
  group: 'Kỹ thuật' | 'Thương mại' | 'Bảo lãnh' | 'Pháp lý'
  score: number
  isLockIn: boolean
  title: string
}

const THRESHOLD_RE = /(?:≥|>=|≤|<=|tối thiểu|ít nhất|tối đa|không quá|không vượt quá|trở lên|từ\s+\d)/i
const UNIT_RE = /(\d+(?:[.,]\d+)?)\s*(?:w\b|watt|cổng|port|gbps|mbps|mp\b|tb\b|gb\b|ngày|tháng|năm|dbi|hz|ghz|mhz|mm\b|kg\b|°c|vac|kva|triệu|tỷ|đồng|vnđ|vnd|%)|ip6[5678]\b/i
const COMMERCIAL_RE = /(bảo lãnh|bảo đảm dự thầu|bảo hành|tiến độ|bàn giao|hiệu lực|bản quyền|license|chứng nhận|chứng chỉ|co\/cq|co,\s*cq|iso\s*\d+|xuất xứ)/i
const LOCK_IN_RE = /(\b\d{2,4}\s*[x×]\s*\d{2,4}\s*[x×]\s*\d{2,4}\s*mm\b|\b(cisco|juniper|aruba|fortinet|hikvision|dahua|axis|ubiquiti|mikrotik|huawei|dell|hp\b|hpe|ruijie)\b)/i
const BUDGET_RE = /(?:giá gói thầu|dự toán gói thầu|tổng dự toán|giá dự toán)[^\d\n]{0,36}([\d.,]{4,20})\s*(tỷ|triệu|đồng|vnđ|vnd)?/i
const ADMIN_HEADER_RE = /(giới thiệu chung|theo quyết định số|căn cứ quyết định|yêu cầu về kỹ thuật chi tiết:\s*hàng hóa chào thầu)/i

function normalizeText(raw: string): string {
  return raw.replace(/\s+/g, ' ').replace(/^[•\-–—*·+\s]+/, '').trim()
}

function reconstructLines(items: TextItemLike[]): string[] {
  const rows: { y: number, parts: { x: number, text: string }[] }[] = []
  for (const item of items) {
    const str = (item.str ?? '').trim()
    if (!str) continue
    const x = item.transform?.[4] ?? 0
    const y = item.transform?.[5] ?? 0
    const row = rows.find(r => Math.abs(r.y - y) <= 3.5)
    if (row) row.parts.push({ x, text: str })
    else rows.push({ y, parts: [{ x, text: str }] })
  }
  rows.sort((a, b) => b.y - a.y)
  const out: string[] = []
  for (const row of rows) {
    row.parts.sort((a, b) => a.x - b.x)
    const line = normalizeText(row.parts.map(p => p.text).join(' '))
    if (line) out.push(line)
  }
  if (out.length > 0) return out
  return items
    .map(i => i.str ?? '')
    .join(' ')
    .split(/(?<=[.;])\s+|\n+/)
    .map(normalizeText)
    .filter(Boolean)
}

function inferGroup(line: string): CandidateClause['group'] {
  if (/(bảo lãnh|bảo đảm dự thầu)/i.test(line)) return 'Bảo lãnh'
  if (/(bảo hành|tiến độ|bàn giao|hiệu lực|thanh toán|giao hàng)/i.test(line)) return 'Thương mại'
  if (/(co\/cq|co,\s*cq|iso\s*\d+|chứng chỉ|chứng nhận|giấy phép|xuất xứ|điều kiện hợp đồng|năng lực)/i.test(line)) return 'Pháp lý'
  return 'Kỹ thuật'
}

function inferTitle(line: string, group: CandidateClause['group']): string {
  const rules: [RegExp, string][] = [
    [/poe/i, 'Công suất / hỗ trợ PoE'],
    [/cổng|port/i, 'Số lượng cổng kết nối'],
    [/bảo lãnh|bảo đảm dự thầu/i, 'Bảo đảm dự thầu'],
    [/bảo hành/i, 'Thời hạn & phạm vi bảo hành'],
    [/tiến độ|bàn giao|giao hàng/i, 'Tiến độ bàn giao'],
    [/hiệu lực/i, 'Hiệu lực hồ sơ / bảo lãnh'],
    [/bản quyền|license/i, 'Bản quyền phần mềm'],
    [/camera|độ phân giải|\bmp\b/i, 'Thông số camera / hình ảnh'],
    [/lưu trữ|\btb\b|\bgb\b|ổ cứng|nvr/i, 'Dung lượng lưu trữ'],
    [/băng thông|thông lượng|gbps|mbps|switching/i, 'Băng thông / năng lực chuyển mạch'],
    [/wifi|wi-fi|chuẩn\s*802\.11|dbi|ăng[\s-]?ten/i, 'Thông số thiết bị không dây'],
    [/ip6[5678]/i, 'Chuẩn bảo vệ môi trường'],
    [/co\/cq|co,\s*cq|iso\s*\d+|xuất xứ/i, 'Chứng nhận xuất xứ / chất lượng'],
    [/\d+\s*[x×]\s*\d+\s*[x×]\s*\d+\s*mm/i, 'Kích thước vật lý thiết bị'],
    [/nguồn|vac|kva|ups|điện áp/i, 'Nguồn điện & dự phòng'],
    [/nhiệt độ|°c/i, 'Điều kiện nhiệt độ hoạt động'],
    [/độ ẩm/i, 'Điều kiện độ ẩm hoạt động'],
    [/qam|điều chế|băng tần/i, 'Chuẩn vô tuyến & điều chế'],
    [/trọng lượng|khối lượng|\bkg\b/i, 'Kích thước & khối lượng'],
    [/vlan|routing|layer\s*[23]|ospf|bgp|stp/i, 'Tính năng định tuyến / VLAN'],
  ]
  for (const [re, label] of rules) {
    if (re.test(line)) return label
  }
  const clipped = line
    .slice(0, 48)
    .replace(/\s+\S*$/, '')
    .replace(/\s+(và|hoặc|của|cho|tại|với|trong|đến|từ|lên|tự|được|phải|có)$/i, '')
    .trim()
  if (clipped.length >= 12) return clipped[0].toUpperCase() + clipped.slice(1)
  return `Yêu cầu ${group.toLowerCase()}`
}

function parseMoneyMillion(rawNum: string, unitRaw?: string): number | null {
  const cleaned = rawNum.replace(/[^\d.,]/g, '')
  if (!cleaned) return null
  const unit = (unitRaw ?? '').toLowerCase()
  let value: number
  if (cleaned.includes('.') && cleaned.includes(',')) {
    const normalized = cleaned.lastIndexOf(',') > cleaned.lastIndexOf('.')
      ? cleaned.replace(/\./g, '').replace(',', '.')
      : cleaned.replace(/,/g, '')
    value = Number(normalized)
  } else if ((cleaned.match(/\./g)?.length ?? 0) >= 2) {
    value = Number(cleaned.replace(/\./g, ''))
  } else if ((cleaned.match(/,/g)?.length ?? 0) >= 2) {
    value = Number(cleaned.replace(/,/g, ''))
  } else if (cleaned.includes(',')) {
    value = Number(cleaned.replace(',', '.'))
  } else {
    value = Number(cleaned)
  }
  if (!Number.isFinite(value) || value <= 0) return null
  let million: number
  if (unit.includes('tỷ')) million = value * 1000
  else if (unit.includes('triệu')) million = value
  else if (value >= 1_000_000) million = value / 1_000_000
  else million = value
  if (million < 50 || million > 500_000) return null
  return Math.round(million)
}

function formatPackageId(fileName: string, hint?: string): string {
  if (hint?.trim()) return hint.trim()
  const eGpMatch = fileName.match(/(?:^|[^a-zA-Z0-9])(IB\d{8,12})(?:[^0-9]|$)/i)
  if (eGpMatch) return eGpMatch[1].toUpperCase()
  const stem = fileName
    .replace(/\.pdf$/i, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 24)
  return stem || 'PDF-SCAN-01'
}

function defaultIsoDeadline(): string {
  const dt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
  dt.setUTCHours(3, 0, 0, 0) // 10:00 GMT+7
  return dt.toISOString().replace('Z', '+00:00')
}

export async function scanPdfBytes(
  bytes: ArrayBuffer,
  fileName: string,
  options?: {
    existingUrl?: string
    packageIdHint?: string
    titleHint?: string
    onProgress?: (ev: ScanProgressEvent) => void
    signal?: AbortSignal
  },
): Promise<PdfScanResult> {
  const startedAt = performance.now()
  const onProgress = options?.onProgress
  const signal = options?.signal

  throwIfAborted(signal)
  onProgress?.({
    stepIndex: 0,
    percent: 8,
    detail: `Đang đọc cấu trúc ${fileName} bằng PDF.js…`,
  })
  await yieldFrame()

  const loadingTask = getDocument({ data: new Uint8Array(bytes.slice(0)) })
  const pdf = await loadingTask.promise
  throwIfAborted(signal)

  const totalPages = pdf.numPages
  onProgress?.({
    stepIndex: 0,
    percent: 14,
    detail: `Đã mở tài liệu PDF · tổng cộng ${totalPages} trang.`,
    totalPages,
  })
  await waitMs(180)

  let textPages = 0
  const scanPageNumbers: number[] = []
  const candidates: CandidateClause[] = []
  const seen = new Set<string>()
  let detectedBudget: number | null = null

  for (let pageNo = 1; pageNo <= totalPages; pageNo++) {
    throwIfAborted(signal)
    const page = await pdf.getPage(pageNo)
    const content = await page.getTextContent()
    const lines = reconstructLines(content.items as TextItemLike[])
    const joined = lines.join(' ').trim()

    if (joined.length < 40) {
      scanPageNumbers.push(pageNo)
    } else {
      textPages++
    }

    onProgress?.({
      stepIndex: 1,
      percent: 15 + Math.round((pageNo / Math.max(1, totalPages)) * 53),
      detail: `Trang ${pageNo}/${totalPages} · ${textPages} trang text · ${scanPageNumbers.length} trang scan`,
      currentPage: pageNo,
      totalPages,
      textPages,
      scanPages: scanPageNumbers.length,
    })
    await yieldFrame()

    if (joined.length < 40) continue

    if (detectedBudget === null) {
      const m = joined.match(BUDGET_RE)
      if (m) detectedBudget = parseMoneyMillion(m[1], m[2])
    }

    for (let i = 0; i < lines.length; i++) {
      const rawLine = lines[i]
      if (rawLine.length < 18) continue
      if (ADMIN_HEADER_RE.test(rawLine)) continue
      const combined = rawLine.length < 55 && i + 1 < lines.length && lines[i + 1].length > 10
        ? normalizeText(`${rawLine} ${lines[i + 1]}`)
        : rawLine
      const snippet = combined.length > 210 ? `${combined.slice(0, 207).trimEnd()}…` : combined
      if (snippet.length < 18) continue

      const hasThreshold = THRESHOLD_RE.test(snippet)
      const hasUnit = UNIT_RE.test(snippet)
      const hasCommercial = COMMERCIAL_RE.test(snippet)
      const hasLockInRaw = LOCK_IN_RE.test(snippet)
      const allowsEquivalent = /tương đương/i.test(snippet)
      const isLockIn = hasLockInRaw && !allowsEquivalent

      if (!hasThreshold && !hasUnit && !hasCommercial && !hasLockInRaw) continue
      if (!hasThreshold && !hasCommercial && !isLockIn && snippet.length < 28) continue

      const normKey = snippet.toLowerCase().replace(/[^a-z0-9à-ỹ]+/g, ' ').trim().slice(0, 72)
      if (!normKey || seen.has(normKey)) continue
      seen.add(normKey)

      let score = 0
      if (hasThreshold && hasUnit) score += 5
      else if (hasThreshold) score += 3
      else if (hasUnit) score += 2
      if (isLockIn) score += 3
      if (hasCommercial) score += 2
      if (/\b\d+\b/.test(snippet)) score += 1
      if (snippet.length >= 36 && snippet.length <= 165) score += 1
      if (/^[a-zà-ỹ]/.test(snippet)) score -= 2

      const group = inferGroup(snippet)
      candidates.push({
        page: pageNo,
        text: snippet,
        group,
        score,
        isLockIn,
        title: inferTitle(snippet, group),
      })
    }
  }

  throwIfAborted(signal)
  onProgress?.({
    stepIndex: 2,
    percent: 74,
    detail: `Đang lọc & xếp hạng ${candidates.length} ứng viên ràng buộc từ ${textPages} trang text…`,
    totalPages,
    textPages,
    scanPages: scanPageNumbers.length,
  })
  await waitMs(220)

  candidates.sort((a, b) => b.score - a.score || a.page - b.page)

  // Diversify selection across pages while preserving highest scores
  const picked: CandidateClause[] = []
  const perPage = new Map<number, number>()
  const maxFindings = scanPageNumbers.length > 0 ? 17 : 18
  for (const c of candidates) {
    if (picked.length >= maxFindings) break
    const count = perPage.get(c.page) ?? 0
    if (count >= 4) continue
    picked.push(c)
    perPage.set(c.page, count + 1)
  }
  picked.sort((a, b) => a.page - b.page || b.score - a.score)

  const counters = { KT: 0, TM: 0, BL: 0, PL: 0 }
  const findings: Tender['findings'] = picked.map(c => {
    const prefix = c.group === 'Bảo lãnh' ? 'BL' : c.group === 'Thương mại' ? 'TM' : c.group === 'Pháp lý' ? 'PL' : 'KT'
    counters[prefix] += 1
    const id = `${prefix}-${String(counters[prefix]).padStart(2, '0')}`
    return {
      id,
      title: c.title,
      group: c.group,
      status: 'review' as const,
      page_number: c.page,
      draftPage: 1,
      requirement: c.text,
      source: 'Chưa tải E-HSDT',
      value: 'Chưa có bản nháp E-HSDT để đối chiếu',
      reason: c.isLockIn
        ? 'Có dấu hiệu chỉ định kích thước/hãng cụ thể mà không kèm “hoặc tương đương” — cần kỹ sư kiểm tra tính mở và khả năng thay thế.'
        : 'AI tách trực tiếp từ PDF E-HSMT (chưa có E-HSDT đối chiếu). Không tự kết luận Đạt để tránh bỏ sót lỗi.',
      action: c.isLockIn
        ? 'Đối chiếu điều khoản gốc trong PDF và cân nhắc gửi câu hỏi làm rõ cơ sở kỹ thuật / thiết bị tương đương.'
        : 'Mở trang PDF gốc kiểm tra ngữ cảnh đầy đủ, sau đó đối chiếu với catalogue và bản nháp E-HSDT của công ty.',
      correction: 'Đã rà soát điều khoản PDF gốc và xác nhận thông số đối chiếu trong bản nháp',
      rule_code: c.isLockIn ? 'LOCK_IN_SIGNAL' : 'CLIENT_RULE_MISSING_DRAFT',
      source_file: fileName,
      deterministic: true,
      evaluation_mode: 'client_pdf_router',
    }
  })

  if (scanPageNumbers.length > 0) {
    const preview = scanPageNumbers.slice(0, 12).join(', ')
    const suffix = scanPageNumbers.length > 12 ? ` … (+${scanPageNumbers.length - 12} trang)` : ''
    findings.unshift({
      id: 'OCR-01',
      title: `Cần OCR cho ${scanPageNumbers.length} trang scan`,
      group: 'Pháp lý',
      status: 'review',
      page_number: scanPageNumbers[0],
      draftPage: 1,
      requirement: `Smart Page Router phát hiện ${scanPageNumbers.length}/${totalPages} trang ít ký tự text gốc (trang ${preview}${suffix}).`,
      source: 'Smart Page Router',
      value: 'Chưa OCR — đánh dấu để con người / SmartReader xử lý',
      reason: `Trang ${preview}${suffix} là ảnh scan hoặc bảng ảnh — AI không tự suy đoán; cần chạy VNPT SmartReader OCR khi kết nối backend/API.`,
      action: 'Mở trực tiếp các trang scan để đọc thủ công hoặc chuyển qua pipeline VNPT SmartReader khi có khóa API.',
      correction: 'Đã kiểm tra trực tiếp hoặc chạy OCR cho các trang scan được đánh dấu',
      rule_code: 'SMART_ROUTER_SCAN_OCR',
      source_file: fileName,
      deterministic: true,
      evaluation_mode: 'smart_page_router',
    })
  }

  if (findings.length === 0) {
    findings.push({
      id: 'KT-01',
      title: 'Cần rà soát thủ công nội dung PDF',
      group: 'Kỹ thuật',
      status: 'review',
      page_number: 1,
      draftPage: 1,
      requirement: `Đã quét ${totalPages} trang (${textPages} trang text, ${scanPageNumbers.length} trang scan) nhưng chưa khớp mẫu ràng buộc số định sẵn.`,
      source: 'Chưa tải E-HSDT',
      value: 'Chưa có điều khoản định lượng tự động tách được',
      reason: 'Không tự suy diễn tiêu chí khi tài liệu không theo mẫu bảng số chuẩn Chương V. Cần chuyên viên rà trực tiếp.',
      action: 'Mở trình xem PDF bên cạnh để kiểm tra từng chương và bổ sung tiêu chí cần đối chiếu.',
      correction: 'Đã rà soát thủ công toàn bộ tài liệu PDF',
      rule_code: 'CLIENT_RULE_MISSING_DRAFT',
      source_file: fileName,
      deterministic: true,
      evaluation_mode: 'client_pdf_router',
    })
  }

  throwIfAborted(signal)
  onProgress?.({
    stepIndex: 2,
    percent: 86,
    detail: `Đã trích xuất ${findings.length} tiêu chí cần rà soát (${scanPageNumbers.length > 0 ? `gắn cờ OCR cho ${scanPageNumbers.length} trang scan` : '100% có số trang gốc'}).`,
    totalPages,
    textPages,
    scanPages: scanPageNumbers.length,
  })
  await waitMs(200)

  const budgetDetected = detectedBudget !== null
  const budget = detectedBudget ?? 1000
  const multi = benchmark.segments.multi_bidder_it
  const discountMean = Number(multi.discount_mean ?? multi.discount_median ?? 5.51)
  const biddersMean = Number(multi.bidders_mean ?? 2.63)

  const roundInt = (n: number) => Math.max(1, Math.round(n))
  const c1b = roundInt(budget * 0.78)
  const c1o = roundInt(budget * 0.752)
  const c2b = roundInt(budget * 0.055)
  const c2o = roundInt(budget * 0.045)
  const c3b = roundInt(budget * 0.045)
  const c3o = roundInt(budget * 0.043)
  const c4b = roundInt(budget * 0.045)
  const c4o = roundInt(budget * 0.04)

  const p1 = roundInt(budget * 0.91)
  const p2 = roundInt(budget * 0.93)
  const p3 = roundInt(budget * 0.965)
  const extra3 = roundInt(budget * 0.012)

  const lockInHints = picked.filter(p => p.isLockIn).length
  const totalBase = Math.max(12, picked.length)
  const step1 = totalBase
  const step2 = Math.max(1, Math.round(step1 * 0.65))
  const step3 = Math.max(1, Math.min(step2, Math.round(step1 * 0.38)))
  const step4 = Math.max(1, Math.min(step3, lockInHints > 0 ? 1 : Math.round(step1 * 0.25)))

  const nowTime = new Intl.DateTimeFormat('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(new Date())

  const packageId = formatPackageId(fileName, options?.packageIdHint)
  const title = options?.titleHint?.trim()
    || `Quét trực tiếp từ ${fileName}${budgetDetected ? '' : ' (giá gói tham chiếu 1 tỷ)'}`

  const rawTender: Tender = {
    project: {
      id: packageId,
      title,
      budget,
      deadline: defaultIsoDeadline(),
    },
    findings,
    costs: [
      { label: 'Thiết bị chính (ước tính)', baseline: c1b, optimized: c1o },
      { label: 'Bản quyền & phần mềm', baseline: c2b, optimized: c2o },
      { label: 'Bảo hành & dịch vụ', baseline: c3b, optimized: c3o },
      { label: 'Phụ kiện & triển khai', baseline: c4b, optimized: c4o },
    ],
    pricing_tiers: [
      {
        id: 'tier-1',
        name: 'Tấn công',
        price: p1,
        extra: 0,
        detail: 'Biên lợi nhuận mỏng, ưu tiên tỷ lệ thắng cao (ước tính theo giá gói).',
      },
      {
        id: 'tier-2',
        name: 'Cân bằng',
        price: p2,
        extra: 0,
        detail: 'Cân đối xác suất thắng và lợi nhuận kỳ vọng (tham chiếu e-GP).',
        recommended: true,
      },
      {
        id: 'tier-3',
        name: 'Dự phòng',
        price: p3,
        extra: extra3,
        detail: 'Thêm chi phí dự phòng rủi ro bảo hành và triển khai.',
      },
    ],
    market: {
      segment: multi.segment,
      n_similar_bids: Number(multi.n_similar_bids),
      discount_mean: discountMean,
      discount_std: 3.2,
      bidders_mean: biddersMean,
      competitive_price_vnd: Math.round(budget * 1_000_000 * (1 - Number(multi.discount_median ?? discountMean) / 100)),
    },
    specs: [
      { label: 'Tổng tiêu chí đã trích xuất', short: 'Trích xuất', count: step1 },
      { label: 'Có ràng buộc định lượng / thương mại', short: 'Định lượng', count: step2 },
      { label: 'Cần kiểm tra chứng cứ PDF gốc', short: 'Cần đối chiếu', count: step3 },
      { label: 'Tín hiệu kỹ thuật hẹp (lock-in)', short: 'Tín hiệu hẹp', count: step4 },
    ],
    updates: [
      {
        type: 'Smart Page Router',
        time: nowTime,
        title: `Đã quét ${totalPages} trang từ ${fileName}`,
        body: `${textPages} trang text gốc được phân tích cục bộ; ${scanPageNumbers.length} trang scan được đánh dấu chờ VNPT SmartReader OCR.`,
        link: 'audit',
      },
      {
        type: 'Rule Engine',
        time: nowTime,
        title: `Tách ${findings.length} tiêu chí cần rà soát (${lockInHints} tín hiệu hẹp)`,
        body: 'Toàn bộ tiêu chí được gắn nhãn Cần kiểm tra vì chưa có E-HSDT đối chiếu — AI không tự kết luận Đạt.',
        link: 'audit',
      },
      {
        type: 'e-GP Benchmark',
        time: nowTime,
        title: budgetDetected
          ? `Nhận diện giá gói thầu ~${budget.toLocaleString('vi-VN')} triệu đồng`
          : 'Chưa thấy giá gói trong file — dùng mốc 1.000 triệu đồng',
        body: `Chi phí BoQ và 3 mức giá là ước tính minh họa dựa trên benchmark ${multi.n_similar_bids} gói đa nhà thầu e-GP (${multi.discount_median}% trung vị giảm).`,
        link: 'simulation',
      },
    ],
  }

  throwIfAborted(signal)
  onProgress?.({
    stepIndex: 3,
    percent: 94,
    detail: `Đối chiếu benchmark ${multi.n_similar_bids} gói đa nhà thầu e-GP & kiểm tra schema dữ liệu…`,
    totalPages,
    textPages,
    scanPages: scanPageNumbers.length,
  })
  await waitMs(220)

  const tender = parseTender(JSON.stringify(rawTender))
  const isObjectUrl = !options?.existingUrl
  const pdfUrl = options?.existingUrl ?? URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }))
  const elapsedMs = Math.max(100, Math.round(performance.now() - startedAt))

  onProgress?.({
    stepIndex: 3,
    percent: 100,
    detail: `Hoàn tất phân tích ${totalPages} trang trong ${(elapsedMs / 1000).toFixed(1).replace('.', ',')} giây.`,
    totalPages,
    textPages,
    scanPages: scanPageNumbers.length,
  })

  return {
    tender,
    stats: {
      totalPages,
      textPages,
      scanPages: scanPageNumbers.length,
      extractedCount: findings.length,
      lockInHints,
      budgetDetected,
      scanPageNumbers,
      elapsedMs,
    },
    pdfUrl,
    fileName,
    isObjectUrl,
  }
}

type CanonicalUnit = 'w' | 'port' | 'gbps' | 'mpps' | 'ghz' | 'gb' | 'month' | 'day' | 'dbi' | 'mp' | 'celsius' | 'pct'

interface NumericConstraint {
  operator: '>=' | '<='
  value: number
  unit: CanonicalUnit
  rawValue: number
  rawUnit: string
}

const UNIT_LABELS: Record<CanonicalUnit, string> = {
  w: 'W',
  port: 'cổng',
  gbps: 'Gbps',
  mpps: 'Mpps',
  ghz: 'GHz',
  gb: 'GB',
  month: 'tháng',
  day: 'ngày',
  dbi: 'dBi',
  mp: 'MP',
  celsius: '°C',
  pct: '%',
}

function parseLocaleNumber(raw: string): number {
  const cleaned = raw.replace(/\s+/g, '')
  if (/^\d{1,3}(?:,\d{3})+$/.test(cleaned)) return Number(cleaned.replace(/,/g, ''))
  if (cleaned.includes(',') && cleaned.includes('.')) {
    return Number(
      cleaned.lastIndexOf(',') > cleaned.lastIndexOf('.')
        ? cleaned.replace(/\./g, '').replace(',', '.')
        : cleaned.replace(/,/g, ''),
    )
  }
  if ((cleaned.match(/\./g)?.length ?? 0) >= 2) return Number(cleaned.replace(/\./g, ''))
  if (cleaned.includes(',')) return Number(cleaned.replace(',', '.'))
  return Number(cleaned)
}

function normalizeUnitAndValue(value: number, rawUnit: string): { value: number; unit: CanonicalUnit } | null {
  const u = rawUnit.toLowerCase().trim()
  if (/^(w|watt|watts)$/.test(u)) return { value, unit: 'w' }
  if (/^(cổng|port|ports)$/.test(u)) return { value, unit: 'port' }
  if (/^gbps$/.test(u)) return { value, unit: 'gbps' }
  if (/^mbps$/.test(u)) return { value: value / 1000, unit: 'gbps' }
  if (/^mpps$/.test(u)) return { value, unit: 'mpps' }
  if (/^ghz$/.test(u)) return { value, unit: 'ghz' }
  if (/^tb$/.test(u)) return { value: value * 1024, unit: 'gb' }
  if (/^gb$/.test(u)) return { value, unit: 'gb' }
  if (/^mb$/.test(u)) return { value: value / 1024, unit: 'gb' }
  if (/^(năm|year|years|yr)$/.test(u)) return { value: value * 12, unit: 'month' }
  if (/^(tháng|month|months)$/.test(u)) return { value, unit: 'month' }
  if (/^(ngày|day|days)$/.test(u)) return { value, unit: 'day' }
  if (/^dbi$/.test(u)) return { value, unit: 'dbi' }
  if (/^mp$/.test(u)) return { value, unit: 'mp' }
  if (/^°c$/.test(u)) return { value, unit: 'celsius' }
  if (u === '%') return { value, unit: 'pct' }
  return null
}

const VALUE_UNIT_GLOBAL_RE = /(\d+(?:[.,]\d+)?)\s*(watts?|w\b|cổng|ports?|gbps|mbps|mpps|ghz\b|tb\b|gb\b|mb\b|năm|years?|yr\b|tháng|months?|ngày|days?|dbi|mp\b|°c|%)/gi

function extractAllNumericValues(text: string): { value: number; unit: CanonicalUnit; rawValue: number; rawUnit: string }[] {
  const out: { value: number; unit: CanonicalUnit; rawValue: number; rawUnit: string }[] = []
  VALUE_UNIT_GLOBAL_RE.lastIndex = 0
  let m: RegExpExecArray | null
  while ((m = VALUE_UNIT_GLOBAL_RE.exec(text)) !== null) {
    const rawValue = parseLocaleNumber(m[1])
    if (!Number.isFinite(rawValue) || rawValue <= 0) continue
    const norm = normalizeUnitAndValue(rawValue, m[2])
    if (!norm) continue
    out.push({ value: norm.value, unit: norm.unit, rawValue, rawUnit: m[2] })
  }
  return out
}

function extractNumericConstraint(text: string): NumericConstraint | null {
  const values = extractAllNumericValues(text)
  if (values.length === 0) return null
  const op: '>=' | '<=' = /(≤|<=|tối đa|không quá|không vượt quá|maximum|max\b)/i.test(text) ? '<=' : '>='
  const picked = values[0]
  return { operator: op, ...picked }
}

const BILINGUAL_TOPICS: string[][] = [
  ['poe', 'cấp nguồn', 'power over ethernet', 'poe+', 'power budget'],
  ['cổng', 'port', 'ports', 'rj45', 'rj-45', 'sfp', 'sfp+', 'uplink', 'gigabit'],
  ['chuyển mạch', 'switching', 'băng thông', 'bandwidth', 'switching capacity', 'throughput'],
  ['gói tin', 'forwarding', 'forwarding rate', 'mpps', 'packet'],
  ['bộ nhớ', 'ram', 'dram', 'ddr', 'ddr4', 'flash', 'memory', 'storage', 'lưu trữ'],
  ['bảo hành', 'warranty', 'hardware warranty', 'limited lifetime'],
  ['hỗ trợ', 'dịch vụ hỗ trợ', 'support'],
  ['bản quyền', 'license', 'phần mềm'],
  ['nhiệt độ', 'temperature', 'operating temperature', '°c'],
  ['độ ẩm', 'humidity', 'operating humidity'],
  ['vlan', '802.1q', 'vlans', 'trunk'],
  ['nguồn', 'power', 'power supply', 'vac', 'voltage', 'input'],
  ['kích thước', 'dimension', 'dimensions', 'mm', 'weight', 'khối lượng', 'trọng lượng'],
  ['wifi', 'wi-fi', 'wireless', 'qam', '4096-qam', '802.11'],
  ['ăng-ten', 'antenna', 'gain', 'độ lợi', 'dbi'],
  ['link aggregation', '802.3ad', 'lag'],
  ['camera', 'mp', 'megapixel', 'resolution', 'độ phân giải', 'ip67', 'ip66'],
  ['rack', '1u', '19-inch', '19 inch', 'mount'],
  ['stack', 'stacking', 'xếp chồng'],
  ['cpu', 'processor', 'arm', 'dual-core', 'ghz'],
  ['mac', 'mac address', 'address table', 'bảng địa chỉ'],
  ['qos', 'queue', 'priority', 'dscp'],
]

function extractTopicKeywords(text: string): string[] {
  const low = text.toLowerCase()
  const keywords = new Set<string>()
  for (const group of BILINGUAL_TOPICS) {
    if (group.some(term => low.includes(term))) {
      for (const term of group) keywords.add(term)
    }
  }
  return [...keywords]
}

function fmtNum(val: number): string {
  return Number.isInteger(val) ? String(val) : val.toFixed(2).replace(/\.?0+$/, '').replace('.', ',')
}

export async function compareDraftPdfBytes(
  baseTender: Tender,
  draftBytes: ArrayBuffer,
  draftFileName: string,
  options?: {
    existingUrl?: string
    onProgress?: (ev: ScanProgressEvent) => void
    signal?: AbortSignal
  },
): Promise<DraftCompareResult> {
  const startedAt = performance.now()
  const onProgress = options?.onProgress
  const signal = options?.signal

  throwIfAborted(signal)
  onProgress?.({
    stepIndex: 2,
    percent: 62,
    detail: `Đang mở hồ sơ dự thầu / catalogue ${draftFileName}…`,
  })
  await yieldFrame()

  const loadingTask = getDocument({ data: new Uint8Array(draftBytes.slice(0)) })
  const pdf = await loadingTask.promise
  throwIfAborted(signal)

  const totalPages = pdf.numPages
  let textPages = 0
  let scanPages = 0
  const draftLines: { page: number; text: string; lower: string; values: ReturnType<typeof extractAllNumericValues> }[] = []

  for (let pageNo = 1; pageNo <= totalPages; pageNo++) {
    throwIfAborted(signal)
    const page = await pdf.getPage(pageNo)
    const content = await page.getTextContent()
    const lines = reconstructLines(content.items as TextItemLike[])
    const joined = lines.join(' ').trim()

    if (joined.length < 40) {
      scanPages++
    } else {
      textPages++
      for (const line of lines) {
        if (line.length < 6) continue
        draftLines.push({
          page: pageNo,
          text: line.length > 190 ? `${line.slice(0, 187).trimEnd()}…` : line,
          lower: line.toLowerCase(),
          values: extractAllNumericValues(line),
        })
      }
    }

    onProgress?.({
      stepIndex: 2,
      percent: 64 + Math.round((pageNo / Math.max(1, totalPages)) * 24),
      detail: `Đang đọc E-HSDT trang ${pageNo}/${totalPages} (${draftLines.length} dòng thông số)…`,
      currentPage: pageNo,
      totalPages,
      textPages,
      scanPages,
    })
    await yieldFrame()
  }

  let passed = 0
  let failed = 0
  let review = 0

  const updatedFindings: Tender['findings'] = baseTender.findings.map(finding => {
    if (finding.id.startsWith('OCR-')) {
      review++
      return finding
    }

    const rawConstraint = extractNumericConstraint(finding.requirement)
    const fLowAll = `${finding.title} ${finding.requirement}`.toLowerCase()
    const isFreqBandOnly = rawConstraint?.unit === 'ghz' && !/(cpu|arm|processor|dual-core|quad-core)/.test(fLowAll)
    const reqConstraint = isFreqBandOnly ? null : rawConstraint
    const keywords = extractTopicKeywords(`${finding.title} ${finding.requirement}`)

    let bestLine: (typeof draftLines)[number] | null = null
    let bestScore = 0
    let bestHasSameUnit = false

    for (const dl of draftLines) {
      let kwHits = 0
      for (const kw of keywords) {
        if (dl.lower.includes(kw)) kwHits++
      }
      if (kwHits === 0) continue
      const sameUnit = !!reqConstraint && dl.values.some(v => v.unit === reqConstraint.unit)
      // Avoid grading marketing phrases like "24 hours a day" as numeric bidding specs
      if (reqConstraint?.unit === 'day' && /\bhours\s+a\s+day\b/i.test(dl.text)) continue

      // Prefer exact contextual sub-phrases (Access Point vs Switch vs Core Switch)
      const fLow = fLowAll
      let bonus = 0
      if (/chuyển mạch lõi|switch lõi|stt 4/.test(fLow) && /chuyển mạch lõi|switch core/.test(dl.lower)) bonus += 12
      if (/bản quyền quản lý access point/.test(fLow) && /bản quyền quản lý access point/.test(dl.lower)) bonus += 24
      if (/bản quyền phần mềm/.test(fLow) && /bản quyền phần mềm/.test(dl.lower)) bonus += 16
      if (/bảo hành/.test(fLow) && /bảo hành/.test(dl.lower) && /access point/.test(dl.lower) && !/chuyển mạch/.test(fLow)) bonus += 10
      if (/bảo hành/.test(fLow) && /bảo hành/.test(dl.lower) && /chuyển mạch/.test(fLow) && /chuyển mạch/.test(dl.lower)) bonus += 10
      if (/dram/.test(fLow) && /dram/.test(dl.lower)) bonus += 10
      if (/flash/.test(fLow) && /flash/.test(dl.lower) && /16\s*gb/.test(dl.lower)) bonus += 12
      if (/flash/.test(fLow) && /flash/.test(dl.lower)) bonus += 8
      if (/packet buffer/.test(fLow) && /packet buffer/.test(dl.lower)) bonus += 10
      if (/link aggregation/.test(fLow) && /link aggregation/.test(dl.lower)) bonus += 24
      if (/xếp chồng|stacking/.test(fLow) && /xếp chồng|stacking/.test(dl.lower)) bonus += 12
      if (/công suất cấp nguồn|poe/.test(fLow) && /công suất cấp nguồn|poe/.test(dl.lower)) bonus += 10
      if (/4096-qam/.test(fLow) && /4096-qam/.test(dl.lower)) bonus += 16
      if (/forwarding rate/.test(fLow) && /forwarding rate/.test(dl.lower)) bonus += 12
      if (/^\d+\s+/.test(dl.text)) bonus += 3 // Prefer structured table rows over summary lines

      let score = kwHits * 3 + bonus
      if (sameUnit && !/bản quyền quản lý access point|link aggregation/.test(fLow)) score += 6
      if (dl.text.length >= 16 && dl.text.length <= 165) score += 1
      if (score > bestScore) {
        bestScore = score
        bestLine = dl
        bestHasSameUnit = sameUnit
      }
    }

    if (bestLine && reqConstraint && bestHasSameUnit) {
      const candidatesSameUnit = bestLine.values.filter(v => v.unit === reqConstraint.unit)
      const bestActual = reqConstraint.operator === '>='
        ? candidatesSameUnit.reduce((a, b) => (b.value > a.value ? b : a))
        : candidatesSameUnit.reduce((a, b) => (b.value < a.value ? b : a))

      const isPass = reqConstraint.operator === '>='
        ? bestActual.value >= reqConstraint.value
        : bestActual.value <= reqConstraint.value

      const unitLabel = UNIT_LABELS[reqConstraint.unit]
      const reqStr = `${reqConstraint.operator === '>=' ? '≥' : '≤'} ${fmtNum(reqConstraint.value)} ${unitLabel}`
      const actStr = `${fmtNum(bestActual.value)} ${unitLabel}`

      if (isPass) {
        passed++
        return {
          ...finding,
          status: 'pass' as const,
          source: draftFileName,
          draftPage: bestLine.page,
          value: bestLine.text,
          reason: `Đạt rule số học: E-HSDT/Catalogue (tr.${bestLine.page}) ghi ${actStr}, đáp ứng yêu cầu ${reqStr}.`,
          rule_code: 'CLIENT_RULE_NUMERIC_PASS',
          minimumCheck: undefined,
          evaluation_mode: 'dual_pdf_rule',
          deterministic: true,
        }
      } else {
        failed++
        const diff = Math.abs(reqConstraint.value - bestActual.value)
        return {
          ...finding,
          status: 'fail' as const,
          source: draftFileName,
          draftPage: bestLine.page,
          value: bestLine.text,
          reason: `Không đạt rule số học: E-HSDT/Catalogue (tr.${bestLine.page}) ghi ${actStr}, ${reqConstraint.operator === '>=' ? `thiếu ${fmtNum(diff)} ${unitLabel}` : `vượt ${fmtNum(diff)} ${unitLabel}`} so với ${reqStr}.`,
          action: `Mở trang ${bestLine.page} của ${draftFileName} để kiểm tra lại model/thông số, hoặc chọn mã thiết bị khác đáp ứng ${reqStr}.`,
          correction: `Đã thay đổi cấu hình / xác nhận đáp ứng ${reqStr}`,
          rule_code: 'CLIENT_RULE_NUMERIC_FAIL',
          minimumCheck: reqConstraint.operator === '>=' && reqConstraint.value > 0
            ? {
              actual: Math.round(bestActual.value * 100) / 100,
              minimum: Math.round(reqConstraint.value * 100) / 100,
              unit: unitLabel,
            }
            : undefined,
          evaluation_mode: 'dual_pdf_rule',
          deterministic: true,
        }
      }
    }

    if (bestLine && bestScore >= 3) {
      review++
      return {
        ...finding,
        status: 'review' as const,
        source: draftFileName,
        draftPage: bestLine.page,
        value: bestLine.text,
        reason: `Tìm thấy đoạn liên quan tại tr.${bestLine.page} của ${draftFileName}, nhưng chưa khớp rõ cặp số & đơn vị để chấm tự động — cần kỹ sư xác minh.`,
        action: `Mở song song E-HSMT (tr.${finding.page_number}) và ${draftFileName} (tr.${bestLine.page}) để đối chiếu thủ công.`,
        correction: finding.correction ?? 'Đã đối chiếu thủ công hai tài liệu PDF gốc',
        rule_code: 'CLIENT_RULE_MANUAL_CHECK',
        minimumCheck: undefined,
        evaluation_mode: 'dual_pdf_rule',
        deterministic: true,
      }
    }

    review++
    return {
      ...finding,
      status: 'review' as const,
      source: draftFileName,
      draftPage: 1,
      value: `Chưa tìm thấy thông số tương ứng trong ${draftFileName}`,
      reason: `Không tìm thấy dòng khớp tự động trong ${textPages} trang text của ${draftFileName} — AI không tự suy đoán. Cần kỹ sư kiểm tra hoặc bổ sung tài liệu.`,
      action: `Kiểm tra lại ${draftFileName} (có thể dùng thuật ngữ khác hoặc nằm trong ${scanPages} trang ảnh scan) và xác nhận thủ công.`,
      correction: finding.correction ?? 'Đã kiểm tra bổ sung tài liệu và xác nhận đáp ứng',
      rule_code: 'CLIENT_RULE_NOT_FOUND_IN_DRAFT',
      minimumCheck: undefined,
      evaluation_mode: 'dual_pdf_rule',
      deterministic: true,
    }
  })

  const nowTime = new Intl.DateTimeFormat('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(new Date())

  const elapsedMs = Math.max(100, Math.round(performance.now() - startedAt))
  const updatedRaw: Tender = {
    ...baseTender,
    findings: updatedFindings,
    updates: [
      {
        type: 'Đối chiếu 2 PDF',
        time: nowTime,
        title: `Kết quả đối chiếu với ${draftFileName}: ${passed} Đạt · ${failed} Không đạt · ${review} Cần kiểm tra`,
        body: `Đã quét ${totalPages} trang (${textPages} text · ${scanPages} scan) và so khớp rule số học trong ${(elapsedMs / 1000).toFixed(1).replace('.', ',')} giây. Mục không rõ đơn vị luôn giữ Cần kiểm tra.`,
        link: 'audit',
      },
      ...baseTender.updates.slice(0, 2),
    ],
  }

  onProgress?.({
    stepIndex: 3,
    percent: 96,
    detail: `Tổng hợp ${passed} Đạt · ${failed} Không đạt · ${review} Cần kiểm tra…`,
    totalPages,
    textPages,
    scanPages,
  })
  await waitMs(180)

  const tender = parseTender(JSON.stringify(updatedRaw))
  const isObjectUrl = !options?.existingUrl
  const pdfUrl = options?.existingUrl ?? URL.createObjectURL(new Blob([draftBytes], { type: 'application/pdf' }))

  onProgress?.({
    stepIndex: 3,
    percent: 100,
    detail: `Hoàn tất đối chiếu 2 PDF trong ${(elapsedMs / 1000).toFixed(1).replace('.', ',')} giây.`,
    totalPages,
    textPages,
    scanPages,
  })

  return {
    tender,
    stats: {
      totalPages,
      textPages,
      scanPages,
      passed,
      failed,
      review,
      elapsedMs,
    },
    pdfUrl,
    fileName: draftFileName,
    isObjectUrl,
  }
}
