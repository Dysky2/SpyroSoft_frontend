import { describe, expect, it } from 'vitest'
import type { Charger, Reservation } from '../api/types'
import { reservationToIcs } from './ics'

const reservation: Reservation = {
  id: '3f2a1c9e-0000-4000-8000-000000000001',
  chargerId: 1,
  startTime: '2026-12-11T10:30:00Z',
  endTime: '2026-12-11T13:30:00Z',
  status: 'ACTIVE',
  createdAt: '2026-12-10T09:00:00Z',
}

const charger: Charger = { id: 1, code: 'LDN-01', name: 'London Bridge', location: 'London, Tooley Street' }

const NOW = new Date('2026-12-10T12:00:00Z')

describe('reservationToIcs', () => {
  it('writes one event with UTC times and the reservation id as UID', () => {
    const lines = reservationToIcs(reservation, charger, NOW).split('\r\n')

    expect(lines).toContain('BEGIN:VEVENT')
    expect(lines).toContain('UID:3f2a1c9e-0000-4000-8000-000000000001@ev-charge-planner')
    expect(lines).toContain('DTSTAMP:20261210T120000Z')
    expect(lines).toContain('DTSTART:20261211T103000Z')
    expect(lines).toContain('DTEND:20261211T133000Z')
    expect(lines).toContain('SUMMARY:EV charging: London Bridge')
  })

  it('escapes commas in text', () => {
    expect(reservationToIcs(reservation, charger, NOW)).toContain('LOCATION:LDN-01\\, London\\, Tooley Street')
  })

  it('uses CRLF line endings', () => {
    const ics = reservationToIcs(reservation, charger, NOW)

    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true)
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true)
    expect(ics.replace(/\r\n/g, '')).not.toContain('\n')
  })

  it('still works when the charger is unknown', () => {
    const ics = reservationToIcs(reservation, undefined, NOW)

    expect(ics).toContain('SUMMARY:EV charging\r\n')
    expect(ics).not.toContain('LOCATION:')
  })
})
