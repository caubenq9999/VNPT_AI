import { animate, useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { money } from './data'

export const spring = { type: 'spring', stiffness: 380, damping: 30 } as const
export function Counter({ value }: { value: number }) {
  const reduced = useReducedMotion()
  const el = useRef<HTMLSpanElement>(null)
  const current = useRef(value)
  useEffect(() => {
    const update = (n: number) => {
      current.current = n
      if (el.current) el.current.textContent = money(n)
    }
    if (reduced || el.current?.closest('[data-paused="true"]')) { update(value); return }
    const animation = animate(current.current, value, {...spring, onUpdate: update, onComplete: () => update(value)})
    return () => animation.stop()
  }, [value, reduced])
  return <span ref={el}>{money(value)}</span>
}
