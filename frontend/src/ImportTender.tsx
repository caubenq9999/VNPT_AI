import { Braces, Download, Files, FileText } from 'lucide-react'
import { Dialog, download } from './ui'
import { sample } from './TenderData'
import { bundledEhsmtPdfs } from './tech1Data'
import { DualPdfPicker, PipelineProgress, useTenderIntake } from './StartWorkspace'

export default function ImportTender({ close }: { close: () => void }) {
  const intake = useTenderIntake(close)

  return <Dialog wide title="Quét PDF E-HSMT & E-HSDT / Nhập JSON" close={close}>
    {intake.state.busy ? <PipelineProgress state={intake.state} onCancel={intake.cancel} /> : <>
      <p>Tải cặp <b>E-HSMT (.pdf)</b> và <b>E-HSDT / Catalogue (.pdf)</b> để tự động đối chiếu Đạt / Không đạt ngay trên trình duyệt, hoặc nhập <b>.json</b>.</p>
      <DualPdfPicker intake={intake} compact />

      {bundledEhsmtPdfs.length > 0 && <div className="presetSection">
        <small><b>Thử nhanh bằng PDF thật (e-GP)</b></small>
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
      </div>}

      <div className="importActions">
        <button className="secondary" onClick={() => download('BT-2026-018.json', JSON.stringify(sample, null, 2), 'application/json')}>
          <Download />Tải JSON mẫu
        </button>
        <button className="primary" onClick={() => void intake.runSamplePackage()}>
          <Braces />Dùng mẫu BT-2026-018
        </button>
      </div>
    </>}
  </Dialog>
}
