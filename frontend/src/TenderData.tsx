import { createContext, useContext, useState, type ReactNode } from 'react'
import type { Tender } from './tenderSchema'
export type { Tender } from './tenderSchema'
import * as demo from './data'
import { benchmark, ciscoSpec, digest } from './tech1Data'

export const sample: Tender = {
  project: { ...demo.project, deadline: '2026-12-28T10:00:00+07:00' }, findings: demo.findings.map(f => f.source === 'Catalogue Cisco' ? { ...f, draftPage: ciscoSpec.page_number } : f),
  costs: demo.costs, pricing_tiers: demo.tiers, market: benchmark,
  updates: digest.updates.map(({link, ...update}) => ({
    ...update, link: link === 'audit' || link === 'cost' ? link : 'simulation',
  })),
  specs: demo.matches.map(([label,count],i) => ({label, count, short: ['Cổng PoE','Công suất','Uplink','Kích thước'][i]})),
}
type Source = 'sample' | 'file'
const TenderDataContext = createContext<{
  data: Tender, source: Source, version: number, replace: (data: Tender, source: Source) => void
} | null>(null)
export function TenderProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState({data: sample, source: 'sample' as Source, version: 0})
  return <TenderDataContext.Provider value={{...state, replace: (data, source) => setState(s => ({data, source, version: s.version + 1}))}}>
    {children}
  </TenderDataContext.Provider>
}
export function useTender() {
  const ctx = useContext(TenderDataContext)
  if (!ctx) throw Error('TenderProvider required')
  return ctx
}
export const formatDeadline = (value: string) => new Intl.DateTimeFormat('vi-VN', {
  dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh',
}).format(new Date(value))
