export type Profile = 'images' | 'documents' | 'attachments'
export type Restrictions = {
  profile: Profile
  accept?: string
  multiple?: boolean
  maxFiles?: number
  maxFileSize?: number
  maxTotalSize?: number
}
export type Metadata = Pick<File, 'name' | 'size' | 'type'>
const formats = [
  { extension: '.jpg', type: 'image/jpeg' },
  { extension: '.jpeg', type: 'image/jpeg' },
  { extension: '.png', type: 'image/png' },
  { extension: '.webp', type: 'image/webp' },
  { extension: '.pdf', type: 'application/pdf' },
]

function cap(requested: number | undefined, limit: number) {
  if (requested === undefined) return limit
  return Number.isSafeInteger(requested) && requested > 0 ? Math.min(requested, limit) : 0
}

function policy(options: Restrictions, simulatedCDR: boolean) {
  const { profile, accept } = options
  const filter = accept === undefined ? undefined : accept.toLowerCase().split(',').map(s => s.trim())
  const allowed = formats.filter(({ type, extension }) => {
    const eligible = type === 'application/pdf'
      ? simulatedCDR && (profile === 'attachments' || profile === 'documents')
      : profile === 'images' || profile === 'attachments'
    return eligible && (!filter || filter.includes(extension) || filter.includes(type))
  })
  const invalid = filter?.some(token => !formats.some(f => f.extension === token || f.type === token))
  return {
    formats: invalid ? [] : allowed,
    count: cap(options.maxFiles, options.multiple ? 10 : 1),
    bytes: cap(options.maxFileSize, simulatedCDR ? 20_000_000 : 10_000_000),
    total: cap(options.maxTotalSize, 50_000_000),
  }
}

// The picker and the drop target never get the simulated PDF capability.
export const localPolicy = (options: Restrictions) => policy(options, false)

export function selectionError(rules: ReturnType<typeof localPolicy>, incoming: Metadata[], current: Metadata[] = []) {
  if (!rules.formats.length || !rules.bytes || !rules.total || !rules.count) return 'Selezione non disponibile.'
  if (current.length + incoming.length > rules.count) return 'Troppi file. Massimo ' + rules.count + '.'
  let total = current.reduce((sum, file) => sum + file.size, 0)
  for (const { name, size, type } of incoming) {
    if (name.length > 128 || !/^[\p{L}\p{N}][\p{L}\p{N} _()-]*\.[a-zA-Z]+$/u.test(name) ||
        /^(con|prn|aux|nul|com\d|lpt\d) *\./i.test(name)) return 'Nome non valido. Usa un nome semplice con una sola estensione.'
    if (!rules.formats.some(f => type === f.type && name.toLowerCase().endsWith(f.extension))) {
      return 'Formato non consentito o incoerente con il nome.'
    }
    const max = Math.min(rules.bytes, type === 'application/pdf' ? 20_000_000 : 10_000_000)
    if (!Number.isSafeInteger(size) || size <= 0 || size > max) return 'File vuoto o troppo grande.'
    total += size
  }
  if (!Number.isSafeInteger(total) || total > rules.total) return 'Dimensione complessiva superata.'
}

// Reject obvious mismatches. A matching prefix does not validate the content.
export async function inspectHeader(file: File) {
  try {
    const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer())
    const matches = (signature: number[], start = 0) => signature.every((v, i) => bytes[start + i] === v)
    switch (file.type) {
      case 'image/png': return matches([137,80,78,71,13,10,26,10])
      case 'image/jpeg': return matches([255,216,255])
      case 'image/webp': return matches([82,73,70,70]) && matches([87,69,66,80], 8)
    }
  } catch { return false }
  return false
}

type SimulatedChecks = {
  authenticated: boolean
  authorized: boolean
  quarantined: boolean
  clean: boolean
  signature: boolean
  validStructure: boolean
  effectiveMime: string
  reencoded?: boolean
  pixels?: number
  cdr?: boolean
  pages?: number
}

// Contract examples only. Never use client-supplied checks as evidence.
export function simulatedApproval(profile: Profile, sample: Metadata, checks: Partial<SimulatedChecks>) {
  if (selectionError(policy({ profile }, true), [sample]) ||
      checks.authenticated !== true || checks.authorized !== true || checks.quarantined !== true ||
      checks.clean !== true || checks.validStructure !== true || checks.signature !== true ||
      checks.effectiveMime !== sample.type) return false
  const within = (value: number | undefined, limit: number) => value !== undefined &&
    Number.isSafeInteger(value) && value > 0 && value <= limit
  return sample.type === 'application/pdf'
    ? checks.cdr === true && within(checks.pages, 100)
    : checks.reencoded === true && within(checks.pixels, 25_000_000)
}
