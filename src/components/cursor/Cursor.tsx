/// <reference types="vite/client" />
import { useImperativeHandle, useLayoutEffect, useRef, type ComponentProps, type CSSProperties } from 'react'
import { preload } from 'react-dom'
import { cursorAssets } from './cursor-assets'
import { animateCursor } from './cursor-transition'
import { usePointerEffects } from './pointer-surface'
import './cursor.css'

const cursors = Object.fromEntries(Object.entries(cursorAssets).map(([name, src]) =>
  [`--cursor-${name}`, `url("${src}") 12 12`])) as CSSProperties

export function Cursor({ enabled, ref, style, children, ...props }: ComponentProps<'div'> & { enabled: boolean }) {
  const host = useRef<HTMLDivElement>(null)
  useImperativeHandle(ref, () => host.current!, [])
  const available = usePointerEffects()
  const active = enabled && available
  useLayoutEffect(() => {
    if (active) return animateCursor(host.current!)
  }, [active])
  if (active) {
    for (const href of Object.values(cursorAssets)) preload(href, { as: 'image' })
  }
  return <div {...props} ref={host} data-cursor={active || undefined} style={{ ...style, ...cursors }}>
    {children}
  </div>
}
