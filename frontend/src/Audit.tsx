import { useState } from 'react'
import {
  ArrowDown, ArrowUpRight, Check, CheckCircle2, ChevronRight, CircleAlert, CircleX,
  Download, FileSearch, FileText, ListChecks, RotateCcw, ScanLine, Search, Sparkles, TriangleAlert,
} from 'lucide-react'
import { ciscoPdf, findings, statuses, type Finding, type Status } from './data'
import { Dialog, download } from './ui'

type AuditProps = { fixed: string[], onChange: (ids: string[]) => void }
type Filter = 'all' | Status

const metrics = [
  { key: 'pass', icon: CheckCircle2, label: 'Đạt yêu cầu' },
  { key: 'fail', icon: CircleX, label: 'Không đạt' },
  { key: 'review', icon: CircleAlert, label: 'Cần kiểm tra' },
] as const

function Badge({ status }: { status: Status }) {
  return <span className={'badge ' + status}>{statuses[status]}</span>
}

function Evidence({ item, done, toggle }: { item: Finding, done: boolean, toggle: () => void }) {
  const [confirm, setConfirm] = useState(false)
  const [source, setSource] = useState<'requirement' | 'draft' | null>(null)
  const isCisco = item.source === 'Catalogue Cisco'
  return <>
    <div className="detailTitle"><span>{item.id}</span><Badge status={done ? 'pass' : item.status} /></div>
    <h3>{item.title}</h3>
    <div className="evidence">
      <button onClick={() => setSource('requirement')}>
        <small><FileText />E-HSMT · Trang {item.page_number}<ArrowUpRight /></small>
        <strong>{item.requirement}</strong>
      </button>
      <ArrowDown />
      <button onClick={() => setSource('draft')}>
        <small><FileText />{item.source} · Trang {item.draftPage}<ArrowUpRight /></small>
        <strong className={!done && item.status === 'fail' ? 'red' : ''}>{done ? item.correction : item.value}</strong>
      </button>
    </div>
    <p className="reason">{done ? 'Đã xác nhận xử lý trong hồ sơ mẫu.' : item.reason}</p>
    {item.action && !done && <div className="recommend">
      <b><Sparkles />Đề xuất xử lý</b>
      <p>{item.action}</p>
    </div>}
    {item.action && <button className={done ? 'secondary full' : 'primary full'} onClick={() => setConfirm(true)}>
      {done ? <><RotateCcw />Hoàn tác xác nhận</> : <><Check />Xác nhận đã xử lý</>}
    </button>}
    {confirm && <Dialog title={done ? 'Hoàn tác xác nhận?' : 'Xác nhận bản nháp mẫu'} close={() => setConfirm(false)}>
      <p>{item.title}</p>
      <div className="block"><small>Trước khi thay đổi</small><p>{done ? item.correction : item.value}</p>
        <small>Sau khi thay đổi</small><p>{done ? item.value : item.correction}</p></div>
      <p>Thay đổi này sẽ mở lại bước duyệt quyết định của gói.</p>
      <button className="primary" onClick={() => { setConfirm(false); toggle() }}>{done ? 'Hoàn tác' : 'Duyệt thay đổi'}</button>
    </Dialog>}
    {source && <Dialog title="Trích dẫn đối chiếu" close={() => setSource(null)}>
      <p>{item.title}</p>
      {source === 'requirement' ? <div className="block"><small>E-HSMT mẫu · Trang {item.page_number}</small><h3>{item.requirement}</h3></div>
        : <><div className="block"><small>{item.source} · Trang {item.draftPage}</small>
          <h3>{item.value}</h3>{done && <p>Đã xác nhận trong bản nháp · {item.correction}</p>}</div>
        {isCisco && <><p>C1300-24P-4G · 195 W · 24 cổng<br/>C1300-24FP-4G · 375 W · 24 cổng</p>
          <a href={ciscoPdf} target="_blank" rel="noreferrer" className="textLink">Xem bảng gốc của Cisco ↗</a></>}</>}
    </Dialog>}
  </>
}

function Xray() {
  const [question, setQuestion] = useState('Kính đề nghị làm rõ yêu cầu tại Chương V, trang 32 về kích thước thiết bị. Nhà thầu có thể đề xuất thiết bị khác kích thước nhưng lắp vừa tủ hiện có và đáp ứng đầy đủ số cổng, công suất PoE hay không?')
  const matches = [
    ['24 cổng PoE trở lên', 12],
    ['Công suất từ 250 W', 7],
    ['Uplink tối thiểu 4 cổng', 4],
    ['Đúng kích thước 445 × 288 × 44 mm', 1],
  ] as const
  return <div className="split">
    <section className="card pad">
      <h2>Độ phù hợp của catalogue</h2>
      <p>Chương V · Trang 32 · Mẫu phân tích 12 thiết bị của 4 hãng. Mỗi dòng áp dụng thêm một điều kiện.</p>
      {matches.map(([label, count]) => <div className="match" key={label}>
        <div className="between"><span>{label}</span><b>{count}/12</b></div>
        <div className="track"><div style={{ width: count / 12 * 100 + '%' }} /></div>
      </div>)}
      <div className="warning"><TriangleAlert /> Chỉ còn một mẫu đáp ứng sau điều kiện kích thước. Cần xác minh lý do kỹ thuật với bên mời thầu.</div>
    </section>
    <section className="card pad">
      <h2>Yêu cầu làm rõ</h2>
      <p>Kiểm tra nội dung và chỉnh sửa trước khi tải bản nháp.</p>
      <textarea rows={8} aria-label="Bản nháp yêu cầu làm rõ" value={question} onChange={e => setQuestion(e.target.value)} />
      <button className="primary" disabled={!question.trim()} onClick={() => download('yeu-cau-lam-ro.txt', question)}><Download />Tải bản nháp</button>
    </section>
  </div>
}

export function Audit({ fixed, onChange }: AuditProps) {
  const [filter, setFilter] = useState<Filter>('all')
  const [selected, setSelected] = useState(findings[0].id)
  const [search, setSearch] = useState('')
  const [xray, setXray] = useState(false)
  const [mobileDetail, setMobileDetail] = useState(false)
  const status = (f: Finding) => fixed.includes(f.id) ? 'pass' : f.status
  const count = (key: Status) => findings.filter(f => status(f) === key).length
  const ratio = count('pass') / findings.length * 100
  const failed = count('fail') / findings.length * 100
  const items = findings.filter(f =>
    (filter === 'all' || filter === status(f)) &&
    [f.id, f.title, f.group].join(' ').toLowerCase().includes(search.trim().toLowerCase())
  )
  const active = items.find(f => f.id === selected) ?? items[0]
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
  return <>
    <div className="metrics">
      <button className="card metric" title="Xem tất cả tiêu chí" onClick={() => selectFilter('all')}>
        <div><span>Tổng tiêu chí</span><strong>{findings.length}</strong></div>
        <div className="ring" style={{
          background: 'conic-gradient(#13ad80 0 ' + ratio + '%, #ef5662 0 ' + (ratio + failed) + '%, #f6ac37 0)',
        }}><b aria-label={'Tỷ lệ đạt ' + Math.round(ratio) + '%'}>{Math.round(ratio)}%</b></div>
      </button>
      {metrics.map(({ key, icon: Icon, label }) =>
        <button key={key} className={'card metric ' + key} aria-pressed={filter === key && !xray} onClick={() => selectFilter(key)}>
          <div><span>{label}</span><strong>{count(key)}</strong></div><i><Icon /></i>
        </button>)}
    </div>
    <div className="tabs">
      <button aria-pressed={!xray} onClick={() => setXray(false)}><ListChecks />Ma trận đối chiếu</button>
      <button aria-pressed={xray} onClick={() => setXray(true)}><ScanLine />Spec X-Ray</button>
    </div>
    {xray ? <Xray /> : <div className="split audit">
      <section className="card matrix">
        <div className="between tableTop">
          <h2>Danh sách tiêu chí <span>{items.length}</span></h2>
          <div className="search"><Search /><input type="search" placeholder="Tìm tiêu chí..." aria-label="Tìm tiêu chí" value={search} onChange={e => setSearch(e.target.value)} /></div>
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
      {active && <section className="card detail">
        <h2>Chi tiết đối chiếu</h2>
        {!mobileDetail && <Evidence key={active.id} item={active} done={fixed.includes(active.id)} toggle={updateFinding} />}
      </section>}
      {active && mobileDetail && <Dialog title="Chi tiết đối chiếu" close={() => setMobileDetail(false)}>
        <Evidence key={active.id} item={active} done={fixed.includes(active.id)} toggle={updateFinding} />
      </Dialog>}
    </div>}
  </>
}
