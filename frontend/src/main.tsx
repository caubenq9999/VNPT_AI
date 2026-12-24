import { lazy, Suspense, useMemo, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Bell, CalendarClock, ChartNoAxesCombined, ChevronRight, CircleHelp, ClipboardCheck, Download,
  FileSpreadsheet, Files, FileText, LayoutGrid, Search, Menu, Pause, Play, Newspaper, RotateCcw,
  ShieldCheck, SlidersHorizontal, X, FileInput,
} from 'lucide-react'
import { benchmark, ciscoEvidence } from './tech1Data'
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
import { Pricing, Simulation, Digest, type StrategyTierResult } from './Strategy'
import { Dialog, download } from './ui'
import '@fontsource-variable/plus-jakarta-sans'
import { LayoutGroup, MotionConfig } from 'framer-motion'
import { TenderProvider, formatDeadline, useTender } from './TenderData'
import { Copilot } from './Copilot'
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
type Panel = 'reset' | 'help' | 'requirements' | 'proposal' | 'catalog'
const documents = [
  { key: 'requirements', title: 'Hồ sơ mời thầu', icon: FileText },
  { key: 'proposal', title: 'Hồ sơ dự thầu', icon: FileSpreadsheet },
  { key: 'catalog', title: 'Catalogue thiết bị', icon: Files },
] as const
const panelNames = {
  reset: 'Đặt lại bản mẫu',
  help: 'Hướng dẫn dùng bản mẫu',
  requirements: 'Hồ sơ mời thầu · Trích đoạn',
  proposal: 'Hồ sơ dự thầu · Bản nháp',
  catalog: 'Catalogue thiết bị',
}

function Workspace() {
  const { data, source, tech2 } = useTender()
  const { project, findings, costs, pricing_tiers: tiers, market, updates } = data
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
  const [fixed, setFixed] = useState<string[]>([])
  const [tier, setTier] = useState(1)
  const [optimized, setOptimized] = useState(true)
  const [count, setCount] = useState(10000)
  const [shift, setShift] = useState(0)
  const [mcMode, setMcMode] = useState<McMode>('egp')
  const [liveMc, setLiveMc] = useState<{ reqKey: string, scenario: McScenarioResult } | null>(null)
  const [read, setRead] = useState<string[]>([])
  const [decision, setDecision] = useState('')
  const unread = Math.max(0, updates.length - read.length)
  const remaining = findings.filter(f => f.status !== 'pass' && !fixed.includes(f.id))
  const baseline = costs.reduce((sum, c) => sum + c.baseline, 0)
  const reduced = costs.reduce((sum, c) => sum + c.optimized, 0)
  const cost = optimized ? reduced : baseline
  const selected = tiers[tier]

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
    () => (source === 'file' ? simulation(count, shift, project.budget, market) : null),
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
    document.title = pages[page].label + ' · BidTrap Hunter'
  }, [page])

  function invalidate() {
    setDecision('')
  }

  const strategy = {
    tier, cost, results,
    choose: (index: number) => {
      if (index !== tier) invalidate()
      setTier(index)
    },
  }

  const sourceBadge = source !== 'sample'
    ? 'JSON đã nhập'
    : tech2.apiStatus === 'live-api'
      ? `API v1.1 · ${tech2.apiDataMode}`
      : 'Mẫu T1+T2 v1.1'

  function exportReport() {
    const rows = [
      ['Gói thầu', project.id, project.title, sourceBadge],
      ['Mã', 'Tiêu chí', 'Trang mời thầu', 'Yêu cầu', 'Tài liệu', 'Trang', 'Dữ liệu ban đầu', 'Kết quả', 'Sau xác nhận'],
      ...findings.map(f => [
        f.id, f.title, f.page_number, f.requirement, f.source, f.draftPage, f.value,
        fixed.includes(f.id) ? 'Đã xác nhận' : f.status === 'pass' ? 'Đạt' : f.reason,
        fixed.includes(f.id) ? f.correction : '',
      ]),
      [],
      ['Phương án', 'Giá chào (triệu)', 'Giá vốn (triệu)', 'Thắng mô phỏng (%)', 'Lãi kỳ vọng (triệu)'],
      ...results.map(t => [t.name, t.price, t.tierCost, money2(t.win), money2(t.profit)]),
      ['Chế độ mô phỏng', source === 'sample' ? (mcMode === 'egp' ? 'e-GP (8 gói đa nhà thầu)' : 'Mẫu demo (6%, 1 đối thủ)') : 'JSON nhập tay', 'Seed', source === 'sample' ? mcScenario?.seed ?? 174 : 174],
      ['Số kịch bản', count, 'Điều chỉnh mức giảm (điểm %)', shift],
      ['Đang chọn', selected.name, 'Quyết định', decision || 'Chờ duyệt'],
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
        {!links.length && !docs.length && <p>Không tìm thấy mục phù hợp.</p>}
        {links.length > 0 && <h2>Không gian làm việc</h2>}
        {links.map(([id, item]) =>
          <a key={id} href={'#' + id} aria-current={page === id ? 'page' : undefined} onClick={() => { setMenu(false); setQuery('') }}>
            <item.icon />{item.label}
          </a>
        )}
        {docs.length > 0 && <h2>Tài liệu gói thầu</h2>}
        {docs.map(doc =>
          <button key={doc.key} onClick={() => { setMenu(false); setPanel(doc.key); setQuery('') }}>
            <doc.icon className={doc.key} />{doc.title}<ChevronRight className="trailing" />
          </button>
        )}
      </nav>
      <div className="sidebarBottom">
        <button onClick={() => { setPanel('help'); setMenu(false) }}><CircleHelp />Hướng dẫn</button>
        <button onClick={() => { setPanel('reset'); setMenu(false) }}><RotateCcw />Đặt lại bản mẫu</button>
        <div className="profile"><span className="avatar">AP</span><div>Công ty An Phát<small>Nhóm đấu thầu</small></div></div>
      </div>
    </aside>
    <div className="workspace">
      <header>
        <button className="fold" aria-expanded={!collapsed} aria-label={collapsed ? 'Mở rộng menu' : 'Thu gọn menu'} onClick={() => setCollapsed(!collapsed)}><ChevronRight /></button>
        <button className="mobile" aria-label="Mở điều hướng" onClick={() => setMenu(true)}><Menu /></button>
        <div className="crumbs"><span>Gói thầu</span><span>/</span> <b>{project.id}</b></div>
        <div className="tools">
          <span className="deadline"><CalendarClock />Đóng thầu {formatDeadline(project.deadline)}</span>
          <button className="importTrigger" title="Nhập gói thầu JSON" aria-label="Nhập gói thầu JSON" onClick={() => setImporting(true)}><FileInput /><span>Nhập JSON</span></button>
          <span className="sample">{sourceBadge}</span>
          <button className="motion icon" onClick={() => setPaused(!paused)}
            title={paused ? 'Bật chuyển động' : 'Tạm dừng chuyển động'} aria-label={paused ? 'Bật chuyển động' : 'Tạm dừng chuyển động'}>
            {paused ? <Play /> : <Pause />}
          </button>
          <a className="bell" href="#digest" aria-label={'Mở bản tin, ' + unread + ' tin chưa đọc'}><Bell />{unread > 0 && <i />}</a>
        </div>
      </header>
      <main>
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
        {page === 'audit' && <Audit key={route} target={target} onInspect={setInspected} fixed={fixed} onChange={items => { setFixed(items); invalidate() }} />}
        {page === 'cost' && <Pricing {...strategy} baseline={baseline} reduced={reduced} optimized={optimized}
          onOptimize={() => { setOptimized(!optimized); invalidate() }} />}
        {page === 'simulation' && <Simulation {...strategy} curvePoints={curvePoints} count={count} shift={shift} mcMode={mcMode} mcScenario={mcScenario}
          onCount={n => { setCount(n); invalidate() }} onShift={s => { setShift(s); invalidate() }} onMcMode={m => { setMcMode(m); invalidate() }} />}
        {page === 'digest' && <Digest remaining={remaining} result={results[tier]} cost={results[tier].tierCost}
          preview={emailOpen} onPreview={setEmailOpen} decision={decision} onDecision={setDecision} read={read} onRead={setRead} />}
      </main>
    </div>
    <Copilot screen={pages[page].label} finding={agentFinding || undefined} fixed={!!agentFinding && fixed.includes(agentFinding.id)} reduced={paused}
      results={results} choose={strategy.choose} openEmail={() => { location.hash = 'digest'; setEmailOpen(true) }} />
    {importing && <Suspense fallback={<Dialog title="Nhập gói thầu" close={() => setImporting(false)}>Đang tải…</Dialog>}><ImportTender close={() => setImporting(false)} /></Suspense>}
    {panel && <Dialog title={panelNames[panel]} close={() => setPanel(null)}>
      {panel === 'reset' && <>
        <p>Xóa các xác nhận, lựa chọn giá và quyết định trong phiên thử này?</p>
        <button className="primary" onClick={() => location.reload()}>Đặt lại</button>
      </>}
      {panel === 'help' && <>
        <p>Bản prototype đã tích hợp đầu ra Tech #1 (`T1-03`) và Tech #2 (`T2-02` schema 1.1). Khi FastAPI cục bộ chạy tại <code>127.0.0.1:8000</code>, giao diện tự động nạp từ <code>/api/v1/*</code>; nếu không, dùng trực tiếp bộ fixtures 1.1 đã kiểm chứng.</p>
        <ol><li>Kiểm tra 12 tiêu chí minh họa, nguồn PDF, đối chiếu 279 dòng E-HSMT thật và Spec X-Ray 45 tiêu chí.</li>
          <li>So chi phí từng dòng BoQ (925 → 880 triệu), cấu hình biên Pareto và benchmark 16/8 gói e-GP.</li>
          <li>Chọn chế độ mô phỏng (`e-GP` hoặc `Mẫu`), số lượt (1.000–10.000), dịch chuyển giảm giá và duyệt Go/No-Go.</li></ol>
        <p>Đổi hồ sơ, báo giá, phương án hoặc tham số mô phỏng sẽ hủy quyết định Go/No-Go trước đó (Human-in-the-loop, Điều 16).</p>
      </>}
      {panel === 'catalog' && <>
        <p>Cisco Catalyst 1300 · Bản cục bộ trang 9/15 (bản web Cisco trang 20/36)</p>
        <p>C1300-24P-4G · 195 W · 24 cổng<br />C1300-24FP-4G · 375 W (bảng công suất PoE, tr.9/tr.20) · 370 W (bảng đặt hàng, tr.15/tr.36) · cần xác nhận chênh lệch 5 W với hãng.</p>
        <a className="textLink" target="_blank" rel="noreferrer" href={ciscoEvidence}>Mở PDF gốc của Cisco ↗</a>
      </>}
      {(panel === 'requirements' || panel === 'proposal') && findings.map(item =>
        <div key={item.id} className="docRow"><b>{item.title}</b>
          <p>{panel === 'requirements' ? item.requirement : fixed.includes(item.id) ? item.correction : item.value}</p>
          <small>{panel === 'requirements' ? 'E-HSMT · trang ' + item.page_number : item.source + ' · trang ' + item.draftPage}</small>
        </div>)}
    </Dialog>}
  </div></LayoutGroup></MotionConfig>
}

function App() {
  const { version } = useTender()
  return <Workspace key={version} />
}

createRoot(document.getElementById('root')!).render(<TenderProvider><App /></TenderProvider>)
