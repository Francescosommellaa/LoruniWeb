export type NumberOptions = {
  min?: number
  max?: number
  step?: number
  precision?: number
  locale?: string
  format?: 'decimal' | 'percent' | 'currency'
  currency?: string
  prefix?: string
  suffix?: string
}

export type NumberValue = number | null

// Expand the shortest decimal representation, including small exponential steps.
// Never multiply the caller's floating point value by a power of ten.
function plain(value: number) {
  const [mantissa, exponent] = Math.abs(value).toString().split('e')
  if (!exponent) return String(value)
  const digits = mantissa.replace('.', '')
  const point = 1 + Number(exponent)
  return (value < 0 ? '-' : '') + (point <= 0 ? '0.' + '0'.repeat(-point) + digits
    : point >= digits.length ? digits.padEnd(point, '0')
    : digits.slice(0, point) + '.' + digits.slice(point))
}

export function numberModel({
  locale = 'it-IT', format = 'decimal', currency = 'EUR', step = 1, min, max,
  precision, prefix = '', suffix = '',
}: NumberOptions) {
  const style: Intl.NumberFormatOptions = format === 'percent' ? { style: 'unit', unit: 'percent' }
    : format === 'currency' ? { style: format, currency } : { style: format }
  const places = precision ?? (format === 'currency'
    ? new Intl.NumberFormat(locale, style).resolvedOptions().maximumFractionDigits ?? 2
    : plain(step).split('.')[1]?.length ?? 0)
  if (!Number.isInteger(places) || places < 0 || places > 100) throw new RangeError('Precisione non valida')

  function units(decimal: string) {
    const [whole, fraction = ''] = decimal.split('.')
    if (fraction.length > places) return undefined
    const scaled = Number(whole + fraction.padEnd(places, '0'))
    return Number.isSafeInteger(scaled) ? scaled : undefined
  }

  const stride = units(plain(step))
  if (!stride || stride < 0 || (min !== undefined && max !== undefined && min > max)
    || [min, max].some(n => n !== undefined && units(plain(n)) === undefined)) {
    throw new RangeError('Passo o limiti incompatibili con la precisione')
  }

  function valid(n: number) {
    return (min === undefined || n >= min) && (max === undefined || n <= max) && units(plain(n)) !== undefined
  }

  function fromUnits(scaled: number) {
    if (!Number.isSafeInteger(scaled)) return undefined
    const digits = String(Math.abs(scaled)).padStart(places + 1, '0')
    const raw = places ? digits.slice(0, -places) + '.' + digits.slice(-places) : digits
    const n = Number(raw) * (scaled < 0 ? -1 : 1)
    // Near the limit even a safe integer in cents can lose a cent in the public number.
    return valid(n) && units(plain(n)) === scaled ? n : undefined
  }

  const decimal = new Intl.NumberFormat(locale, { useGrouping: false, maximumFractionDigits: places })
  const rendered = new Intl.NumberFormat(locale, {
    ...style, maximumFractionDigits: places, minimumFractionDigits: format === 'currency' ? places : 0,
  })
  const groups = new Intl.NumberFormat(locale, { useGrouping: 'always' })
  const parts = groups.formatToParts(-12345.6)
  const symbol = (type: Intl.NumberFormatPartTypes) => parts.find(part => part.type === type)?.value
  const separator = symbol('decimal')!
  const group = symbol('group')
  const digits = Array.from({ length: 10 }, (_, n) => decimal.format(n))
  const clean = (text: string) => text.replace(/[\u061c\u200e\u200f]/g, '').replace(/[\u00a0\u202f]/g, ' ')
  const ascii = (text: string) => Array.from(clean(text), c => {
    const n = digits.indexOf(c)
    return n === -1 ? c : String(n)
  }).join('')
  const decoration = rendered.formatToParts(1).find(p => p.type === 'unit' || p.type === 'currency')?.value

  function parse(text: string): NumberValue | undefined {
    if (text === '') return null
    if (text.length > 512) return undefined
    let raw = clean(text).trim()
    if (prefix && raw.startsWith(prefix)) raw = raw.slice(prefix.length).trimStart()
    if (suffix && raw.endsWith(suffix)) raw = raw.slice(0, -suffix.length).trimEnd()
    raw = raw.replace(symbol('minusSign') ?? '-', '-').replace('−', '-')
    const negative = raw.startsWith('-')
    if (negative || raw.startsWith('+')) raw = raw.slice(1)
    if (decoration) {
      if (raw.startsWith(decoration)) raw = raw.slice(decoration.length).trimStart()
      else if (raw.endsWith(decoration)) raw = raw.slice(0, -decoration.length).trimEnd()
    }
    const chunks = ascii(raw).split(separator)
    let [whole, tail] = chunks
    if (chunks.length > 2 || (tail !== undefined && !/^\d+$/.test(tail))) return undefined
    if (group && whole.includes(clean(group))) {
      const ungrouped = whole.replaceAll(clean(group), '')
      if (!/^\d+$/.test(ungrouped) || ascii(groups.format(Number(ungrouped))) !== whole) return undefined
      whole = ungrouped
    }
    if (!/^\d*$/.test(whole) || (!whole && !tail)) return undefined
    const scaled = units((negative ? '-' : '') + (whole || '0') + '.' + (tail ?? ''))
    return scaled === undefined ? undefined : fromUnits(scaled)
  }

  function shift(value: NumberValue | undefined, direction: -1 | 1) {
    if (value === undefined) return undefined
    if (value === null) {
      if (min !== undefined && min > 0) return min
      if (max !== undefined && max < 0) return max
    }
    const current = units(plain(value ?? 0))
    return current === undefined ? undefined : fromUnits(current + stride! * direction)
  }

  return {
    parse, shift, valid, places,
    serialize: (n: NumberValue) => n === null ? '' : plain(n),
    edit: (n: NumberValue) => n === null ? '' : decimal.format(n),
    formatted: (n: NumberValue) => n === null ? '' : rendered.format(n),
    display: (n: NumberValue) => n === null ? '' : [prefix, rendered.format(n), suffix].filter(Boolean).join('\u00a0'),
  }
}
