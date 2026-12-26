import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeftRight, ArrowUpRight, BookOpen, ExternalLink, FileSpreadsheet, Files, FileText, Search,
} from 'lucide-react'
import { findings as xrayFindings } from '../../data/samples/xray_result.sample.json'
import { ciscoPdfBase, demoEvidence, tenderPage } from './tech1Data'
import { statuses, type Finding, type Status } from './data'
import { useTender } from './TenderData'

export type DocMode = 'requirements' | 'proposal' | 'catalog'

interface CiteViewerProps {
  initialMode: DocMode
  initialFindingId?: string
  fixed: string[]
  onJumpAudit: (findingId: string) => void
  onClose: () => void
}

type CatalogBookmark = {
  id: string
  tag: string
  title: string
  detail: string
  page: number
  pdfBase?: string
  externalUrl?: string
  tone: Status
}

const ciscoWebBase = 'https://www.cisco.com/c/en/us/products/collateral/switches/catalyst-1300-series-switches/nb-06-cat1300-ser-data-sheet-cte-en.pdf'

const catalogBookmarks: CatalogBookmark[] = [
  {
    id: 'cat-cisco-p9',
    tag: 'Cisco · tr.9',
    title: 'Bảng công suất PoE (195 W vs 375 W)',
    detail: 'C1300-24P-4G đạt 195 W (trượt ≥ 250 W) · C1300-24FP-4G đạt 375 W (đạt).',
    page: 9,
    pdfBase: ciscoPdfBase,
    tone: 'fail',
  },
  {
    id: 'cat-cisco-p15',
    tag: 'Cisco · tr.15',
    title: 'Bảng đặt hàng (Ordering · 370 W)',
    detail: 'Ghi 370 W cho C1300-24FP-4G — chênh 5 W so với tr.9, cần xác nhận với hãng.',
    page: 15,
    pdfBase: ciscoPdfBase,
    tone: 'review',
  },
  {
    id: 'cat-cisco-ports',
    tag: 'Cisco · tr.9',
    title: 'Số cổng PoE (24 cổng)',
    detail: 'Cả hai mã C1300-24P-4G và C1300-24FP-4G đều hỗ trợ 24 cổng PoE.',
    page: 9,
    pdfBase: ciscoPdfBase,
    tone: 'pass',
  },
  {
    id: 'cat-cisco-web',
    tag: 'Web Cisco · tr.20',
    title: 'Bản datasheet tiếng Anh chính hãng',
    detail: 'Bảng công suất PoE ở tr.20 (375 W) và bảng đặt hàng ở tr.36 (370 W).',
    page: 20,
    externalUrl: `${ciscoWebBase}#page=20`,
    tone: 'pass',
  },
  ...demoEvidence
    .filter(item => item.vendor !== 'Cisco')
    .map(item => ({
      id: `cat-${item.id}`,
      tag: `${item.vendor} · tr.${item.page_number}`,
      title: item.model_compliant_alt,
      detail: item.note ?? `Minh chứng thay thế đã kiểm chứng PDF tại trang ${item.page_number}.`,
      page: item.page_number,
      externalUrl: `${item.source_url}#page=${item.page_number}`,
      tone: 'pass' as Status,
    })),
]

export function CiteViewer({ initialMode, initialFindingId, fixed, onJumpAudit }: CiteViewerProps) {
  const { data: { project, findings }, source, uploadedPdf, uploadedDraftPdf, tech2 } = useTender()
  const [mode, setMode] = useState<DocMode>(source !== 'sample' && initialMode === 'catalog' ? 'requirements' : initialMode)
  const [reqSource, setReqSource] = useState<'demo' | 'egp'>('demo')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState(initialFindingId && findings.some(f => f.id === initialFindingId) ? initialFindingId : findings[0].id)
  const [selectedCatId, setSelectedCatId] = useState(catalogBookmarks[0].id)
  const [ciscoJumpPage, setCiscoJumpPage] = useState<number>(9)
  const markRef = useRef<HTMLDivElement>(null)

  const worked = tech2.audit.ehsmt_corpus_audit.worked_example

  const egpItems = useMemo(() => {
    const workedEntry = {
      id: `egp-worked`,
      package_id: worked.package_id,
      ehsmt_file: worked.source_file,
      page_number: worked.page_number,
      requirement_text: worked.requirement_text,
      risk: 'review' as Status,
      note: `Ví dụ kiểm rule: ${worked.constraint.operator} ${worked.constraint.value} ${worked.constraint.unit}`,
    }
    const mapped = [...xrayFindings]
      .sort((a, b) => (a.lock_in_risk === 'low' ? 1 : 0) - (b.lock_in_risk === 'low' ? 1 : 0))
      .slice(0, 20)
      .map((f, idx) => ({
        id: `egp-${idx}`,
        package_id: f.package_id,
        ehsmt_file: f.ehsmt_file,
        page_number: f.page_number,
        requirement_text: f.requirement_text,
        risk: (f.lock_in_risk === 'high' ? 'fail' : f.lock_in_risk === 'medium' ? 'review' : 'pass') as Status,
        note: `${f.num_vendors_ge_80pct} hãng đạt mức khớp ≥ 80%`,
      }))
    return [workedEntry, ...mapped]
  }, [worked])

  const [selectedEgpId, setSelectedEgpId] = useState(egpItems[0].id)

  const q = query.trim().toLowerCase()
  const filteredFindings = useMemo(() => findings.filter(f =>
    !q || [f.id, f.title, f.group, f.requirement, f.value, f.source, `tr.${f.page_number}`, `trang ${f.page_number}`, `tr.${f.draftPage}`].join(' ').toLowerCase().includes(q)
  ), [findings, q])

  const filteredEgp = useMemo(() => egpItems.filter(e =>
    !q || [e.package_id, e.ehsmt_file, e.requirement_text, e.note, `tr.${e.page_number}`].join(' ').toLowerCase().includes(q)
  ), [egpItems, q])

  const filteredCatalog = useMemo(() => catalogBookmarks.filter(c =>
    !q || [c.tag, c.title, c.detail].join(' ').toLowerCase().includes(q)
  ), [q])

  const activeFinding: Finding = filteredFindings.find(f => f.id === selectedId) ?? findings.find(f => f.id === selectedId) ?? findings[0]
  const activeEgp = filteredEgp.find(e => e.id === selectedEgpId) ?? egpItems.find(e => e.id === selectedEgpId) ?? egpItems[0]
  const activeCat = filteredCatalog.find(c => c.id === selectedCatId) ?? catalogBookmarks.find(c => c.id === selectedCatId) ?? catalogBookmarks[0]

  const findingStatus = (f: Finding): Status => fixed.includes(f.id) ? 'pass' : f.status
  const activeIsFixed = fixed.includes(activeFinding.id)
  const activeStatus = findingStatus(activeFinding)

  useEffect(() => {
    setCiscoJumpPage(activeFinding.draftPage || 9)
  }, [activeFinding.id, activeFinding.draftPage])

  useEffect(() => {
    markRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [mode, reqSource, activeFinding.id])

  const isRealCiscoProposal = source === 'sample' && mode === 'proposal' && activeFinding.source === 'Catalogue Cisco'
  const isUploadedPdfReq = source === 'pdf' && !!uploadedPdf && mode === 'requirements'
  const uploadedPdfUrl = isUploadedPdfReq ? `${uploadedPdf.url}#page=${activeFinding.page_number}&view=FitH` : undefined
  const isUploadedPdfDraft = source === 'pdf' && !!uploadedDraftPdf && mode === 'proposal'
  const uploadedDraftPdfUrl = isUploadedPdfDraft ? `${uploadedDraftPdf.url}#page=${activeFinding.draftPage}&view=FitH` : undefined
  const egpPdfUrl = tenderPage(activeEgp.ehsmt_file, activeEgp.page_number)
  const egpEmbedUrl = egpPdfUrl ? `${egpPdfUrl}&view=FitH` : undefined
  const ciscoProposalPdfUrl = `${ciscoPdfBase}#page=${ciscoJumpPage}&view=FitH`

  // Group findings on the same simulated page for realistic Overleaf paper sheet context
  const pageClauses = useMemo(() => {
    if (mode === 'requirements') {
      return findings.filter(f => f.page_number === activeFinding.page_number)
    }
    return findings.filter(f => f.source === activeFinding.source && f.draftPage === activeFinding.draftPage)
  }, [findings, mode, activeFinding])

  const otherMode: DocMode = mode === 'requirements' ? 'proposal' : 'requirements'

  return <div className="citeShell">
    <div className="citeModeTabs" role="tablist" aria-label="Loại tài liệu">
      <button type="button" role="tab" aria-selected={mode === 'requirements'} onClick={() => { setMode('requirements'); setQuery('') }}>
        <FileText /> Hồ sơ mời thầu
      </button>
      <button type="button" role="tab" aria-selected={mode === 'proposal'} onClick={() => { setMode('proposal'); setQuery('') }}>
        <FileSpreadsheet /> Hồ sơ dự thầu
      </button>
      {source === 'sample' && <button type="button" role="tab" aria-selected={mode === 'catalog'} onClick={() => { setMode('catalog'); setQuery('') }}>
        <Files /> Catalogue thật (PDF)
      </button>}
    </div>

    <div className="citeSplit">
      <aside className="citeNav" aria-label="Chỉ mục trích dẫn">
        {source === 'sample' && mode === 'requirements' && <div className="citeSubToggle">
          <button type="button" aria-pressed={reqSource === 'demo'} onClick={() => { setReqSource('demo'); setQuery('') }}>BT-2026-018 (12)</button>
          <button type="button" aria-pressed={reqSource === 'egp'} onClick={() => { setReqSource('egp'); setQuery('') }}>E-HSMT thật (PDF)</button>
        </div>}

        <label className="citeSearch">
          <Search />
          <input type="search" placeholder="Tìm mã, tiêu chí, trang…" value={query} onChange={e => setQuery(e.target.value)} aria-label="Tìm trích dẫn" />
        </label>

        <div className="citeList">
          {mode === 'catalog' ? filteredCatalog.map(c => (
            <button key={c.id} type="button" className="citeItem" aria-pressed={activeCat.id === c.id} onClick={() => setSelectedCatId(c.id)}>
              <div className="citeItemTop">
                <span className="citeTag">[{c.tag}]</span>
                <i className={'citeDot ' + c.tone} aria-hidden="true" />
              </div>
              <b>{c.title}</b>
              <small>{c.detail}</small>
            </button>
          )) : (mode === 'requirements' && reqSource === 'egp' ? filteredEgp.map(e => (
            <button key={e.id} type="button" className="citeItem" aria-pressed={activeEgp.id === e.id} onClick={() => setSelectedEgpId(e.id)}>
              <div className="citeItemTop">
                <span className="citeTag">[{e.package_id} · tr.{e.page_number}]</span>
                <i className={'citeDot ' + e.risk} aria-hidden="true" />
              </div>
              <b>{e.requirement_text}</b>
              <small>{e.note}</small>
            </button>
          )) : filteredFindings.map(f => {
            const st = findingStatus(f)
            const pg = mode === 'requirements' ? f.page_number : f.draftPage
            return <button key={f.id} type="button" className="citeItem" aria-pressed={activeFinding.id === f.id} onClick={() => setSelectedId(f.id)}>
              <div className="citeItemTop">
                <span className="citeTag">[{f.id} · tr.{pg}]</span>
                <i className={'citeDot ' + st} aria-hidden="true" />
              </div>
              <b>{f.title}</b>
              <small>{mode === 'requirements' ? f.requirement : (fixed.includes(f.id) ? f.correction : f.value)}</small>
            </button>
          }))}
          {((mode === 'catalog' && !filteredCatalog.length)
            || (mode === 'requirements' && reqSource === 'egp' && !filteredEgp.length)
            || ((mode === 'proposal' || (mode === 'requirements' && reqSource === 'demo')) && !filteredFindings.length))
            && <p className="citeEmpty">Không tìm thấy trích dẫn phù hợp.</p>}
        </div>
      </aside>

      <section className="citeViewer" aria-label="Nội dung tài liệu đối chiếu">
        {mode === 'catalog' ? <>
          <div className="citeToolbar">
            <div className="citeFileTitle"><BookOpen /> <b>{activeCat.pdfBase ? 'cisco_cat1300_hi.pdf' : activeCat.title}</b> <span className="citePagePill">Trang {activeCat.page}</span></div>
            <a className="textLink" href={activeCat.pdfBase ? `${activeCat.pdfBase}#page=${activeCat.page}` : activeCat.externalUrl} target="_blank" rel="noreferrer">
              Mở tab mới <ExternalLink />
            </a>
          </div>
          <div className="citeQuote"><b>[{activeCat.tag}]</b> {activeCat.detail}</div>
          {activeCat.pdfBase ? <iframe key={`${activeCat.id}-${activeCat.page}`} src={`${activeCat.pdfBase}#page=${activeCat.page}&view=FitH`} title={activeCat.title} className="pdfEmbed" />
            : <div className="paperSheet">
              <div className="paperHead"><span>TÀI LIỆU NGOÀI REPO</span><span>Trang {activeCat.page}</span></div>
              <h3>{activeCat.title}</h3>
              <div className="paperClause citeMark pass">
                <p>{activeCat.detail}</p>
                <a className="primary inlineBtn" href={activeCat.externalUrl} target="_blank" rel="noreferrer">Mở PDF gốc của hãng <ArrowUpRight /></a>
              </div>
            </div>}
        </> : (mode === 'requirements' && reqSource === 'egp' ? <>
          <div className="citeToolbar">
            <div className="citeFileTitle"><FileText /> <b>{activeEgp.ehsmt_file}</b> <span className="citePagePill">Trang {activeEgp.page_number}</span></div>
            {egpPdfUrl && <a className="textLink" href={egpPdfUrl} target="_blank" rel="noreferrer">Mở tab mới <ExternalLink /></a>}
          </div>
          <div className="citeQuote"><b>[{activeEgp.package_id} · tr.{activeEgp.page_number}]</b> {activeEgp.requirement_text}</div>
          {egpEmbedUrl ? <iframe key={egpEmbedUrl} src={egpEmbedUrl} title={activeEgp.ehsmt_file} className="pdfEmbed" />
            : <div className="paperSheet"><p>Không tìm thấy file PDF cục bộ cho <code>{activeEgp.ehsmt_file}</code>.</p></div>}
        </> : (isUploadedPdfReq && uploadedPdf && uploadedPdfUrl ? <>
          <div className="citeToolbar">
            <div className="citeFileTitle"><FileText /> <b>{uploadedPdf.fileName}</b> <span className="citePagePill">Trang {activeFinding.page_number}</span></div>
            <a className="textLink" href={uploadedPdfUrl} target="_blank" rel="noreferrer">Mở tab mới <ExternalLink /></a>
          </div>
          <div className="citeQuote"><b>[{activeFinding.id} · tr.{activeFinding.page_number}]</b> {activeFinding.requirement}</div>
          <iframe key={uploadedPdfUrl} src={uploadedPdfUrl} title={uploadedPdf.fileName} className="pdfEmbed" />
          <div className="citeFooter">
            <button type="button" className="secondary" onClick={() => setMode('proposal')}><ArrowLeftRight /> Xem trạng thái bản nháp</button>
            <button type="button" className="primary" onClick={() => onJumpAudit(activeFinding.id)}>Đi tới tiêu chí {activeFinding.id} <ArrowUpRight /></button>
          </div>
        </> : (isUploadedPdfDraft && uploadedDraftPdf && uploadedDraftPdfUrl ? <>
          <div className="citeToolbar">
            <div className="citeFileTitle"><FileSpreadsheet /> <b>{uploadedDraftPdf.fileName}</b> <span className="citePagePill">Trang {activeFinding.draftPage}</span></div>
            <a className="textLink" href={uploadedDraftPdfUrl} target="_blank" rel="noreferrer">Mở tab mới <ExternalLink /></a>
          </div>
          <div className="citeQuote"><b>[{activeFinding.id} · tr.{activeFinding.draftPage}]</b> {activeIsFixed ? activeFinding.correction : activeFinding.value}</div>
          <iframe key={uploadedDraftPdfUrl} src={uploadedDraftPdfUrl} title={uploadedDraftPdf.fileName} className="pdfEmbed" />
          <div className="citeFooter">
            <button type="button" className="secondary" onClick={() => setMode('requirements')}><ArrowLeftRight /> Xem E-HSMT (tr.{activeFinding.page_number})</button>
            <button type="button" className="primary" onClick={() => onJumpAudit(activeFinding.id)}>Đi tới tiêu chí {activeFinding.id} <ArrowUpRight /></button>
          </div>
        </> : (isRealCiscoProposal ? <>
          <div className="citeToolbar">
            <div className="citeFileTitle"><FileSpreadsheet /> <b>cisco_cat1300_hi.pdf</b> <span className="citePagePill">Trang {ciscoJumpPage}</span></div>
            <div className="citeToolbarActions">
              <div className="pageChips" role="group" aria-label="Nhảy nhanh trang Cisco">
                <button type="button" aria-pressed={ciscoJumpPage === 9} onClick={() => setCiscoJumpPage(9)}>Tr.9 · 375 W</button>
                <button type="button" aria-pressed={ciscoJumpPage === 15} onClick={() => setCiscoJumpPage(15)}>Tr.15 · 370 W</button>
              </div>
              <a className="textLink" href={ciscoProposalPdfUrl} target="_blank" rel="noreferrer">Tab mới <ExternalLink /></a>
            </div>
          </div>
          <div className="citeQuote">
            <b>[{activeFinding.id} · tr.{ciscoJumpPage}]</b> {activeIsFixed ? activeFinding.correction : activeFinding.value}
          </div>
          <iframe key={ciscoProposalPdfUrl} src={ciscoProposalPdfUrl} title="Cisco Catalyst 1300 PDF" className="pdfEmbed" />
          <div className="citeFooter">
            <button type="button" className="secondary" onClick={() => setMode('requirements')}><ArrowLeftRight /> Xem E-HSMT (tr.{activeFinding.page_number})</button>
            <button type="button" className="primary" onClick={() => onJumpAudit(activeFinding.id)}>Đi tới tiêu chí {activeFinding.id} <ArrowUpRight /></button>
          </div>
        </> : <>
          <div className="citeToolbar">
            <div className="citeFileTitle">
              {mode === 'requirements' ? <FileText /> : <FileSpreadsheet />}
              <b>{mode === 'requirements' ? `E-HSMT · ${project.id}` : activeFinding.source}</b>
              <span className="citePagePill">Trang {mode === 'requirements' ? activeFinding.page_number : activeFinding.draftPage}</span>
            </div>
            <span className={'badge ' + activeStatus}>{statuses[activeStatus]}</span>
          </div>
          <div className="paperSheet">
            <div className="paperHead">
              <span>{mode === 'requirements' ? 'CHƯƠNG V · YÊU CẦU KỸ THUẬT & THƯƠNG MẠI (MẪU)' : `${activeFinding.source.toUpperCase()} (BẢN NHÁP MẪU)`}</span>
              <span>Trang {mode === 'requirements' ? activeFinding.page_number : activeFinding.draftPage}</span>
            </div>
            <div className="paperLines" aria-hidden="true" />
            {pageClauses.map(clause => {
              const isSelected = clause.id === activeFinding.id
              const st = findingStatus(clause)
              const text = mode === 'requirements' ? clause.requirement : (fixed.includes(clause.id) ? clause.correction : clause.value)
              return <div
                key={clause.id}
                ref={isSelected ? markRef : undefined}
                className={'paperClause ' + (isSelected ? 'citeMark ' + st : '')}
                onClick={() => setSelectedId(clause.id)}
              >
                <div className="between">
                  <span className="citeTag">[{clause.id}]</span>
                  <small>{clause.group}</small>
                </div>
                <h4>{clause.title}</h4>
                <p>{text}</p>
                {isSelected && <small className="clauseReason">{fixed.includes(clause.id) ? 'Đã xác nhận xử lý trong bản nháp.' : clause.reason}</small>}
              </div>
            })}
            <div className="paperLines" aria-hidden="true" />
            <div className="citeCompare">
              <div><small>Yêu cầu (E-HSMT · tr.{activeFinding.page_number})</small><b>{activeFinding.requirement}</b></div>
              <div><small>Bản khai ({activeFinding.source} · tr.{activeFinding.draftPage})</small><b>{activeIsFixed ? activeFinding.correction : activeFinding.value}</b></div>
            </div>
          </div>
          <div className="citeFooter">
            <button type="button" className="secondary" onClick={() => setMode(otherMode)}>
              <ArrowLeftRight /> Xem {otherMode === 'requirements' ? `E-HSMT (tr.${activeFinding.page_number})` : `bản khai (tr.${activeFinding.draftPage})`}
            </button>
            <button type="button" className="primary" onClick={() => onJumpAudit(activeFinding.id)}>
              Đi tới tiêu chí {activeFinding.id} <ArrowUpRight />
            </button>
          </div>
        </>))))}
      </section>
    </div>
  </div>
}
