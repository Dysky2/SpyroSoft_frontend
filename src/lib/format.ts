import dayjs from 'dayjs'

export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`
}

/** e.g. "Thu, 10 Dec". The date comes from the backend already as a day in the UK. */
export function formatDay(date: string): string {
  return dayjs(date).format('ddd, D MMM')
}
