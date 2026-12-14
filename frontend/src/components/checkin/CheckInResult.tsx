import { CheckCircle2, XCircle } from 'lucide-react'
import type { Booking } from '../../api/types'
import { bookingReference, dateParts } from '../../lib/format'

export type CheckInOutcome =
  | { kind: 'admitted'; booking: Booking }
  | { kind: 'rejected'; code: string; message: string; checkedInAt?: string }

const REJECTION_TITLE: Record<string, string> = {
  ALREADY_CHECKED_IN: 'Already used',
  TICKET_CANCELLED: 'Cancelled ticket',
  INVALID_TICKET: 'Invalid ticket',
}

/** The big green or red answer door staff see after a scan. */
export function CheckInResult({ outcome }: { outcome: CheckInOutcome }) {
  if (outcome.kind === 'admitted') {
    const { booking } = outcome
    const date = dateParts(booking.event.startsAt)
    return (
      <div role="status" className="rounded-3xl border border-lime/40 bg-lime/10 p-6">
        <p className="flex items-center gap-2 font-display text-3xl font-semibold text-lime"><CheckCircle2 className="size-8" /> Admitted</p>
        <p className="mt-4 font-display text-5xl font-semibold text-white">Admit {booking.tickets}</p>
        <p className="mt-3 text-lg text-white">{booking.event.name}</p>
        <p className="font-mono text-sm text-white/60">{date.weekday} {date.day} {date.month} · {date.time} · {bookingReference(booking.id)}</p>
      </div>
    )
  }

  return (
    <div role="alert" className="rounded-3xl border border-red-500/40 bg-red-500/10 p-6">
      <p className="flex items-center gap-2 font-display text-3xl font-semibold text-red-300"><XCircle className="size-8" /> {REJECTION_TITLE[outcome.code] ?? 'Not admitted'}</p>
      <p className="mt-3 text-white/80">{outcome.message}</p>
      {outcome.checkedInAt && (
        <p className="mt-1 font-mono text-sm text-white/60">Scanned at {dateParts(outcome.checkedInAt).time} on {dateParts(outcome.checkedInAt).day} {dateParts(outcome.checkedInAt).month}</p>
      )}
    </div>
  )
}
