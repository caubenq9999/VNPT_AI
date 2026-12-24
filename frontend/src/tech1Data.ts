import benchmark from '../../data/samples/market_benchmark.sample.json'
import digest from '../../data/samples/market_digest.sample.json'
import { bt_2026_018_demo_evidence, index_stats, summary } from '../../data/samples/xray_result.sample.json'
import cisco from '../../data/datasheets/cisco_cat1300_hi.pdf?url'

export { benchmark, digest, bt_2026_018_demo_evidence as demoEvidence }
export const ciscoPdfBase = cisco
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
