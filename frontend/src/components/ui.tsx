import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react'

export type NoticeTone = 'success' | 'error' | 'info'
export interface NoticeMessage {
  tone: NoticeTone
  text: string
}

const NOTICE_STYLES: Record<NoticeTone, string> = {
  success: 'bg-emerald-500/10 text-emerald-200 ring-emerald-500/30',
  error: 'bg-rose-500/10 text-rose-200 ring-rose-500/30',
  info: 'bg-sky-500/10 text-sky-200 ring-sky-500/30',
}

/** A dismissible status message announced to screen readers. */
export function Notice({ notice, onClose }: { notice: NoticeMessage | null; onClose?: () => void }) {
  if (!notice) return null
  return (
    <div role={notice.tone === 'error' ? 'alert' : 'status'} className={`flex items-start justify-between gap-4 rounded-xl px-4 py-3 text-sm ring-1 ${NOTICE_STYLES[notice.tone]}`}>
      <span>{notice.text}</span>
      {onClose && (
        <button type="button" onClick={onClose} aria-label="Dismiss message" className="font-bold opacity-60 hover:opacity-100">
          ×
        </button>
      )}
    </div>
  )
}

const FIELD = 'w-full rounded-lg border-0 bg-panel px-3 py-2 text-white ring-1 ring-white/15 placeholder:text-white/40 focus:ring-2 focus:ring-lime focus:outline-none'

export function Field({ label, ...props }: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block space-y-1 text-sm font-medium text-white/80">
      <span>{label}</span>
      <input className={FIELD} {...props} />
    </label>
  )
}

export function SelectField({ label, children, ...props }: { label: string; children: ReactNode } & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <label className="block space-y-1 text-sm font-medium text-white/80">
      <span>{label}</span>
      <select className={FIELD} {...props}>
        {children}
      </select>
    </label>
  )
}

export function PrimaryButton({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`rounded-full bg-lime px-5 py-2 font-semibold text-black shadow-sm transition hover:bg-lime/90 disabled:cursor-not-allowed disabled:opacity-50 ${props.className ?? ''}`}
    >
      {children}
    </button>
  )
}

export function Spinner({ label = 'Loading…' }: { label?: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-16 text-white/50">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-lime border-t-transparent" />
      {label}
    </div>
  )
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-white/10 bg-white/[0.02] px-6 py-16 text-center">
      <p className="text-lg font-semibold text-white/80">{title}</p>
      {hint && <p className="mt-1 text-sm text-white/50">{hint}</p>}
    </div>
  )
}
