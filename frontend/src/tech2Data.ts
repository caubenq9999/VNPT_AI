import auditSample from '../../backend/samples/audit_result.sample.json'
import tcoSample from '../../backend/samples/tco_optimization.sample.json'
import paretoSample from '../../backend/samples/pareto_tiers.sample.json'
import montecarloSample from '../../backend/samples/montecarlo_result.sample.json'
import emailPreviewHtmlSample from '../../backend/samples/daily_email_preview.html?raw'
import { benchmark } from './tech1Data'
import type { EvidenceRef, Finding, Status, VerifiedAlternative } from './data'

const envApiBase = (import.meta.env.VITE_API_BASE as string | undefined)?.trim().replace(/\/+$/, '')
const isLocalHost = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
export const API_BASE = envApiBase || (isLocalHost ? 'http://127.0.0.1:8000/api/v1' : '')

export type AuditPayload = typeof auditSample
export type TcoPayload = typeof tcoSample
export type ParetoPayload = typeof paretoSample
export type MonteCarloPayload = typeof montecarloSample

export type McMode = 'egp' | 'demo'

export interface PriceCurvePoint {
  bid_price_vnd: number
  bid_price_trieu: number
  cost_vnd: number
  margin_if_win_vnd: number
  win_prob_pct: number
  expected_profit_vnd: number
  expected_profit_trieu: number
}

export interface ScenarioTierSummary {
  tier_id: string
  name: string
  bid_price_vnd: number
  cost_optimized_vnd: number
  cost_baseline_vnd: number
  win_prob_pct: number
  expected_profit_optimized_vnd: number
  expected_profit_baseline_vnd: number
  expected_profit_uplift_vnd: number
}

export interface McScenarioResult {
  schema_version: string
  mode: McMode
  seed: number
  n_trials: number
  shift_pp: number
  cost_vnd: number
  n_rivals_effective: number
  optimal_price_point: PriceCurvePoint
  tiers: ScenarioTierSummary[]
  price_curve: PriceCurvePoint[]
  source?: 'fixture' | 'client' | 'live-api'
}

export interface Tech2Bundle {
  audit: AuditPayload
  tco: TcoPayload
  pareto: ParetoPayload
  montecarlo: MonteCarloPayload
  emailHtml: string
  apiStatus: 'fixtures' | 'live-api'
  apiDataMode: string
}

export function assertSchema11<T extends { schema_version?: string }>(payload: T, label: string): T {
  if (!payload || payload.schema_version !== '1.1') {
    throw new Error(`${label}: yêu cầu schema_version "1.1", nhận được "${payload?.schema_version ?? 'trống'}"`)
  }
  return payload
}

export const auditFixture = assertSchema11(auditSample, 'audit_result')
export const tcoFixture = assertSchema11(tcoSample, 'tco_optimization')
export const paretoFixture = assertSchema11(paretoSample, 'pareto_tiers')
export const montecarloFixture = assertSchema11(montecarloSample, 'montecarlo_result')
export const emailPreviewHtmlFixture = emailPreviewHtmlSample

export const vndToMillion = (vnd: number) => vnd / 1_000_000

export function mapAuditFindings(audit: AuditPayload): Finding[] {
  return audit.findings.map(raw => {
    const f = raw as Record<string, unknown>
    const statusRaw = String(f.status)
    const status: Status = statusRaw === 'pass' || statusRaw === 'fail' || statusRaw === 'review' ? statusRaw : 'review'
    const checkDetail = (f.check_detail && typeof f.check_detail === 'object') ? f.check_detail as Record<string, unknown> : undefined
    let minimumCheck: Finding['minimumCheck']
    if (f.id === 'KT-01' && checkDetail && typeof checkDetail.draft_normalized === 'number' && typeof checkDetail.req_normalized === 'number') {
      minimumCheck = {
        actual: checkDetail.draft_normalized,
        minimum: checkDetail.req_normalized,
        unit: typeof checkDetail.base_unit === 'string' ? checkDetail.base_unit : 'W',
      }
    } else if (f.id === 'BL-01' && checkDetail && typeof checkDetail.actual_days === 'number' && typeof checkDetail.required_days === 'number') {
      minimumCheck = {
        actual: checkDetail.actual_days,
        minimum: checkDetail.required_days,
        unit: 'ngày',
      }
    }
    return {
      id: String(f.id),
      title: String(f.title),
      group: String(f.group),
      status,
      page_number: Number(f.page_number),
      requirement: String(f.requirement),
      source: String(f.source),
      draftPage: Number(f.draftPage),
      value: String(f.value),
      reason: String(f.reason),
      action: typeof f.action === 'string' ? f.action : undefined,
      suggestedModel: f.id === 'KT-01' ? 'C1300-24FP-4G' : undefined,
      correction: typeof f.correction === 'string' ? f.correction : undefined,
      minimumCheck,
      rule_code: typeof f.rule_code === 'string' ? f.rule_code : undefined,
      source_file: typeof f.source_file === 'string' ? f.source_file : undefined,
      check_detail: checkDetail,
      evidence_refs: Array.isArray(f.evidence_refs) ? f.evidence_refs as EvidenceRef[] : undefined,
      verified_alternatives: Array.isArray(f.verified_alternatives) ? f.verified_alternatives as VerifiedAlternative[] : undefined,
      spec_table_discrepancy_w: typeof f.spec_table_discrepancy_w === 'number' ? f.spec_table_discrepancy_w : undefined,
      conservative_power_w: typeof f.conservative_power_w === 'number' ? f.conservative_power_w : undefined,
      post_fix_conservative_check_passed: typeof f.post_fix_conservative_check_passed === 'boolean' ? f.post_fix_conservative_check_passed : undefined,
      deterministic: typeof f.deterministic === 'boolean' ? f.deterministic : undefined,
      evaluation_mode: typeof f.evaluation_mode === 'string' ? f.evaluation_mode : undefined,
    }
  })
}

export function mapTcoCosts(tco: TcoPayload) {
  return tco.cost_breakdown.map(row => ({
    label: row.label,
    baseline: vndToMillion(row.baseline_vnd),
    optimized: vndToMillion(row.optimized_vnd),
  }))
}

export function mapParetoTiers(pareto: ParetoPayload) {
  return pareto.tiers.map(t => ({
    id: t.tier_id,
    config_id: t.config_id,
    name: t.name,
    price: vndToMillion(t.bid_price_vnd),
    extra: vndToMillion(t.extra_cost_vnd),
    detail: t.detail,
    cost_optimized_vnd: t.cost_optimized_vnd,
    cost_baseline_vnd: t.cost_baseline_vnd,
    tech_score: t.tech_score,
    pareto_optimal: t.pareto_optimal,
    recommended: t.recommended,
  }))
}

const DEFAULT_SEED = 174
const ROBUST_STD_PCT = 3.2
const EXPECTED_MAX: Record<number, number> = {
  1: 0.0, 2: 0.5642, 3: 0.8463, 4: 1.0294, 5: 1.1630,
  6: 1.2672, 7: 1.3522, 8: 1.4236, 9: 1.4850, 10: 1.5388,
}

function round2(value: number) {
  return Math.round(value * 100) / 100
}

function round1(value: number) {
  return Math.round(value * 10) / 10
}

export function effectiveRivals(biddersMean: number) {
  return Math.max(0, Math.floor(biddersMean - 1.0 + 0.5))
}

function createRng(seed = DEFAULT_SEED) {
  let state = seed % 2147483647
  if (state <= 0) state = 1
  const random = () => {
    state = (state * 16807) % 2147483647
    return state / 2147483647.0
  }
  const normal = () => {
    const u1 = Math.max(random(), 1e-12)
    const u2 = random()
    return Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2)
  }
  return { normal }
}

function sampleMinCompetitorBids(
  budgetVnd: number,
  meanPct: number,
  stdPct: number,
  nRivals: number,
  nTrials: number,
  seed = DEFAULT_SEED,
): number[] {
  const orderShift = EXPECTED_MAX[nRivals] ?? EXPECTED_MAX[10]
  const rng = createRng(seed)
  const samples = new Array<number>(nTrials)
  if (nRivals === 1) {
    for (let i = 0; i < nTrials; i++) {
      const disc = Math.max(0.0, Math.min(40.0, meanPct + rng.normal() * stdPct))
      samples[i] = budgetVnd * (1.0 - disc / 100.0)
    }
    return samples
  }
  const perRivalStd = Math.max(0.5, stdPct * 0.75)
  const center = Math.max(0.5, meanPct - orderShift * perRivalStd)
  for (let i = 0; i < nTrials; i++) {
    let best = Infinity
    for (let r = 0; r < nRivals; r++) {
      const disc = Math.max(0.0, Math.min(40.0, center + rng.normal() * perRivalStd))
      const bid = budgetVnd * (1.0 - disc / 100.0)
      if (bid < best) best = bid
    }
    samples[i] = best
  }
  return samples
}

function evaluatePrice(bidPriceVnd: number, costVnd: number, samples: number[]): PriceCurvePoint {
  let wins = 0
  for (let i = 0; i < samples.length; i++) {
    if (bidPriceVnd < samples[i]) wins++
  }
  const rate = wins / samples.length
  const margin = bidPriceVnd - costVnd
  const profit = margin * rate
  return {
    bid_price_vnd: bidPriceVnd,
    bid_price_trieu: round1(vndToMillion(bidPriceVnd)),
    cost_vnd: costVnd,
    margin_if_win_vnd: margin,
    win_prob_pct: round2(rate * 100.0),
    expected_profit_vnd: Math.round(profit),
    expected_profit_trieu: round2(vndToMillion(profit)),
  }
}

function bestPoint(curve: PriceCurvePoint[]) {
  let best = curve[0]
  for (let i = 1; i < curve.length; i++) {
    if (curve[i].expected_profit_vnd > best.expected_profit_vnd) best = curve[i]
  }
  return best
}

export function runTech2Scenario(params: {
  nTrials: number
  shift: number
  costVnd: number
  mode: McMode
  pareto?: ParetoPayload
  benchmarkData?: typeof benchmark
  mcFixture?: MonteCarloPayload
}): McScenarioResult {
  const pareto = params.pareto ?? paretoFixture
  const benchmarkData = params.benchmarkData ?? benchmark
  const mcFixture = params.mcFixture ?? montecarloFixture
  const { nTrials, shift, costVnd, mode } = params

  const multi = benchmarkData.segments.multi_bidder_it
  const rivals = mode === 'demo' ? 1 : effectiveRivals(multi.bidders_mean)

  if (nTrials === 10000 && shift === 0 && mode === 'egp') {
    const byCost = mcFixture.egp_calibrated_10k.price_curve_by_cost as Record<string, PriceCurvePoint[]>
    const cachedCurve = byCost[String(costVnd)]
    if (cachedCurve && cachedCurve.length > 0) {
      return {
        schema_version: '1.1',
        mode,
        seed: mcFixture.seed,
        n_trials: 10000,
        shift_pp: 0,
        cost_vnd: costVnd,
        n_rivals_effective: rivals,
        optimal_price_point: bestPoint(cachedCurve),
        tiers: mcFixture.egp_calibrated_10k.tiers,
        price_curve: cachedCurve,
        source: 'fixture',
      }
    }
  }

  const mean = mode === 'demo' ? 6.0 : Number(multi.discount_median)
  const samples = sampleMinCompetitorBids(pareto.budget_vnd, mean + shift, ROBUST_STD_PCT, rivals, nTrials, DEFAULT_SEED)
  const curve = Array.from({ length: 21 }, (_, i) => evaluatePrice((890 + i * 5) * 1_000_000, costVnd, samples))
  const tiers: ScenarioTierSummary[] = pareto.tiers.map(t => {
    const opt = evaluatePrice(t.bid_price_vnd, t.cost_optimized_vnd, samples)
    const base = evaluatePrice(t.bid_price_vnd, t.cost_baseline_vnd, samples)
    return {
      tier_id: t.tier_id,
      name: t.name,
      bid_price_vnd: t.bid_price_vnd,
      cost_optimized_vnd: t.cost_optimized_vnd,
      cost_baseline_vnd: t.cost_baseline_vnd,
      win_prob_pct: opt.win_prob_pct,
      expected_profit_optimized_vnd: opt.expected_profit_vnd,
      expected_profit_baseline_vnd: base.expected_profit_vnd,
      expected_profit_uplift_vnd: opt.expected_profit_vnd - base.expected_profit_vnd,
    }
  })
  return {
    schema_version: '1.1',
    mode,
    seed: DEFAULT_SEED,
    n_trials: nTrials,
    shift_pp: shift,
    cost_vnd: costVnd,
    n_rivals_effective: rivals,
    optimal_price_point: bestPoint(curve),
    tiers,
    price_curve: curve,
    source: 'client',
  }
}

export function digestUpdateKey(date: string, version: number, u: { type: string, time: string }, index: number) {
  return `${date}|v${version}|${u.type}|${u.time}|${index}`
}

export async function probeBackendHealth(parentSignal?: AbortSignal): Promise<{ ok: boolean, data_mode: string }> {
  if (!API_BASE) return { ok: false, data_mode: 'static-client-engine' }
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), 1200)
  const onParentAbort = () => controller.abort()
  parentSignal?.addEventListener('abort', onParentAbort, { once: true })
  try {
    const res = await fetch(`${API_BASE}/health`, { signal: controller.signal })
    if (!res.ok) return { ok: false, data_mode: 'local-fixtures' }
    const data = await res.json() as { status?: string, data_mode?: string }
    return { ok: data.status === 'ok', data_mode: data.data_mode ?? 'local-fixtures' }
  } catch {
    return { ok: false, data_mode: 'local-fixtures' }
  } finally {
    window.clearTimeout(timer)
    parentSignal?.removeEventListener('abort', onParentAbort)
  }
}

export async function fetchLiveBundle(signal?: AbortSignal) {
  const [auditRes, tcoRes, paretoRes, digestRes] = await Promise.all([
    fetch(`${API_BASE}/audit`, { signal }),
    fetch(`${API_BASE}/tco`, { signal }),
    fetch(`${API_BASE}/pareto`, { signal }),
    fetch(`${API_BASE}/digest/preview`, { signal }),
  ])
  if (!auditRes.ok || !tcoRes.ok || !paretoRes.ok || !digestRes.ok) {
    throw new Error('Không tải được đủ dữ liệu từ FastAPI cục bộ.')
  }
  const [audit, tco, pareto, emailHtml] = await Promise.all([
    auditRes.json() as Promise<AuditPayload>,
    tcoRes.json() as Promise<TcoPayload>,
    paretoRes.json() as Promise<ParetoPayload>,
    digestRes.text(),
  ])
  return {
    audit: assertSchema11(audit, '/api/v1/audit'),
    tco: assertSchema11(tco, '/api/v1/tco'),
    pareto: assertSchema11(pareto, '/api/v1/pareto'),
    emailHtml,
  }
}

export async function fetchLiveMonteCarlo(
  params: { nTrials: number, shift: number, costVnd: number, mode: McMode },
  signal?: AbortSignal,
): Promise<McScenarioResult> {
  const query = new URLSearchParams({
    n_trials: String(params.nTrials),
    shift: String(params.shift),
    cost_vnd: String(params.costVnd),
    mode: params.mode,
  })
  const res = await fetch(`${API_BASE}/montecarlo?${query.toString()}`, { signal })
  if (!res.ok) throw new Error(`HTTP ${res.status} từ /api/v1/montecarlo`)
  const data = assertSchema11(await res.json() as McScenarioResult, '/api/v1/montecarlo')
  return { ...data, source: 'live-api' }
}

export const defaultTech2Bundle: Tech2Bundle = {
  audit: auditFixture,
  tco: tcoFixture,
  pareto: paretoFixture,
  montecarlo: montecarloFixture,
  emailHtml: emailPreviewHtmlFixture,
  apiStatus: 'fixtures',
  apiDataMode: 'local-fixtures',
}
