import dayjs from 'dayjs'
import timezone from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'
import type { Reservation } from '../api/types'
import { UK_TIME_ZONE } from './format'

dayjs.extend(utc)
dayjs.extend(timezone)

/** The backend accepts starts only on the hour or half past. */
export const START_TIMES: string[] = Array.from({ length: 48 }, (_, index) => {
  const hour = String(Math.floor(index / 2)).padStart(2, '0')
  return `${hour}:${index % 2 === 0 ? '00' : '30'}`
})

export interface ReservationDraft {
  chargerId: string | null
  date: string | null
  time: string | null
  hours: number
}

export type DraftErrors = Partial<Record<'chargerId' | 'date' | 'time', string>>

/** Today's date in the UK as "YYYY-MM-DD". */
export function ukToday(now: Date = new Date()): string {
  return dayjs(now).tz(UK_TIME_ZONE).format('YYYY-MM-DD')
}

/** Turns a date and time entered in UK time ("2026-12-11", "10:30") into a UTC ISO-8601 instant. */
export function toUtcInstant(date: string, time: string): string {
  return dayjs.tz(`${date} ${time}`, UK_TIME_ZONE).toISOString()
}

/** The reverse of `toUtcInstant`: a UTC instant as the form's UK date and time. */
export function toUkDateTime(instant: string): { date: string; time: string } {
  const uk = dayjs(instant).tz(UK_TIME_ZONE)
  return { date: uk.format('YYYY-MM-DD'), time: uk.format('HH:mm') }
}

/** Values that open the reservation form already filled in, e.g. from the charging window. */
export interface BookingPreset {
  date: string
  time: string
  hours: number
}

export function addHours(instant: string, hours: number): string {
  return dayjs(instant).add(hours, 'hour').toISOString()
}

export function isPastStart(date: string, time: string, now: Date = new Date()): boolean {
  return new Date(toUtcInstant(date, time)) < now
}

export interface SplitReservations {
  upcoming: Reservation[]
  history: Reservation[]
}

/**
 * Upcoming = active and not yet ended (an ongoing one can still be cancelled), soonest first.
 * History = cancelled or finished, latest first.
 */
export function splitReservations(reservations: Reservation[], now: Date): SplitReservations {
  const isUpcoming = (r: Reservation) => r.status === 'ACTIVE' && new Date(r.endTime) > now
  const byStart = (a: Reservation, b: Reservation) => a.startTime.localeCompare(b.startTime)
  return {
    upcoming: reservations.filter(isUpcoming).sort(byStart),
    history: reservations.filter((r) => !isUpcoming(r)).sort((a, b) => byStart(b, a)),
  }
}

/** Client-side checks, so the most common mistakes are shown before anything is sent. */
export function validateDraft(draft: ReservationDraft, now: Date = new Date()): DraftErrors {
  const errors: DraftErrors = {}
  if (!draft.chargerId) {
    errors.chargerId = 'Choose a charger.'
  }
  if (!draft.date) {
    errors.date = 'Choose a date.'
  }
  if (!draft.time) {
    errors.time = 'Choose a start time.'
  }
  if (draft.date && draft.time && isPastStart(draft.date, draft.time, now)) {
    errors.time = 'This time has already passed. Choose a later start.'
  }
  return errors
}
