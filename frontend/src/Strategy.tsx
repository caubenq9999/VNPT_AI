import { lazy, Suspense, useState } from 'react'
import {
  ArrowRight, Check, CheckCheck, ChevronRight, CircleCheck, FilePenLine, ChartNoAxesCombined, ReceiptText, Mail, TriangleAlert,
  Zap, Scale, ShieldCheck, ArrowUpRight,
} from 'lucide-react'
import { money, money2, type Finding } from './data'
import { Dialog } from './ui'

import { motion } from 'framer-motion'
import { Counter, spring } from './Motion'
import { formatDeadline, useTender } from './TenderData'
import { benchmark as egpBenchmark, ciscoEvidence, digest as marketDigest } from './tech1Data'
import { digestUpdateKey, vndToMillion, type McMode, type McScenarioResult } from './tech2Data'
const PriceChart = lazy(() => import('./PriceChart'))

export type StrategyTierResult = {
  id?: string
  config_id?: string
  name: string
  price: number
  extra: number
  detail: string
  tierCost: number
  win: number
  profit: number
  tech_score?: number
  pareto_optimal?: boolean
  recommended?: boolean
}

interface StrategyProps {
  tier: number
  cost: number
  choose: (index: number) => void
  results: StrategyTierResult[]
}

const tierIcons = [Zap, Scale, ShieldCheck]

function Options({ tier, choose, results, showWin = false }: StrategyProps & { showWin?: boolean }) {
  return <div className="options">
    {results.map((item, i) => {
      const Icon = tierIcons[i] ?? Scale
      return <button key={item.name} className="card option" onClick={() => choose(i)} aria-pressed={tier === i}>
        <div className="between">
          <h3><Icon />{item.name}</h3>
          <span className="radio">{tier === i && <motion.i layoutId="tier-indicator" transition={spring}><Check /></motion.i>}</span>
        </div>
        {(item.recommended || item.tech_score !== undefined) && <div className="tierMeta">
          {item.recommended && <span className="techBadge suggested" title="Gợi ý chờ duyệt">Gợi ý</span>}
          {item.tech_score !== undefined && <span className="techBadge">{item.tech_score} đ KT</span>}
        </div>}
        <strong>{item.price} <small>triệu ₫</small></strong>
        {showWin ? <>
          <div className="between"><span>Thắng mô phỏng</span><b>{money2(item.win)}%</b></div>
          <div className="between"><span>Lãi kỳ vọng</span><b>{money2(item.profit)} triệu</b></div>
        </> : <>
          <p className="detailClamp" title={item.detail}>{item.detail}</p>
          <div className="between"><span>Giá vốn</span><b>{money(item.tierCost)} triệu</b></div>
          <div className="between"><span>Lãi khi thắng</span><b className={item.price >= item.tierCost ? 'green' : 'red'}>{money(item.price - item.tierCost)} triệu</b></div>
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
  const { data: { market, costs, project, pricing_tiers: tiers }, source, tech2 } = useTender()
  const tco = tech2.tco
  const pareto = tech2.pareto
  const tcoBlocked = source === 'sample' && tco.status === 'insufficient_data'
  const multiSeg = egpBenchmark.segments.multi_bidder_it
  const demoRef = vndToMillion(pareto.market_reference_vnd)
  const egpMultiRef = vndToMillion(pareto.real_egp_multi_bidder_ref_vnd)
  const egpAllRef = vndToMillion(market.competitive_price_vnd)
  const benchmarkRef = source === 'sample' ? egpMultiRef : egpAllRef
  const delta = tiers[tier].price - benchmarkRef
  const maxSaving = Math.max(...costs.map(c => c.baseline - c.optimized))

  return <>
    {tcoBlocked && <div className="warning"><TriangleAlert /> Thiếu dữ liệu báo giá đủ chuẩn kỹ thuật để tối ưu TCO. Cần bổ sung nguồn hợp lệ.</div>}
    <div className="split pricing">
      <section className="card pad">
        <div className="between">
          <h2>{source === 'sample' ? 'Tổng chi phí (TCO) · Minh họa' : 'Tổng chi phí (TCO)'}</h2>
          <small>Triệu đồng{source === 'sample' ? ` · tiết kiệm ${money2(tco.savings_pct)}%` : ''}</small>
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
        <label className="switch">
          <input type="checkbox" checked={optimized} disabled={tcoBlocked} onChange={onOptimize} />
          Dùng báo giá B để tiết kiệm {baseline - reduced} triệu đồng
        </label>
      </section>
      <section className="card pad">
        <h2>Tham chiếu thị trường</h2>
        {source === 'sample' ? <>
          <p>{multiSeg.n_similar_bids} gói đa nhà thầu e-GP · trung vị giảm {money2(multiSeg.discount_median)}%</p>
          <div className="amount">{money(egpMultiRef)} <small>triệu ₫</small></div>
          <div className="between stat"><span>16 gói CNTT e-GP</span><b>{money(egpAllRef)} triệu</b></div>
          <div className="between stat"><span>Mốc minh họa mẫu</span><b>{money(demoRef)} triệu (42 gói)</b></div>
          <div className="between stat"><span>Giá gói thầu</span><b>{money(project.budget)} triệu</b></div>
          <div className="block" key={tier}>Chào {tiers[tier].price} tr {delta < 0 ? 'thấp hơn' : 'cao hơn'} mốc e-GP {money(Math.abs(delta))} tr.</div>
        </> : <>
          <p>{market.n_similar_bids} gói đối chiếu · {market.segment}</p>
          <div className="amount">{money(benchmarkRef)} <small>triệu ₫</small></div>
          <div className="between stat"><span>Giá gói thầu</span><b>{money(project.budget)} triệu</b></div>
          <div className="between stat"><span>Mức giảm trung bình</span><b>{money(market.discount_mean)}%</b></div>
          <div className="between stat"><span>Nhà thầu mỗi gói</span><b>{money(market.bidders_mean)}</b></div>
          <div className="block" key={tier}>Giá chào {tiers[tier].price} triệu {delta < 0 ? 'thấp hơn' : 'cao hơn'} mức tham chiếu {money(Math.abs(delta))} triệu.</div>
        </>}
      </section>
    </div>

    <div className="between sectionHead"><h2>Ba phương án chào giá</h2>
      <a href="#simulation" className="textLink">Mô phỏng cạnh tranh <ArrowRight /></a></div>
    <Options {...props} />
    <div className="tierOutcome" aria-live="polite"><span>{props.results[tier].name}</span>
      <span>Thắng mô phỏng <b><Counter value={props.results[tier].win} decimals={2} />%</b></span>
      <span>Lãi kỳ vọng <b><Counter value={props.results[tier].profit} decimals={2} /> triệu</b></span>
    </div>

    {source === 'sample' && <details className="card pad extraPanel">
      <summary>Chi tiết {tco.items.length} dòng BoQ & {tco.rejected_non_compliant_candidates.length} ứng viên bị loại</summary>
      <p className="caption">{tco.optimization_scope}</p>
      <div className="detailTableWrap">
        <table className="detailTable">
          <thead><tr><th>Dòng BoQ</th><th>Mã chọn (Hãng)</th><th>Nhà cung cấp</th><th>Vốn A (tr)</th><th>Vốn B (tr)</th><th>Tiết kiệm</th><th>Minh chứng</th></tr></thead>
          <tbody>
            {tco.items.map(item => (
              <tr key={item.boq_line}>
                <td><b>{item.boq_line}</b><br /><small>{item.item_name} (SL {item.quantity})</small></td>
                <td><b>{item.alt_sku}</b><br /><small>Hãng: {item.vendor}</small></td>
                <td>{item.supplier}</td>
                <td>{money(vndToMillion(item.baseline_line_tco_vnd))}</td>
                <td><b>{money(vndToMillion(item.optimized_line_tco_vnd))}</b></td>
                <td className="green">+{money(vndToMillion(item.line_savings_vnd))}</td>
                <td>{item.catalog_file === 'cisco_cat1300_hi.pdf'
                  ? <a className="textLink" href={ciscoEvidence} target="_blank" rel="noreferrer">Catalogue tr.{item.catalog_page} <ArrowUpRight /></a>
                  : <span className="mutedText">Chưa có PDF kiểm chứng</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {tco.rejected_non_compliant_candidates.length > 0 && <div className="rejectedBox">
        <b>Ứng viên bị loại do không đạt kỹ thuật</b>
        {tco.rejected_non_compliant_candidates.map(rej => (
          <p key={rej.boq_line + rej.sku}>
            <code>{rej.boq_line}</code> · <b>{rej.sku}</b> ({money(vndToMillion(rej.total_cost_vnd))} tr) — {rej.reject_reason} (tr.{rej.catalog_page}).
          </p>
        ))}
      </div>}
    </details>}

    {source === 'sample' && <details className="card pad extraPanel">
      <summary>Biên Pareto ({pareto.pareto_frontier.length} đạt biên · {pareto.dominated_configs_pruned.length} bị trội · {pareto.rejected_below_tech_threshold.length} bị loại)</summary>
      <p className="caption">{pareto.scope_note} {pareto.threshold_note}</p>
      <div className="detailTableWrap">
        <table className="detailTable">
          <thead><tr><th>Trạng thái</th><th>Cấu hình</th><th>Giá vốn (tr)</th><th>Điểm KT</th><th>Giao hàng</th><th>Rủi ro BH</th></tr></thead>
          <tbody>
            {pareto.pareto_frontier.map(c => <tr key={c.id}><td><span className="badge pass">Đạt biên</span></td><td><b>{c.label}</b><br /><small>{c.id}</small></td><td>{money(vndToMillion(c.cost_vnd))}</td><td>{c.tech_score}</td><td>{c.delivery_days} ngày</td><td>{c.warranty_risk_score}</td></tr>)}
            {pareto.dominated_configs_pruned.map(c => <tr key={c.id}><td><span className="badge review">Bị trội</span></td><td>{c.label}<br /><small>{c.id}</small></td><td>{money(vndToMillion(c.cost_vnd))}</td><td>{c.tech_score}</td><td>{c.delivery_days} ngày</td><td>{c.warranty_risk_score}</td></tr>)}
            {pareto.rejected_below_tech_threshold.map(c => <tr key={c.id}><td><span className="badge fail">Loại</span></td><td>{c.label}<br /><small>{c.id}</small></td><td>{money(vndToMillion(c.cost_vnd))}</td><td>{c.tech_score}</td><td>{c.delivery_days} ngày</td><td>{c.warranty_risk_score}</td></tr>)}
          </tbody>
        </table>
      </div>
    </details>}

    {source === 'sample' && <details className="card pad extraPanel">
      <summary>Benchmark 6 phân khúc e-GP</summary>
      {Object.values(egpBenchmark.segments).map(group => <div key={group.segment} className="between stat">
        <b>{group.segment}</b><span>{group.n_similar_bids} gói · TB {money2(group.discount_mean)}% · TV {money2(group.discount_median)}% · {money2(group.bidders_mean)} NT{group.fallback_used ? ' · dự phòng' : ''}</span>
      </div>)}
      <p>Các nhóm có thể trùng gói. Nhóm thiếu mẫu (&lt; 5) dùng mức giảm dự phòng 7,29%.</p>
    </details>}
  </>
}

type SimulationProps = StrategyProps & {
  curvePoints: { price: number, win: number, profit: number }[]
  count: number
  shift: number
  mcMode: McMode
  mcScenario: McScenarioResult | null
  onCount: (n: number) => void
  onShift: (n: number) => void
  onMcMode: (mode: McMode) => void
}

export function Simulation(props: SimulationProps) {
  const { results, tier, curvePoints, shift, count, mcMode, mcScenario, onShift, onCount, onMcMode } = props
  const selected = results[tier]
  const { data: { market, project }, source, tech2 } = useTender()
  const mc = tech2.montecarlo
  const baseDiscount = source === 'sample'
    ? (mcMode === 'egp' ? egpBenchmark.segments.multi_bidder_it.discount_median : 6.0)
    : market.discount_mean
  const optimalGridPrice = mcScenario ? vndToMillion(mcScenario.optimal_price_point.bid_price_vnd) : null
  const inSample = mc.in_sample_dispersion_check

  return <>
    <section className="card pad">
      <div className="between simHeader">
        <h2>Mô phỏng Monte Carlo</h2>
        <div className="simControls">
          {source === 'sample' && <div className="modeToggle" role="group" aria-label="Chế độ mô phỏng">
            <button type="button" aria-pressed={mcMode === 'egp'} onClick={() => onMcMode('egp')}>e-GP (8 gói)</button>
            <button type="button" aria-pressed={mcMode === 'demo'} onClick={() => onMcMode('demo')}>Mẫu (6%)</button>
          </div>}
          <select aria-label="Số kịch bản" value={count} onChange={e => onCount(Number(e.target.value))}>
            {[1000, 5000, 10000].map(n => <option key={n} value={n}>{money(n)} kịch bản</option>)}
          </select>
        </div>
      </div>
      {source === 'sample' && mcScenario && <div className="metaStrip">
        <span><b>{mcScenario.n_rivals_effective}</b> đối thủ</span>
        <span>Seed <b>{mcScenario.seed}</b></span>
        <span>Vốn <b>{money(vndToMillion(mcScenario.cost_vnd))} tr</b></span>
        {optimalGridPrice !== null && <span>Tối ưu <b>{money(optimalGridPrice)} tr</b></span>}
        {mcScenario.shift_pp !== 0 && <span>Dịch <b>{mcScenario.shift_pp > 0 ? `+${mcScenario.shift_pp}` : mcScenario.shift_pp} đ%</b></span>}
      </div>}
      <div className="forecast">
        <div><span>Giá chào · {selected.name}</span><strong><Counter value={selected.price} /> <small>triệu ₫</small></strong></div>
        <div><span>Thắng mô phỏng</span><strong><Counter value={selected.win} decimals={2} />%</strong></div>
        <div><span>Lãi kỳ vọng</span><strong className={selected.profit >= 0 ? 'green' : 'red'}><Counter value={selected.profit} decimals={2} /> <small>triệu ₫</small></strong></div>
      </div>
      <div className="legend">
        <span>Thắng mô phỏng (%)</span><span>Lãi kỳ vọng (triệu ₫)</span>
        {curvePoints.some(p => p.profit < 0) && <span className="loss">Lỗ kỳ vọng (triệu ₫)</span>}
      </div>
      <div className="chart">
        <Suspense fallback={<p>Đang tải biểu đồ…</p>}>
          <PriceChart points={curvePoints} price={selected.price} />
        </Suspense>
      </div>
      <p className="caption center">Giá chào (triệu đồng) · Giá vốn phương án {selected.name.toLowerCase()}: {money(selected.tierCost)} triệu đồng</p>
      <div className="sensitivity">
        <label htmlFor="discount">Mức giảm giá giả định <b>{money2(baseDiscount + shift)}%</b></label>
        <input id="discount" type="range" min="-4" max="4" step="0.5" value={shift} onChange={e => onShift(Number(e.target.value))} />
        <button className="textLink" onClick={() => onShift(0)}>Đặt lại</button>
      </div>
    </section>

    <div className="between sectionHead"><h2>So sánh kết quả</h2><a className="textLink" href="#digest">Xem quyết định <ArrowRight /></a></div>
    <Options {...props} showWin />

    {source === 'sample' && <details className="card pad extraPanel">
      <summary>So sánh hiệu chỉnh theo phân khúc (ở giá Cân bằng 930 triệu, 10.000 lượt)</summary>
      <div className="detailTableWrap">
        <table className="detailTable">
          <thead><tr><th>Phân khúc</th><th>Số gói</th><th>Trung vị giảm</th><th>Đối thủ</th><th>Sigma dùng</th><th>Win% (930tr)</th><th>Lãi KV (tr)</th></tr></thead>
          <tbody>
            {Object.entries(mc.segment_calibration_impact).map(([key, seg]) => (
              <tr key={key}>
                <td><b>{seg.segment_label}</b>{seg.fallback_used && <> <span className="techBadge suggested">Dự phòng</span></>}<br /><small>{seg.note}</small></td>
                <td>{seg.n_similar_bids}</td>
                <td>{money2(seg.discount_median)}%</td>
                <td>{seg.n_rivals_effective}</td>
                <td>{seg.sigma_used_pct !== null ? `${money2(seg.sigma_used_pct)} đ%` : '—'}</td>
                <td>{seg.simulated && seg.balanced_930m_win_prob_pct !== null ? <b>{money2(seg.balanced_930m_win_prob_pct)}%</b> : <span className="mutedText">Thiếu dữ liệu đối thủ (không mô phỏng)</span>}</td>
                <td>{seg.simulated && seg.balanced_930m_expected_profit_vnd !== null ? money2(vndToMillion(seg.balanced_930m_expected_profit_vnd)) : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>}

    <details className="extraPanel"><summary>Giả định và cách đọc biểu đồ</summary>
      {source === 'sample' ? <>
        <p>{mc.parameters.std_note}. Độ lệch chuẩn mô phỏng hiện tại: {money2(mc.parameters.std_pct_assumed)} điểm phần trăm. Chế độ <b>e-GP</b> dùng trung vị {money2(mc.parameters.discount_median_pct)}% với {mc.parameters.n_rivals_effective} đối thủ hiệu dụng; chế độ <b>Mẫu</b> dùng trung bình 6% với 1 đối thủ.</p>
        <p><b>Độ phủ nội mẫu:</b> {inSample.within_1_sigma_count}/{inSample.n_rows} gói ({money(inSample.within_1_sigma_pct)}%) nằm trong 1σ quanh trung bình {money2(inSample.anchor_mean_pct)}% của chính tập 16 gói ({inSample.scope}).</p>
        <p>{mc.transparency_note}</p>
      </> : <>
        <p>Dùng tham số thị trường từ file đã nhập và thuật toán mô phỏng của prototype. Mỗi lượt lấy một mức giảm của giá cạnh tranh thấp nhất theo phân phối chuẩn, độ lệch chuẩn {money(market.discount_std)} điểm phần trăm. Giá giới hạn trong khoảng 0 đến {money(project.budget)} triệu.</p>
        <p>Giả định hồ sơ đều đạt kỹ thuật, giá chào thấp hơn giá cạnh tranh thì thắng. Lãi kỳ vọng = tỷ lệ thắng × (giá chào − giá vốn).</p>
      </>}
    </details>
  </>
}

const newsIcons = { audit: FilePenLine, cost: ReceiptText, simulation: ChartNoAxesCombined }

export interface DecisionRecord {
  choice: 'Go' | 'No-Go'
  actor: string
  note: string
  timestamp: string
}

export interface AuditLogEntry {
  id: string
  time: string
  actor: string
  action: string
  detail: string
}

interface DigestProps {
  result: StrategyTierResult
  preview: boolean
  onPreview: (open: boolean) => void
  remaining: Finding[]
  cost: number
  decision: DecisionRecord | null
  onDecision: (value: DecisionRecord | null) => void
  auditLog: AuditLogEntry[]
  read: string[]
  onRead: (items: string[]) => void
}

export function Digest({ result, remaining, cost, decision, onDecision, auditLog, read, onRead, preview, onPreview }: DigestProps) {
  const { data: { project, updates, findings }, source, version, tech2 } = useTender()
  const digestDate = source === 'sample' ? marketDigest.digest_date : 'imported'
  const updateKeys = updates.map((u, idx) => digestUpdateKey(digestDate, version, u, idx))
  const risk = Math.round(remaining.length / findings.length * 100)
  const recommendation = remaining.length ? 'Tạm hoãn nộp và xử lý các tiêu chí còn mở.' : result.profit < 0 ? 'Xem lại giá chào vì lãi kỳ vọng đang âm.' : 'Có thể trình duyệt dự thầu với phương án đã chọn.'
  const [pending, setPending] = useState<'Go' | 'No-Go' | ''>('')
  const [actor, setActor] = useState('Nguyễn Minh Anh — Trưởng nhóm đấu thầu')
  const [note, setNote] = useState('')
  const blocked = remaining.length > 0

  return <><div className="split">
    <section className="card pad">
      <div className="between">
        <h2>{source === 'sample' ? 'Bản tin ' + marketDigest.digest_date.split('-').reverse().join('/') : 'Bản tin gói thầu'}</h2>
        <button className="textLink" onClick={() => onRead(updateKeys)} disabled={read.length === updates.length}>
          <CheckCheck />{read.length === updates.length ? 'Đã đọc hết' : 'Đánh dấu đã đọc'}
        </button>
      </div>
      {updates.map((u, idx) => {
        const key = updateKeys[idx]
        const Icon = newsIcons[u.link]
        const unread = !read.includes(key)
        return <a key={key} className="update" title={u.body} href={source === 'sample' && u.type === 'X-Ray Kỹ thuật' ? '#audit/xray' : '#' + u.link}
          onClick={() => { if (unread) onRead([...read, key]) }}>
          <Icon className={'newsIcon ' + u.link} />
          <div>
            <div className="between"><small className={unread ? 'unread' : ''}>{u.type}</small><small>{u.time}</small></div>
            <h3>{u.title} <ChevronRight /></h3><p>{u.body}</p>
          </div>
        </a>
      })}
      <button className="secondary" onClick={() => onPreview(true)}><Mail />Xem trước email</button>
      {source === 'sample' && <p className="quietFoot">BT-2026-018-01 giả định, tách riêng IB2600615415-01 · vnSocial chờ khóa API.</p>}
    </section>
    <section className="card pad decisionPanel">
      <h2>Quyết định dự thầu</h2>
      <p>Đóng thầu {formatDeadline(project.deadline)}</p>
      <div className="between stat"><span>Phương án</span><b>{result.name}</b></div>
      <div className="between stat"><span>Giá chào</span><b>{result.price} triệu</b></div>
      <div className="between stat"><span>Giá vốn</span><b>{money(cost)} triệu</b></div>
      <div className="between stat"><span>Thắng mô phỏng</span><b>{money2(result.win)}%</b></div>
      <div className="between stat"><span>Lãi kỳ vọng</span><b>{money2(result.profit)} triệu</b></div>
      {blocked ? <a className="warning" href="#audit"><TriangleAlert /><span>Cần xử lý {remaining.length} tiêu chí trước khi chọn Go. <b>Mở hồ sơ ↗</b></span></a>
        : <div className="saving"><CircleCheck />Đã rà soát các tiêu chí mẫu</div>}
      {result.profit < 0 && <p className="red">Giá chào đang thấp hơn giá vốn.</p>}
      {decision ? <motion.div initial={{ scale: .95 }} animate={{ scale: 1 }} className="decisionStamp" role="status">
        <b><CheckCheck /> Đã ghi nhận · {decision.choice}</b>
        <small className="decisionMeta">{decision.actor} · {decision.timestamp}</small>
        {decision.note && <p className="decisionNote">“{decision.note}”</p>}
        <button className="textLink full" onClick={() => onDecision(null)}>Xem xét lại</button>
      </motion.div>
        : <div className="decisions">
          <button className="secondary" onClick={() => { setNote(''); setPending('No-Go') }}>No-Go</button>
          <button className="primary" disabled={blocked} onClick={() => { setNote(''); setPending('Go') }}>Go</button>
        </div>}
    </section>
    {pending && <Dialog title={'Xác nhận ' + pending} close={() => setPending('')}>
      <p>Ghi nhận quyết định nội bộ cho phương án <b>{result.name}</b> với giá chào <b>{result.price} triệu đồng</b> (Human-in-the-loop, Điều 16 Luật Đấu thầu).</p>
      <div className="hitlForm">
        <label>
          <span>Người phê duyệt</span>
          <input
            type="text"
            value={actor}
            onChange={e => setActor(e.target.value)}
            placeholder="Họ tên & chức danh"
          />
        </label>
        <label>
          <span>Ghi chú / Lý do (tùy chọn)</span>
          <textarea
            rows={3}
            value={note}
            onChange={e => setNote(e.target.value)}
            placeholder={pending === 'Go' ? 'Ví dụ: Đã kiểm tra chứng thư bảo lãnh và giá vốn mới nhất.' : 'Ví dụ: Rủi ro kỹ thuật cao / biên lợi nhuận chưa đạt mục tiêu.'}
          />
        </label>
      </div>
      <button
        className="primary"
        disabled={!actor.trim()}
        onClick={() => {
          onDecision({
            choice: pending,
            actor: actor.trim(),
            note: note.trim(),
            timestamp: new Intl.DateTimeFormat('vi-VN', {
              dateStyle: 'short',
              timeStyle: 'medium',
              timeZone: 'Asia/Ho_Chi_Minh',
            }).format(new Date()),
          })
          setPending('')
        }}
      >Xác nhận {pending}</button>
    </Dialog>}
    {preview && (source === 'sample'
      ? <Dialog wide title="Hộp thư BidTrap Hunter · 3 thư mẫu (Tech #2)" close={() => onPreview(false)}>
        <div className="emailSummaryStrip">
          <span>Phiên hiện tại: <b>{project.id}</b> · Phương án <b>{result.name}</b> ({result.price} tr) · Thắng <b>{money2(result.win)}%</b> · Lãi KV <b>{money2(result.profit)} tr</b> · Còn <b>{remaining.length}</b> mục chặn · Quyết định: <b>{decision ? `${decision.choice} (${decision.actor})` : 'Chờ duyệt'}</b></span>
        </div>
        <iframe title="Hộp thư BidTrap Hunter" sandbox="allow-scripts" srcDoc={tech2.emailHtml} className="emailFrame" />
      </Dialog>
      : <Dialog title="Bản tin qua email · Xem trước" close={() => onPreview(false)}>
        <p><b>{project.id} · {project.title}</b></p>
        <p>Hạn nộp {formatDeadline(project.deadline)}. Còn {remaining.length} mục cần xử lý. Quyết định hiện tại · {decision ? `${decision.choice} (${decision.actor})` : 'Chờ duyệt'}.</p>
        <div className="emailFigures">
          <div><small>Điểm rủi ro hồ sơ</small><b>{risk}/100</b></div><div><small>Giá chào · {result.name}</small><b>{money(result.price)} triệu</b></div>
          <div><small>Tỷ lệ thắng mô phỏng</small><b>{money2(result.win)}%</b></div><div><small>Lãi kỳ vọng</small><b>{money2(result.profit)} triệu</b></div>
        </div><p><b>Đề xuất</b> · {recommendation}</p>
        <small>Điểm rủi ro là tỷ lệ tiêu chí còn mở, làm tròn trên thang 100.</small>
        {remaining.map(f => <p key={f.id}>{f.title} · E-HSMT trang {f.page_number}</p>)}
        {updates.length > 0 && <details><summary>Các tin đính kèm ({updates.length})</summary>
          {updates.map((u, idx) => <p key={updateKeys[idx]}><b>{u.title}</b><br />{u.body}</p>)}
        </details>}
      </Dialog>)}
  </div>
  <details className="card pad extraPanel" open={auditLog.length > 1}>
    <summary>Nhật ký phê duyệt (Human-in-the-loop) · {auditLog.length} sự kiện</summary>
    <p className="caption">Mọi xác nhận tiêu chí, thay đổi tham số giá/mô phỏng (tự hủy quyết định cũ) và phê duyệt Go/No-Go đều được ghi dấu thời gian GMT+7 và xuất kèm báo cáo CSV.</p>
    <ul className="auditTrailList">
      {auditLog.slice(0, 12).map(entry => (
        <li key={entry.id}>
          <div className="between"><b>{entry.action}</b><small>{entry.time}</small></div>
          <span>{entry.detail}</span>
          <small className="mutedText">Người thực hiện: {entry.actor}</small>
        </li>
      ))}
    </ul>
  </details>
  </>
}
