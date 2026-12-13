import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

/**
 * A physical-ticket shape: a main panel and a tear-off stub separated by a
 * perforated line with notches cut into both edges.
 */
export function TicketStub({ main, stub, className, muted = false }: { main: ReactNode; stub: ReactNode; className?: string; muted?: boolean }) {
  return (
    <div className={cn('relative flex flex-col overflow-hidden rounded-3xl border border-white/[0.08] bg-panel sm:flex-row', muted && 'opacity-60', className)}>
      <div className="flex-1 p-6 sm:p-8">{main}</div>
      <div className="relative border-t border-dashed border-white/15 p-6 sm:w-56 sm:border-t-0 sm:border-l sm:p-8">
        <span aria-hidden className="absolute -top-3 -left-3 size-6 rounded-full bg-ink sm:-top-3 sm:-left-3" />
        <span aria-hidden className="absolute -top-3 -right-3 size-6 rounded-full bg-ink sm:top-auto sm:-bottom-3 sm:-left-3 sm:right-auto" />
        {stub}
      </div>
    </div>
  )
}

/** Decorative barcode drawn from the booking reference so each ticket looks unique. */
export function Barcode({ value }: { value: string }) {
  const bars = Array.from(value).flatMap((char) => {
    const code = char.charCodeAt(0)
    return [1 + (code % 3), 1 + ((code >> 2) % 2), 1 + ((code >> 3) % 3)]
  })
  return (
    <div aria-hidden className="flex h-12 items-stretch gap-[2px]">
      {bars.map((width, i) => (
        <span key={i} className={i % 2 ? 'bg-transparent' : 'bg-white/80'} style={{ width }} />
      ))}
    </div>
  )
}
