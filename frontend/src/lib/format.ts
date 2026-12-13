const dayFmt = new Intl.DateTimeFormat('en-IN', { day: '2-digit' })
const monthFmt = new Intl.DateTimeFormat('en-IN', { month: 'short' })
const weekdayFmt = new Intl.DateTimeFormat('en-IN', { weekday: 'short' })
const timeFmt = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' })
const longFmt = new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

/** Pieces of a date for ticket-style date blocks: { day: "18", month: "Dec", ... }. */
export function dateParts(iso: string) {
  const date = new Date(iso)
  return {
    day: dayFmt.format(date),
    month: monthFmt.format(date).toUpperCase(),
    weekday: weekdayFmt.format(date).toUpperCase(),
    time: timeFmt.format(date).toUpperCase(),
    long: longFmt.format(date),
  }
}

/** "in 3 days", "in 5 hours", "starting now" — coarse countdown for badges. */
export function timeUntil(iso: string, now: Date): string {
  const ms = new Date(iso).getTime() - now.getTime()
  if (ms <= 0) return 'Started'
  const hours = Math.floor(ms / 3_600_000)
  if (hours < 1) return 'Starting soon'
  if (hours < 48) return `In ${hours} hour${hours === 1 ? '' : 's'}`
  return `In ${Math.floor(hours / 24)} days`
}

/** Human booking reference derived from the booking id, e.g. TT-000042. */
export const bookingReference = (id: number) => `TT-${String(id).padStart(6, '0')}`

export const titleCase = (value: string) => value.charAt(0).toUpperCase() + value.slice(1)
