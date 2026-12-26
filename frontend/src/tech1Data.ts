import benchmark from '../../data/samples/market_benchmark.sample.json'
import digest from '../../data/samples/market_digest.sample.json'
import { bt_2026_018_demo_evidence, index_stats, summary } from '../../data/samples/xray_result.sample.json'
import cisco from '../../data/datasheets/cisco_cat1300_hi.pdf?url'
import demoHsdtPdf from './assets/E-HSDT_GiaLap_IB2600552382.pdf?url'

export { benchmark, digest, bt_2026_018_demo_evidence as demoEvidence }
export const ciscoPdfBase = cisco
export const demoHsdtPdfUrl = demoHsdtPdf
export const demoHsdtFileName = 'E-HSDT_GiaLap_IB2600552382.pdf'
export const xraySummary = { ...summary, ...index_stats }

function getCiscoSpec() {
  const evidence = bt_2026_018_demo_evidence.find(item => item.vendor === 'Cisco')
  if (!evidence || !('model_baseline' in evidence)) throw Error('Thiếu minh chứng Cisco cho BT-2026-018')
  return evidence
}
export const ciscoSpec = getCiscoSpec()
export const ciscoEvidence = cisco + '#page=' + ciscoSpec.page_number

const tenderPdfs = import.meta.glob<string>('../../data/ehsmt/*.pdf', { eager: true, query: '?url', import: 'default' })
export function tenderPage(file: string, page: number) {
  const pdf = tenderPdfs['../../data/ehsmt/' + file]
  return pdf ? pdf + '#page=' + page : undefined
}

export interface BundledEhsmtPdf {
  id: string
  fileName: string
  label: string
  title: string
  url: string
}

const bundledMeta: Omit<BundledEhsmtPdf, 'url'>[] = [
  {
    id: 'IB2600552382',
    fileName: 'IB2600552382_ChuongV_Switch_Wifi_HUB.pdf',
    label: 'IB2600552382 · Switch & WiFi (ĐH Ngân hàng TP.HCM)',
    title: 'Chương V E-HSMT Switch & WiFi — ĐH Ngân hàng TP.HCM',
  },
  {
    id: 'IB2600615415',
    fileName: 'IB2600615415_ChuongV_Switch_CATPDN.pdf',
    label: 'IB2600615415 · Switch mạng (Công an TP. Đà Nẵng)',
    title: 'Chương V E-HSMT Switch mạng — Công an TP. Đà Nẵng',
  },
  {
    id: 'IB2600630190',
    fileName: 'IB2600630190_ChuongV_Camera_ThueTQ.pdf',
    label: 'IB2600630190 · Hệ thống Camera (Thuế Tuyên Quang)',
    title: 'Chương V E-HSMT Hệ thống Camera — Thuế Tuyên Quang',
  },
]

export const bundledEhsmtPdfs: BundledEhsmtPdf[] = bundledMeta
  .map(item => {
    const url = tenderPdfs['../../data/ehsmt/' + item.fileName]
    return url ? { ...item, url } : null
  })
  .filter((item): item is BundledEhsmtPdf => item !== null)
