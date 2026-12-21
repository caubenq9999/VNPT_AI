import { lazy, Suspense, useState } from 'react'
import {
  ArrowRight, Check, CheckCheck, ChevronRight, CircleCheck, Mail, TrendingDown, TriangleAlert,
} from 'lucide-react'
import { costs, market, money, project, tiers, updates, type Finding } from './data'
import { Dialog } from './ui'

const PriceChart = lazy(() => import('./PriceChart'))

type Result = typeof tiers[number] & { win: number, profit: number }
interface StrategyProps {
  tier: number
  cost: number
  choose: (index: number) => void
  results: Result[]
}

function Options({ tier, choose, results, cost, showWin = false }: StrategyProps & { showWin?: boolean }) {
  return <div className="options">
    {results.map((item, i) => <button key={item.name} className="card option" onClick={() => choose(i)} aria-pressed={tier === i}>
      <div className="between"><h3>{item.name}</h3><span className="radio">{tier === i && <Check />}</span></div>
      <strong>{item.price} <small>triệu ₫</small></strong>
      {showWin ? <>
        <div className="between"><span>Thắng mô phỏng</span><b>{money(item.win)}%</b></div>
        <div className="between"><span>Lãi kỳ vọng</span><b>{money(item.profit)} triệu</b></div>
      </> : <>
        <p>{item.detail}</p>
        <div className="between"><span>Giá vốn</span><b>{cost + item.extra} triệu</b></div>
        <div className="between"><span>Lãi khi thắng</span><b className={item.price >= cost + item.extra ? 'green' : 'red'}>{item.price - cost - item.extra} triệu</b></div>
      </>}
    </button>)}
  </div>
}

type PriceProps = StrategyProps & {
  baseline: number, reduced: number, optimized: boolean, onOptimize: () => void
}

export function Pricing(props: PriceProps) {
  const { baseline, reduced, optimized, onOptimize, tier } = props
  const benchmark = market.competitive_price_vnd / 1_000_000
  const delta = tiers[tier].price - benchmark
  return <>
    <div className="split">
      <section className="card pad">
        <div className="between">
          <h2>Tổng chi phí (TCO)</h2>
          <small>Triệu đồng</small>
        </div>
        <div className="costRow muted"><span>Hạng mục</span><span>Báo giá A</span><span>Báo giá B</span></div>
        {costs.map(c => <div className="costRow" key={c.label}>
          <span>{c.label}</span><span>{c.baseline}</span><span>{c.optimized}</span></div>)}
        <div className="costRow total"><b>Tổng giá vốn</b><b>{baseline}</b><b>{reduced}</b></div>
        <div className="saving"><TrendingDown />Tiết kiệm {baseline - reduced} triệu với báo giá B</div>
        <label className="switch"><input type="checkbox" checked={optimized} onChange={onOptimize} />Dùng báo giá B để tính các phương án</label>
      </section>
      <section className="card pad">
        <h2>Tham chiếu thị trường</h2>
        <p>{market.n_similar_bids} gói mẫu · {market.segment}</p>
        <div className="amount">{benchmark} <small>triệu ₫</small></div>
        <p>Giá tham chiếu theo phân khúc</p>
        <div className="between stat"><span>Giá gói thầu</span><b>{money(project.budget)} triệu</b></div>
        <div className="between stat"><span>Mức giảm trung bình</span><b>{market.discount_mean}%</b></div>
        <div className="between stat"><span>Nhà thầu mỗi gói</span><b>{money(market.bidders_mean)}</b></div>
        <div className="block">Giá đang chọn {delta < 0 ? 'thấp hơn' : 'cao hơn'} thị trường {Math.abs(delta)} triệu đồng.</div>
      </section>
    </div>
    <div className="between sectionHead"><h2>Ba phương án chào giá</h2>
      <a href="#simulation" className="textLink">Mô phỏng cạnh tranh <ArrowRight /></a></div>
    <Options {...props} />
    <p className="caption">Giả định hai báo giá cùng đáp ứng điều kiện kỹ thuật sau khi xử lý các mục còn mở. Chi phí bổ sung của gói dự phòng là 12 triệu đồng.</p>
  </>
}

type SimulationProps = StrategyProps & {
  evaluate: (price: number, cost: number) => { price: number, win: number, profit: number }
  count: number
  shift: number
  onCount: (n: number) => void
  onShift: (n: number) => void
}

export function Simulation(props: SimulationProps) {
  const { cost, results, tier, evaluate, shift, count, onShift, onCount } = props
  const selected = results[tier]
  const points = Array.from({ length: 21 }, (_, i) => evaluate(890 + i * 5, cost + selected.extra))
  return <>
    <section className="card pad">
      <div className="between">
        <h2>Mô phỏng Monte Carlo</h2>
        <select aria-label="Số kịch bản" value={count} onChange={e => onCount(Number(e.target.value))}>
          {[1000, 5000, 10000].map(n => <option key={n} value={n}>{money(n)} kịch bản</option>)}
        </select>
      </div>
      <div className="legend"><span>Thắng mô phỏng (%)</span><span>Lãi kỳ vọng (triệu ₫)</span></div>
      <div className="chart">
        <Suspense fallback={<p>Đang tải biểu đồ…</p>}>
          <PriceChart points={points} price={selected.price} />
        </Suspense>
      </div>
      <p className="caption center">Giá chào (triệu đồng) · Giá vốn của phương án {selected.name.toLowerCase()} là {cost + selected.extra} triệu đồng</p>
      <div className="sensitivity">
        <label htmlFor="discount">Mức giảm giá giả định <b>{money(market.discount_mean + shift)}%</b></label>
        <input id="discount" type="range" min="-4" max="4" step="0.5" value={shift} onChange={e => onShift(Number(e.target.value))} />
        <button className="textLink" onClick={() => onShift(0)}>Đặt lại</button>
      </div>
    </section>
    <div className="between sectionHead"><h2>So sánh kết quả</h2><a className="textLink" href="#digest">Xem quyết định <ArrowRight /></a></div>
    <Options {...props} showWin />
    <details><summary>Giả định và cách đọc biểu đồ</summary>
      <p>Dữ liệu minh họa cho nhóm {market.n_similar_bids} gói, chưa hiệu chỉnh bằng lịch sử e-GP. Mỗi lượt lấy một mức giảm của giá cạnh tranh thấp nhất theo phân phối chuẩn, độ lệch chuẩn {money(market.discount_std)} điểm phần trăm. Giá giới hạn trong khoảng 0 đến {money(project.budget)} triệu.</p>
      <p>Giả định hồ sơ đều đạt kỹ thuật, giá chào thấp hơn giá cạnh tranh thì thắng. Ba phương án cùng dùng một tập kịch bản. Lãi kỳ vọng bằng tỷ lệ thắng mô phỏng nhân với chênh lệch giữa giá chào và giá vốn, giả định chi phí dự thầu bằng 0. Mỗi phương án có giá vốn riêng.</p>
    </details>
  </>
}

interface DigestProps {
  result: Result
  remaining: Finding[]
  cost: number
  decision: string
  onDecision: (value: string) => void
  read: string[]
  onRead: (items: string[]) => void
}

export function Digest({ result, remaining, cost, decision, onDecision, read, onRead }: DigestProps) {
  const [preview, setPreview] = useState(false)
  const [pending, setPending] = useState('')
  const blocked = remaining.length > 0
  return <div className="split">
    <section className="card pad">
      <div className="between">
        <h2>Bản tin ngày 21/12/2026</h2>
        <button className="textLink" onClick={() => onRead(updates.map(u => u.type))} disabled={read.length === updates.length}>
          <CheckCheck />{read.length === updates.length ? 'Đã đọc hết' : 'Đánh dấu đã đọc'}
        </button>
      </div>
      {updates.map(u => <a key={u.type} className="update" href={'#' + u.link}
        onClick={() => { if (!read.includes(u.type)) onRead([...read, u.type]) }}>
        <div className="between"><small className={read.includes(u.type) ? '' : 'unread'}>{u.type}</small><small>{u.time}</small></div>
        <h3>{u.title} <ChevronRight /></h3><p>{u.body}</p>
      </a>)}
      <button className="secondary" onClick={() => setPreview(true)}><Mail />Xem trước email</button>
    </section>
    <section className="card pad">
      <h2>Quyết định dự thầu</h2>
      <p>Đóng thầu {project.deadline}</p>
      <div className="between stat"><span>Phương án</span><b>{result.name}</b></div>
      <div className="between stat"><span>Giá chào</span><b>{result.price} triệu</b></div>
      <div className="between stat"><span>Giá vốn</span><b>{cost} triệu</b></div>
      <div className="between stat"><span>Thắng mô phỏng</span><b>{money(result.win)}%</b></div>
      <div className="between stat"><span>Lãi kỳ vọng</span><b>{money(result.profit)} triệu</b></div>
      {blocked ? <a className="warning" href="#audit"><TriangleAlert />Còn {remaining.length} tiêu chí cần xử lý trước khi chọn Go. Mở hồ sơ ↗</a>
        : <div className="saving"><CircleCheck />Đã rà soát các tiêu chí mẫu</div>}
      {result.profit < 0 && <p className="red">Giá chào đang thấp hơn giá vốn.</p>}
      {decision ? <div className="block"><b>Đã ghi nhận · {decision}</b>
        <button className="textLink full" onClick={() => onDecision('')}>Xem xét lại</button></div>
        : <div className="decisions">
          <button className="secondary" onClick={() => setPending('No-Go')}>No-Go</button>
          <button className="primary" disabled={blocked} onClick={() => setPending('Go')}>Go</button>
        </div>}
    </section>
    {pending && <Dialog title={'Xác nhận ' + pending} close={() => setPending('')}>
      <p>Ghi nhận quyết định nội bộ cho phương án {result.name.toLowerCase()} với giá chào {result.price} triệu đồng trong phiên thử này?</p>
      <button className="primary" onClick={() => { onDecision(pending); setPending('') }}>Xác nhận {pending}</button>
    </Dialog>}
    {preview && <Dialog title="Bản tin qua email · Xem trước" close={() => setPreview(false)}>
      <p><b>{project.id} · {project.title}</b></p>
      <p>Hạn nộp {project.deadline}. Còn {remaining.length} mục cần xử lý. Quyết định hiện tại · {decision || 'Chờ duyệt'}.</p>
      {updates.map(u => <div className="docRow" key={u.type}><b>{u.title}</b><p>{u.body}</p></div>)}
    </Dialog>}
  </div>
}
