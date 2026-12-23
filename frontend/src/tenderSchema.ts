import { z } from 'zod'

const label = z.string().trim().min(1)
const amount = z.number().finite().nonnegative()
const page = z.number().int().positive()
const finding = z.object({
  id: label.regex(/^[\w-]+$/).refine(id => !['xray','passed'].includes(id)), title: label, group: label,
  status: z.enum(['pass', 'fail', 'review']), page_number: page, draftPage: page,
  requirement: label, source: label, value: label, reason: label,
  action: label.optional(), suggestedModel: label.optional(), correction: label.optional(),
  minimumCheck: z.object({ actual: amount, minimum: amount.positive(), unit: label }).optional(),
}).refine(f => f.status === 'pass' || Boolean(f.action && f.correction), { message: 'Cần action và correction cho tiêu chí còn mở' })
const spec = z.object({ label, short: label, count: amount.int() })
const schema = z.object({
  project: z.object({ id: label, title: label, budget: amount.positive(), deadline: z.iso.datetime({ offset: true }) }),
  findings: z.array(finding).min(1).refine(items => new Set(items.map(f => f.id)).size === items.length, 'Mã tiêu chí trùng'),
  costs: z.array(z.object({ label, baseline: amount, optimized: amount })).min(1),
  pricing_tiers: z.array(z.object({ name: label, price: amount.positive(), extra: amount, detail: label })).length(3),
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
