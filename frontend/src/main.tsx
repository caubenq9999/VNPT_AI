import { lazy, Suspense, useMemo, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Bell, CalendarClock, ChartNoAxesCombined, ChevronRight, CircleHelp, ClipboardCheck, Download,
  FileSpreadsheet, Files, FileText, FileUp, LayoutGrid, Search, Menu, Pause, Play, Newspaper,
  RotateCcw, Scale, ShieldCheck, SlidersHorizontal, X,
} from 'lucide-react'
import { benchmark } from './tech1Data'
import { CiteViewer } from './CiteViewer'
import {
  fetchLiveMonteCarlo,
  runTech2Scenario,
  vndToMillion,
  type McMode,
  type McScenarioResult,
} from './tech2Data'
import { money2, priceCurve, simulation } from './data'
import { Liquid } from './Liquid'
import { Audit } from './Audit'
import {
  Pricing,
  Simulation,
  Digest,
  type AuditLogEntry,
  type DecisionRecord,
  type StrategyTierResult,
} from './Strategy'
import { Dialog, download } from './ui'
import '@fontsource-variable/plus-jakarta-sans'
import { LayoutGroup, MotionConfig } from 'framer-motion'
import { SESSION_KEY, TenderProvider, formatDeadline, useTender } from './TenderData'
import { Copilot } from './Copilot'
import StartWorkspace from './StartWorkspace'
const ImportTender = lazy(() => import('./ImportTender'))
import './style.css'
import './studio.css'

const Overview = lazy(() => import('./Overview'))

const pages = {
  overview: { label: 'Tổng quan', icon: LayoutGrid },
  audit: { label: 'Kiểm tra hồ sơ', icon: ClipboardCheck },
  cost: { label: 'Tối ưu giá', icon: SlidersHorizontal },
  simulation: { label: 'Mô phỏng cạnh tranh', icon: ChartNoAxesCombined },
  digest: { label: 'Bản tin & quyết định', icon: Newspaper },
}
type Page = keyof typeof pages
type Panel = 'reset' | 'help' | 'transparency' | 'requirements' | 'proposal' | 'catalog'
const documents = [
  { key: 'requirements', title: 'Hồ sơ mời thầu', icon: FileText },
  { key: 'proposal', title: 'Hồ sơ dự thầu', icon: FileSpreadsheet },
  { key: 'catalog', title: 'Catalogue thiết bị', icon: Files },
] as const
const panelNames = {
  reset: 'Phiên mới / Đặt lại',
  help: 'Hướng dẫn sử dụng',
  transparency: 'Minh bạch AI & Giấy phép',
  requirements: 'Hồ sơ mời thầu · Trích đoạn',
  proposal: 'Hồ sơ dự thầu · Bản nháp',
  catalog: 'Catalogue thiết bị',
}

const openSourceLicenses = [
  { name: 'React 19', license: 'MIT', role: 'Giao diện thành phần' },
  { name: 'Vite 8', license: 'MIT', role: 'Build & bundle worker tĩnh' },
  { name: 'TypeScript', license: 'Apache-2.0', role: 'Kiểm kiểu tĩnh' },
  { name: 'Tailwind CSS 4', license: 'MIT', role: 'Hệ thống tiện ích CSS' },
  { name: 'Recharts 3', license: 'MIT', role: 'Biểu đồ phân tích giá & xác suất' },
  { name: 'Framer Motion', license: 'MIT', role: 'Chuyển động tôn trọng prefers-reduced-motion' },
  { name: 'Lucide React', license: 'ISC', role: 'Bộ biểu tượng UI' },
  { name: 'Zod 4', license: 'MIT', role: 'Kiểm tra schema JSON & kết quả quét PDF' },
  { name: 'PDF.js (pdfjs-dist)', license: 'Apache-2.0', role: 'Trích xuất text & Smart Page Router trên trình duyệt' },
]

function formatGmt7Now() {
  return new Intl.DateTimeFormat('vi-VN', {
    dateStyle: 'short',
    timeStyle: 'medium',
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(new Date())
}

interface PersistedSession {
  active?: boolean
  fixed: string[]
  tier: number
  optimized: boolean
  count: number
  shift: number
  mcMode: McMode
  read: string[]
  decisionRecord: DecisionRecord | null
  auditLog: AuditLogEntry[]
}

function loadSampleSession(): Partial<PersistedSession> {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as Partial<PersistedSession>
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function createInitialLog(source: 'sample' | 'file' | 'pdf', projectId: string, detailText: string): AuditLogEntry {
  return {
    id: `log-${Date.now()}-init`,
    time: formatGmt7Now(),
    actor: 'Hệ thống',
    action: source === 'pdf' ? 'Quét PDF E-HSMT' : source === 'file' ? 'Nhập JSON gói thầu' : 'Khởi tạo phiên mẫu',
    detail: `${projectId} · ${detailText}`,
  }
}

function Workspace() {
  const { data, source, sessionActive, uploadedPdf, uploadedDraftPdf, tech2, resetToBlank } = useTender()
  const { project, findings, costs, pricing_tiers: tiers, market, updates } = data
  const initialSession = useMemo(() => (sessionActive && source === 'sample' ? loadSampleSession() : {}), [sessionActive, source])

  const [importing, setImporting] = useState(false)
  const [emailOpen, setEmailOpen] = useState(false)
  const [inspected, setInspected] = useState('')

  const [route, setRoute] = useState(location.hash)
  const [key, target] = route.slice(1).split('/')
  const page = Object.hasOwn(pages, key) ? key as Page : 'overview'
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [collapsed, setCollapsed] = useState(false)
  const [query, setQuery] = useState('')
  const matches = (text: string) => text.toLowerCase().includes(query.toLowerCase().trim())
  const links = Object.entries(pages).filter(([, item]) => matches(item.label))
  const docs = documents.filter(doc => matches(doc.title) && (source === 'sample' || doc.key !== 'catalog'))
  const [menu, setMenu] = useState(false)
  const [panel, setPanel] = useState<Panel | null>(null)
  const [citeTarget, setCiteTarget] = useState<string | undefined>(undefined)

  const [fixed, setFixed] = useState<string[]>(() => Array.isArray(initialSession.fixed) ? initialSession.fixed : [])
  const [tier, setTier] = useState(() => {
    const val = initialSession.tier
    return typeof val === 'number' && val >= 0 && val < tiers.length ? val : 1
  })
  const [optimized, setOptimized] = useState(() => typeof initialSession.optimized === 'boolean' ? initialSession.optimized : true)
  const [count, setCount] = useState(() => (initialSession.count === 1000 || initialSession.count === 5000 || initialSession.count === 10000) ? initialSession.count : 10000)
  const [shift, setShift] = useState(() => typeof initialSession.shift === 'number' && initialSession.shift >= -4 && initialSession.shift <= 4 ? initialSession.shift : 0)
  const [mcMode, setMcMode] = useState<McMode>(() => initialSession.mcMode === 'demo' ? 'demo' : 'egp')
  const [liveMc, setLiveMc] = useState<{ reqKey: string, scenario: McScenarioResult } | null>(null)
  const [read, setRead] = useState<string[]>(() => Array.isArray(initialSession.read) ? initialSession.read : [])
  const [decisionRecord, setDecisionRecord] = useState<DecisionRecord | null>(() => {
    const rec = initialSession.decisionRecord
    return rec && (rec.choice === 'Go' || rec.choice === 'No-Go') && typeof rec.actor === 'string' ? rec : null
  })
  const [auditLog, setAuditLog] = useState<AuditLogEntry[]>(() => {
    if (Array.isArray(initialSession.auditLog) && initialSession.auditLog.length > 0) return initialSession.auditLog
    const detail = source === 'pdf' && uploadedPdf
      ? uploadedDraftPdf
        ? `Đối chiếu ${uploadedPdf.fileName} ↔ ${uploadedDraftPdf.fileName}: ${uploadedDraftPdf.stats.passed} Đạt · ${uploadedDraftPdf.stats.failed} Không đạt · ${uploadedDraftPdf.stats.review} Cần kiểm tra.`
        : `Smart Page Router quét ${uploadedPdf.stats.totalPages} trang (${uploadedPdf.stats.textPages} text, ${uploadedPdf.stats.scanPages} scan) — tách ${uploadedPdf.stats.extractedCount} tiêu chí.`
      : source === 'file'
        ? `Nạp dữ liệu JSON (${findings.length} tiêu chí).`
        : 'Nạp bộ dữ liệu minh họa BT-2026-018 tích hợp đầu ra Tech #1 & Tech #2 v1.1.'
    return [createInitialLog(source, project.id, detail)]
  })

  function pushLog(action: string, detail: string, actor = 'Người dùng phiên') {
    setAuditLog(prev => [{
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      time: formatGmt7Now(),
      actor,
      action,
      detail,
    }, ...prev].slice(0, 60))
  }

  useEffect(() => {
    if (!sessionActive || source !== 'sample') return
    try {
      const payload: PersistedSession = {
        active: true, fixed, tier, optimized, count, shift, mcMode, read, decisionRecord, auditLog,
      }
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(payload))
    } catch {
      // Ignore storage quota or private mode restrictions.
    }
  }, [sessionActive, source, fixed, tier, optimized, count, shift, mcMode, read, decisionRecord, auditLog])

  const unread = Math.max(0, updates.length - read.length)
  const remaining = findings.filter(f => f.status !== 'pass' && !fixed.includes(f.id))
  const baseline = costs.reduce((sum, c) => sum + c.baseline, 0)
  const reduced = costs.reduce((sum, c) => sum + c.optimized, 0)
  const cost = optimized ? reduced : baseline
  const selected = tiers[tier] ?? tiers[0]

  const tierCostVnd = (t: typeof tiers[number]) => {
    if (source === 'sample') {
      if (optimized && t.cost_optimized_vnd) return t.cost_optimized_vnd
      if (!optimized && t.cost_baseline_vnd) return t.cost_baseline_vnd
    }
    return Math.round((cost + t.extra) * 1_000_000)
  }
  const activeCostVnd = tierCostVnd(selected)
  const mcReqKey = `${source}|${count}|${shift}|${activeCostVnd}|${mcMode}`

  const localMcScenario = useMemo(() => {
    if (source !== 'sample') return null
    return runTech2Scenario({
      nTrials: count,
      shift,
      costVnd: activeCostVnd,
      mode: mcMode,
      pareto: tech2.pareto,
      benchmarkData: benchmark,
      mcFixture: tech2.montecarlo,
    })
  }, [source, count, shift, activeCostVnd, mcMode, tech2.pareto, tech2.montecarlo])

  useEffect(() => {
    if (source !== 'sample' || tech2.apiStatus !== 'live-api') return
    const controller = new AbortController()
    let active = true
    void (async () => {
      try {
        const scenario = await fetchLiveMonteCarlo({
          nTrials: count,
          shift,
          costVnd: activeCostVnd,
          mode: mcMode,
        }, controller.signal)
        if (active) setLiveMc({ reqKey: mcReqKey, scenario })
      } catch {
        // Fallback silently to local exact Tech #2 calculation when request is aborted or fails.
      }
    })()
    return () => {
      active = false
      controller.abort()
    }
  }, [source, tech2.apiStatus, count, shift, activeCostVnd, mcMode, mcReqKey])

  const mcScenario = source === 'sample'
    ? (liveMc?.reqKey === mcReqKey ? liveMc.scenario : localMcScenario)
    : null

  const fileEvaluate = useMemo(
    () => (source !== 'sample' ? simulation(count, shift, project.budget, market) : null),
    [source, count, shift, project.budget, market],
  )

  const results: StrategyTierResult[] = useMemo(() => {
    if (source === 'sample' && mcScenario) {
      return tiers.map((t, idx) => {
        const mcTier = mcScenario.tiers.find(item => item.tier_id === t.id) ?? mcScenario.tiers[idx]
        const tierCost = vndToMillion(optimized
          ? (mcTier?.cost_optimized_vnd ?? t.cost_optimized_vnd ?? Math.round((cost + t.extra) * 1_000_000))
          : (mcTier?.cost_baseline_vnd ?? t.cost_baseline_vnd ?? Math.round((cost + t.extra) * 1_000_000)))
        const win = mcTier ? mcTier.win_prob_pct : 0
        const profit = mcTier
          ? vndToMillion(optimized ? mcTier.expected_profit_optimized_vnd : mcTier.expected_profit_baseline_vnd)
          : 0
        return { ...t, tierCost, win, profit }
      })
    }
    const evaluate = fileEvaluate!
    return tiers.map(t => {
      const tierCost = cost + t.extra
      const res = evaluate(t.price, tierCost)
      return { ...t, tierCost, win: res.win, profit: res.profit }
    })
  }, [source, mcScenario, tiers, optimized, cost, fileEvaluate])

  const curvePoints = useMemo(() => {
    if (source === 'sample' && mcScenario) {
      return mcScenario.price_curve.map(p => ({
        price: vndToMillion(p.bid_price_vnd),
        win: p.win_prob_pct,
        profit: vndToMillion(p.expected_profit_vnd),
      }))
    }
    return priceCurve(fileEvaluate!, cost + selected.extra, tiers.map(t => t.price))
  }, [source, mcScenario, fileEvaluate, cost, selected.extra, tiers])

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updateMotion = () => setPaused(motion.matches)
    motion.addEventListener('change', updateMotion)
    const navigate = () => {
      setRoute(location.hash)
      setQuery('')
      setMenu(false)
      setPanel(null)
      window.scrollTo(0, 0)
    }
    const escape = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenu(false) }
    window.addEventListener('hashchange', navigate)
    window.addEventListener('keydown', escape)
    return () => {
      motion.removeEventListener('change', updateMotion)
      window.removeEventListener('hashchange', navigate)
      window.removeEventListener('keydown', escape)
    }
  }, [])
  useEffect(() => {
    document.title = (sessionActive ? pages[page].label : 'Bắt đầu phiên mới') + ' · BidTrap Hunter'
  }, [sessionActive, page])

  function invalidate(reason: string) {
    if (decisionRecord) {
      pushLog('Tự hủy quyết định cũ', `${decisionRecord.choice} trước đó bị mở lại do: ${reason}`, 'Hệ thống (Điều 16)')
    }
    setDecisionRecord(null)
  }

  function handleFindingsChange(items: string[]) {
    const added = items.find(id => !fixed.includes(id))
    const removed = fixed.find(id => !items.includes(id))
    if (added) {
      const f = findings.find(item => item.id === added)
      pushLog('Xác nhận tiêu chí', `Đánh dấu đã xử lý ${added}${f ? ` (${f.title} · tr.${f.page_number})` : ''}.`)
    } else if (removed) {
      const f = findings.find(item => item.id === removed)
      pushLog('Hoàn tác xác nhận', `Mở lại tiêu chí ${removed}${f ? ` (${f.title})` : ''}.`)
    }
    setFixed(items)
    invalidate('cập nhật trạng thái kiểm tra hồ sơ')
  }

  function handleDecision(record: DecisionRecord | null) {
    if (record) {
      pushLog(
        `Phê duyệt ${record.choice}`,
        `Phương án ${selected.name} (${selected.price} tr)${record.note ? ` — “${record.note}”` : ''}.`,
        record.actor,
      )
    } else if (decisionRecord) {
      pushLog('Mở lại quyết định', `Chuyển ${decisionRecord.choice} về trạng thái Chờ duyệt để rà soát lại.`)
    }
    setDecisionRecord(record)
  }

  const strategy = {
    tier, cost, results,
    choose: (index: number) => {
      if (index !== tier) {
        const nextName = tiers[index]?.name ?? String(index)
        pushLog('Đổi phương án giá', `Chuyển từ ${selected.name} sang ${nextName} (${tiers[index]?.price ?? ''} tr).`)
        invalidate(`đổi phương án sang ${nextName}`)
      }
      setTier(index)
    },
  }

  const sourceBadge = !sessionActive
    ? 'Sẵn sàng quét'
    : source === 'pdf'
      ? (uploadedDraftPdf ? 'Đối chiếu 2 PDF' : 'Quét E-HSMT PDF')
      : source === 'file'
        ? 'JSON đã nhập'
        : tech2.apiStatus === 'live-api'
          ? `API v1.1 · ${tech2.apiDataMode}`
          : 'Online · Dữ liệu v1.1'

  function exportReport() {
    const rows = [
      ['Gói thầu', project.id, project.title, sourceBadge],
      ['Mã', 'Tiêu chí', 'Trang mời thầu', 'Yêu cầu', 'Tài liệu', 'Trang', 'Dữ liệu ban đầu', 'Kết quả', 'Sau xác nhận'],
      ...findings.map(f => [
        f.id, f.title, f.page_number, f.requirement, f.source, f.draftPage, f.value,
        fixed.includes(f.id) ? 'Đã xác nhận' : f.status === 'pass' ? 'Đạt' : f.reason,
        fixed.includes(f.id) ? (f.correction ?? '') : '',
      ]),
      [],
      ['Phương án', 'Giá chào (triệu)', 'Giá vốn (triệu)', 'Thắng mô phỏng (%)', 'Lãi kỳ vọng (triệu)'],
      ...results.map(t => [t.name, t.price, t.tierCost, money2(t.win), money2(t.profit)]),
      ['Chế độ mô phỏng', source === 'sample' ? (mcMode === 'egp' ? 'e-GP (8 gói đa nhà thầu)' : 'Mẫu demo (6%, 1 đối thủ)') : 'Phiên nhập trực tiếp (tham chiếu e-GP)', 'Seed', source === 'sample' ? mcScenario?.seed ?? 174 : 174],
      ['Số kịch bản', count, 'Điều chỉnh mức giảm (điểm %)', shift],
      ['Đang chọn', selected.name, 'Quyết định', decisionRecord ? decisionRecord.choice : 'Chờ duyệt'],
      ['Người phê duyệt', decisionRecord?.actor ?? '', 'Thời điểm duyệt (GMT+7)', decisionRecord?.timestamp ?? '', 'Ghi chú', decisionRecord?.note ?? ''],
      [],
      ['NHẬT KÝ PHÊ DUYỆT (HUMAN-IN-THE-LOOP)', 'Thời gian (GMT+7)', 'Người thực hiện', 'Hành động', 'Chi tiết'],
      ...auditLog.map(entry => [entry.id, entry.time, entry.actor, entry.action, entry.detail]),
    ]
    download(project.id + '.csv', rows.map(row =>
      row.map(value => '"' + String(value).replaceAll('"', '""') + '"').join(',')
    ).join('\r\n'), 'text/csv')
  }

  const agentFinding = (page === 'audit' && findings.find(f => f.id === inspected)) || remaining.find(f => f.status === 'fail') || remaining[0]
  return <MotionConfig reducedMotion={paused ? 'always' : 'user'} transition={{ type: 'spring', stiffness: 380, damping: 30 }}><LayoutGroup><div className={collapsed ? 'shell compact' : 'shell'} data-paused={paused}>
    {menu && <button className="scrim" onClick={() => setMenu(false)} aria-label="Đóng điều hướng" />}
    <aside className={'sidebar' + (menu ? ' open' : '')}>
      <a className="brand" href="#overview" onClick={() => setMenu(false)}>
        <ShieldCheck />
        <span>BidTrap <b>Hunter</b></span>
      </a>
      <button className="mobile closeNav" aria-label="Đóng menu" onClick={() => setMenu(false)}><X /></button>
      <label className="navSearch"><Search />
        <input type="search" placeholder="Tìm trong menu…" aria-label="Tìm trong menu" value={query} onChange={e => setQuery(e.target.value)} />
      </label>
      <nav aria-label="Điều hướng">
        {sessionActive ? <>
          {!links.length && !docs.length && <p>Không tìm thấy mục phù hợp.</p>}
          {links.length > 0 && <h2>Không gian làm việc</h2>}
          {links.map(([id, item]) =>
            <a key={id} href={'#' + id} aria-current={page === id ? 'page' : undefined} onClick={() => { setMenu(false); setQuery('') }}>
              <item.icon />{item.label}
            </a>
          )}
          {docs.length > 0 && <h2>Tài liệu gói thầu</h2>}
          {docs.map(doc =>
            <button key={doc.key} onClick={() => { setMenu(false); setCiteTarget(undefined); setPanel(doc.key); setQuery('') }}>
              <doc.icon className={doc.key} />{doc.title}<ChevronRight className="trailing" />
            </button>
          )}
        </> : <>
          <h2>Phiên rà soát</h2>
          <p className="sidebarHint">Chưa mở gói thầu — chọn tài liệu ở khung chính để bắt đầu phân tích.</p>
        </>}
      </nav>
      <div className="sidebarBottom">
        <button onClick={() => { setPanel('transparency'); setMenu(false) }}><Scale />Minh bạch AI</button>
        <button onClick={() => { setPanel('help'); setMenu(false) }}><CircleHelp />Hướng dẫn</button>
        {sessionActive && <button onClick={() => { setPanel('reset'); setMenu(false) }}><RotateCcw />Phiên mới / Đặt lại</button>}
        <div className="profile"><span className="avatar">AP</span><div>Công ty An Phát<small>Nhóm đấu thầu</small></div></div>
      </div>
    </aside>
    <div className="workspace">
      <header>
        <button className="fold" aria-expanded={!collapsed} aria-label={collapsed ? 'Mở rộng menu' : 'Thu gọn menu'} onClick={() => setCollapsed(!collapsed)}><ChevronRight /></button>
        <button className="mobile" aria-label="Mở điều hướng" onClick={() => setMenu(true)}><Menu /></button>
        <div className="crumbs"><span>Gói thầu</span><span>/</span> <b>{sessionActive ? project.id : 'Chưa chọn gói'}</b></div>
        <div className="tools">
          {sessionActive && <span className="deadline"><CalendarClock />Đóng thầu {formatDeadline(project.deadline)}</span>}
          {sessionActive && <button className="importTrigger" title="Quét PDF E-HSMT hoặc nhập JSON" aria-label="Quét PDF E-HSMT hoặc nhập JSON" onClick={() => setImporting(true)}><FileUp /><span>Quét PDF / JSON</span></button>}
          <span className="sample">{sourceBadge}</span>
          <button className="motion icon" onClick={() => setPaused(!paused)}
            title={paused ? 'Bật chuyển động' : 'Tạm dừng chuyển động'} aria-label={paused ? 'Bật chuyển động' : 'Tạm dừng chuyển động'}>
            {paused ? <Play /> : <Pause />}
          </button>
          {sessionActive && <a className="bell" href="#digest" aria-label={'Mở bản tin, ' + unread + ' tin chưa đọc'}><Bell />{unread > 0 && <i />}</a>}
        </div>
      </header>
      <main>
        {!sessionActive ? <StartWorkspace paused={paused} /> : <>
          <div className="pageTitle">
            <Liquid paused={paused} />
            <div className="pageCopy"><h1>{pages[page].label}</h1><p>{project.title}</p></div>
            <div className="pageActions">
              <button className="secondary" aria-label="Xuất báo cáo" onClick={exportReport}><Download /><span>Xuất báo cáo</span></button>
              {page === 'overview' && <a href="#audit" className="primary">Kiểm tra hồ sơ <ChevronRight /></a>}
            </div>
          </div>
          {page === 'overview' && <Suspense fallback={<p>Đang tải tổng quan…</p>}>
            <Overview {...strategy} remaining={remaining} count={count} curvePoints={curvePoints} mcMode={mcMode} />
          </Suspense>}
          {page === 'audit' && <Audit key={route} target={target} onInspect={setInspected} fixed={fixed}
            onChange={handleFindingsChange}
            onOpenCite={(mode, id) => { setCiteTarget(id); setPanel(mode) }} />}
          {page === 'cost' && <Pricing {...strategy} baseline={baseline} reduced={reduced} optimized={optimized}
            onOptimize={() => {
              const next = !optimized
              pushLog('Đổi bảng báo giá', `Chuyển sang ${next ? 'Báo giá B (tối ưu TCO)' : 'Báo giá A (gốc)'}.`)
              invalidate('thay đổi báo giá / TCO')
              setOptimized(next)
            }} />}
          {page === 'simulation' && <Simulation {...strategy} curvePoints={curvePoints} count={count} shift={shift} mcMode={mcMode} mcScenario={mcScenario}
            onCount={n => { setCount(n); invalidate(`đổi số lượt mô phỏng sang ${n.toLocaleString('vi-VN')}`) }}
            onShift={s => { setShift(s); invalidate(`dịch mức giảm giá ${s} điểm %`) }}
            onMcMode={m => { setMcMode(m); invalidate(`đổi chế độ mô phỏng sang ${m === 'egp' ? 'e-GP' : 'Mẫu'}`) }} />}
          {page === 'digest' && <Digest remaining={remaining} result={results[tier]} cost={results[tier].tierCost}
            preview={emailOpen} onPreview={setEmailOpen} decision={decisionRecord} onDecision={handleDecision}
            auditLog={auditLog} read={read} onRead={setRead} />}
        </>}
      </main>
    </div>
    {sessionActive && <Copilot screen={pages[page].label} finding={agentFinding || undefined} fixed={!!agentFinding && fixed.includes(agentFinding.id)} reduced={paused}
      results={results} choose={strategy.choose} openEmail={() => { location.hash = 'digest'; setEmailOpen(true) }} />}
    {importing && <Suspense fallback={<Dialog title="Quét PDF E-HSMT / Nhập JSON" close={() => setImporting(false)}>Đang tải…</Dialog>}><ImportTender close={() => setImporting(false)} /></Suspense>}
    {panel && (panel === 'requirements' || panel === 'proposal' || panel === 'catalog'
      ? <Dialog wide title="Trình xem trích dẫn & tài liệu" close={() => setPanel(null)}>
        <CiteViewer
          initialMode={panel}
          initialFindingId={citeTarget}
          fixed={fixed}
          onJumpAudit={id => { setPanel(null); location.hash = 'audit/' + id }}
          onClose={() => setPanel(null)}
        />
      </Dialog>
      : <Dialog wide={panel === 'transparency'} title={panelNames[panel]} close={() => setPanel(null)}>
        {panel === 'reset' && <>
          <p>Xóa toàn bộ xác nhận, lựa chọn giá, quyết định Go/No-Go và nhật ký phê duyệt trong phiên hiện tại, rồi quay về màn hình trống để tải hồ sơ mới?</p>
          <button className="primary" onClick={() => {
            location.hash = ''
            setPanel(null)
            resetToBlank()
          }}>Quay về màn hình trống</button>
        </>}
        {panel === 'help' && <>
          <p>Phiên bản online chạy độc lập 100% trên trình duyệt bằng bộ dữ liệu đã kiểm chứng schema <code>1.1</code> và công cụ quét PDF <b>PDF.js</b>. Khi chạy local cùng FastAPI (<code>127.0.0.1:8000</code>) hoặc cấu hình <code>VITE_API_BASE</code>, giao diện tự động nâng cấp lên dữ liệu API trực tiếp.</p>
          <ol>
            <li>Bấm <b>Quét PDF / JSON</b> để tải bất kỳ file E-HSMT <code>.pdf</code> nào (hoặc 1 chạm quét 3 file e-GP thật có sẵn) — Smart Page Router tách text gốc, gắn cờ trang scan và mở lại đúng số trang trong trình xem trích dẫn.</li>
            <li>Ở <b>Kiểm tra hồ sơ</b>, rà soát từng tiêu chí, mở đối chiếu trang PDF kiểu Overleaf và xác nhận thủ công.</li>
            <li>Ở <b>Tối ưu giá</b> và <b>Mô phỏng cạnh tranh</b>, chuyển đổi báo giá A/B, chế độ <code>e-GP</code> / <code>Mẫu</code>, số lượt 1.000–10.000 và độ nhạy mức giảm.</li>
            <li>Ở <b>Bản tin &amp; quyết định</b>, nhập tên người duyệt và ghi chú để lưu <b>Audit Trail</b> (xuất kèm CSV).</li>
          </ol>
        </>}
        {panel === 'transparency' && <div className="transparencyBody">
          <div className="transparencyGrid">
            <div className="transparencyCard">
              <h3>Tuân thủ &amp; 4 ràng buộc Đề 06 (GAPV)</h3>
              <ul>
                <li><b>Có nguồn trích dẫn:</b> Mọi tiêu chí giữ nguyên <code>page_number</code> gốc, mở thẳng đến trang PDF trong trình xem 2 cột.</li>
                <li><b>Đánh dấu chỗ không chắc:</b> Không tự kết luận Đạt khi thiếu E-HSDT (<code>missing_draft</code>) hoặc trên trang ảnh scan (<code>scan_needs_ocr</code>).</li>
                <li><b>Con người ra quyết định (Điều 16):</b> Không tự viết/nộp E-HSDT; mọi thay đổi hồ sơ, giá hoặc mô phỏng tự hủy quyết định Go/No-Go cũ.</li>
                <li><b>Bảo vệ dữ liệu (NĐ 13/2023, Luật BVDLCN 91/2025, Luật AI 134/2025):</b> File PDF tải lên xử lý hoàn toàn cục bộ trên trình duyệt, không gửi lên máy chủ ngoài.</li>
              </ul>
            </div>
            <div className="transparencyCard">
              <h3>Xử lý không chắc chắn &amp; Phân tách dữ liệu</h3>
              <ul>
                <li><b>Dữ liệu thật (e-GP):</b> 3 file PDF Chương V (<code>IB2600552382</code>, <code>IB2600615415</code>, <code>IB2600630190</code>) từ <code>muasamcong.mof.gov.vn</code>, 279 dòng kiểm rule và benchmark 16/8 gói CNTT.</li>
                <li><b>Dữ liệu minh họa:</b> Gói <code>BT-2026-018</code> (12 tiêu chí, BoQ 925→880 tr) tách bạch hoàn toàn khỏi gói công khai <code>IB2600615415-01</code>.</li>
                <li><b>Chênh bảng thông số Cisco:</b> Tr.9 ghi 375 W, tr.15 ghi 370 W → kiểm chứng dùng mức bảo thủ <b>370 W</b> và nhắc xác nhận hãng.</li>
                <li><b>Giới hạn mô hình thống kê:</b> Nhóm <code>camera_cctv</code> (1 nhà thầu) hiển thị rõ <i>thiếu dữ liệu đối thủ, không mô phỏng</i>; nhóm &lt; 5 gói dùng mức dự phòng <b>7,29%</b>.</li>
              </ul>
            </div>
          </div>
          <div className="transparencyCard">
            <h3>Thư viện mã nguồn mở &amp; Giấy phép (Frontend)</h3>
            <ul className="licenseList">
              {openSourceLicenses.map(item => (
                <li key={item.name}>
                  <b>{item.name}</b>
                  <span className="techBadge">{item.license}</span>
                  <small>{item.role}</small>
                </li>
              ))}
            </ul>
          </div>
        </div>}
      </Dialog>)}
  </div></LayoutGroup></MotionConfig>
}

function App() {
  const { version } = useTender()
  return <Workspace key={version} />
}

createRoot(document.getElementById('root')!).render(<TenderProvider><App /></TenderProvider>)
