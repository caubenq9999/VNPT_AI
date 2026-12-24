import { useEffect, useRef, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { spring } from './Motion'
import { X } from 'lucide-react'

export function Dialog({ title, children, close, wide = false }: { title: string, children: ReactNode, close: () => void, wide?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => element.close()
  }, [])
  return <dialog ref={dialog} aria-label={title} className={wide ? 'wideDialog' : undefined} onCancel={close}
    onClick={e => { if (e.target === dialog.current) close() }}>
    <motion.div initial={{ y: 10, scale: .985 }} animate={{ y: 0, scale: 1 }} transition={spring} className="dialogBody">
      <div className="between"><h2>{title}</h2><button className="icon" aria-label="Đóng" onClick={close}><X /></button></div>
      {children}
    </motion.div>
  </dialog>
}

export function download(name: string, content: string, type = 'text/plain') {
  const blob = new Blob(['\uFEFF', content], { type: type + ';charset=utf-8' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 2000)
}
