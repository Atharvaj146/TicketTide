import type { EventItem } from '../api/types'

const DEFAULT_DURATION_HOURS = 3

const icsDate = (date: Date) => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
const escape = (text: string) => text.replace(/[\\,;]/g, (c) => `\\${c}`).replace(/\n/g, '\\n')

/** Builds an iCalendar (.ics) file for the event so it can be added to any calendar app. */
export function buildIcs(event: Pick<EventItem, 'id' | 'code' | 'name' | 'venue' | 'startsAt' | 'description'>): string {
  const start = new Date(event.startsAt)
  const end = new Date(start.getTime() + DEFAULT_DURATION_HOURS * 3_600_000)
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//TicketTide//Event Booking//EN',
    'BEGIN:VEVENT',
    `UID:${event.code}-${event.id}@tickettide`,
    `DTSTAMP:${icsDate(new Date())}`,
    `DTSTART:${icsDate(start)}`,
    `DTEND:${icsDate(end)}`,
    `SUMMARY:${escape(event.name)}`,
    `LOCATION:${escape(event.venue)}`,
    `DESCRIPTION:${escape(event.description ?? '')}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
}

export function downloadIcs(event: Parameters<typeof buildIcs>[0]) {
  const url = URL.createObjectURL(new Blob([buildIcs(event)], { type: 'text/calendar' }))
  const link = Object.assign(document.createElement('a'), { href: url, download: `${event.code}.ics` })
  link.click()
  URL.revokeObjectURL(url)
}
