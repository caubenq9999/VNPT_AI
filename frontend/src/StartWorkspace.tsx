import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight, Braces, CheckCircle2, Circle, Clock, Download, FileSpreadsheet, FileText, FileUp,
  Files, Loader2, ShieldCheck, Sparkles, TriangleAlert, X,
} from 'lucide-react'
import { Liquid } from './Liquid'
import { download } from './ui'
import { parseTender } from './tenderSchema'
import { sample, useTender, type Tender, type UploadedDraftPdfInfo, type UploadedPdfInfo } from './TenderData'
import { bundledEhsmtPdfs, demoHsdtFileName, demoHsdtPdfUrl, type BundledEhsmtPdf } from './tech1Data'
import type { ScanProgressEvent } from './pdfScanner'

export const PIPELINE_STEPS = [
  {
    title: 'Đọc cấu trúc & kiểm tra tài liệu',
    subtitle: 'Xác thực định dạng E-HSMT / E-HSDT cục bộ',
  },
  {
    title: 'Smart Page Router (text & trang scan)',
    subtitle: 'Phân loại từng trang, giữ nguyên page_number gốc',
  },
  {
    title: 'Rule Engine & Đối chiếu E-HSDT',
    subtitle: 'Tách ràng buộc số học & so khớp song song hai PDF',
  },
  {
    title: 'Đối chiếu benchmark e-GP & dựng dashboard',
    subtitle: 'Tính cấu hình TCO/Pareto & chuẩn bị mô phỏng giá',
  },
] as const

export interface IntakeState {
  busy: boolean
  label: string
  stepIndex: number
  percent: number
  detail: string
  startedAt: number | null
  finishedMs: number | null
  error: string
}

const initialIntakeState: IntakeState = {
  busy: false,
  label: '',
  stepIndex: 0,
  percent: 0,
  detail: '',
  startedAt: null,
  finishedMs: null,
  error: '',
}

export interface PdfInputSource {
  file?: File
  url?: string
  fileName: string
  packageIdHint?: string
  titleHint?: string
}

function waitAbortable(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException('Đã hủy tác vụ', 'AbortError'))
      return
    }
    const timer = window.setTimeout(() => {
      signal.removeEventListener('abort', onAbort)
      resolve()
    }, ms)
    const onAbort = () => {
      window.clearTimeout(timer)
      reject(new DOMException('Đã hủy tác vụ', 'AbortError'))
    }
    signal.addEventListener('abort', onAbort, { once: true })
  })
}

export function formatElapsed(ms: number): string {
  const totalSec = Math.max(0, ms) / 1000
  const mins = Math.floor(totalSec / 60)
  const secs = totalSec - mins * 60
  return `${String(mins).padStart(2, '0')}:${secs < 10 ? '0' : ''}${secs.toFixed(1)}s`
}

export function PipelineProgress({ state, onCancel }: { state: IntakeState, onCancel?: () => void }) {
  const [nowMs, setNowMs] = useState(() => (state.startedAt !== null ? performance.now() - state.startedAt : 0))

  useEffect(() => {
    if (state.finishedMs !== null) {
      setNowMs(state.finishedMs)
      return
    }
    if (!state.busy || state.startedAt === null) return
    const tick = () => setNowMs(performance.now() - state.startedAt!)
    tick()
    const id = window.setInterval(tick, 50)
    return () => window.clearInterval(id)
  }, [state.busy, state.startedAt, state.finishedMs])

  const isComplete = state.percent >= 100

  return <section className="card pipelineCard" aria-live="polite">
    <div className="pipelineHead">
      <div>
        <small className="pipelineEyebrow">{isComplete ? 'Hoàn tất xử lý' : 'Đang phân tích hồ sơ'}</small>
        <h2>{state.label}</h2>
      </div>
      <div className="pipelineMeta">
        <span className="timerPill"><Clock size={14} />{formatElapsed(state.finishedMs ?? nowMs)}</span>
        {onCancel && !isComplete && (
          <button type="button" className="secondary cancelBtn" onClick={onCancel}><X size={14} />Hủy</button>
        )}
      </div>
    </div>

    <div className="progressBarRow">
      <div className="progressTrack" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={state.percent}>
        <div className={'progressFill ' + (isComplete ? 'done' : '')} style={{ width: `${state.percent}%` }} />
      </div>
      <b>{state.percent}%</b>
    </div>

    <ol className="pipelineSteps">
      {PIPELINE_STEPS.map((step, idx) => {
        const status = isComplete || idx < state.stepIndex ? 'done' : idx === state.stepIndex ? 'active' : 'pending'
        return <li key={step.title} className={'pipelineStep ' + status}>
          <span className="stepIcon" aria-hidden="true">
            {status === 'done' && <CheckCircle2 size={18} />}
            {status === 'active' && <Loader2 size={18} className="spinIcon" />}
            {status === 'pending' && <Circle size={18} />}
          </span>
          <div>
            <b>{step.title}</b>
            <small>{status === 'active' && state.detail ? state.detail : step.subtitle}</small>
          </div>
        </li>
      })}
    </ol>
  </section>
}

export function useTenderIntake(onComplete?: () => void) {
  const { replace } = useTender()
  const [state, setState] = useState<IntakeState>(initialIntakeState)
  const abortRef = useRef<AbortController | null>(null)
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      abortRef.current?.abort()
    }
  }, [])

  function begin(label: string) {
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller
    const startedAt = performance.now()
    setState({
      busy: true,
      label,
      stepIndex: 0,
      percent: 4,
      detail: 'Đang khởi tạo pipeline phân tích…',
      startedAt,
      finishedMs: null,
      error: '',
    })
    return { controller, startedAt }
  }

  function applyProgress(ev: ScanProgressEvent) {
    if (!mountedRef.current) return
    setState(prev => ({
      ...prev,
      stepIndex: ev.stepIndex,
      percent: ev.percent,
      detail: ev.detail,
    }))
  }

  function handleError(err: unknown) {
    if (!mountedRef.current) return
    if (err instanceof DOMException && err.name === 'AbortError') {
      setState(initialIntakeState)
      return
    }
    setState({
      ...initialIntakeState,
      error: err instanceof Error ? err.message : 'Không thể xử lý tài liệu đã chọn',
    })
  }

  function cancel() {
    abortRef.current?.abort()
    abortRef.current = null
    setState(initialIntakeState)
  }

  async function resolvePdfBytes(src: PdfInputSource, signal: AbortSignal): Promise<ArrayBuffer> {
    if (src.file) {
      if (!/\.pdf$/i.test(src.file.name)) throw Error(`File "${src.file.name}" không phải .pdf`)
      if (src.file.size > 15 * 1024 * 1024) throw Error(`File "${src.file.name}" vượt giới hạn 15 MB`)
      return src.file.arrayBuffer()
    }
    if (src.url) {
      const res = await fetch(src.url, { signal })
      if (!res.ok) throw Error(`Không tải được file ${src.fileName}`)
      return res.arrayBuffer()
    }
    throw Error(`Thiếu dữ liệu cho file ${src.fileName}`)
  }

  async function runDualPdf(ehsmt: PdfInputSource, draft?: PdfInputSource) {
    const label = draft ? `${ehsmt.fileName} ↔ ${draft.fileName}` : ehsmt.fileName
    const { controller, startedAt } = begin(label)
    try {
      applyProgress({ stepIndex: 0, percent: 6, detail: `Đang nạp ${ehsmt.fileName}${draft ? ` và ${draft.fileName}` : ''}…` })
      const ehsmtBytes = await resolvePdfBytes(ehsmt, controller.signal)
      const draftBytes = draft ? await resolvePdfBytes(draft, controller.signal) : undefined

      const { compareDraftPdfBytes, scanPdfBytes } = await import('./pdfScanner')

      const reqResult = await scanPdfBytes(ehsmtBytes, ehsmt.fileName, {
        existingUrl: ehsmt.url,
        packageIdHint: ehsmt.packageIdHint,
        titleHint: ehsmt.titleHint,
        signal: controller.signal,
        onProgress: ev => {
          if (!draft) {
            applyProgress(ev)
          } else {
            applyProgress({
              ...ev,
              stepIndex: ev.stepIndex > 1 ? 1 : ev.stepIndex,
              percent: Math.min(58, Math.round(ev.percent * 0.58)),
            })
          }
        },
      })

      let finalTender: Tender = reqResult.tender
      let draftPdfInfo: UploadedDraftPdfInfo | null = null

      if (draft && draftBytes) {
        const cmpResult = await compareDraftPdfBytes(reqResult.tender, draftBytes, draft.fileName, {
          existingUrl: draft.url,
          signal: controller.signal,
          onProgress: applyProgress,
        })
        finalTender = cmpResult.tender
        draftPdfInfo = {
          url: cmpResult.pdfUrl,
          fileName: cmpResult.fileName,
          isObjectUrl: cmpResult.isObjectUrl,
          stats: cmpResult.stats,
        }
      }

      const finishedMs = Math.round(performance.now() - startedAt)
      const ehsmtPdfInfo: UploadedPdfInfo = {
        url: reqResult.pdfUrl,
        fileName: reqResult.fileName,
        isObjectUrl: reqResult.isObjectUrl,
        stats: { ...reqResult.stats, elapsedMs: finishedMs },
      }

      if (!mountedRef.current || controller.signal.aborted) return
      setState(prev => ({ ...prev, stepIndex: 3, percent: 100, finishedMs }))
      await waitAbortable(380, controller.signal)
      if (!mountedRef.current || controller.signal.aborted) return
      location.hash = 'audit'
      replace(finalTender, 'pdf', ehsmtPdfInfo, draftPdfInfo)
      onComplete?.()
    } catch (err) {
      handleError(err)
    }
  }

  async function runBundledPdf(item: BundledEhsmtPdf) {
    return runDualPdf({
      url: item.url,
      fileName: item.fileName,
      packageIdHint: item.id,
      titleHint: item.title,
    })
  }

  async function runDualPresetSwitchCisco() {
    const hubPkg = bundledEhsmtPdfs.find(i => i.id === 'IB2600552382') ?? bundledEhsmtPdfs[0]
    if (!hubPkg) return
    return runDualPdf(
      {
        url: hubPkg.url,
        fileName: hubPkg.fileName,
        packageIdHint: hubPkg.id,
        titleHint: hubPkg.title,
      },
      {
        url: demoHsdtPdfUrl,
        fileName: demoHsdtFileName,
      },
    )
  }

  async function runJsonFile(file: File) {
    if (file.size > 5 * 1024 * 1024) {
      setState({ ...initialIntakeState, error: 'File JSON vượt giới hạn 5 MB' })
      return
    }
    const { controller, startedAt } = begin(file.name)
    try {
      applyProgress({ stepIndex: 0, percent: 22, detail: 'Đang đọc và kiểm tra cú pháp JSON…' })
      const raw = await file.text()
      await waitAbortable(260, controller.signal)
      applyProgress({ stepIndex: 1, percent: 48, detail: 'Đang xác thực schema Zod & số trang gốc…' })
      const data: Tender = parseTender(raw)
      await waitAbortable(260, controller.signal)
      applyProgress({ stepIndex: 2, percent: 76, detail: `Nạp ${data.findings.length} tiêu chí & cấu hình Spec X-Ray…` })
      await waitAbortable(280, controller.signal)
      const finishedMs = Math.round(performance.now() - startedAt)
      applyProgress({ stepIndex: 3, percent: 100, detail: `Hoàn tất nạp gói ${data.project.id}.` })
      setState(prev => ({ ...prev, finishedMs }))
      await waitAbortable(350, controller.signal)
      if (!mountedRef.current || controller.signal.aborted) return
      location.hash = 'overview'
      replace(data, 'file', null, null)
      onComplete?.()
    } catch (err) {
      handleError(err)
    }
  }

  async function runSamplePackage() {
    const { controller, startedAt } = begin('BT-2026-018 · Bộ mẫu đầy đủ (Tech #1 + Tech #2 v1.1)')
    try {
      applyProgress({ stepIndex: 0, percent: 18, detail: 'Đang nạp bộ hồ sơ mẫu BT-2026-018 & catalogue Cisco…' })
      await waitAbortable(280, controller.signal)
      applyProgress({ stepIndex: 1, percent: 46, detail: 'Đang lập chỉ mục trang PDF thật (tr.9 / tr.15 Cisco & 3 gói e-GP)…' })
      await waitAbortable(320, controller.signal)
      applyProgress({ stepIndex: 2, percent: 74, detail: 'Đối chiếu 12 tiêu chí mẫu, 279 dòng E-HSMT thật & Spec X-Ray 45 tiêu chí…' })
      await waitAbortable(320, controller.signal)
      applyProgress({ stepIndex: 3, percent: 94, detail: 'Tính TCO (925 → 880 triệu), biên Pareto & mô phỏng Monte Carlo 10.000 lượt…' })
      await waitAbortable(280, controller.signal)
      const finishedMs = Math.round(performance.now() - startedAt)
      applyProgress({ stepIndex: 3, percent: 100, detail: 'Sẵn sàng vào không gian làm việc!' })
      setState(prev => ({ ...prev, finishedMs }))
      await waitAbortable(360, controller.signal)
      if (!mountedRef.current || controller.signal.aborted) return
      location.hash = 'overview'
      replace(sample, 'sample', null, null)
      onComplete?.()
    } catch (err) {
      handleError(err)
    }
  }

  function setError(message: string) {
    setState({ ...initialIntakeState, error: message })
  }

  return {
    state,
    cancel,
    setError,
    runDualPdf,
    runBundledPdf,
    runDualPresetSwitchCisco,
    runJsonFile,
    runSamplePackage,
  }
}

export function DualPdfPicker({
  intake,
  compact = false,
}: {
  intake: ReturnType<typeof useTenderIntake>
  compact?: boolean
}) {
  const reqInput = useRef<HTMLInputElement>(null)
  const draftInput = useRef<HTMLInputElement>(null)
  const [reqFile, setReqFile] = useState<PdfInputSource | null>(null)
  const [draftFile, setDraftFile] = useState<PdfInputSource | null>(null)
  const [dragSlot, setDragSlot] = useState<'req' | 'draft' | null>(null)
  const defaultEhsmt = bundledEhsmtPdfs.find(i => i.id === 'IB2600552382') ?? bundledEhsmtPdfs[0]

  function handleReqPicked(file: File) {
    if (/\.json$/i.test(file.name)) {
      void intake.runJsonFile(file)
      return
    }
    if (!/\.pdf$/i.test(file.name)) {
      intake.setError('Ô E-HSMT chỉ nhận file .pdf hoặc .json')
      return
    }
    if (file.size > 15 * 1024 * 1024) {
      intake.setError('File E-HSMT vượt giới hạn 15 MB')
      return
    }
    intake.setError('')
    setReqFile({ file, fileName: file.name })
  }

  function handleDraftPicked(file: File) {
    if (!/\.pdf$/i.test(file.name)) {
      intake.setError('Ô E-HSDT / Catalogue chỉ nhận file .pdf')
      return
    }
    if (file.size > 15 * 1024 * 1024) {
      intake.setError('File E-HSDT / Catalogue vượt giới hạn 15 MB')
      return
    }
    intake.setError('')
    setDraftFile({ file, fileName: file.name })
  }

  function startRun() {
    if (!reqFile) return
    void intake.runDualPdf(reqFile, draftFile ?? undefined)
  }

  return <>
    <input
      ref={reqInput}
      type="file"
      accept=".pdf,application/pdf,.json,application/json"
      hidden
      onChange={e => {
        const f = e.target.files?.[0]
        e.target.value = ''
        if (f) handleReqPicked(f)
      }}
    />
    <input
      ref={draftInput}
      type="file"
      accept=".pdf,application/pdf"
      hidden
      onChange={e => {
        const f = e.target.files?.[0]
        e.target.value = ''
        if (f) handleDraftPicked(f)
      }}
    />

    <div className={'dualUploadGrid ' + (compact ? 'compact' : '')}>
      <div
        className={'uploadSlot ' + (dragSlot === 'req' ? 'over ' : '') + (reqFile ? 'filled' : '')}
        onDragOver={e => { e.preventDefault(); setDragSlot('req') }}
        onDragLeave={() => setDragSlot(null)}
        onDrop={e => {
          e.preventDefault()
          setDragSlot(null)
          if (e.dataTransfer.files[0]) handleReqPicked(e.dataTransfer.files[0])
        }}
      >
        <div className="slotHeader">
          <span className="slotNum">1</span>
          <div>
            <b>Hồ sơ mời thầu (E-HSMT)</b>
            <small>Bắt buộc · .pdf hoặc .json</small>
          </div>
        </div>
        {reqFile ? <div className="slotFilePill">
          <FileText size={16} />
          <span>{reqFile.fileName}</span>
          <button type="button" className="icon" aria-label="Bỏ file E-HSMT" onClick={() => setReqFile(null)}><X size={14} /></button>
        </div> : <>
          <button type="button" className="slotDropBtn" onClick={() => reqInput.current?.click()}>
            <FileUp size={22} />
            <strong>Kéo thả hoặc chọn E-HSMT (.pdf / .json)</strong>
            <small>Tối đa 15 MB PDF · 5 MB JSON</small>
          </button>
          {defaultEhsmt && <button
            type="button"
            className="slotQuickBtn"
            onClick={() => {
              intake.setError('')
              setReqFile({
                url: defaultEhsmt.url,
                fileName: defaultEhsmt.fileName,
                packageIdHint: defaultEhsmt.id,
                titleHint: defaultEhsmt.title,
              })
            }}
          >
            <FileText size={13} /> Dùng nhanh E-HSMT thật ({defaultEhsmt.id})
          </button>}
        </>}
      </div>

      <div
        className={'uploadSlot ' + (dragSlot === 'draft' ? 'over ' : '') + (draftFile ? 'filled' : '')}
        onDragOver={e => { e.preventDefault(); setDragSlot('draft') }}
        onDragLeave={() => setDragSlot(null)}
        onDrop={e => {
          e.preventDefault()
          setDragSlot(null)
          if (e.dataTransfer.files[0]) handleDraftPicked(e.dataTransfer.files[0])
        }}
      >
        <div className="slotHeader">
          <span className="slotNum opt">2</span>
          <div>
            <b>Hồ sơ dự thầu / Catalogue (E-HSDT)</b>
            <small>Tự động đối chiếu Đạt / Không đạt · .pdf</small>
          </div>
        </div>
        {draftFile ? <div className="slotFilePill">
          <FileSpreadsheet size={16} />
          <span>{draftFile.fileName}</span>
          <button type="button" className="icon" aria-label="Bỏ file E-HSDT" onClick={() => setDraftFile(null)}><X size={14} /></button>
        </div> : <>
          <button type="button" className="slotDropBtn" onClick={() => draftInput.current?.click()}>
            <FileSpreadsheet size={22} />
            <strong>Kéo thả hoặc chọn E-HSDT / Catalogue (.pdf)</strong>
            <small>Tùy chọn · có file sẽ tự chấm Đạt / Không đạt</small>
          </button>
          <button
            type="button"
            className="slotQuickBtn"
            onClick={() => {
              intake.setError('')
              setDraftFile({ url: demoHsdtPdfUrl, fileName: demoHsdtFileName })
            }}
          >
            <Files size={13} /> Dùng nhanh E-HSDT giả lập (IB2600552382)
          </button>
        </>}
      </div>
    </div>

    <div className="dualActionBar">
      <button type="button" className="primary startRunBtn" disabled={!reqFile} onClick={startRun}>
        {reqFile && draftFile
          ? <>Chạy đối chiếu E-HSMT ↔ E-HSDT <ArrowRight size={16} /></>
          : reqFile
            ? <>Quét E-HSMT (chưa kèm E-HSDT) <ArrowRight size={16} /></>
            : <>Chọn file E-HSMT (.pdf) ở ô 1 để bắt đầu</>}
      </button>
      <div className="privacyNote inlinePrivacy">
        <ShieldCheck size={14} /> Xử lý 100% cục bộ trên trình duyệt — không tải tài liệu lên máy chủ ngoài.
      </div>
    </div>

    {intake.state.error && <div role="alert" className="diagnostics">
      {intake.state.error.split('\n').map(line => <span key={line}><TriangleAlert size={14} />{line}</span>)}
    </div>}
  </>
}

export default function StartWorkspace({ paused }: { paused: boolean }) {
  const intake = useTenderIntake()

  return <div className="startShell">
    <div className="pageTitle">
      <Liquid paused={paused} />
      <div className="pageCopy">
        <h1>Bắt đầu phiên rà soát mới</h1>
        <p>Tải cặp hồ sơ E-HSMT &amp; E-HSDT (.pdf) để đối chiếu tự động trực tiếp trên trình duyệt, hoặc chọn gói mẫu.</p>
      </div>
    </div>

    {intake.state.busy ? <PipelineProgress state={intake.state} onCancel={intake.cancel} /> : <>
      <section className="card pad startHeroCard">
        <DualPdfPicker intake={intake} />
      </section>

      <div className="startGrid">
        <section className="card pad startCard">
          <h2><FileText size={18} /> Thử nhanh bằng PDF thật (e-GP)</h2>
          <p>Dữ liệu công khai từ <code>muasamcong.mof.gov.vn</code> — đối chiếu live, đo thời gian thực và mở lại đúng số trang gốc.</p>
          <div className="presetList">
            <button type="button" className="presetBtn dualPresetBtn" onClick={() => void intake.runDualPresetSwitchCisco()}>
              <Files size={15} />
              <span><b>Đối chiếu 2 PDF:</b> IB2600552382 (E-HSMT thật) ↔ E-HSDT giả lập</span>
            </button>
            {bundledEhsmtPdfs.map(item => (
              <button key={item.id} type="button" className="presetBtn" onClick={() => void intake.runBundledPdf(item)}>
                <FileText size={15} />
                <span>Chỉ quét E-HSMT · {item.label}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="card pad startCard">
          <h2><Sparkles size={18} /> Bộ mẫu minh họa đầy đủ 5 màn hình</h2>
          <p>Gói <b>BT-2026-018</b> đã tích hợp Catalogue Cisco thật (tr.9/tr.15), Spec X-Ray 45 tiêu chí, TCO (925 → 880 triệu), biên Pareto và Monte Carlo 10.000 kịch bản.</p>
          <div className="startCardActions">
            <button type="button" className="primary" onClick={() => void intake.runSamplePackage()}>
              <Braces size={16} /> Chạy phân tích mẫu BT-2026-018
            </button>
            <button type="button" className="secondary" onClick={() => download('BT-2026-018.json', JSON.stringify(sample, null, 2), 'application/json')}>
              <Download size={16} /> Tải JSON mẫu
            </button>
          </div>
        </section>
      </div>
    </>}
  </div>
}
