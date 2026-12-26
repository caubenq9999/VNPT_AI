import { useEffect, useRef, useState, lazy, Suspense } from 'react'
import {
  ArrowUpRight, Check, ChevronRight, X,
  Download, FileSearch, FileText, FileUp, Files, ListChecks, RotateCcw, ScanLine, Search, Sparkles, TriangleAlert,
} from 'lucide-react'
import { ciscoEvidence, demoHsdtFileName, demoHsdtPdfUrl, tenderPage } from './tech1Data'
import { statuses, type Finding, type Status } from './data'
import { Dialog, download } from './ui'

import { motion } from 'framer-motion'
import { useTender } from './TenderData'

const Tech1Xray = lazy(() => import('./Tech1Xray'))

type AuditProps = {
  target?: string
  onInspect: (id: string) => void
  fixed: string[]
  onChange: (ids: string[]) => void
  onOpenCite?: (mode: 'requirements' | 'proposal', findingId: string) => void
}
type Filter = 'all' | Status

const metrics = [
  { key: 'pass', icon: Check, label: 'Đạt yêu cầu' },
  { key: 'fail', icon: X, label: 'Không đạt' },
  { key: 'review', icon: Search, label: 'Cần kiểm tra' },
] as const

function Badge({ status }: { status: Status }) {
  return <span className={'badge ' + status}>{statuses[status]}</span>
}

function formatIsoDateVn(value: unknown) {
  if (typeof value !== 'string') return ''
  const parts = value.split('-')
  return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : value
}

function Evidence({ item, done, toggle, onOpenCite }: {
  item: Finding
  done: boolean
  toggle: () => void
  onOpenCite?: (mode: 'requirements' | 'proposal', findingId: string) => void
}) {
  const [confirm, setConfirm] = useState(false)
  const [source, setSource] = useState<'requirement' | 'draft' | null>(null)
  const check = item.minimumCheck
  const isSample = useTender().source === 'sample'
  const isCisco = isSample && item.source === 'Catalogue Cisco'
  const detail = item.check_detail
  const bl01Dates = isSample && item.id === 'BL-01' && detail && typeof detail.closing_date === 'string' && typeof detail.guarantee_expiry === 'string'
    ? { closing: formatIsoDateVn(detail.closing_date), expiry: formatIsoDateVn(detail.guarantee_expiry) }
    : null
  const bl02Words = isSample && item.id === 'BL-02' && detail && detail.words_cross_check && typeof detail.words_cross_check === 'object'
    ? detail.words_cross_check as Record<string, unknown>
    : null

  return <>
    <div className="detailTitle">
      <motion.span layoutId={'finding-' + item.id}>{item.id}</motion.span>
      <Badge status={done ? 'pass' : item.status} />
    </div>
    <h3 className="criterion">{item.title}</h3>
    <div className="documentStrip"><FileText /> Trích đoạn đối chiếu</div>
    <div className="evidence documentPages">
      <button onClick={() => onOpenCite ? onOpenCite('requirements', item.id) : setSource('requirement')}>
        <small><FileText />E-HSMT · Trang {item.page_number}<ArrowUpRight /></small>
        <strong className="clauseBox">{item.requirement}</strong>
      </button>
      <button onClick={() => onOpenCite ? onOpenCite('proposal', item.id) : setSource('draft')}>
        <small><FileText />{item.source} · Trang {item.draftPage}<ArrowUpRight /></small>
        <strong className={'clauseBox ' + (!done && item.status === 'fail' ? 'mismatch' : '')}>{done ? item.correction : item.value}</strong>
      </button>
    </div>
    {!done && check ? <div className="gapMeter">
      <div className="between">
        <b>Thiếu {check.minimum - check.actual} {check.unit}</b>
        <span>{check.actual} / {check.minimum} {check.unit}</span>
      </div>
      <div aria-hidden="true"><i style={{ width: check.actual / check.minimum * 100 + '%' }} /></div>
    </div> : <p className="reason">{done ? 'Đã xác nhận xử lý trong hồ sơ mẫu.' : item.reason}</p>}
    {item.action && !done && <div className="recommend">
      <b><Sparkles />Đề xuất xử lý</b>
      <p>{isSample && item.id === 'KT-01'
        ? <><mark>C1300-24FP-4G</mark> · 370–375 W (đạt ≥ 250 W). Xác nhận chênh 5 W với hãng hoặc xem Ubiquiti / TP-Link.</>
        : <>{item.suggestedModel && <><mark>{item.suggestedModel}</mark> · </>}{item.action}</>}</p>
    </div>}
    {(item.rule_code || item.source_file || (item.evidence_refs && item.evidence_refs.length > 0) || (item.verified_alternatives && item.verified_alternatives.length > 0) || bl01Dates || bl02Words) && <details className="compactDetails">
      <summary>{isSample && item.id === 'KT-01' ? 'Nguồn đối chiếu & 2 hãng thay thế' : 'Chi tiết quy tắc & nguồn'}</summary>
      {(item.rule_code || item.source_file) && <div className="ruleMeta">
        {item.rule_code && <code>{item.rule_code}</code>}
        {item.source_file && <span>{item.source_file}</span>}
      </div>}
      {isSample && item.id === 'KT-01' && item.action && <p className="metaNote">{item.action}</p>}
      {bl01Dates && <p className="metaNote">Đối chiếu ngày lịch GMT+7: đóng thầu <b>{bl01Dates.closing}</b> → hết hạn bảo lãnh <b>{bl01Dates.expiry}</b>.</p>}
      {bl02Words && typeof bl02Words.words_vi === 'string' && <p className="metaNote">
        Khớp số và chữ: <b>{Number(bl02Words.amount_vnd ?? 0).toLocaleString('vi-VN')} ₫</b> ↔ “{bl02Words.words_vi}”.
      </p>}
      {item.evidence_refs && item.evidence_refs.length > 0 && <div className="evidenceRefs">
        <small><b>Bảng gốc Cisco</b>{item.spec_table_discrepancy_w ? ` (chênh ${item.spec_table_discrepancy_w} W · bảo thủ ${item.conservative_power_w} W)` : ''}</small>
        <ul>
          {item.evidence_refs.map((ref, idx) => {
            const isExternal = ref.source.startsWith('https://')
            return <li key={idx}>
              <span>{isExternal ? 'Bản web Cisco' : ref.source} · tr.{ref.pdf_page} ({ref.table})</span>
              <b>{ref.value_w} W</b>
            </li>
          })}
        </ul>
      </div>}
      {item.verified_alternatives && item.verified_alternatives.length > 0 && <div className="altLinks">
        <small><b>Phương án thay thế đã kiểm chứng PDF</b></small>
        {item.verified_alternatives.map(alt => (
          <a key={alt.id} className="textLink" href={alt.source_url + '#page=' + alt.page_number} target="_blank" rel="noreferrer">
            {alt.vendor}: {alt.model_compliant_alt} · tr.{alt.page_number} <ArrowUpRight />
          </a>
        ))}
      </div>}
    </details>}
    {item.action && <button className={done ? 'secondary full' : 'primary full'} onClick={() => setConfirm(true)}>
      {done ? <><RotateCcw />Hoàn tác xác nhận</> : <><Check />Xác nhận đã xử lý</>}
    </button>}
    {confirm && <Dialog title={done ? 'Hoàn tác xác nhận?' : 'Xác nhận bản nháp mẫu'} close={() => setConfirm(false)}>
      <p>{item.title}</p>
      <div className="block"><small>Trước khi thay đổi</small><p>{done ? item.correction : item.value}</p>
        <small>Sau khi thay đổi</small><p>{done ? item.value : item.correction}</p></div>
      <p>Thay đổi này sẽ mở lại bước duyệt quyết định của gói (Human-in-the-loop, Điều 16).</p>
      <button className="primary" onClick={() => { setConfirm(false); toggle() }}>{done ? 'Hoàn tác' : 'Duyệt thay đổi'}</button>
    </Dialog>}
    {source && <Dialog title="Trích dẫn đối chiếu" close={() => setSource(null)}>
      <p>{item.title}</p>
      {(item.rule_code || item.source_file) && <div className="ruleMeta">
        {item.rule_code && <code>{item.rule_code}</code>}
        {item.source_file && <span>{item.source_file}</span>}
      </div>}
      {source === 'requirement' ? <div className="block"><small>E-HSMT mẫu · Trang {item.page_number}</small><h3>{item.requirement}</h3></div>
        : <><div className="block"><small>{item.source} · Trang {item.draftPage}</small>
          <h3>{item.value}</h3>{done && <p>Đã xác nhận trong bản nháp · {item.correction}</p>}</div>
        {item.evidence_refs && item.evidence_refs.length > 0 && <div className="evidenceRefs">
          <small><b>Chi tiết chứng cứ kỹ thuật ({item.conservative_power_w} W bảo thủ)</b></small>
          <ul>{item.evidence_refs.map((ref, idx) => <li key={idx}>
            <span>{ref.source.startsWith('https://') ? <a className="textLink" href={ref.source + '#page=' + ref.pdf_page} target="_blank" rel="noreferrer">Bản web Cisco · tr.{ref.pdf_page} <ArrowUpRight /></a> : `${ref.source} · tr.${ref.pdf_page}`} ({ref.table})</span>
            <b>{ref.value_w} W</b>
          </li>)}</ul>
        </div>}
        {isCisco && <><p>C1300-24P-4G · 195 W · 24 cổng<br />C1300-24FP-4G · 375 W (bảng PoE tr.9/tr.20) · 370 W (bảng đặt hàng tr.15/tr.36)</p>
          <a href={ciscoEvidence} target="_blank" rel="noreferrer" className="textLink">Xem bảng gốc của Cisco ↗</a></>}</>}
    </Dialog>}
  </>
}

function Xray() {
  const { data: { specs } } = useTender()
  const last = specs[specs.length - 1]
  const [question, setQuestion] = useState('Kính đề nghị làm rõ cơ sở kỹ thuật của điều kiện “' + last.label + '” và khả năng chấp nhận thiết bị tương đương.')
  return <div className="split">
    <section className="card pad">
      <h2>Độ phù hợp của catalogue</h2>
      <p>Đối chiếu {specs[0].count} mẫu thiết bị. Mỗi dòng áp dụng thêm một điều kiện.</p>
      {specs.map(({ label, count }) => <div className="match" key={label}>
        <div className="between"><span>{label}</span><b>{count}/{specs[0].count}</b></div>
        <div className="track"><div style={{ width: count / specs[0].count * 100 + '%' }} /></div>
      </div>)}
      <div className="warning"><TriangleAlert /> Còn {last.count} mẫu sau điều kiện “{last.label}”. Cần xác minh lý do kỹ thuật với bên mời thầu.</div>
    </section>
    <section className="card pad">
      <h2>Yêu cầu làm rõ</h2>
      <p>Kiểm tra nội dung và chỉnh sửa trước khi tải bản nháp.</p>
      <textarea rows={8} aria-label="Bản nháp yêu cầu làm rõ" value={question} onChange={e => setQuestion(e.target.value)} />
      <button className="primary" disabled={!question.trim()} onClick={() => download('yeu-cau-lam-ro.txt', question)}><Download />Tải bản nháp</button>
    </section>
  </div>
}

export function Audit({ target, fixed, onChange, onInspect, onOpenCite }: AuditProps) {
  const { data, source, uploadedPdf, uploadedDraftPdf, attachDraftPdf, tech2 } = useTender()
  const { findings } = data
  const draftFileInput = useRef<HTMLInputElement>(null)
  const [draftBusy, setDraftBusy] = useState('')
  const [draftError, setDraftError] = useState('')

  async function runInlineDraftCompare(bytes: ArrayBuffer, fileName: string, existingUrl?: string) {
    setDraftError('')
    setDraftBusy(`Đang đối chiếu ${fileName}…`)
    try {
      const { compareDraftPdfBytes } = await import('./pdfScanner')
      const res = await compareDraftPdfBytes(data, bytes, fileName, {
        existingUrl,
        onProgress: ev => setDraftBusy(ev.detail),
      })
      attachDraftPdf(res.tender, {
        url: res.pdfUrl,
        fileName: res.fileName,
        isObjectUrl: res.isObjectUrl,
        stats: res.stats,
      })
    } catch (e) {
      setDraftError(e instanceof Error ? e.message : 'Không đối chiếu được file E-HSDT')
    } finally {
      setDraftBusy('')
    }
  }
  const [filter, setFilter] = useState<Filter>(target === 'passed' ? 'pass' : 'all')
  const linked = findings.find(f => f.id === target)
  const [selected, setSelected] = useState(linked?.id ?? findings[0].id)
  const [search, setSearch] = useState('')
  const [xray, setXray] = useState(target === 'xray')
  const [mobileDetail, setMobileDetail] = useState(!!linked && window.matchMedia('(max-width: 960px)').matches)
  const status = (f: Finding) => fixed.includes(f.id) ? 'pass' : f.status
  const count = (key: Status) => findings.filter(f => status(f) === key).length
  const ratio = count('pass') / findings.length * 100
  const items = findings.filter(f =>
    (filter === 'all' || filter === status(f)) &&
    [f.id, f.title, f.group].join(' ').toLowerCase().includes(search.trim().toLowerCase())
  )
  const active = items.find(f => f.id === selected) ?? items[0]
  const corpus = tech2.audit.ehsmt_corpus_audit
  const worked = corpus.worked_example
  const workedPdf = tenderPage(worked.source_file, worked.page_number)
  useEffect(() => onInspect(xray ? '' : active?.id ?? ''), [active?.id, onInspect, xray])
  function selectFilter(key: Filter) {
    setFilter(key === filter ? 'all' : key)
    setSearch('')
    setXray(false)
  }
  function updateFinding() {
    onChange(fixed.includes(active.id) ? fixed.filter(id => id !== active.id) : [...fixed, active.id])
    setSelected(active.id)
    setFilter('all')
    setMobileDetail(false)
  }
  const awaitingDraft = source === 'pdf' && !uploadedDraftPdf && count('pass') === 0 && count('fail') === 0
  return <>
    <div className="metrics">
      <motion.button layoutId="audit-kpi" className="metric overview" title="Xem tất cả tiêu chí" aria-pressed={filter === 'all' && !xray} onClick={() => selectFilter('all')}>
        <div className="between">
          <strong>{awaitingDraft ? `${findings.length}/${findings.length}` : `${Math.round(ratio)}%`}</strong>
          <span>{awaitingDraft ? 'Đã trích xuất · chờ đối chiếu' : `Đạt ${count('pass')}/${findings.length} tiêu chí`}</span>
        </div>
        <div className="segments" aria-hidden="true">{metrics.map(({ key }) =>
          Array.from({ length: count(key) }, (_, i) => <i key={key + i} className={key} />)
        )}</div>
      </motion.button>
      {metrics.map(({ key, icon: Icon, label }) =>
        <button key={key} className={'metric ' + key} aria-pressed={filter === key && !xray} onClick={() => selectFilter(key)}>
          <div><span>{label}</span><strong key={count(key)}>{count(key)}</strong></div>
          <i aria-hidden="true">
            <svg className="dial" viewBox="0 0 44 44">
              <circle cx="22" cy="22" r="19" />
              <circle cx="22" cy="22" r="19" pathLength="100" strokeDasharray="100"
                strokeDashoffset={100 - count(key) / findings.length * 100} />
            </svg>
            <Icon />
          </i>
        </button>)}
    </div>
    <div className="tabs">
      <button aria-pressed={!xray} onClick={() => setXray(false)}><ListChecks />Ma trận đối chiếu</button>
      <button aria-pressed={xray} onClick={() => setXray(true)}><ScanLine />Spec X-Ray</button>
    </div>
    {source === 'pdf' && uploadedPdf && <div className={'scanBanner ' + (uploadedPdf.stats.scanPages > 0 ? 'hasScan' : 'doneScan')}>
      <div>
        <b><Check size={15} /> {uploadedDraftPdf ? 'Đã đối chiếu 2 PDF' : 'Đã quét xong'} · {uploadedPdf.fileName}{uploadedDraftPdf ? ` ↔ ${uploadedDraftPdf.fileName}` : ''}</b>
        <span>
          {uploadedDraftPdf
            ? <>
              <b>{uploadedDraftPdf.stats.passed}</b> Đạt · <b>{uploadedDraftPdf.stats.failed}</b> Không đạt · <b>{uploadedDraftPdf.stats.review}</b> Cần kiểm tra
              {' · '}Hoàn tất trong <b>{(uploadedDraftPdf.stats.elapsedMs / 1000).toFixed(1).replace('.', ',')} giây</b>
            </>
            : <>
              {uploadedPdf.stats.totalPages} trang ({uploadedPdf.stats.textPages} text · {uploadedPdf.stats.scanPages} scan)
              {' · '}Tách <b>{uploadedPdf.stats.extractedCount}</b> tiêu chí · <b>100% có số trang gốc</b>
              {' · '}Hoàn tất trong <b>{(uploadedPdf.stats.elapsedMs / 1000).toFixed(1).replace('.', ',')} giây</b>
            </>}
        </span>
      </div>
      <div className="scanBannerActions">
        <small className="scanHint">
          {draftBusy || (uploadedDraftPdf
            ? 'Bấm thẻ E-HSMT hoặc E-HSDT ở khung phải để mở song song đúng trang PDF gốc.'
            : 'Tải thêm E-HSDT / Catalogue (.pdf) để tự động chấm Đạt / Không đạt, hoặc bấm từng thẻ để xem PDF gốc.')}
        </small>
        <div className="scanBtns">
          <input
            ref={draftFileInput}
            type="file"
            accept=".pdf,application/pdf"
            hidden
            onChange={e => {
              const file = e.target.files?.[0]
              e.target.value = ''
              if (!file) return
              if (file.size > 15 * 1024 * 1024) { setDraftError('File E-HSDT vượt giới hạn 15 MB'); return }
              void file.arrayBuffer().then(bytes => runInlineDraftCompare(bytes, file.name))
            }}
          />
          <button type="button" className="slotQuickBtn" disabled={!!draftBusy} onClick={() => draftFileInput.current?.click()}>
            <FileUp size={13} /> {uploadedDraftPdf ? 'Đổi file E-HSDT (.pdf)' : 'Tải E-HSDT / Catalogue (.pdf)'}
          </button>
          {!uploadedDraftPdf && <button
            type="button"
            className="slotQuickBtn"
            disabled={!!draftBusy}
            onClick={() => {
              setDraftBusy('Đang nạp E-HSDT giả lập…')
              void fetch(demoHsdtPdfUrl).then(r => r.arrayBuffer()).then(bytes => runInlineDraftCompare(bytes, demoHsdtFileName, demoHsdtPdfUrl))
            }}
          >
            <Files size={13} /> Đối chiếu E-HSDT giả lập mẫu
          </button>}
        </div>
      </div>
      {draftError && <small className="scanWarn"><TriangleAlert size={14} /> {draftError}</small>}
      {uploadedPdf.stats.scanPages > 0 && <small className="scanWarn">
        <TriangleAlert size={14} /> Có {uploadedPdf.stats.scanPages} trang scan — đã gắn cờ <code>OCR-01</code> chờ VNPT SmartReader, không tự suy đoán.
      </small>}
    </div>}
    {xray ? (source === 'sample' ? <Suspense fallback={<p>Đang mở Spec X-Ray…</p>}><Tech1Xray /></Suspense> : <Xray />) : <>
      <div className="split audit">
        <section className="card matrix">
          <div className="between tableTop">
            <h2>Danh sách tiêu chí <span>{items.length}</span></h2>
            <div className="search"><Search /><input type="search" placeholder="Tìm kiếm…" aria-label="Tìm tiêu chí" value={search} onChange={e => setSearch(e.target.value)} /></div>
          </div>
          <div className="columns tableHead"><span>Tiêu chí</span><span>Nhóm</span><span>Trạng thái</span><span /></div>
          {items.map(f => <button key={f.id} className="columns line" aria-pressed={active?.id === f.id} onClick={() => {
            setSelected(f.id)
            setMobileDetail(window.matchMedia('(max-width: 960px)').matches)
          }}>
            <span>{f.title}<small>{f.id} · Trang {f.page_number}</small></span>
            <span>{f.group}</span><Badge status={status(f)} /><ChevronRight />
          </button>)}
          {!items.length && <div className="empty"><FileSearch />Không tìm thấy tiêu chí
            <button className="textLink" onClick={() => selectFilter('all')}>Xóa bộ lọc</button></div>}
        </section>
        {active && <section className="card detail" aria-label="Chi tiết đối chiếu">
          {!mobileDetail && <Evidence key={active.id} item={active} done={fixed.includes(active.id)} toggle={updateFinding} onOpenCite={onOpenCite} />}
        </section>}
        {active && mobileDetail && <Dialog title="Chi tiết đối chiếu" close={() => setMobileDetail(false)}>
          <Evidence key={active.id} item={active} done={fixed.includes(active.id)} toggle={updateFinding} onOpenCite={onOpenCite} />
        </Dialog>}
      </div>
      {source === 'sample' && <details className="card pad auditCorpus">
        <summary>Đối chiếu {corpus.total_sample_rows} dòng E-HSMT thật ({corpus.rule_ready_rows} sẵn sàng · {corpus.manual_review_rows} rà tay)</summary>
        <p className="caption">{corpus.note}</p>
        <div className="corpusGrid">
          <div><small>Có số trang gốc</small><b>{corpus.rows_with_page_number}/{corpus.total_sample_rows} ({corpus.rows_with_page_number_pct}%)</b></div>
          <div><small>Sẵn sàng kiểm rule</small><b>{corpus.rule_ready_rows} dòng (thiếu bản nháp)</b></div>
          <div><small>Cần rà thủ công</small><b>{corpus.manual_review_rows} dòng</b></div>
          <div><small>Phân loại rà tay</small><span>{corpus.manual_review_breakdown.no_numeric_constraint} thiếu số · {corpus.manual_review_breakdown.operator_not_supported} toán tử lạ · {corpus.manual_review_breakdown.unit_not_supported} đơn vị lạ</span></div>
        </div>
        <div className="detailTableWrap">
          <table className="detailTable">
            <thead><tr><th>Gói e-GP</th><th>Tổng dòng mẫu</th><th>Sẵn sàng rule</th><th>Cần rà tay</th></tr></thead>
            <tbody>
              {Object.entries(corpus.per_package).map(([pkg, stats]) => (
                <tr key={pkg}><td><b>{pkg}</b></td><td>{stats.rows}</td><td>{stats.rule_ready}</td><td>{stats.manual_review}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="workedBox">
          <div className="between">
            <b>Ví dụ kiểm rule trên E-HSMT thật · {worked.package_id} (tr.{worked.page_number})</b>
            {workedPdf && <a className="textLink" href={workedPdf} target="_blank" rel="noreferrer">Mở PDF tr.{worked.page_number} <ArrowUpRight /></a>}
          </div>
          <p>“{worked.requirement_text}” → điều kiện <code>{worked.constraint.operator} {worked.constraint.value} {worked.constraint.unit}</code>.</p>
          <p>Thiếu bản nháp: <Badge status="review" /> · Bản nháp 8 cổng: <Badge status="pass" /> · Bản nháp 7 cổng: <Badge status="fail" /></p>
        </div>
      </details>}
      {source === 'sample' && <p className="quietFoot">{tech2.audit.compliance_disclaimer}</p>}
    </>}
  </>
}
