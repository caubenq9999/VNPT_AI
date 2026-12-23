import { lazy, Suspense, useState } from 'react'
import {
  ArrowRight, Check, CheckCheck, ChevronRight, CircleCheck, FilePenLine, ChartNoAxesCombined, ReceiptText, Mail, TriangleAlert,
  Zap, Scale, ShieldCheck,
} from 'lucide-react'
import { money, priceCurve, type tiers, type Finding } from './data'
import { Dialog } from './ui'

import { motion } from 'framer-motion'
import { Counter, spring } from './Motion'
import { formatDeadline, useTender } from './TenderData'
import { benchmark as egpBenchmark, digest as marketDigest } from './tech1Data'
const PriceChart = lazy(() => import('./PriceChart'))

type Result = typeof tiers[number] & { win: number, profit: number }
interface StrategyProps {
  tier: number
  cost: number
  choose: (index: number) => void
  results: Result[]
}

const tierIcons = [Zap, Scale, ShieldCheck]

function Options({ tier, choose, results, cost, showWin = false }: StrategyProps & { showWin?: boolean }) {
  return <div className="options">
    {results.map((item, i) => {
      const Icon = tierIcons[i] ?? Scale
      return <button key={item.name} className="card option" onClick={() => choose(i)} aria-pressed={tier === i}>
        <div className="between"><h3><Icon />{item.name}</h3><span className="radio">{tier === i && <motion.i layoutId="tier-indicator" transition={spring}><Check /></motion.i>}</span></div>
        <strong>{item.price} <small>triệu ₫</small></strong>
        {showWin ? <>
          <div className="between"><span>Thắng mô phỏng</span><b>{money(item.win)}%</b></div>
          <div className="between"><span>Lãi kỳ vọng</span><b>{money(item.profit)} triệu</b></div>
        </> : <>
          <p>{item.detail}</p>
          <div className="between"><span>Giá vốn</span><b>{cost + item.extra} triệu</b></div>
          <div className="between"><span>Lãi khi thắng</span><b className={item.price >= cost + item.extra ? 'green' : 'red'}>{item.price - cost - item.extra} triệu</b></div>
        </>}
      </button>
    })}
  </div>
}

type PriceProps = StrategyProps & {
  baseline: number, reduced: number, optimized: boolean, onOptimize: () => void
}

export function Pricing(props: PriceProps) {
  const { baseline, reduced, optimized, onOptimize, tier } = props
  const { data: {market, costs, project, pricing_tiers: tiers}, source } = useTender()
  const benchmark = market.competitive_price_vnd / 1_000_000
  const delta = tiers[tier].price - benchmark
  const maxSaving = Math.max(...costs.map(c => c.baseline - c.optimized))
  return <>
    <div className="split pricing">
      <section className="card pad">
        <div className="between">
          <h2>{source === 'sample' ? 'Tổng chi phí (TCO) · Minh họa' : 'Tổng chi phí (TCO)'}</h2>
          <small>Triệu đồng</small>
        </div>
        <div className="costRow muted"><span>Hạng mục</span><span>Báo giá A</span><span>Báo giá B</span><span>Tiết kiệm</span></div>
        {costs.map(c => <div className="costRow" key={c.label}>
          <span>{c.label}</span><span>{c.baseline}</span><span>{c.optimized}</span>
          <span className="savingBar">
            <i style={{ width: 100 * (c.baseline - c.optimized) / (maxSaving || 1) + '%' }} />
            <b>{c.baseline - c.optimized}</b>
          </span>
        </div>)}
        <div className="costRow total"><b>Tổng giá vốn</b><b>{baseline}</b><b>{reduced}</b><b className="green">{baseline - reduced}</b></div>
        <label className="switch"><input type="checkbox" checked={optimized} onChange={onOptimize} />Dùng báo giá B để tiết kiệm {baseline - reduced} triệu đồng</label>
      </section>
      <section className="card pad">
        <h2>Tham chiếu thị trường</h2>
        <p>{market.n_similar_bids} gói đối chiếu · {market.segment}</p>
        <div className="amount">{money(benchmark)} <small>triệu ₫</small></div>
        {source === 'sample' && <p>Giá quy đổi trên gói 1 tỷ theo mức giảm trung vị {money(egpBenchmark.discount_median)}%.</p>}

        <div className="between stat"><span>Giá gói thầu</span><b>{money(project.budget)} triệu</b></div>
        <div className="between stat"><span>Mức giảm trung bình</span><b>{money(market.discount_mean)}%</b></div>
        <div className="between stat"><span>Nhà thầu mỗi gói</span><b>{money(market.bidders_mean)}</b></div>
        <div className="block" key={tier}>Giá chào {tiers[tier].price} triệu {delta < 0 ? 'thấp hơn' : 'cao hơn'} mức tham chiếu {money(Math.abs(delta))} triệu.</div>
      </section>
    </div>
    {source === 'sample' && <details className="card pad">
      <summary>Benchmark theo nhóm gói e-GP</summary>
      {Object.values(egpBenchmark.segments).map(group => <div key={group.segment} className="between stat">
        <b>{group.segment}</b><span>{group.n_similar_bids} gói · {money(group.discount_mean)}% {group.fallback_used ? 'dự phòng' : 'giảm TB'}</span>
      </div>)}
      <p>Các nhóm có thể trùng gói. Nhóm thiếu mẫu dùng mức giảm dự phòng.</p>
    </details>}
    <div className="between sectionHead"><h2>Ba phương án chào giá</h2>
      <a href="#simulation" className="textLink">Mô phỏng cạnh tranh <ArrowRight /></a></div>
    <Options {...props} />
    <div className="tierOutcome" aria-live="polite"><span>{props.results[tier].name}</span>
      <span>Thắng mô phỏng <b><Counter value={props.results[tier].win}/>%</b></span>
      <span>Lãi kỳ vọng <b><Counter value={props.results[tier].profit}/> triệu</b></span>
    </div>
    <p className="caption">Giả định hai báo giá cùng đáp ứng điều kiện kỹ thuật sau khi xử lý các mục còn mở. Giá vốn từng phương án gồm cả chi phí bổ sung tương ứng.</p>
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
  const {data: { market, project }, source} = useTender()
  const points = priceCurve(evaluate, cost + selected.extra, results.map(t => t.price))
  return <>
    <section className="card pad">
      <div className="between">
        <h2>Mô phỏng Monte Carlo</h2>
        <select aria-label="Số kịch bản" value={count} onChange={e => onCount(Number(e.target.value))}>
          {[1000, 5000, 10000].map(n => <option key={n} value={n}>{money(n)} kịch bản</option>)}
        </select>
      </div>
      <div className="forecast">
        <div><span>Giá chào · {selected.name}</span><strong><Counter value={selected.price}/> <small>triệu ₫</small></strong></div>
        <div><span>Thắng mô phỏng</span><strong><Counter value={selected.win}/>%</strong></div>
        <div><span>Lãi kỳ vọng</span><strong className={selected.profit >= 0 ? 'green' : 'red'}><Counter value={selected.profit}/> <small>triệu ₫</small></strong></div>
      </div>
      <div className="legend">
        <span>Thắng mô phỏng (%)</span><span>Lãi kỳ vọng (triệu ₫)</span>
        {points.some(p => p.profit < 0) && <span className="loss">Lỗ kỳ vọng (triệu ₫)</span>}
      </div>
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
      <p>{source === 'sample' ? 'Dùng mức giảm trung bình và độ lệch chuẩn từ ' + market.n_similar_bids + ' gói e-GP. Giá vốn, ba mức chào và thuật toán mô phỏng đang dùng bản prototype.' : 'Dùng tham số thị trường từ file đã nhập và thuật toán mô phỏng của prototype.'} Mỗi lượt lấy một mức giảm của giá cạnh tranh thấp nhất theo phân phối chuẩn, độ lệch chuẩn {money(market.discount_std)} điểm phần trăm. Giá giới hạn trong khoảng 0 đến {money(project.budget)} triệu.</p>
      <p>Giả định hồ sơ đều đạt kỹ thuật, giá chào thấp hơn giá cạnh tranh thì thắng. Ba phương án cùng dùng một tập kịch bản. Lãi kỳ vọng bằng tỷ lệ thắng mô phỏng nhân với chênh lệch giữa giá chào và giá vốn, giả định chi phí dự thầu bằng 0. Mỗi phương án có giá vốn riêng.</p>
    </details>
  </>
}

const newsIcons = { audit: FilePenLine, cost: ReceiptText, simulation: ChartNoAxesCombined }

interface DigestProps {
  result: Result
  preview: boolean
  onPreview: (open: boolean) => void
  remaining: Finding[]
  cost: number
  decision: string
  onDecision: (value: string) => void
  read: string[]
  onRead: (items: string[]) => void
}

export function Digest({ result, remaining, cost, decision, onDecision, read, onRead, preview, onPreview }: DigestProps) {
  const {data: {project, updates, findings}, source} = useTender()
  const risk = Math.round(remaining.length / findings.length * 100)
  const recommendation = remaining.length ? 'Tạm hoãn nộp và xử lý các tiêu chí còn mở.' : result.profit < 0 ? 'Xem lại giá chào vì lãi kỳ vọng đang âm.' : 'Có thể trình duyệt dự thầu với phương án đã chọn.'
  const [pending, setPending] = useState('')
  const blocked = remaining.length > 0
  return <div className="split">
    <section className="card pad">
      <div className="between">
        <h2>{source === 'sample' ? 'Bản tin ' + marketDigest.digest_date.split('-').reverse().join('/') : 'Bản tin gói thầu'}</h2>
        <button className="textLink" onClick={() => onRead(updates.map(u => u.type))} disabled={read.length === updates.length}>
          <CheckCheck />{read.length === updates.length ? 'Đã đọc hết' : 'Đánh dấu đã đọc'}
        </button>
      </div>
      {updates.map(u => {
        const Icon = newsIcons[u.link]
        const unread = !read.includes(u.type)
        return <a key={u.type} className="update" href={source === 'sample' && u.type === 'X-Ray Kỹ thuật' ? '#audit/xray' : '#' + u.link}
          onClick={() => { if (unread) onRead([...read, u.type]) }}>
          <Icon className={'newsIcon ' + u.link} />
          <div>
            <div className="between"><small className={unread ? 'unread' : ''}>{u.type}</small><small>{u.time}</small></div>
            <h3>{u.title} <ChevronRight /></h3><p>{u.body}</p>
          </div>
        </a>
      })}
      <button className="secondary" onClick={() => onPreview(true)}><Mail />Xem trước email</button>
    </section>
    <section className="card pad decisionPanel">
      <h2>Quyết định dự thầu</h2>
      <p>Đóng thầu {formatDeadline(project.deadline)}</p>
      <div className="between stat"><span>Phương án</span><b>{result.name}</b></div>
      <div className="between stat"><span>Giá chào</span><b>{result.price} triệu</b></div>
      <div className="between stat"><span>Giá vốn</span><b>{cost} triệu</b></div>
      <div className="between stat"><span>Thắng mô phỏng</span><b>{money(result.win)}%</b></div>
      <div className="between stat"><span>Lãi kỳ vọng</span><b>{money(result.profit)} triệu</b></div>
      {blocked ? <a className="warning" href="#audit"><TriangleAlert /><span>Cần xử lý {remaining.length} tiêu chí trước khi chọn Go. <b>Mở hồ sơ ↗</b></span></a>
        : <div className="saving"><CircleCheck />Đã rà soát các tiêu chí mẫu</div>}
      {result.profit < 0 && <p className="red">Giá chào đang thấp hơn giá vốn.</p>}
      {decision ? <motion.div initial={{scale:.95}} animate={{scale:1}} className="decisionStamp" role="status"><b><CheckCheck/> Đã ghi nhận · {decision}</b>
        <button className="textLink full" onClick={() => onDecision('')}>Xem xét lại</button></motion.div>
        : <div className="decisions">
          <button className="secondary" onClick={() => setPending('No-Go')}>No-Go</button>
          <button className="primary" disabled={blocked} onClick={() => setPending('Go')}>Go</button>
        </div>}
    </section>
    {pending && <Dialog title={'Xác nhận ' + pending} close={() => setPending('')}>
      <p>Ghi nhận quyết định nội bộ cho phương án {result.name.toLowerCase()} với giá chào {result.price} triệu đồng trong phiên thử này?</p>
      <button className="primary" onClick={() => { onDecision(pending); setPending('') }}>Xác nhận {pending}</button>
    </Dialog>}
    {preview && <Dialog title="Bản tin qua email · Xem trước" close={() => onPreview(false)}>
      <p><b>{project.id} · {project.title}</b></p>
      <p>Hạn nộp {formatDeadline(project.deadline)}. Còn {remaining.length} mục cần xử lý. Quyết định hiện tại · {decision || 'Chờ duyệt'}.</p>
      <div className="emailFigures">
        <div><small>Điểm rủi ro hồ sơ</small><b>{risk}/100</b></div><div><small>Giá chào · {result.name}</small><b>{money(result.price)} triệu</b></div>
        <div><small>Tỷ lệ thắng mô phỏng</small><b>{money(result.win)}%</b></div><div><small>Lãi kỳ vọng</small><b>{money(result.profit)} triệu</b></div>
      </div><p><b>Đề xuất</b> · {recommendation}</p>
      <small>Điểm rủi ro là tỷ lệ tiêu chí còn mở, làm tròn trên thang 100.</small>
      {remaining.map(f => <p key={f.id}>{f.title} · E-HSMT trang {f.page_number}</p>)}
      {updates.length > 0 && <details><summary>Các tin đính kèm ({updates.length})</summary>
        {updates.map(u => <p key={u.type}><b>{u.title}</b><br/>{u.body}</p>)}
      </details>}
    </Dialog>}
  </div>
}
