const styles = getComputedStyle(document.documentElement)
export const value = (name: string) => styles.getPropertyValue(name).trim()

export const pixels = (name: string) => {
  const size = value(name)
  if (size.endsWith('px')) return parseFloat(size) + ' px'
  return size.endsWith('rem') ? parseFloat(size) * 16 + ' px' : size
}

// Keep the order and names of the shared stylesheet. Resolve aliases only for the displayed values.
const sheet = document.querySelector<HTMLLinkElement>('link[href="/design-system.css"]')?.sheet
const root = Array.from(sheet?.cssRules ?? []).find(rule => rule instanceof CSSStyleRule && rule.selectorText === ':root')
const tokens = root instanceof CSSStyleRule ? root.style : undefined
const names = tokens ? Array.from(tokens) : []
export const group = (prefix: string) => names.filter(name => name.startsWith('--' + prefix + '-'))
export const css = (name: string) => 'var(' + name + ')'
export const label = (name: string, prefix: string) => name.slice(prefix.length + 3).replaceAll('-', ' ')

export const declaration = (name: string) => tokens?.getPropertyValue(name).trim() ?? ''

export function cssBlock(properties: string[]) {
  const declarations = properties.map(name => {
    const raw = declaration(name)
    const formatted = name.startsWith('--gradient-')
      ? raw.replace('(', '(\n    ').replaceAll(', ', ',\n    ').replace(/\)$/, '\n  )')
      : raw
    return '  ' + name + ': ' + formatted + ';'
  })
  return [':root {', ...declarations, '}'].join('\n')
}
