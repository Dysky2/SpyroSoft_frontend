import type { Charger, Reservation } from '../api/types'

/** "2026-12-11T10:30:00Z" → "20261211T103000Z", the UTC form used in iCalendar files. */
function icsTime(instant: string): string {
  return new Date(instant).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
}

/** Commas, semicolons and backslashes have a meaning in iCalendar text, so they are escaped. */
function icsText(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n')
}

/**
 * One reservation as an iCalendar (.ics) file that Google, Apple and Outlook calendars can import.
 * The reservation id is the event UID, so importing the same file twice updates the event.
 */
export function reservationToIcs(reservation: Reservation, charger: Charger | undefined, now: Date = new Date()): string {
  const title = charger ? `EV charging: ${charger.name}` : 'EV charging'
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//EV Charge Planner//EN',
    'BEGIN:VEVENT',
    `UID:${reservation.id}@ev-charge-planner`,
    `DTSTAMP:${icsTime(now.toISOString())}`,
    `DTSTART:${icsTime(reservation.startTime)}`,
    `DTEND:${icsTime(reservation.endTime)}`,
    `SUMMARY:${icsText(title)}`,
    ...(charger ? [`LOCATION:${icsText(`${charger.code}, ${charger.location}`)}`] : []),
    'END:VEVENT',
    'END:VCALENDAR',
  ]
  // The format requires CRLF line endings.
  return lines.join('\r\n') + '\r\n'
}
