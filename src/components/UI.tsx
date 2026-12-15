import React, { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { Icon } from './Icons'
import { cn } from '../lib/utils'

export function Badge({ children, tone = 'brand' }: { children: React.ReactNode; tone?: 'brand' | 'blue' | 'green' | 'amber' | 'muted' | 'rose' }) {
  const tones: Record<string, string> = {
    brand: 'bg-brand-500/15 text-brand-300 border-brand-500/30',
    blue: 'bg-electric-500/15 text-electric-300 border-electric-500/30',
    green: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    amber: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    rose: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    muted: 'bg-white/5 text-ink-400 border-white/10',
  }
  return <span className={cn('inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold', tones[tone])}>{children}</span>
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-[11px] text-ink-500">{hint}</span> : null}
    </label>
  )
}

export function Empty({ icon = 'grid', title, hint }: { icon?: string; title: string; hint?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-14 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-500/10 text-brand-300">
        <Icon name={icon} className="h-6 w-6" />
      </span>
      <p className="text-sm font-bold text-ink-300">{title}</p>
      {hint ? <p className="max-w-sm text-xs leading-relaxed text-ink-500">{hint}</p> : null}
    </div>
  )
}

export function Spinner({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <span className={cn('inline-block animate-spin rounded-full border-2 border-white/20 border-t-brand-400', className)} />
  )
}

export function Modal({
  open,
  title,
  onClose,
  children,
  footer,
  wide = false,
}: {
  open: boolean
  title: string
  onClose: () => void
  children: React.ReactNode
  footer?: React.ReactNode
  wide?: boolean
}) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-navy-950/80 p-0 backdrop-blur-sm sm:items-center sm:p-6">
      <div className={cn('card w-full animate-rise overflow-hidden rounded-b-none sm:rounded-2xl', wide ? 'max-w-3xl' : 'max-w-lg')}>
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <h3 className="text-sm font-bold text-ink-100">{title}</h3>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-ink-400 hover:bg-white/5 hover:text-ink-100" aria-label="close">
            <Icon name="close" className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-[70vh] overflow-y-auto px-5 py-4">{children}</div>
        {footer ? <div className="flex items-center justify-end gap-2 border-t border-white/10 px-5 py-3">{footer}</div> : null}
      </div>
    </div>
  )
}

interface ToastItem { id: number; text: string; tone: 'ok' | 'err' }
interface ToastValue { push: (text: string, tone?: 'ok' | 'err') => void }
const ToastCtx = createContext<ToastValue | null>(null)

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const push = useCallback((text: string, tone: 'ok' | 'err' = 'ok') => {
    const id = Date.now() + Math.random()
    setItems((prev) => [...prev, { id, text, tone }])
    setTimeout(() => setItems((prev) => prev.filter((i) => i.id !== id)), 3200)
  }, [])
  const value = useMemo(() => ({ push }), [push])
  return (
    <ToastCtx.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-4 start-4 z-[60] flex flex-col gap-2">
        {items.map((item) => (
          <div
            key={item.id}
            className={cn(
              'animate-rise rounded-xl border px-4 py-2.5 text-xs font-bold shadow-card backdrop-blur-xl',
              item.tone === 'ok' ? 'border-brand-500/40 bg-brand-500/15 text-ink-100' : 'border-rose-500/40 bg-rose-500/15 text-rose-200',
            )}
          >
            {item.text}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}

export function useToast(): ToastValue {
  const ctx = useContext(ToastCtx)
  if (!ctx) throw new Error('useToast must be used inside ToastProvider')
  return ctx
}
