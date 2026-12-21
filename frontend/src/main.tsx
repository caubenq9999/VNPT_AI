import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Bell, ChartNoAxesCombined, ChevronRight, CircleHelp, ClipboardCheck, Download,
  FileSpreadsheet, Files, FileText, FolderOpen, Menu, Newspaper, RotateCcw,
  ShieldCheck, SlidersHorizontal, X,
} from 'lucide-react'
import { ciscoPdf, costs, findings, money, project, simulation, tiers, updates } from './data'
import { Audit } from './Audit'
import { Pricing, Simulation, Digest } from './Strategy'
import { Dialog, download } from './ui'
import '@fontsource-variable/inter'
import './style.css'

const pages = {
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

function currentPage(): Page {
  const key = location.hash.slice(1)
  return Object.hasOwn(pages, key) ? key as Page : 'audit'
}

function App() {
  const [page, setPage] = useState(currentPage)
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
  const evaluate = simulation(count, shift)
  const results = tiers.map(t => ({ ...t, ...evaluate(t.price, cost + t.extra) }))

  useEffect(() => {
    const navigate = () => {
      setPage(currentPage())
      setMenu(false)
      setPanel(null)
      window.scrollTo(0, 0)
    }
    const escape = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenu(false) }
    window.addEventListener('hashchange', navigate)
    window.addEventListener('keydown', escape)
    return () => {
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
      ['Gói thầu', project.id, project.title, 'Dữ liệu minh họa'],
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

  return <>
    {menu && <button className="scrim" onClick={() => setMenu(false)} aria-label="Đóng điều hướng" />}
    <aside className={'sidebar' + (menu ? ' open' : '')}>
      <a className="brand" href="#audit" onClick={() => setMenu(false)}>
        <ShieldCheck size={35} strokeWidth={2.4} />
        <span>BidTrap <b>Hunter</b></span>
      </a>
      <button className="mobile closeNav" aria-label="Đóng menu" onClick={() => setMenu(false)}><X /></button>
      <nav>
        <h2>Không gian làm việc</h2>
        {Object.entries(pages).map(([id, item]) =>
          <a key={id} href={'#' + id} aria-current={page === id ? 'page' : undefined} onClick={() => setMenu(false)}>
            <item.icon />{item.label}
          </a>
        )}
        <h2>Tài liệu gói thầu</h2>
        {documents.map(doc =>
          <button key={doc.key} onClick={() => { setMenu(false); setPanel(doc.key) }}>
            <doc.icon />{doc.title}<ChevronRight className="trailing" />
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
        <button className="mobile" aria-label="Mở điều hướng" onClick={() => setMenu(true)}><Menu /></button>
        <div className="crumbs"><FolderOpen /> <span>Gói thầu</span><ChevronRight /> <b>{project.id}</b></div>
        <div className="tools">
          <span className="sample">Dữ liệu mẫu</span>
          <a className="bell" href="#digest" aria-label={'Mở bản tin, ' + unread + ' tin chưa đọc'}><Bell />{unread > 0 && <i />}</a>
        </div>
      </header>
      <main>
        <div className="pageTitle">
          <div><h1>{pages[page].label}</h1><p>{project.title}</p></div>
          <button className="primary" aria-label="Xuất báo cáo" onClick={exportReport}><Download /> Xuất báo cáo</button>
        </div>
        {page === 'audit' && <Audit fixed={fixed} onChange={items => { setFixed(items); invalidate() }} />}
        {page === 'cost' && <Pricing {...strategy} baseline={baseline} reduced={reduced} optimized={optimized}
          onOptimize={() => { setOptimized(!optimized); invalidate() }} />}
        {page === 'simulation' && <Simulation {...strategy} evaluate={evaluate} count={count} shift={shift}
          onCount={n => { setCount(n); invalidate() }} onShift={s => { setShift(s); invalidate() }} />}
        {page === 'digest' && <Digest remaining={remaining} result={results[tier]} cost={cost + selected.extra}
          decision={decision} onDecision={setDecision} read={read} onRead={setRead} />}
      </main>
    </div>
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
        <p>Cisco Catalyst 1300 · Công suất dành cho PoE, trang 20</p>
        <p>C1300-24P-4G · 195 W · 24 cổng<br/>C1300-24FP-4G · 375 W · 24 cổng</p>
        <a className="textLink" target="_blank" rel="noreferrer" href={ciscoPdf}>Mở PDF gốc của Cisco ↗</a>
      </>}
      {(panel === 'requirements' || panel === 'proposal') && findings.map(item =>
        <div key={item.id} className="docRow"><b>{item.title}</b>
          <p>{panel === 'requirements' ? item.requirement : fixed.includes(item.id) ? item.correction : item.value}</p>
          <small>{panel === 'requirements' ? 'E-HSMT · trang ' + item.page_number : item.source + ' · trang ' + item.draftPage}</small>
        </div>)}
    </Dialog>}
  </>
}

createRoot(document.getElementById('root')!).render(<App />)
