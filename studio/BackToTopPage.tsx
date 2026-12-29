import { useSurface } from './theme'
import { useLayoutEffect, useRef, useState } from 'react'
import { BackToTop } from '../src/components/BackToTop'
import { ComponentsLink } from './ComponentsLink'
import './brace-page.css'
import './back-to-top-page.css'

function Example({ surface }: { surface: 'light' | 'dark' }) {
  const title = surface === 'light' ? 'Fondo chiaro' : 'Fondo scuro'
  const region = useRef<HTMLDivElement>(null)
  const [bottom, setBottom] = useState(true)
  const returning = useRef(false)

  useLayoutEffect(() => {
    const pane = region.current!
    pane.scrollTo({ top: pane.scrollHeight, behavior: 'instant' })
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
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
    pane.scrollTo({ top: 0 })
  }

  return (
    <section>
      <h2>{title}</h2>
      <div className="brace-frame" data-surface={surface}>
        <div className="brace brace-window" data-surface={surface} tabIndex={0} role="region" aria-label={title}
          ref={region} onScrollEnd={() => { returning.current = false }}
          onScroll={event => {
            const pane = event.currentTarget
            const reached = pane.scrollHeight - pane.clientHeight - pane.scrollTop <= 1
            if (reached !== bottom) setBottom(reached)
          }}>
          <div>
            <div className="return-path" aria-hidden="true">
              <span>Inizio</span>
              <span>Fine</span>
            </div>
            <BackToTop background={surface} atBottom={bottom} onReturn={rise} />
          </div>
        </div>
      </div>
    </section>
  )
}

export function BackToTopPage() {
  const surface = useSurface()
  return (
    <article className="components brace-page">
      <ComponentsLink />
      <h1 id="titolo">BackToTop</h1>
      <p className="lead">Premi la freccia per tornare all’inizio del riquadro. Se usi il mouse, passa sulla linea orizzontale per far comparire il cerchio.</p>
      <div className="brace-study return-study">
        <Example surface={surface} />
      </div>
      <h2>Prova di nuovo</h2>
      <p>Scorri fino in fondo per far riapparire il comando. Con Tab raggiungi la freccia e con Invio risali. Su touch il cerchio è già visibile.</p>
      <h2>Pagina o riquadro</h2>
      <p>Il comando agisce solo sull’area in cui si trova. Quello in fondo alla pagina ti riporta al titolo della scheda. Con il movimento ridotto arrivi subito a destinazione.</p>
    </article>
  )
}
