/// <reference types="vite/client" />
import { createContext, useContext, useImperativeHandle, useLayoutEffect, useRef, type ComponentProps, type CSSProperties, type ReactNode } from 'react'
import { preload } from 'react-dom'
import { commonCursors, cursorAssets } from './cursor-assets'
import { animateCursor } from './cursor-transition'
import { usePointerEffects } from './pointer-surface'
import './cursor.css'

const cursors = Object.fromEntries(Object.entries(cursorAssets).map(([name, src]) =>
  [`--cursor-${name}`, `url("${src}") 12 12`])) as CSSProperties

type CursorProps = ComponentProps<'div'> & { enabled: boolean, buttonStates?: boolean }

const DocumentScope = createContext<boolean | null>(null)

// The document also contains dialogs and other controls mounted through portals.
export function DocumentCursor({ children, changesPage }: { children: ReactNode, changesPage: (hash: string) => boolean }) {
  const active = usePointerEffects()
  useLayoutEffect(() => {
    if (!active) return
    const root = document.documentElement
    root.dataset.cursor = 'true'
    root.dataset.buttonStates = 'true'
    for (const [name, value] of Object.entries(cursors)) root.style.setProperty(name, value)
    const dispose = animateCursor(root, changesPage)
    return () => {
      dispose()
      delete root.dataset.cursor
      delete root.dataset.buttonStates
      for (const name of Object.keys(cursors)) root.style.removeProperty(name)
    }
  }, [active, changesPage])
  if (active) for (const href of Object.values(cursorAssets)) preload(href, { as: 'image' })
  return <DocumentScope value={active}>{children}</DocumentScope>
}

export function Cursor({ enabled, buttonStates, ...props }: CursorProps) {
  const documentActive = useContext(DocumentScope)
  if (documentActive === null) return <LocalCursor {...props} enabled={enabled} buttonStates={buttonStates} />
  // Keep the example's layout and local styles, inheriting the one live cursor.
  return <div {...props} data-cursor={enabled && documentActive || undefined} data-button-states={buttonStates || undefined} />
}

function LocalCursor({ enabled, buttonStates, ref, style, children, ...props }: CursorProps) {
  const host = useRef<HTMLDivElement>(null)
  useImperativeHandle(ref, () => host.current!, [])
  const available = usePointerEffects()
  const active = enabled && available
  useLayoutEffect(() => {
    if (active) return animateCursor(host.current!)
  }, [active])
  if (active) {
    for (const href of Object.values(commonCursors)) preload(href, { as: 'image' })
    if (buttonStates) preload(cursorAssets.loading, { as: 'image' })
  }
  return <div {...props} ref={host} data-cursor={active || undefined}
    data-button-states={buttonStates || undefined} style={{ ...style, ...cursors }}>
    {children}
  </div>
}
