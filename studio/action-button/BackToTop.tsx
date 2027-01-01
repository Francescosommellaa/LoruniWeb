import { motionMedia } from '../../src/motion/runtime'
import { useLayoutEffect, useRef, useState } from 'react'
import { ActionButton } from '../../src/components/ActionButton'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const title = surface === 'light' ? 'Fondo chiaro' : 'Fondo scuro'
  const region = useRef<HTMLDivElement>(null)
  const [bottom, setBottom] = useState(true)
  const returning = useRef(false)

  useLayoutEffect(() => {
    const pane = region.current!
    pane.scrollTo({ top: pane.scrollHeight, behavior: 'instant' })
    const reduced = matchMedia(motionMedia.reduced)
    function finish() {
      if (returning.current && reduced.matches) pane.scrollTo({ top: 0, behavior: 'instant' })
    }
    reduced.addEventListener('change', finish)
    return () => reduced.removeEventListener('change', finish)
  }, [])

  function rise() {
    const pane = region.current!
    returning.current = true
    pane.focus({ preventScroll: true })
    pane.scrollTo({ top: 0, behavior: matchMedia(motionMedia.reduced).matches ? 'instant' : 'smooth' })
  }

  return (
    <div className="brace-study return-study">
      <div className="brace-frame" data-surface={surface}>
        <div className="brace brace-window" data-surface={surface} tabIndex={0} role="region" aria-label={title}
          style={{ height: '16rem', textAlign: 'center' }}
          ref={region} onScrollEnd={() => { returning.current = false }}
          onScroll={event => {
            const pane = event.currentTarget
            const reached = pane.scrollHeight - pane.clientHeight - pane.scrollTop <= 1
            if (reached !== bottom) setBottom(reached)
          }}>
          <div>
            <div className="return-path" aria-hidden="true" style={{ height: '40rem', display: 'grid', alignContent: 'space-between' }}>
              <span>Inizio</span>
              <span>Fine</span>
            </div>
            <ActionButton action="back-to-top" aria-label="Torna in alto" background={surface} atBottom={bottom} onReturn={rise} />
          </div>
        </div>
      </div>
    </div>
  )
}
