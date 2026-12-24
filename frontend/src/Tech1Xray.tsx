import { useState } from 'react'
import { ArrowUpRight, Download } from 'lucide-react'
import { ciscoEvidence, ciscoSpec, demoEvidence, tenderPage, xraySummary } from './tech1Data'
import { findings as xrayFindings, clarification_letter_template_vi } from '../../data/samples/xray_result.sample.json'
import { money } from './data'
import { download } from './ui'

export default function Tech1Xray() {
  const [onlyRisk, setOnlyRisk] = useState(true)
  const [question, setQuestion] = useState(clarification_letter_template_vi)
  const findings = onlyRisk ? xrayFindings.filter(f => f.lock_in_risk !== 'low') : xrayFindings
  const demo = ciscoSpec
  return <div className="split">
    <section className="card pad">
      <h2>Spec X-Ray</h2>
      <p>{xraySummary.analyzed_requirements} tiêu chí từ hồ sơ e-GP · {xraySummary.total_vendors} hãng · {xraySummary.total_datasheets} catalogue</p>
      <div className="between stat"><span>Cần kỹ sư rà lại</span><b>{xraySummary.medium_review_flags}</b></div>
      <div className="between stat"><span>Cảnh báo rủi ro cao</span><b>{xraySummary.high_lock_in_flags}</b></div>
      <label className="switch"><input type="checkbox" checked={onlyRisk} onChange={e => setOnlyRisk(e.target.checked)} />Chỉ xem tiêu chí có cảnh báo</label>
      {findings.map((f, index) => {
        const pdf = tenderPage(f.ehsmt_file, f.page_number)
        return <details key={f.package_id + index} className="xrayFinding">
          <summary><strong>{f.requirement_text}</strong><br/><small>{f.package_id} · Trang {f.page_number} · {f.num_vendors_ge_80pct} hãng đạt mức khớp ≥ 80%</small></summary>
          <p>{f.risk_reason}</p>
          {pdf && <a className="textLink" href={pdf} target="_blank" rel="noreferrer">Mở hồ sơ mời thầu · Trang {f.page_number} <ArrowUpRight /></a>}
          {f.vendor_matches.map((match, i) => <div className="stat" key={match.vendor + i}>
            <div className="between"><b>{match.vendor} · {match.model_family}</b><span>{money(match.match_pct)}%</span></div>
            {match.source_url?.startsWith('https://') && <a className="textLink" href={match.source_url.split('#')[0] + '#page=' + match.page_number} target="_blank" rel="noreferrer">Catalogue · Trang {match.page_number} <ArrowUpRight /></a>}
          </div>)}
        </details>
      })}
    </section>
    <section className="card pad">
      <h2>Minh chứng PoE trong gói demo</h2>
      <p><b>C1300-24P-4G (195 W)</b> → <b>C1300-24FP-4G (375 W)</b> <a className="textLink" href={ciscoEvidence} target="_blank" rel="noreferrer">Catalogue tr.{demo.page_number} <ArrowUpRight /></a></p>
      <p className="quietFoot">Bảng PoE tr.9: 375 W · bảng đặt hàng tr.15: 370 W.</p>
      <div className="altInline">
        {demoEvidence.filter(item => item.id !== demo.id).map(item => (
          <a key={item.id} className="textLink" href={item.source_url + '#page=' + item.page_number} target="_blank" rel="noreferrer">
            {item.vendor} {item.vendor === 'Ubiquiti' ? '400 W' : '250 W'} tr.{item.page_number} <ArrowUpRight />
          </a>
        ))}
      </div>
      <div className="sectionHead"><h2>Yêu cầu làm rõ</h2></div>
      <p className="caption">Rà lại tiêu chí, số trang trước khi gửi.</p>
      <textarea rows={5} aria-label="Bản nháp yêu cầu làm rõ" value={question} onChange={e => setQuestion(e.target.value)} />
      <button className="primary" disabled={!question.trim()} onClick={() => download('yeu-cau-lam-ro.txt', question)}><Download />Tải bản nháp</button>
    </section>
  </div>
}
