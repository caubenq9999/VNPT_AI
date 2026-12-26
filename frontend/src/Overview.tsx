import { useState } from 'react'
import {
  ArrowUpRight, BadgeCheck, ChartSpline, ChevronRight, CircleAlert, CircleCheck, Wallet,
} from 'lucide-react'
import {
  Area, AreaChart, CartesianGrid, ReferenceDot, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { money, money2, statuses, type Finding } from './data'
import type { StrategyTierResult } from './Strategy'
import type { McMode } from './tech2Data'

import { motion, useReducedMotion } from 'framer-motion'
import { useTender } from './TenderData'
import { xraySummary } from './tech1Data'
import './overview.css'

type Props = {
  remaining: Finding[]
  results: StrategyTierResult[]
  tier: number
  cost: number
  curvePoints: { price: number, win: number, profit: number }[]
  count: number
  mcMode: McMode
}

function Curve({ tier, results, curvePoints, count, mcMode }: Props) {
  const [metric, setMetric] = useState<'win' | 'profit'>('win')
  const reduced = useReducedMotion()
  const selected = results[tier]
  const rate = metric === 'win'
  const unit = rate ? '%' : ' tr'
  return <section className="card plate curve">
    <div className="plateHead">
      <h2>Hiệu quả chào giá</h2>
      <select aria-label="Chỉ số biểu đồ" value={metric} onChange={e => setMetric(e.target.value === 'win' ? 'win' : 'profit')}>
        <option value="win">Tỷ lệ thắng</option><option value="profit">Lãi kỳ vọng</option>
      </select>
    </div>
    <div className="curveSummary">
      <span>Giá chào <b>{selected.price} tr</b></span>
      <span>{rate ? 'Thắng mô phỏng' : 'Lãi kỳ vọng'} <b>{money2(selected[metric])}{unit}</b></span>
      <span>Kịch bản <b>{money(count)} · {mcMode === 'egp' ? 'e-GP' : 'Mẫu'}</b></span>
    </div>
    <div className="plot" aria-label="Trục ngang là giá chào tính bằng triệu đồng">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={curvePoints} margin={{ top: 8, left: 0, right: 14, bottom: 0 }}>
          <defs>
            <linearGradient id="outcome" x1="0" x2="0" y1="0" y2="1">
              <stop stopColor="#285aff" stopOpacity=".14" />
              <stop offset="1" stopColor="#285aff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="#e5e6ea" strokeDasharray="6 6" />
          <XAxis type="number" domain={['dataMin', 'dataMax']} tickFormatter={money} dataKey="price" tickLine={false} axisLine={false} minTickGap={18} tickMargin={8} />
          <YAxis width={44} tickLine={false} axisLine={false} domain={rate ? [0, 100] : ['auto', 'auto']}
            tickFormatter={v => money(v) + unit} />
          <Tooltip cursor={{ stroke: '#2563eb', strokeDasharray: '4 4' }} contentStyle={{ background: '#ffffffeb', border: '1px solid white', borderRadius: 14, boxShadow: '0 8px 28px #283e6a22' }} labelFormatter={v => 'Chào ' + v + ' triệu'} formatter={v => [money2(Number(v)) + unit, rate ? 'Thắng mô phỏng' : 'Lãi kỳ vọng']} />
          <ReferenceLine x={selected.price} stroke="#2457ff" strokeOpacity={.07} strokeWidth={28} />
          <Area type="monotone" dataKey={metric} stroke="#2057fc" strokeWidth={2} fill="url(#outcome)" isAnimationActive={!reduced} animationDuration={420} />
          <ReferenceDot x={selected.price} y={selected[metric]} r={5} fill="#2057fc" stroke="white" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  </section>
}

const sampleLabels = ['Thiết bị', 'Bản quyền', 'Bảo hành', 'Phụ kiện']

function Catalogue() {
  const { data: { specs }, source } = useTender()
  const [step, setStep] = useState<number | null>(null)
  if (source === 'sample') return <section className="card plate catalogue">
    <div className="plateHead"><h2>Spec X-Ray</h2><a className="jump" href="#audit/xray">Mở đối chiếu <ArrowUpRight /></a></div>
    <div className="xraySummary">
      <div><b>{xraySummary.analyzed_requirements}</b><span>Tiêu chí e-GP</span></div>
      <div><b>{xraySummary.total_vendors}</b><span>Hãng đối chiếu</span></div>
      <div><b>{xraySummary.medium_review_flags}</b><span>Cần rà lại</span></div>
    </div>
  </section>
  const last = specs[specs.length - 1]
  return <section className="card plate catalogue">
    <div className="plateHead"><h2>Thiết bị còn phù hợp</h2><a className="jump" href="#audit/xray">Spec X-Ray <ArrowUpRight /></a></div>
    <div className="funnel" style={{ gridTemplateColumns: 'repeat(' + specs.length + ',minmax(76px,1fr))' }} onMouseLeave={() => setStep(null)} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setStep(null) }}>
      {specs.map(({ label, short, count }, i) => <a key={label} href="#audit/xray" title={label} data-dim={step !== null && step !== i} onMouseEnter={() => setStep(i)} onFocus={() => setStep(i)}>
        <b>{count} mẫu</b><span>{short}</span><i aria-hidden="true" />
      </a>)}
    </div>
    {step !== null && specs[0].count <= 40 && <div className="specDots" aria-hidden="true">
      {Array.from({ length: specs[0].count }, (_, i) => <i key={i} data-match={i < specs[step].count} />)}
    </div>}
    <p>{step === null ? <>Còn <b>{last.count} trong {specs[0].count} mẫu</b> sau tất cả điều kiện.</> :
      <><b>{specs[step].label}</b> · còn {specs[step].count} mẫu{step > 0 && ', loại thêm ' + (specs[step - 1].count - specs[step].count) + ' mẫu'}.</>}</p>
  </section>
}

export default function Overview(props: Props) {
  const { remaining, results, tier, mcMode, count } = props
  const selected = results[tier]
  const { data: { project, findings, costs }, source } = useTender()
  const savings = costs.map(c => c.baseline - c.optimized)
  const passed = findings.length - remaining.length
  const failed = remaining.filter(f => f.status === 'fail').length
  const metrics = [
    { label: 'Giá chào', value: selected.price + ' triệu', note: selected.name, icon: Wallet, href: '#cost',
      tag: 'Giảm ' + money((1 - selected.price / project.budget) * 100) + '%', title: 'So với giá gói thầu' },
    { label: 'Lãi kỳ vọng', value: money2(selected.profit) + ' triệu', note: source === 'sample' ? (mcMode === 'egp' ? 'e-GP · ' + (count / 1000) + 'k' : 'Mẫu · ' + (count / 1000) + 'k') : 'Mô phỏng', icon: ChartSpline, href: '#simulation',
      danger: selected.profit < 0, tag: money2(selected.win) + '% thắng', title: 'Tỷ lệ thắng mô phỏng' },
    { label: 'Tiêu chí đạt', value: passed + ' / ' + findings.length, note: 'Tiêu chí', icon: BadgeCheck, href: '#audit/passed',
      tag: money(passed / findings.length * 100) + '%', title: 'Tỷ lệ tiêu chí đạt' },
    { label: 'Cần xử lý', value: remaining.length, note: 'Tiêu chí', icon: CircleAlert, href: remaining[0] ? '#audit/' + remaining[0].id : '#audit',
      danger: failed > 0, tag: failed + ' lỗi', title: 'Số tiêu chí không đạt' },
  ]
  return <div className="dashboard">
    <section className="summaryGrid" aria-label="Chỉ số gói thầu">
      {metrics.map(({ label, value, tag, title, note, danger, icon: Icon, href }) =>
        <motion.a key={label} href={href} layoutId={label === 'Cần xử lý' ? 'audit-kpi' : undefined} whileHover={{ y: -2 }} whileTap={{ scale: .985 }} className="card kpi">
          <div className="between"><i><Icon /></i><span className={danger ? 'alertText' : undefined} title={title}>{tag}</span></div>
          <div>{label}</div>
          <div className="between"><strong>{value}</strong><small>{note}</small></div>
        </motion.a>)}
    </section>
    <Curve {...props} />
    <section className="card plate savings">
      <div className="plateHead"><h2>Tiết kiệm với báo giá B</h2><a href="#cost" aria-label="So sánh báo giá" className="jump"><ArrowUpRight /></a></div>
      <small>So với báo giá A · triệu đồng</small>
      <div className="bars">
        {savings.map((amount, i) => <div key={(source === 'sample' ? sampleLabels[i] : costs[i].label)} title={costs[i].label}>
          <b>{amount}</b><i><span style={{ height: Math.max(0, amount) / Math.max(1, ...savings) * 100 + '%' }} /></i>
          <small>{(source === 'sample' ? sampleLabels[i] : costs[i].label)}</small>
        </div>)}
      </div>
    </section>
    <Catalogue />
    <section className="card plate pending">
      <div className="plateHead"><h2>Tiêu chí cần xử lý</h2><a className="jump" href="#audit">Xem tất cả <ArrowUpRight /></a></div>
      {remaining.length ? <>
        <div className="pendingRow"><span>Tiêu chí</span><span>Nhóm</span><span>Nguồn</span><span>Trạng thái</span></div>
        {remaining.slice(0, 6).map(f => <a className="pendingRow" key={f.id} href={'#audit/' + f.id}>
          <b>{f.title}</b><span>{f.group}</span><span>Trang {f.page_number}</span>
          <motion.span layoutId={'finding-' + f.id} className={'badge ' + f.status}>{statuses[f.status]}</motion.span><ChevronRight />
        </a>)}
        {remaining.length > 6 && <a className="textLink morePending" href="#audit">Xem thêm {remaining.length - 6} tiêu chí khác <ArrowUpRight /></a>}
      </> : <a className="saving" href="#digest"><CircleCheck /> Đã xử lý hết. Xem quyết định dự thầu <ArrowUpRight /></a>}
    </section>
    <section className="card plate odds">
      <div className="plateHead"><h2>Tỷ lệ thắng mô phỏng</h2><a href="#simulation" aria-label="So sánh phương án" className="jump"><ArrowUpRight /></a></div>
      <small>Theo phương án chào giá ({mcMode === 'egp' ? 'e-GP' : 'mẫu demo'})</small>
      <div className="bars">
        {results.map((result, i) => <div key={result.name} aria-current={tier === i ? 'true' : undefined}>
          <b>{money2(result.win)}%</b><i><span style={{ height: result.win + '%' }} /></i>
          <small>{result.name}</small>
        </div>)}
      </div>
    </section>
  </div>
}
