/// <reference types="vite/client" />
import type { ComponentProps, CSSProperties } from 'react'
import { preload } from 'react-dom'
import { cursorAssets } from './cursor-assets'
import { usePointerEffects } from './pointer-surface'
import './cursor.css'

const cursors = Object.fromEntries(Object.entries(cursorAssets).map(([name, src]) =>
  [`--cursor-${name}`, `url("${src}") ${name === 'text' ? '12 12' : '16 16'}`])) as CSSProperties

export function Cursor({ enabled, style, children, ...props }: ComponentProps<'div'> & { enabled: boolean }) {
  const available = usePointerEffects()
  const active = enabled && available
  if (active) {
    for (const href of Object.values(cursorAssets)) preload(href, { as: 'image' })
  }
  return <div {...props} data-cursor={active || undefined} style={{ ...style, ...cursors }}>
    {children}
  </div>
}
