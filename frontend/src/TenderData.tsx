import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import type { Tender } from './tenderSchema'
export type { Tender } from './tenderSchema'
import type { DraftCompareStats, PdfScanStats } from './pdfScanner'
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

export const SESSION_KEY = 'bidtrap_session_v1'

function hasSavedActiveSession(): boolean {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY)
    if (!raw) return false
    const parsed = JSON.parse(raw) as { active?: unknown }
    return parsed?.active === true
  } catch {
    return false
  }
}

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

export type Source = 'sample' | 'file' | 'pdf'
export interface UploadedPdfInfo {
  url: string
  fileName: string
  isObjectUrl: boolean
  stats: PdfScanStats
}

export interface UploadedDraftPdfInfo {
  url: string
  fileName: string
  isObjectUrl: boolean
  stats: DraftCompareStats
}

const TenderDataContext = createContext<{
  data: Tender
  source: Source
  version: number
  sessionActive: boolean
  uploadedPdf: UploadedPdfInfo | null
  uploadedDraftPdf: UploadedDraftPdfInfo | null
  tech2: Tech2Bundle
  replace: (data: Tender, source: Source, pdfInfo?: UploadedPdfInfo | null, draftPdfInfo?: UploadedDraftPdfInfo | null) => void
  attachDraftPdf: (data: Tender, draftPdfInfo: UploadedDraftPdfInfo) => void
  resetToBlank: () => void
} | null>(null)

export function TenderProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{
    data: Tender
    source: Source
    version: number
    sessionActive: boolean
    uploadedPdf: UploadedPdfInfo | null
    uploadedDraftPdf: UploadedDraftPdfInfo | null
  }>(() => ({
    data: sample,
    source: 'sample',
    version: 0,
    sessionActive: hasSavedActiveSession(),
    uploadedPdf: null,
    uploadedDraftPdf: null,
  }))
  const [tech2, setTech2] = useState<Tech2Bundle>(defaultTech2Bundle)
  const pdfUrlRef = useRef<UploadedPdfInfo | null>(null)
  const draftPdfUrlRef = useRef<UploadedDraftPdfInfo | null>(null)

  useEffect(() => {
    return () => {
      if (pdfUrlRef.current?.isObjectUrl) URL.revokeObjectURL(pdfUrlRef.current.url)
      if (draftPdfUrlRef.current?.isObjectUrl) URL.revokeObjectURL(draftPdfUrlRef.current.url)
    }
  }, [])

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

  const replace = (
    data: Tender,
    source: Source,
    pdfInfo: UploadedPdfInfo | null = null,
    draftPdfInfo: UploadedDraftPdfInfo | null = null,
  ) => {
    const prev = pdfUrlRef.current
    if (prev?.isObjectUrl && prev.url !== pdfInfo?.url) URL.revokeObjectURL(prev.url)
    pdfUrlRef.current = pdfInfo

    const prevDraft = draftPdfUrlRef.current
    if (prevDraft?.isObjectUrl && prevDraft.url !== draftPdfInfo?.url) URL.revokeObjectURL(prevDraft.url)
    draftPdfUrlRef.current = draftPdfInfo

    setState(s => ({
      data,
      source,
      uploadedPdf: pdfInfo,
      uploadedDraftPdf: draftPdfInfo,
      sessionActive: true,
      version: s.version + 1,
    }))
  }

  const attachDraftPdf = (data: Tender, draftPdfInfo: UploadedDraftPdfInfo) => {
    const prevDraft = draftPdfUrlRef.current
    if (prevDraft?.isObjectUrl && prevDraft.url !== draftPdfInfo.url) URL.revokeObjectURL(prevDraft.url)
    draftPdfUrlRef.current = draftPdfInfo
    setState(s => ({
      ...s,
      data,
      uploadedDraftPdf: draftPdfInfo,
      version: s.version + 1,
    }))
  }

  const resetToBlank = () => {
    if (pdfUrlRef.current?.isObjectUrl) URL.revokeObjectURL(pdfUrlRef.current.url)
    pdfUrlRef.current = null
    if (draftPdfUrlRef.current?.isObjectUrl) URL.revokeObjectURL(draftPdfUrlRef.current.url)
    draftPdfUrlRef.current = null
    try { window.localStorage.removeItem(SESSION_KEY) } catch { /* ignore */ }
    setState(s => ({
      data: sample,
      source: 'sample',
      uploadedPdf: null,
      uploadedDraftPdf: null,
      sessionActive: false,
      version: s.version + 1,
    }))
  }

  return <TenderDataContext.Provider value={{
    ...state,
    tech2,
    replace,
    attachDraftPdf,
    resetToBlank,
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
