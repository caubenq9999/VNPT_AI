import { lazy, Suspense, useMemo, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Bell, CalendarClock, ChartNoAxesCombined, ChevronRight, CircleHelp, ClipboardCheck, Download,
  FileSpreadsheet, Files, FileText, LayoutGrid, Search, Menu, Pause, Play, Newspaper, RotateCcw,
  ShieldCheck, SlidersHorizontal, X,
} from 'lucide-react'
import { ciscoEvidence } from './tech1Data'
import { money, simulation } from './data'
import { Liquid } from './Liquid'
import { Audit } from './Audit'
import { Pricing, Simulation, Digest } from './Strategy'
import { Dialog, download } from './ui'
import '@fontsource-variable/plus-jakarta-sans'
import { LayoutGroup, MotionConfig } from 'framer-motion'
import { FileInput } from 'lucide-react'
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
  const { data, source } = useTender()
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
  const [count, setCount] = useState(1000)
  const [shift, setShift] = useState(0)
  const [read, setRead] = useState<string[]>([])
  const [decision, setDecision] = useState('')
  const unread = updates.length - read.length
  const remaining = findings.filter(f => f.status !== 'pass' && !fixed.includes(f.id))
  const baseline = costs.reduce((sum, c) => sum + c.baseline, 0)
  const reduced = costs.reduce((sum, c) => sum + c.optimized, 0)
  const cost = optimized ? reduced : baseline
  const selected = tiers[tier]
  const evaluate = useMemo(() => simulation(count, shift, project.budget, market), [count, shift, project.budget, market])
  const results = tiers.map(t => ({ ...t, ...evaluate(t.price, cost + t.extra) }))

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

  function exportReport() {
    const rows = [
      ['Gói thầu', project.id, project.title, source === 'sample' ? 'Hồ sơ mẫu · benchmark e-GP' : 'JSON đã nhập'],
      ['Mã', 'Tiêu chí', 'Trang mời thầu', 'Yêu cầu', 'Tài liệu', 'Trang', 'Dữ liệu ban đầu', 'Kết quả', 'Sau xác nhận'],
      ...findings.map(f => [
        f.id, f.title, f.page_number, f.requirement, f.source, f.draftPage, f.value,
        fixed.includes(f.id) ? 'Đã xác nhận' : f.status === 'pass' ? 'Đạt' : f.reason,
        fixed.includes(f.id) ? f.correction : '',
      ]),
      [],
      ['Phương án', 'Giá chào (triệu)', 'Giá vốn (triệu)', 'Thắng mô phỏng (%)', 'Lãi kỳ vọng (triệu)'],
      ...results.map(t => [t.name, t.price, cost + t.extra, money(t.win), money(t.profit)]),
      ['Số kịch bản', count, 'Điều chỉnh mức giảm (điểm %)', shift],
      ['Đang chọn', selected.name, 'Quyết định', decision || 'Chờ duyệt'],
    ]
    download(project.id + '.csv', rows.map(row =>
      row.map(value => '"' + String(value).replaceAll('"', '""') + '"').join(',')
    ).join('\r\n'), 'text/csv')
  }

  const agentFinding = (page === 'audit' && findings.find(f => f.id === inspected)) || remaining.find(f => f.status === 'fail') || remaining[0]
  return <MotionConfig reducedMotion={paused ? 'always' : 'user'} transition={{type:'spring',stiffness:380,damping:30}}><LayoutGroup><div className={collapsed ? 'shell compact' : 'shell'} data-paused={paused}>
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
          <button className="importTrigger" title="Nhập gói thầu JSON" aria-label="Nhập gói thầu JSON" onClick={() => setImporting(true)}><FileInput/><span>Nhập JSON</span></button>
          <span className="sample">{source === 'sample' ? 'Hồ sơ mẫu' : 'JSON đã nhập'}</span>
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
          <Overview {...strategy} remaining={remaining} count={count} evaluate={evaluate} />
        </Suspense>}
        {page === 'audit' && <Audit key={route} target={target} onInspect={setInspected} fixed={fixed} onChange={items => { setFixed(items); invalidate() }} />}
        {page === 'cost' && <Pricing {...strategy} baseline={baseline} reduced={reduced} optimized={optimized}
          onOptimize={() => { setOptimized(!optimized); invalidate() }} />}
        {page === 'simulation' && <Simulation {...strategy} evaluate={evaluate} count={count} shift={shift}
          onCount={n => { setCount(n); invalidate() }} onShift={s => { setShift(s); invalidate() }} />}
        {page === 'digest' && <Digest remaining={remaining} result={results[tier]} cost={cost + selected.extra}
          preview={emailOpen} onPreview={setEmailOpen} decision={decision} onDecision={setDecision} read={read} onRead={setRead} />}
      </main>
    </div>
    <Copilot screen={pages[page].label} finding={agentFinding || undefined} fixed={!!agentFinding && fixed.includes(agentFinding.id)} reduced={paused}
      results={results} choose={strategy.choose} openEmail={() => { location.hash = 'digest'; setEmailOpen(true) }}/>
    {importing && <Suspense fallback={<Dialog title="Nhập gói thầu" close={() => setImporting(false)}>Đang tải…</Dialog>}><ImportTender close={() => setImporting(false)} /></Suspense>}
    {panel && <Dialog title={panelNames[panel]} close={() => setPanel(null)}>
      {panel === 'reset' && <>
        <p>Xóa các xác nhận, lựa chọn giá và quyết định trong phiên thử này?</p>
        <button className="primary" onClick={() => location.reload()}>Đặt lại</button>
      </>}
      {panel === 'help' && <>
        <p>Bản mẫu minh họa quy trình của nhà thầu thiết bị mạng. Các thay đổi chỉ tồn tại trong phiên và được đặt lại khi tải lại trang.</p>
        <ol><li>Chọn từng tiêu chí để xem nguồn, rà lại và xác nhận cách xử lý.</li>
          <li>So chi phí, chọn phương án và xem tỷ lệ thắng mô phỏng.</li>
          <li>Mở bản tin để ghi nhận quyết định và xuất báo cáo CSV.</li></ol>
        <p>Dữ liệu giả lập cho T3-01. Thông số switch có liên kết tới tài liệu Cisco. Xác nhận ở đây chỉ cập nhật bản nháp mẫu.</p>
      </>}
      {panel === 'catalog' && <>
        <p>Cisco Catalyst 1300 · Công suất dành cho PoE, trang 9</p>
        <p>C1300-24P-4G · 195 W · 24 cổng<br/>C1300-24FP-4G · 375 W · 24 cổng</p>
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
  const {version} = useTender()
  return <Workspace key={version}/>
}

createRoot(document.getElementById('root')!).render(<TenderProvider><App /></TenderProvider>)
