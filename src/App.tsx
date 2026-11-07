import { useRef, useState } from 'react'
import { m } from 'motion/react'
import { RotateCcw } from 'lucide-react'
import { Brand } from './components/Brand'
import { useReducedMotionPreference } from './components/MotionProvider'
import { gsap, useGSAP } from './lib/gsap'
import { motionTokens } from './lib/motion-tokens'
import { showCookiePreferences } from './lib/cookie-consent'
import './App.css'

export default function App() {
  const root = useRef<HTMLElement>(null)
  const [replay, setReplay] = useState(0)
  const reducedMotion = useReducedMotionPreference()

  useGSAP(() => {
    if (reducedMotion) return
    gsap.from('[data-reveal]', {
      y: motionTokens.distance.reveal,
      opacity: 0.35,
      duration: motionTokens.duration.entrance,
      stagger: motionTokens.stagger,
      ease: 'expo.out',
      clearProps: 'transform,opacity',
    })
  }, { scope: root, dependencies: [replay, reducedMotion], revertOnUpdate: true })

  return (
    <div className="site-shell">
      <a className="skip-link" href="#main">Vai al contenuto</a>
      <header className="site-header flex items-center justify-between gap-6">
        <a className="brand-home" href="#main" aria-label="Loruni — inizio">
          <Brand variant="full" decorative className="header-brand" />
        </a>
        <span className="header-note">Il prossimo capitolo.</span>
      </header>
      <main id="main" ref={root} tabIndex={-1}>
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <h1 id="hero-title">
              <span data-reveal>Tutto parte</span>{' '}
              <span data-reveal>da un segno.</span>
            </h1>
            <p className="hero-note" data-reveal>Una nuova forma per Loruni.</p>
          </div>
          <div className="brand-stage" data-reveal aria-hidden="true">
            <Brand variant="icon" decorative className="hero-symbol" />
          </div>
          <div className="hero-bottom flex flex-wrap items-center justify-between gap-6">
            <p className="coming-next">Stiamo dando forma al nuovo sito.</p>
            <m.button
              type="button"
              className="replay-button inline-flex items-center gap-3"
              onClick={() => setReplay((value) => value + 1)}
              disabled={reducedMotion}
              whileHover={reducedMotion ? undefined : { x: 2 }}
              whileTap={reducedMotion ? undefined : { scale: 0.97 }}
              transition={{ duration: motionTokens.duration.feedback }}
            >
              <RotateCcw size={16} strokeWidth={1.5} aria-hidden="true" />
              {reducedMotion ? 'Movimento ridotto attivo' : 'Rivedi l’animazione'}
            </m.button>
          </div>
        </section>
      </main>
      <footer className="site-footer flex items-center justify-between gap-6">
        <Brand variant="wordmark" tone="paper" className="footer-brand" />
        <button type="button" className="cookie-preferences" onClick={showCookiePreferences} aria-haspopup="dialog">
          Preferenze cookie
        </button>
        <span>Un nuovo inizio.</span>
      </footer>
    </div>
  )
}
