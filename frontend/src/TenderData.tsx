import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Tender } from './tenderSchema'
export type { Tender } from './tenderSchema'
import * as demo from './data'
import { benchmark, digest } from './tech1Data'
import {
  auditFixture,
  defaultTech2Bundle,
  fetchLiveBundle,
  mapAuditFindings,
  mapParetoTiers,
  mapTcoCosts,
  paretoFixture,
  probeBackendHealth,
  tcoFixture,
  vndToMillion,
  type Tech2Bundle,
} from './tech2Data'

function buildSampleTender(audit = auditFixture, tco = tcoFixture, pareto = paretoFixture): Tender {
  return {
    project: {
      id: audit.project.id,
      title: audit.project.title,
      budget: vndToMillion(audit.project.budget_vnd),
      deadline: audit.project.closing_date,
    },
    findings: mapAuditFindings(audit),
    costs: mapTcoCosts(tco),
    pricing_tiers: mapParetoTiers(pareto),
    market: benchmark,
    updates: digest.updates.map(({ link, ...update }) => ({
      ...update,
      link: link === 'audit' || link === 'cost' ? link : 'simulation',
    })),
    specs: demo.matches.map(([label, count], i) => ({
      label,
      count,
      short: ['Cổng PoE', 'Công suất', 'Uplink', 'Kích thước'][i],
    })),
  }
}

export const sample: Tender = buildSampleTender()

type Source = 'sample' | 'file'
const TenderDataContext = createContext<{
  data: Tender
  source: Source
  version: number
  tech2: Tech2Bundle
  replace: (data: Tender, source: Source) => void
} | null>(null)

export function TenderProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState({ data: sample, source: 'sample' as Source, version: 0 })
  const [tech2, setTech2] = useState<Tech2Bundle>(defaultTech2Bundle)

  useEffect(() => {
    const controller = new AbortController()
    let active = true
    void (async () => {
      const health = await probeBackendHealth(controller.signal)
      if (!active || !health.ok) return
      try {
        const live = await fetchLiveBundle(controller.signal)
        if (!active) return
        setTech2(prev => ({
          ...prev,
          audit: live.audit,
          tco: live.tco,
          pareto: live.pareto,
          emailHtml: live.emailHtml,
          apiStatus: 'live-api',
          apiDataMode: health.data_mode,
        }))
        setState(s => s.source === 'sample'
          ? { ...s, data: buildSampleTender(live.audit, live.tco, live.pareto) }
          : s)
      } catch {
        // Keep verified local fixtures when live API is unavailable or incompatible.
      }
    })()
    return () => {
      active = false
      controller.abort()
    }
  }, [])

  return <TenderDataContext.Provider value={{
    ...state,
    tech2,
    replace: (data, source) => setState(s => ({ data, source, version: s.version + 1 })),
  }}>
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
