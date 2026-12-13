import { AnimatePresence, motion } from 'motion/react'
import { Minus, Plus } from 'lucide-react'
import { useState } from 'react'
import type { EventItem } from '../../api/types'
import { bookingAvailability, formatPrice } from '../../lib/eventRules'
import { cn } from '../../lib/utils'

interface TicketSelectorProps {
  event: EventItem
  now: Date
  onContinue: (tickets: number) => void
  busy?: boolean
  actionLabel?: string
}

/** Choose 1..seats-left tickets, see the live total, and continue to checkout. */
export function TicketSelector({ event, now, onContinue, busy = false, actionLabel = 'Continue' }: TicketSelectorProps) {
  const [tickets, setTickets] = useState(1)
  const availability = bookingAvailability(event, now)
  const max = Math.max(1, event.seatsAvailable)
  const total = Math.round(event.price * tickets * 100) / 100

  const stepButton = 'grid size-11 place-items-center rounded-full border border-white/10 text-white transition hover:border-lime hover:text-lime disabled:pointer-events-none disabled:opacity-30'

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-mono text-[11px] tracking-[0.2em] text-mist uppercase">Tickets</p>
          <p className="font-mono text-sm text-white/70">{formatPrice(event.price)} each</p>
        </div>
        <div className="flex items-center gap-3">
          <button type="button" aria-label="Decrease tickets" className={stepButton} disabled={!availability.canBook || tickets <= 1} onClick={() => setTickets((t) => Math.max(1, t - 1))}>
            <Minus className="size-4" />
          </button>
          <span aria-label="Tickets selected" aria-live="polite" className="relative grid h-11 w-10 place-items-center overflow-hidden font-mono text-2xl text-white">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={tickets} initial={{ y: 18, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -18, opacity: 0 }} transition={{ type: 'spring', stiffness: 420, damping: 30 }}>
                {tickets}
              </motion.span>
            </AnimatePresence>
          </span>
          <button type="button" aria-label="Increase tickets" className={stepButton} disabled={!availability.canBook || tickets >= max} onClick={() => setTickets((t) => Math.min(max, t + 1))}>
            <Plus className="size-4" />
          </button>
        </div>
      </div>

      <div className="flex items-end justify-between border-t border-white/10 pt-5">
        <p className="font-mono text-[11px] tracking-[0.2em] text-mist uppercase">Total</p>
        <motion.p key={total} aria-label="Total price" initial={{ opacity: 0.4, y: 4 }} animate={{ opacity: 1, y: 0 }} className="font-display text-4xl font-semibold tracking-tight text-white">
          {formatPrice(total)}
        </motion.p>
      </div>

      <button
        type="button"
        disabled={!availability.canBook || busy}
        onClick={() => onContinue(tickets)}
        className={cn(
          'group relative w-full overflow-hidden rounded-full px-6 py-4 font-semibold transition',
          availability.canBook ? 'bg-lime text-black hover:shadow-[0_0_40px_-8px] hover:shadow-lime' : 'cursor-not-allowed bg-white/5 text-white/40',
        )}
      >
        {availability.canBook ? (busy ? 'Please wait…' : `${actionLabel} · ${tickets} ticket${tickets > 1 ? 's' : ''}`) : availability.reason}
      </button>
    </div>
  )
}
