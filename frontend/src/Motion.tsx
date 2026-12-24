import { animate, useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { money, money2 } from './data'

export const spring = { type: 'spring', stiffness: 380, damping: 30 } as const
export function Counter({ value, decimals = 1 }: { value: number, decimals?: 1 | 2 }) {
  const reduced = useReducedMotion()
  const el = useRef<HTMLSpanElement>(null)
  const current = useRef(value)
  const format = decimals === 2 ? money2 : money
  useEffect(() => {
    const update = (n: number) => {
      current.current = n
      if (el.current) el.current.textContent = format(n)
    }
    if (reduced || el.current?.closest('[data-paused="true"]')) { update(value); return }
    const animation = animate(current.current, value, { ...spring, onUpdate: update, onComplete: () => update(value) })
    return () => animation.stop()
  }, [value, reduced, format])
  return <span ref={el}>{format(value)}</span>
}
