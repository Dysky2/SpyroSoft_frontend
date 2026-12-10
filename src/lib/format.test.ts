import { describe, expect, it } from 'vitest'
import { formatDate, formatDay, formatPercent, formatRange, formatTime } from './format'

describe('formatPercent', () => {
  it('shows one decimal place', () => {
    expect(formatPercent(71.25)).toBe('71.3%')
    expect(formatPercent(50)).toBe('50.0%')
  })
})

describe('formatDay', () => {
  it('formats a backend date as a short day', () => {
    expect(formatDay('2026-12-10')).toBe('Thu, 10 Dec')
  })
})

describe('formatTime and formatDate', () => {
  it('show UTC times in UK winter time (GMT, same as UTC)', () => {
    expect(formatTime('2026-12-11T10:30:00Z')).toBe('10:30')
    expect(formatDate('2026-12-11T10:30:00Z')).toBe('Fri 11 Dec')
  })

  it('show UTC times in UK summer time (BST, one hour ahead)', () => {
    expect(formatTime('2026-07-01T09:30:00Z')).toBe('10:30')
  })

  it('use the UK date, not the UTC date, late in the evening in summer', () => {
    expect(formatDate('2026-07-01T23:30:00Z')).toBe('Thu 2 Jul')
  })
})

describe('formatRange', () => {
  it('shows the date once for a range within one day', () => {
    expect(formatRange('2026-12-11T10:30:00Z', '2026-12-11T12:30:00Z')).toBe('Fri 11 Dec, 10:30–12:30')
  })

  it('shows both dates for a range crossing midnight', () => {
    expect(formatRange('2026-12-11T23:00:00Z', '2026-12-12T01:00:00Z')).toBe('Fri 11 Dec, 23:00 – Sat 12 Dec, 01:00')
  })
})
