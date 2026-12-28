export type DateLimits = {
  minDate?: string
  maxDate?: string
  isDateDisabled?: (date: string) => boolean
}

export const pad = (n: number) => String(n).padStart(2, '0')
export const yearLabel = (year: number) => String(year).padStart(4, '0')
export const civil = (year: number, month: number, day: number) => [yearLabel(year), pad(month), pad(day)].join('-')

export function todayLocal() {
  const now = new Date()
  return civil(now.getFullYear(), now.getMonth() + 1, now.getDate())
}

function leap(year: number) {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
}

function days(year: number, month: number) {
  return [31, leap(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1]
}

export function valid(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false
  const [year, month, day] = date.split('-').map(Number)
  return year > 0 && day > 0 && day <= days(year, month)
}

export function allowed(date: string, { minDate, maxDate, isDateDisabled }: DateLimits) {
  return valid(date) && (minDate === undefined || (valid(minDate) && date >= minDate))
    && (maxDate === undefined || (valid(maxDate) && date <= maxDate)) && !isDateDisabled?.(date)
}

export function displayDate(date: string) {
  return date.split('-').reverse().join('/')
}

export function parseDate(text: string) {
  const date = text.split('/').reverse().join('-')
  return /^\d{2}\/\d{2}\/\d{4}$/.test(text) && valid(date) ? date : null
}

// Preserve empty segments, the caret and malformed paste instead of truncating it.
export function editDate(text: string, caret: number, previous = ''): [string, number] {
  if (valid(text)) return [displayDate(text), text.length]
  if (!/^[\d/]*$/.test(text)) return [text, caret]
  if (previous && !/\d/.test(text)) return ['', 0]
  const parts = text.split('/')
  // A range replacement can consume the first slash but leave the year.
  if (parts.length === 2 && caret <= parts[0].length && previous.endsWith('/' + parts[1])
    && previous.split('/').length === 3) parts.splice(1, 0, '')
  let start = 0
  for (let i = 0; i < 2 && i < parts.length; i++) {
    const segment = parts[i]
    if (segment.length > 2 && (parts[i + 1] === undefined || (previous && parts[i + 1] === ''))) {
      if (caret > start + 2) caret++
      parts[i] = segment.slice(0, 2)
      parts[i + 1] = segment.slice(2)
    }
    start += parts[i].length + 1
  }
  return [parts.join('/'), caret]
}

// Month navigation can clamp its cursor. Confirmed dates never pass through it.
export function shiftMonth(date: string, delta: number) {
  const [year, month, day] = date.split('-').map(Number)
  const index = year * 12 + month - 1 + delta
  const y = Math.floor(index / 12)
  const m = index % 12 + 1
  return y < 1 || y > 9999 ? '' : civil(y, m, Math.min(day, days(y, m)))
}

export function shiftDay(date: string, delta: number) {
  const [year, month, day] = date.split('-').map(Number)
  const target = day + delta
  if (target < 1) {
    const previous = shiftMonth(date, -1)
    if (!previous) return ''
    const [y, m] = previous.split('-').map(Number)
    return civil(y, m, days(y, m) + target)
  }
  if (target > days(year, month)) {
    const next = shiftMonth(date, 1)
    return next && next.slice(0, 8) + pad(target - days(year, month))
  }
  return civil(year, month, target)
}

export function monthGrid(date: string) {
  const [year, month] = date.split('-').map(Number)
  // 1 January 0001 was a Monday in the proleptic Gregorian calendar.
  const y = year - 1
  let offset = y * 365 + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400)
  for (let m = 1; m < month; m++) offset += days(year, m)
  const first = civil(year, month, 1)
  return Array.from({ length: 42 }, (_, i) => shiftDay(first, i - offset % 7))
}

export function availablePeriod(prefix: string, limits: DateLimits): boolean {
  if (prefix.length === 4) {
    return Array.from({ length: 12 }, (_, i) => prefix + '-' + pad(i + 1))
      .some(month => availablePeriod(month, limits))
  }
  if ((limits.minDate && prefix < limits.minDate.slice(0, 7))
    || (limits.maxDate && prefix > limits.maxDate.slice(0, 7))) return false
  const [y, m] = prefix.split('-').map(Number)
  for (let d = 1; d <= days(y, m); d++) {
    if (allowed(civil(y, m, d), limits)) return true
  }
  return false
}
