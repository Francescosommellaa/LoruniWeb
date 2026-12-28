/// <reference types="vite/client" />
import type { ComponentProps, CSSProperties } from 'react'
import { preload } from 'react-dom'
import rest from './cursor-rest.svg?no-inline'
import hover from './cursor-hover.svg?no-inline'
import press from './cursor-press.svg?no-inline'
import { usePointerEffects } from './pointer-surface'
import './cursor.css'

const cursors = {
  '--cursor-rest': `url("${rest}") 16 16`,
  '--cursor-hover': `url("${hover}") 16 16`,
  '--cursor-press': `url("${press}") 16 16`,
} as CSSProperties

export function Cursor({ enabled, style, ...props }: ComponentProps<'div'> & { enabled: boolean }) {
  const available = usePointerEffects()
  const active = enabled && available
  // The browser owns the hotspot even before the images decode and between paints.
  if (active) {
    for (const href of [rest, hover, press]) preload(href, { as: 'image' })
  }
  return <div {...props} data-cursor={active || undefined} style={{ ...style, ...cursors }} />
}
