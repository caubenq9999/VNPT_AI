import { useEffect, useRef, useState, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import { ArrowUp, Mail, ScanLine, Sparkles, TrendingUp, X } from 'lucide-react'
import clsx from 'clsx'
import { twMerge } from 'tailwind-merge'
import { money, type Finding } from './data'
import { spring } from './Motion'

const actions = [
  { text: 'Giải thích bẫy kỹ thuật này', icon: ScanLine },
  { text: 'Tối ưu giá để đạt 70% thắng', icon: TrendingUp },
  { text: 'Soạn mail báo cáo sếp', icon: Mail },
]
type Props = {
  screen: string, finding?: Finding, fixed: boolean, reduced: boolean,
  results: { name: string, win: number, profit: number, price: number }[],
  choose: (i: number) => void, openEmail: () => void
}
export function Copilot({ screen, finding, fixed, results, choose, openEmail, reduced }: Props) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const [answer, setAnswer] = useState('')
  const [visible, setVisible] = useState(0)
  const field = useRef<HTMLInputElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const close = () => { setOpen(false); requestAnimationFrame(() => trigger.current?.focus()) }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (document.querySelector('dialog[open]')) return
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault(); setOpen(v => !v)
      } else if (e.key === 'Escape' && open) close()
    }
    window.addEventListener('keydown', key)
    if (open) field.current?.focus({preventScroll:true})
    return () => window.removeEventListener('keydown', key)
  }, [open])
  useEffect(() => {
    if (!answer || reduced) { setVisible(answer.length); return }
    const id = window.setInterval(() => setVisible(n => {
      if (n + 6 >= answer.length) clearInterval(id)
      return Math.min(n + 6, answer.length)
    }), 20)
    return () => clearInterval(id)
  }, [answer, reduced])
  function act(prompt: string) {
    if (!prompt.trim()) return
    const q = prompt.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d')
    let reply = ''
    if (/mail|bao cao|ban tin/.test(q)) {
      reply = 'Đã soạn bản tin theo giá chào đang chọn và các tiêu chí còn mở. Bạn có thể xem và duyệt quyết định.'
      openEmail()
    } else if (/gia|thang|toi uu/.test(q)) {
      const target = Number(q.match(/(\d+(?:[.,]\d+)?)\s*%/)?.[1].replace(',','.') ?? 70)
      if (target > 100) reply = 'Tỷ lệ mục tiêu phải nằm trong khoảng 0–100%.'
      else {
        const qualified = results.filter(t => t.win >= target)
        const best = qualified.length ? qualified.reduce((a,b) => a.profit >= b.profit ? a : b)
          : results.reduce((a,b) => a.win >= b.win ? a : b)
        choose(results.indexOf(best))
        location.hash = 'simulation'
        reply = (qualified.length ? 'Trong các phương án đạt mục tiêu, lãi kỳ vọng cao nhất thuộc về ' : 'Chưa phương án nào đạt mục tiêu. Tỷ lệ cao nhất thuộc về ') +
          best.name + ' ở mức ' + money(best.price) + ' triệu. Mô phỏng thắng ' + money(best.win) + '% và lãi kỳ vọng ' + money(best.profit) + ' triệu.'
      }
    } else if (/bay|loi|ky thuat|ho so|tieu chi/.test(q)) {
      if (finding) {
        location.hash = 'audit/' + finding.id
        reply = finding.title + ' · trang ' + finding.page_number + '. ' + (fixed ? 'Đã xác nhận xử lý. ' + finding.correction : finding.reason)
      } else reply = 'Các tiêu chí đã được rà soát hết.'
    } else reply = 'Mình hỗ trợ đối chiếu tiêu chí, so ba mức giá và soạn bản tin. Chọn một thao tác bên dưới.'
    setDraft('')
    setVisible(answer === reply ? reply.length : 0)
    setAnswer(reply)
  }
  function submit(e: FormEvent) { e.preventDefault(); act(draft) }
  return <div className="copilotDock">
    {open ? <motion.section role="region" aria-label="BidTrap Copilot" layoutId="copilot-shell" transition={spring} className="copilotPanel">
      <div className="between"><div className="copilotHeading"><i className="orb"><Sparkles/></i><div><b>BidTrap Copilot</b><small>{screen} · Trợ lý demo</small></div></div>
        <button className="icon" aria-label="Thu gọn Copilot" onClick={close}><X/></button></div>
      {answer && <div className="reply"><span aria-hidden="true">{answer.slice(0,visible)}</span><span className="sr-only" role="status">{answer}</span></div>}
      <div className="quickActions">{actions.map(({text,icon:Icon}) => <button key={text} onClick={() => act(text)}><Icon/>{text}</button>)}</div>
      <form onSubmit={submit} className="copilotInput"><input ref={field} value={draft} onChange={e => setDraft(e.target.value)} aria-label="Lệnh cho Copilot" placeholder="Nhập yêu cầu cho gói thầu…"/><button aria-label="Thực hiện yêu cầu" disabled={!draft.trim()}><ArrowUp/></button></form>
    </motion.section> : <motion.button ref={trigger} layoutId="copilot-shell" transition={spring} whileTap={{scale:.98}} className={twMerge(clsx('copilotPill flex items-center gap-2.5', !reduced && 'breathing'))} onClick={() => setOpen(true)}>
      <i className="orb"><Sparkles/></i>Hỏi BidTrap AI <kbd>{/Mac/i.test(navigator.platform) ? '⌘' : 'Ctrl'} K</kbd>
    </motion.button>}
  </div>
}
