import { describe, expect, it } from 'vitest'
import type { Reservation } from '../api/types'
import { START_TIMES, splitReservations, toUkDateTime, toUtcInstant, ukToday, validateDraft } from './reservation'

const NOW = new Date('2026-12-10T12:00:00Z')

describe('START_TIMES', () => {
  it('lists every half hour of the day', () => {
    expect(START_TIMES).toHaveLength(48)
    expect(START_TIMES[0]).toBe('00:00')
    expect(START_TIMES[1]).toBe('00:30')
    expect(START_TIMES[47]).toBe('23:30')
  })
})

describe('toUtcInstant', () => {
  it('keeps the hour in winter, when UK time equals UTC', () => {
    expect(toUtcInstant('2026-12-11', '10:30')).toBe('2026-12-11T10:30:00.000Z')
  })

  it('moves the hour back in summer, when UK time is UTC+1', () => {
    expect(toUtcInstant('2026-07-01', '10:30')).toBe('2026-07-01T09:30:00.000Z')
  })

  it('handles the day the clocks go forward', () => {
    expect(toUtcInstant('2027-03-28', '00:30')).toBe('2027-03-28T00:30:00.000Z')
    expect(toUtcInstant('2027-03-28', '02:30')).toBe('2027-03-28T01:30:00.000Z')
  })
})

describe('toUkDateTime', () => {
  it('keeps the hour in winter', () => {
    expect(toUkDateTime('2026-12-11T10:30:00Z')).toEqual({ date: '2026-12-11', time: '10:30' })
  })

  it('moves to the next UK day in summer, late in the evening', () => {
    expect(toUkDateTime('2026-07-01T23:30:00Z')).toEqual({ date: '2026-07-02', time: '00:30' })
  })

  it('is the reverse of toUtcInstant', () => {
    const { date, time } = toUkDateTime('2026-07-01T09:30:00Z')
    expect(toUtcInstant(date, time)).toBe('2026-07-01T09:30:00.000Z')
  })
})

describe('ukToday', () => {
  it('uses the UK date, which can differ from the UTC date', () => {
    expect(ukToday(new Date('2026-07-01T23:30:00Z'))).toBe('2026-07-02')
  })
})

describe('validateDraft', () => {
  it('requires a charger, a date and a start time', () => {
    expect(validateDraft({ chargerId: null, date: null, time: null, hours: 1 }, NOW)).toEqual({
      chargerId: 'Choose a charger.',
      date: 'Choose a date.',
      time: 'Choose a start time.',
    })
  })

  it('rejects a start in the past', () => {
    const errors = validateDraft({ chargerId: '1', date: '2026-12-10', time: '11:30', hours: 1 }, NOW)
    expect(errors.time).toBe('This time has already passed. Choose a later start.')
  })

  it('accepts a complete draft in the future', () => {
    expect(validateDraft({ chargerId: '1', date: '2026-12-10', time: '12:30', hours: 6 }, NOW)).toEqual({})
  })
})

describe('splitReservations', () => {
  const reservation = (id: string, start: string, end: string, status: Reservation['status'] = 'ACTIVE') => ({
    id,
    chargerId: 1,
    startTime: start,
    endTime: end,
    status,
    createdAt: '2026-12-01T00:00:00Z',
  })

  it('puts active future and ongoing reservations in upcoming, soonest first', () => {
    const later = reservation('later', '2026-12-12T10:00:00Z', '2026-12-12T11:00:00Z')
    const ongoing = reservation('ongoing', '2026-12-10T11:00:00Z', '2026-12-10T13:00:00Z')

    expect(splitReservations([later, ongoing], NOW).upcoming.map((r) => r.id)).toEqual(['ongoing', 'later'])
  })

  it('puts finished and cancelled reservations in history, latest first', () => {
    const finished = reservation('finished', '2026-12-09T10:00:00Z', '2026-12-09T11:00:00Z')
    const cancelled = reservation('cancelled', '2026-12-11T10:00:00Z', '2026-12-11T11:00:00Z', 'CANCELLED')

    const { upcoming, history } = splitReservations([finished, cancelled], NOW)

    expect(upcoming).toEqual([])
    expect(history.map((r) => r.id)).toEqual(['cancelled', 'finished'])
  })
})
