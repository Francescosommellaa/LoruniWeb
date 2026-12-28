import type { ComponentPropsWithRef } from 'react'

const common = ['role', 'as', 'asChild', 'dangerouslySetInnerHTML', 'aria-busy', 'current', 'visited', 'data-visited', 'data-current', 'data-loading', 'data-disabled', 'data-confirmed', 'data-wave'] as const
const command = [...common, 'href', 'target', 'download', 'aria-current', 'surface', 'matchLocation', 'inline', 'underlined', 'scia'] as const
const anchor = [...common, 'disabled', 'loading', 'confirmed', 'aria-disabled', 'aria-pressed', 'aria-expanded',
  'aria-checked', 'aria-selected', 'variant', 'onClick', 'onDoubleClick', 'onAuxClick', 'onContextMenu',
  'onKeyDown', 'onKeyUp', 'onKeyPress', 'onMouseDown', 'onMouseUp', 'onPointerDown', 'onPointerUp',
  'onTouchStart', 'onTouchEnd'] as const
const link = [...anchor, 'aria-current', 'surface', 'size', 'fullWidth', 'matchLocation', 'scia'] as const
const navigation = [...anchor, 'inline', 'underlined'] as const

type NoProps<K extends string> = { [P in K]?: never }
type Activation = Extract<typeof anchor[number], `on${string}`>
type AnchorProps<K extends string> = Omit<ComponentPropsWithRef<'a'>, 'children' | 'aria-current'>
  & NoProps<K | `${Activation}Capture`> & { href: string }

export type CommandProps = ComponentPropsWithRef<'button'> & NoProps<typeof command[number]>
export type ContentAnchorProps = AnchorProps<typeof link[number]>
export type NavigationAnchorProps = AnchorProps<typeof navigation[number]>

const forbidden = { Button: command, Link: link, NavigationLink: navigation }
type Kind = keyof typeof forbidden
export function incompatible(kind: Kind, key: string, value: unknown) {
  const keys: readonly string[] = forbidden[kind]
  if (keys.includes(key.replace(/Capture$/, ''))) return true
  if (key === 'variant') return value === 'link'
  if (key === 'surface') return value !== undefined && !['primary', 'secondary', 'ghost'].includes(String(value))
  if (key === 'aria-current') return value !== 'true' && value !== 'page'
  if (key === 'data-sample') {
    if (['default', 'hover', 'active', 'focus'].includes(String(value))) return false
    return !(kind === 'Link' && value === 'visited' ||
      kind === 'Button' && ['confirmed', 'disabled', 'loading'].includes(String(value)))
  }
  if (key === 'className' && typeof value === 'string') {
    const classes = value.split(/\s+/)
    return classes.some(c => ['loruni-button', 'loruni-link', 'navigation-link'].includes(c))
  }
  return false
}

export function checkControl(kind: Kind, props: object) {
  for (const [key, value] of Object.entries(props)) {
    if (value !== undefined && incompatible(kind, key, value)) throw Error(kind + ': proprietà incompatibile ' + key)
  }
}

export function validDestination(href: unknown): href is string {
  if (typeof href !== 'string' || /[\p{Cc}]/u.test(href)) return false
  const path = href.trim()
  if (!path || path === '#' || /^https?:(?!\/\/[^/])/i.test(path)) return false
  let url: URL
  try {
    url = new URL(path, 'https://example.org/')
  } catch {
    return false
  }
  if (url.protocol === 'mailto:' || url.protocol === 'tel:') return !!url.pathname.trim()
  return url.protocol === 'https:' || url.protocol === 'http:'
}

export function anchorAttributes(kind: 'Link' | 'NavigationLink', props: ContentAnchorProps | NavigationAnchorProps,
  text: unknown) {
  checkControl(kind, props)
  if (!validDestination(props.href)) throw Error(kind + ' richiede una destinazione')
  const { target, rel, 'aria-label': label } = props
  if (target?.toLowerCase() !== '_blank') return {}
  const tokens = rel?.toLowerCase().split(/\s+/).filter(t => t && t !== 'opener') ?? []
  const description = props['aria-labelledby'] || (!label && typeof text !== 'string')
  return {
    rel: [...new Set([...tokens, 'noopener'])].join(' '),
    ...(description ? { 'aria-description': [props['aria-description'], 'Apertura in una nuova scheda'].filter(Boolean).join('. ') }
      : { 'aria-label': `${label ?? text} (nuova scheda)` }),
  }
}
