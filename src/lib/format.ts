const DAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const

const DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const

const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const

/**
 * Parse an ISO date (YYYY-MM-DD) into a *local* date so the day never
 * shifts by a timezone offset.
 */
export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, (m ?? 1) - 1, d ?? 1)
}

/** Format a Date as YYYY-MM-DD (for date inputs). */
export function toIsoDate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** "Sunday 27 December 2026" */
export function formatLongDate(iso: string): string {
  const d = parseIsoDate(iso)
  return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

/** "Thu 31 Dec 2026" */
export function formatShortDate(iso: string): string {
  const d = parseIsoDate(iso)
  return `${DAYS_SHORT[d.getDay()]} ${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`
}

/** "27 Dec" — used in dashboard report meta lines. */
export function formatDayMonth(iso: string): string {
  const d = parseIsoDate(iso)
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`
}

/** 24h "HH:MM" -> 12h "8:00 AM" / "10:00 PM" (no leading zero on the hour). */
export function formatClock(time: string): string {
  const [hRaw, mRaw] = time.split(':')
  const h = Number(hRaw)
  const m = Number(mRaw ?? '0')
  if (Number.isNaN(h)) return time
  const suffix = h >= 12 ? 'PM' : 'AM'
  const hour12 = h % 12 === 0 ? 12 : h % 12
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`
}

/** "8:00 AM to 11:00 AM" — returns an empty string when times are missing. */
export function formatTimeRange(start: string | null, end: string | null): string {
  if (!start || !end) return ''
  return `${formatClock(start)} to ${formatClock(end)}`
}

/** The week containing `date`, as Sunday → next Sunday (matches the mock-ups). */
export function weekRange(date = new Date()): { from: string; to: string } {
  const from = new Date(date.getFullYear(), date.getMonth(), date.getDate() - date.getDay())
  const to = new Date(from)
  to.setDate(from.getDate() + 7)
  return { from: toIsoDate(from), to: toIsoDate(to) }
}
