import { useEffect, useState } from 'react'
import QRCode from 'react-qr-code'
import { api, ApiError } from '../../api/client'
import { cn } from '../../lib/utils'

/** The signed QR code for a booking, fetched from the server. Dark on white so any scanner can read it. */
export function TicketQr({ bookingId, size = 200, className }: { bookingId: number; size?: number; className?: string }) {
  const [code, setCode] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let current = true
    api.getTicket(bookingId).then(
      (ticket) => current && setCode(ticket.code),
      (err) => current && setError(err instanceof ApiError ? err.message : 'Could not load the ticket.'),
    )
    return () => {
      current = false
    }
  }, [bookingId])

  if (error) return <p role="alert" className="text-sm text-red-300">{error}</p>
  return (
    <div className={cn('inline-grid place-items-center rounded-2xl bg-white p-3', className)} style={{ minWidth: size + 24, minHeight: size + 24 }}>
      {code ? <QRCode value={code} size={size} level="M" aria-label="Ticket QR code" /> : <span className="font-mono text-xs text-black/50">Loading…</span>}
    </div>
  )
}
