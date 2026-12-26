import { useState } from 'react'
import { ArrowRight, ChartNoAxesCombined, ClipboardCheck, Files, Keyboard, Scale, ShieldCheck, Sparkles } from 'lucide-react'
import { Dialog } from './ui'

export const WELCOME_STORAGE_KEY = 'bidtrap_welcome_seen_v1'

export function shouldShowWelcomeTutorial(): boolean {
  try {
    return window.localStorage.getItem(WELCOME_STORAGE_KEY) !== '1'
  } catch {
    return false
  }
}

const steps = [
  {
    num: '1',
    icon: Files,
    title: 'Nạp 2 file PDF (hoặc bấm 2 nút mẫu)',
    desc: 'Kéo thả E-HSMT (Ô 1) và E-HSDT / Catalogue (Ô 2), hoặc bấm 2 nút Dùng nhanh có sẵn rồi nhấn Chạy đối chiếu — không cần chuẩn bị file.',
  },
  {
    num: '2',
    icon: ClipboardCheck,
    title: 'Kiểm tra bẫy & mở PDF gốc 2 cột',
    desc: 'Hệ thống chấm Đạt / Không đạt / Cần kiểm tra kèm thanh đo thiếu hụt. Bấm thẻ trích dẫn để mở trình xem PDF kiểu Overleaf đúng số trang gốc.',
  },
  {
    num: '3',
    icon: ChartNoAxesCombined,
    title: 'Tối ưu giá, Monte Carlo & duyệt Điều 16',
    desc: 'So báo giá TCO A/B, chạy 10.000 kịch bản cạnh tranh, phê duyệt Go / No-Go kèm Nhật ký GMT+7 và xuất báo cáo .csv.',
  },
] as const

export function WelcomeTutorial({
  onClose,
  firstVisit = false,
}: {
  onClose: (dontShowAgain: boolean) => void
  firstVisit?: boolean
}) {
  const [dontShow, setDontShow] = useState(true)

  return <Dialog wide title="Hướng dẫn nhanh · BidTrap Hunter" close={() => onClose(dontShow)}>
    <div className="tutLead">
      <span className="techBadge">Đề 06 · AWS | GAPV · VNPT AI Hackathon 2026</span>
      <p>Chỉ mất ~2 phút để trải nghiệm trọn luồng đối chiếu 2 PDF, tối ưu giá TCO và phê duyệt Human-in-the-loop.</p>
    </div>

    <div className="tutSteps">
      {steps.map(({ num, icon: Icon, title, desc }) => (
        <article key={num} className="tutCard">
          <div className="tutCardTop">
            <span className="tutBadge">{num}</span>
            <Icon size={18} />
          </div>
          <h3>{title}</h3>
          <p>{desc}</p>
        </article>
      ))}
    </div>

    <div className="tutTips">
      <div><Sparkles size={15} /><span><b>BT-2026-018:</b> thử trọn bộ 5 màn hình (Catalogue Cisco thật, Spec X-Ray 45 tiêu chí, TCO 925→880 tr, Biên Pareto, Daily Digest).</span></div>
      <div><Keyboard size={15} /><span><b>Ctrl / Cmd + K:</b> mở nhanh trợ lý BidTrap AI.</span></div>
      <div><Scale size={15} /><span><b>Minh bạch AI:</b> xem 4 ràng buộc GAPV &amp; 9 giấy phép mã nguồn mở ở thanh bên trái.</span></div>
    </div>

    <div className="privacyNote">
      <ShieldCheck size={14} /> File PDF được xử lý 100% cục bộ trên trình duyệt — không gửi tài liệu mật lên máy chủ ngoài.
    </div>

    <div className="tutFooter">
      {firstVisit ? <label className="tutCheck">
        <input type="checkbox" checked={dontShow} onChange={e => setDontShow(e.target.checked)} />
        <span>Không hiện lại trên trình duyệt này</span>
      </label> : <span className="mutedText">Có thể mở lại bất cứ lúc nào ở nút <b>Hướng dẫn</b> bên trái.</span>}
      <button type="button" className="primary startRunBtn" onClick={() => onClose(dontShow)}>
        Bắt đầu trải nghiệm <ArrowRight size={16} />
      </button>
    </div>
  </Dialog>
}
