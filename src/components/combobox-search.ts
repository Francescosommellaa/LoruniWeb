import type { SelectOption } from './SelectOptions'

export type ComboboxOption = SelectOption & { keywords?: readonly string[] }
export type ComboboxGroup = { label: string, options: readonly ComboboxOption[] }
export type ComboboxOptions = readonly (ComboboxOption | ComboboxGroup)[]
export type ComboboxFilter = false | ((option: ComboboxOption, query: string) => boolean)

export function fold(text: string) {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
}

// Keep the original UTF-16 boundaries for accents and decomposed characters.
export function matchRange(label: string, needle: string) {
  if (!needle) return
  const index = fold(label).indexOf(needle)
  if (index < 0) return
  let start = 0
  let end = 0
  let length = 0
  for (const part of label.matchAll(/\P{M}\p{M}*/gu)) {
    if (length === index) start = part.index
    length += fold(part[0]).length
    end = part.index + part[0].length
    if (length >= index + needle.length) return { start, end }
  }
}

export function search(options: ComboboxOptions, query: string, filter?: ComboboxFilter): ComboboxOptions {
  const needle = fold(query.trim())
  if (!needle || filter === false) return options
  function rank(item: ComboboxOption) {
    if (filter) return filter(item, query) ? 0 : -1
    const index = fold(item.label).indexOf(needle)
    if (index >= 0) return index === 0 ? 0 : 1
    return item.keywords?.some(word => fold(word).includes(needle)) ? 2 : -1
  }
  // Rank whole groups by their best hit, then sort within each group.
  function matches(items: readonly ComboboxOption[]) {
    return items.map(item => ({ item, rank: rank(item) })).filter(hit => hit.rank >= 0)
      .sort((a, b) => a.rank - b.rank)
  }
  return options.flatMap<{ item: ComboboxOptions[number], rank: number }>(entry => {
    if (!('options' in entry)) return matches([entry])
    const hits = matches(entry.options)
    if (!hits.length) return []
    return [{ rank: hits[0].rank, item: { ...entry, options: hits.map(hit => hit.item) } }]
  }).sort((a, b) => a.rank - b.rank).map(hit => hit.item)
}

export function flatten(options: ComboboxOptions) {
  return options.flatMap(entry => 'options' in entry ? entry.options : [entry])
}
