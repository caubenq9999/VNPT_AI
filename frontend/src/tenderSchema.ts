import { z } from 'zod'

const label = z.string().trim().min(1)
const amount = z.number().finite().nonnegative()
const page = z.number().int().positive()
const evidenceRef = z.object({
  source: label,
  pdf_page: page,
  table: label,
  value_w: z.number().finite(),
})
const verifiedAlt = z.object({
  id: label,
  vendor: label,
  model_compliant_alt: label,
  source_file: label,
  page_number: page,
  source_url: label,
  verified_in_pdf: z.boolean(),
})
const finding = z.object({
  id: label.regex(/^[\w-]+$/).refine(id => !['xray','passed'].includes(id)), title: label, group: label,
  status: z.enum(['pass', 'fail', 'review']), page_number: page, draftPage: page,
  requirement: label, source: label, value: label, reason: label,
  action: label.optional(), suggestedModel: label.optional(), correction: label.optional(),
  minimumCheck: z.object({ actual: amount, minimum: amount.positive(), unit: label }).optional(),
  rule_code: label.optional(),
  source_file: label.optional(),
  check_detail: z.record(z.string(), z.unknown()).optional(),
  evidence_refs: z.array(evidenceRef).optional(),
  verified_alternatives: z.array(verifiedAlt).optional(),
  spec_table_discrepancy_w: z.number().finite().optional(),
  conservative_power_w: z.number().finite().optional(),
  post_fix_conservative_check_passed: z.boolean().optional(),
  deterministic: z.boolean().optional(),
  evaluation_mode: label.optional(),
}).refine(f => f.status === 'pass' || Boolean(f.action && f.correction), { message: 'Cần action và correction cho tiêu chí còn mở' })
const spec = z.object({ label, short: label, count: amount.int() })
const pricingTier = z.object({
  id: label.optional(),
  config_id: label.optional(),
  name: label,
  price: amount.positive(),
  extra: amount,
  detail: label,
  cost_optimized_vnd: z.number().int().positive().optional(),
  cost_baseline_vnd: z.number().int().positive().optional(),
  tech_score: z.number().finite().optional(),
  pareto_optimal: z.boolean().optional(),
  recommended: z.boolean().optional(),
})
const schema = z.object({
  project: z.object({ id: label, title: label, budget: amount.positive(), deadline: z.iso.datetime({ offset: true }) }),
  findings: z.array(finding).min(1).refine(items => new Set(items.map(f => f.id)).size === items.length, 'Mã tiêu chí trùng'),
  costs: z.array(z.object({ label, baseline: amount, optimized: amount })).min(1),
  pricing_tiers: z.array(pricingTier).length(3),
  market: z.object({ segment: label, n_similar_bids: amount.int(), discount_mean: amount.max(100), discount_std: amount,
    bidders_mean: amount, competitive_price_vnd: amount }),
  specs: z.array(spec).min(1).refine(rows => rows[0].count > 0 && rows.every((r,i) => !i || r.count <= rows[i-1].count), 'Số mẫu phải giảm dần'),
  updates: z.array(z.object({ type: label, time: label, title: label, body: label, link: z.enum(['audit','cost','simulation']) })),
})
export type Tender = z.infer<typeof schema>
export function parseTender(raw: string): Tender {
  let json: unknown
  try { json = JSON.parse(raw.replace(/^\uFEFF/, '')) } catch { throw Error('JSON sai cú pháp. Kiểm tra dấu phẩy và dấu ngoặc.') }
  const parsed = schema.safeParse(json)
  if (!parsed.success) throw Error(parsed.error.issues.slice(0,6).map(issue => {
    const field = issue.path.join('.') || 'gói thầu'
    if (field === 'project.deadline') return 'project.deadline cần ngày giờ ISO có múi giờ'
    return field + ' · ' + (issue.code === 'invalid_type' ? 'thiếu hoặc sai kiểu dữ liệu' : issue.message)
  }).join('\n'))
  return parsed.data
}
