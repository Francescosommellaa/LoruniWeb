/// <reference types="vite/client" />
import { useImperativeHandle, useLayoutEffect, useRef, type ComponentProps, type CSSProperties } from 'react'
import { preload } from 'react-dom'
import { cursorAssets } from './cursor-assets'
import { animateCursor } from './cursor-transition'
import { usePointerEffects } from './pointer-surface'
import './cursor.css'

const cursors = Object.fromEntries(Object.entries(cursorAssets).map(([name, src]) =>
  [`--cursor-${name}`, `url("${src}") 12 12`])) as CSSProperties

type CursorProps = ComponentProps<'div'> & { enabled: boolean, buttonStates?: boolean }

export function Cursor({ enabled, buttonStates, ref, style, children, ...props }: CursorProps) {
  const host = useRef<HTMLDivElement>(null)
  useImperativeHandle(ref, () => host.current!, [])
  const available = usePointerEffects()
  const active = enabled && available
  useLayoutEffect(() => {
    if (active) return animateCursor(host.current!, buttonStates)
  }, [active, buttonStates])
  if (active) {
    for (const [name, href] of Object.entries(cursorAssets)) {
      if (name !== 'loading' || buttonStates) preload(href, { as: 'image' })
    }
  }
  return <div {...props} ref={host} data-cursor={active || undefined}
    data-button-states={buttonStates || undefined} style={{ ...style, ...cursors }}>
    {children}
  </div>
}
