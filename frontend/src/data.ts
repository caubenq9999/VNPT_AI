// T3-01. Dữ liệu minh họa cục bộ, giá tính theo triệu đồng.
export const project = {
  id: 'BT-2026-018',
  title: 'Mua sắm thiết bị mạng và hệ thống camera',
  budget: 1000,
  deadline: '28/12/2026 · 10:00',
}

export const ciscoPdf = 'https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-1300-series-switches/nb-06-cat1300-ser-data-sheet-cte-en.pdf#page=20'

export const statuses = {
  pass: 'Đạt',
  fail: 'Không đạt',
  review: 'Cần kiểm tra',
}
export type Status = keyof typeof statuses

export interface EvidenceRef {
  source: string
  pdf_page: number
  table: string
  value_w: number
}

export interface VerifiedAlternative {
  id: string
  vendor: string
  model_compliant_alt: string
  source_file: string
  page_number: number
  source_url: string
  verified_in_pdf: boolean
}

export interface Finding {
  id: string
  title: string
  group: string
  status: Status
  page_number: number
  requirement: string
  source: string
  draftPage: number
  value: string
  reason: string
  action?: string
  suggestedModel?: string
  correction?: string
  minimumCheck?: { actual: number, minimum: number, unit: string }
  rule_code?: string
  source_file?: string
  check_detail?: Record<string, unknown>
  evidence_refs?: EvidenceRef[]
  verified_alternatives?: VerifiedAlternative[]
  spec_table_discrepancy_w?: number
  conservative_power_w?: number
  post_fix_conservative_check_passed?: boolean
  deterministic?: boolean
  evaluation_mode?: string
}

export const findings: Finding[] = [
  {
    id: 'KT-01', title: 'Công suất cấp nguồn PoE', group: 'Kỹ thuật', status: 'fail',
    page_number: 32, requirement: 'Tổng công suất PoE ≥ 250 W',
    source: 'Catalogue Cisco', draftPage: 20, value: 'C1300-24P-4G · 195 W',
    minimumCheck: { actual: 195, minimum: 250, unit: 'W' },
    reason: 'Thiết bị trong bản khai thiếu 55 W so với mức tối thiểu.',
    action: 'Mẫu này cấp 375 W cho 24 cổng PoE. Kiểm tra báo giá trước khi đổi mã.',
    suggestedModel: 'C1300-24FP-4G',
    correction: 'C1300-24FP-4G · 375 W',
  },
  {
    id: 'BL-01', title: 'Hiệu lực bảo lãnh dự thầu', group: 'Bảo lãnh', status: 'fail',
    page_number: 8, requirement: 'Ít nhất 120 ngày từ ngày đóng thầu',
    source: 'Thư bảo lãnh', draftPage: 1, value: '110 ngày từ ngày đóng thầu',
    minimumCheck: { actual: 110, minimum: 120, unit: 'ngày' },
    reason: 'Thư bảo lãnh còn thiếu 10 ngày hiệu lực theo yêu cầu của gói.',
    action: 'Đề nghị ngân hàng cấp lại bảo lãnh đủ thời hạn và đối chiếu ngày hiệu lực trên thư mới.',
    correction: '120 ngày từ ngày đóng thầu',
  },
  {
    id: 'KT-02', title: 'Bản quyền quản lý camera', group: 'Kỹ thuật', status: 'review',
    page_number: 36, requirement: 'Kích hoạt đủ 24 kênh khi bàn giao',
    source: 'Bảng chào giá', draftPage: 3, value: 'Chưa ghi số kênh bản quyền',
    reason: 'Báo giá liệt kê phần mềm quản lý nhưng thiếu số kênh đã kích hoạt.',
    action: 'Đối chiếu phụ lục bản quyền với nhà cung cấp và xác nhận phí kích hoạt đủ 24 kênh đã nằm trong giá.',
    correction: 'Đã xác nhận bản quyền 24 kênh',
  },
  {
    id: 'KT-03', title: 'Số cổng mạng hỗ trợ PoE', group: 'Kỹ thuật', status: 'pass',
    page_number: 32, requirement: 'Tối thiểu 24 cổng PoE',
    source: 'Catalogue Cisco', draftPage: 20, value: '24 cổng PoE',
    reason: 'Cả hai mã switch trong ví dụ đều có 24 cổng hỗ trợ PoE.',
  },
  {
    id: 'HS-01', title: 'Thời hạn bảo hành', group: 'Thương mại', status: 'review',
    page_number: 41, requirement: 'Bảo hành tại chỗ trong 36 tháng',
    source: 'Cam kết bảo hành', draftPage: 2, value: '36 tháng, chưa rõ địa điểm',
    reason: 'Chưa có cam kết thực hiện bảo hành tại địa điểm lắp đặt.',
    action: 'Yêu cầu nhà cung cấp xác nhận phạm vi bảo hành tại chỗ và kiểm tra chi phí đi lại.',
    correction: '36 tháng tại địa điểm lắp đặt',
  },
  {
    id: 'BL-02', title: 'Giá trị bảo lãnh dự thầu', group: 'Bảo lãnh', status: 'pass',
    page_number: 8, requirement: 'Tối thiểu 15.000.000 đồng',
    source: 'Thư bảo lãnh', draftPage: 1, value: '15.000.000 đồng',
    reason: 'Số tiền bảo lãnh đáp ứng yêu cầu của hồ sơ mẫu.',
  },
  {
    id: 'HS-02', title: 'Tiến độ bàn giao', group: 'Thương mại', status: 'pass',
    page_number: 14, requirement: 'Trong 45 ngày kể từ khi hợp đồng có hiệu lực',
    source: 'Kế hoạch triển khai', draftPage: 2, value: '40 ngày kể từ khi hợp đồng có hiệu lực',
    reason: 'Tiến độ dự kiến sớm hơn yêu cầu 5 ngày.',
  },
  {
    id: 'KT-04', title: 'Độ phân giải camera', group: 'Kỹ thuật', status: 'pass',
    page_number: 35, requirement: 'Tối thiểu 4 MP',
    source: 'Bảng hàng kỹ thuật', draftPage: 3, value: '4 MP',
    reason: 'Độ phân giải bằng ngưỡng yêu cầu.',
  },
  {
    id: 'HS-03', title: 'Số lượng camera', group: 'Biểu mẫu', status: 'pass',
    page_number: 12, requirement: '24 camera IP',
    source: 'Bảng chào giá', draftPage: 3, value: '24 camera IP',
    reason: 'Số lượng trong bảng chào giá trùng với danh mục mời thầu.',
  },
  {
    id: 'KT-05', title: 'Dung lượng lưu trữ', group: 'Kỹ thuật', status: 'pass',
    page_number: 37, requirement: 'Tối thiểu 12 TB hữu dụng',
    source: 'Bảng hàng kỹ thuật', draftPage: 4, value: '16 TB hữu dụng',
    reason: 'Dung lượng hữu dụng cao hơn mức tối thiểu 4 TB.',
  },
  {
    id: 'KT-06', title: 'Chuẩn bảo vệ ngoài trời', group: 'Kỹ thuật', status: 'pass',
    page_number: 35, requirement: 'IP67', source: 'Bảng hàng kỹ thuật', draftPage: 3, value: 'IP67',
    reason: 'Chuẩn bảo vệ trùng với yêu cầu trong Chương V.',
  },
  {
    id: 'HS-04', title: 'Hiệu lực hồ sơ dự thầu', group: 'Biểu mẫu', status: 'pass',
    page_number: 9, requirement: 'Tối thiểu 90 ngày',
    source: 'Đơn dự thầu', draftPage: 1, value: '90 ngày',
    reason: 'Thời hạn trong đơn dự thầu khớp yêu cầu.',
  },
]

export const matches = [
  ['24 cổng PoE trở lên', 12],
  ['Công suất từ 250 W', 7],
  ['Uplink tối thiểu 4 cổng', 4],
  ['Đúng kích thước 445 × 288 × 44 mm', 1],
] as const

export const market = {
  segment: 'Thiết bị mạng và camera',
  n_similar_bids: 42,
  discount_mean: 6,
  discount_std: 3.2,
  bidders_mean: 3.1,
  competitive_price_vnd: 940_000_000,
  fallback_used: false,
}

export const costs = [
  { label: 'Thiết bị sau chiết khấu', baseline: 780, optimized: 752 },
  { label: 'Bản quyền 24 kênh', baseline: 55, optimized: 45 },
  { label: 'Bảo hành 36 tháng', baseline: 45, optimized: 43 },
  { label: 'Phụ kiện và triển khai', baseline: 45, optimized: 40 },
]
export const tiers = [
  { name: 'Tấn công', price: 910, extra: 0, detail: 'Gói cơ bản, bàn giao trong 40 ngày' },
  { name: 'Cân bằng', price: 930, extra: 0, detail: 'Gói cơ bản, giữ biên lợi nhuận cao hơn' },
  { name: 'Dự phòng', price: 965, extra: 12, detail: 'Thêm nguồn dự phòng và hỗ trợ mở rộng' },
]

export const updates = [
  { type: 'Sửa đổi hồ sơ', time: '08:30', title: 'Nâng mức công suất PoE từ 180 W lên 250 W', body: 'Bản sửa đổi 01 thay đổi chỉ tiêu KT-01 ở trang 32. Cần rà lại mã switch và báo giá.', link: 'audit' },
  { type: 'Báo giá', time: '08:10', title: 'Đã có báo giá trọn bộ từ nhà cung cấp B', body: 'Kiểm tra chi phí bản quyền, bảo hành tại chỗ và phụ kiện trước khi chọn phương án.', link: 'cost' },
  { type: 'Thị trường', time: '07:45', title: 'Cập nhật nhóm gói thiết bị mạng và camera', body: 'Giá tham chiếu của 42 gói mẫu là 940 triệu đồng. Kiểm tra độ nhạy của lợi nhuận theo giá chào.', link: 'simulation' },
] as const

export function money(value: number) {
  return value.toLocaleString('vi-VN', { maximumFractionDigits: 1 })
}

export function money2(value: number) {
  return value.toLocaleString('vi-VN', { maximumFractionDigits: 2 })
}

// One synthetic minimum competing price per scenario. Reuse the same draws across tiers.
export function simulation(count: number, shift: number, budget = project.budget, benchmark: Pick<typeof market, 'discount_mean' | 'discount_std'> = market) {
  let seed = 174
  function random() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  const samples = Array.from({ length: count }, () => {
    const normal = Math.sqrt(-2 * Math.log(random())) * Math.cos(2 * Math.PI * random())
    const discount = benchmark.discount_mean + shift + normal * benchmark.discount_std
    return Math.min(budget, Math.max(0, budget * (1 - discount / 100)))
  })
  return (price: number, cost: number) => {
    const rate = samples.filter(minBid => price < minBid).length / count
    return { price, win: rate * 100, profit: (price - cost) * rate }
  }
}

export function priceCurve(evaluate: ReturnType<typeof simulation>, cost: number, prices = tiers.map(t => t.price)) {
  const min = Math.min(...prices), max = Math.max(...prices)
  const pad = Math.max((max - min) / 4, max * .01)
  const low = Math.max(0, min - pad), high = max + pad
  const grid = Array.from({length: 21}, (_, i) => Number((low + (high - low) * i / 20).toPrecision(7)))
  return [...new Set([...grid, ...prices])].sort((a,b) => a-b).map(price => evaluate(price, cost))
}
