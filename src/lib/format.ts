import dayjs from 'dayjs'

/** The grid and the users are in Great Britain, so times are always shown in UK time. */
export const UK_TIME_ZONE = 'Europe/London'

const timeFormat = new Intl.DateTimeFormat('en-GB', { timeZone: UK_TIME_ZONE, hour: '2-digit', minute: '2-digit' })
const dateFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: UK_TIME_ZONE,
  weekday: 'short',
  day: 'numeric',
  month: 'short',
})

export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`
}

/** e.g. "Thu, 10 Dec". The date comes from the backend already as a day in the UK. */
export function formatDay(date: string): string {
  return dayjs(date).format('ddd, D MMM')
}

/** e.g. "01:30" in UK time, for a UTC ISO-8601 instant. */
export function formatTime(instant: string): string {
  return timeFormat.format(new Date(instant))
}

/** e.g. "Fri 11 Dec" in UK time, for a UTC ISO-8601 instant. */
export function formatDate(instant: string): string {
  return dateFormat.format(new Date(instant))
}

/** e.g. "Fri 11 Dec, 10:30–12:30", or with both dates when the range crosses midnight. */
export function formatRange(start: string, end: string): string {
  if (formatDate(start) === formatDate(end)) {
    return `${formatDate(start)}, ${formatTime(start)}–${formatTime(end)}`
  }
  return `${formatDate(start)}, ${formatTime(start)} – ${formatDate(end)}, ${formatTime(end)}`
}
