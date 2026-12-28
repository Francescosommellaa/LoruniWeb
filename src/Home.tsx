import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, Menu, Plus, X } from 'lucide-react'
import { Brand } from './components/Brand'
import { Button } from './components/Button'
import { Link } from './components/Link'
import { NavigationLink } from './components/NavigationLink'
import { Cursor } from './components/cursor/Cursor'
import { SmokeEffect } from './components/cursor/SmokeEffect'
import { SiteFooter } from './components/SiteFooter'
import { PageScroll } from './components/PageScroll'
import { useReducedMotionPreference } from './components/MotionProvider'
import { gsap, useGSAP } from './lib/gsap'
import { motionTokens } from './lib/motion-tokens'
import { legalConfig } from './lib/legal-config'
import './Home.css'

const profiles = [
  {
    name: 'Fruttato',
    photo: 'coppa',
    alt: 'Un cocktail rubino versato in una coppa con una ciliegia.',
    copy: 'Pensa a una ciliegia appena colta. Prima la dolcezza del frutto, poi quella punta di acidità che ti fa stringere le guance.',
  },
  {
    name: 'Amaro',
    photo: 'scorza',
    alt: 'Una scorza d’arancia sprigiona i suoi oli sopra un bicchiere con ghiaccio.',
    copy: 'Il profumo di una scorza d’arancia sulle dita. Un sorso rotondo, con un finale di erbe amare che resta sul palato.',
  },
  {
    name: 'Secco',
    photo: 'olive',
    alt: 'Due olive in un cocktail limpido servito in una coppa ghiacciata.',
    copy: 'Il vetro freddissimo, un profumo di ginepro e appena un accenno di sale. Se ti piace rubare l’oliva, ci siamo capiti.',
  },
]

function Navigation() {
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const indicator = useRef<HTMLSpanElement>(null)
  const position = useRef('')
  const [target, setTarget] = useState<HTMLAnchorElement | null>(null)

  useLayoutEffect(() => {
    const line = indicator.current!
    if (!target) return
    const align = (animate: boolean) => {
      const { left, width } = target.getBoundingClientRect()
      const x = left - target.parentElement!.getBoundingClientRect().left
      const transform = `translateX(${x}px) scaleX(${width})`
      if (transform === position.current) return
      position.current = transform
      line.classList.toggle('moving', animate)
      line.style.transform = transform
    }
    align(Number(getComputedStyle(line).opacity) > 0)
    const observer = new ResizeObserver(() => align(false))
    observer.observe(target.parentElement!)
    observer.observe(target)
    return () => observer.disconnect()
  }, [target])
  return (
    <header
      className="bar-header scroll-header"
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
      onKeyDown={event => {
        if (event.key === 'Escape' && open) {
          setOpen(false)
          toggle.current?.focus()
        }
      }}
    >
      <a href="#inizio" onClick={() => setOpen(false)}>
        <Brand variant="wordmark" tone="paper" />
      </a>
      <Button
        ref={toggle}
        className="bar-toggle"
        size="large"
        variant="secondary"
        icon={open ? <X /> : <Menu />}
        iconPosition="only"
        aria-label={open ? 'Chiudi menu' : 'Apri menu'}
        aria-controls="bar-nav"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      />
      <nav
        id="bar-nav" aria-label="Navigazione principale" data-open={open}
        onClick={event => {
          if (event.target instanceof Element && event.target.closest('a[href]')) setOpen(false)
        }}
        onMouseOver={event => {
          if (event.target instanceof HTMLAnchorElement && event.target.matches('[href]:not(.bar-contact)')) setTarget(event.target)
          else if (event.target !== event.currentTarget) setTarget(null)
        }}
        onMouseLeave={() => setTarget(null)}
        onFocus={event => setTarget(event.target.matches('.bar-contact') ? null : event.target as HTMLAnchorElement)}
        onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setTarget(null) }}
      >
        <NavigationLink matchLocation href="#bar">Il bar</NavigationLink>
        <NavigationLink matchLocation href="#cocktail">I cocktail</NavigationLink>
        <NavigationLink matchLocation className="bar-contact" href="#contatti" surface="secondary"
          icon={ArrowUpRight} iconPosition="end">Contattaci</NavigationLink>
        <span ref={indicator} className="bar-indicator" data-visible={!!target} aria-hidden="true" />
      </nav>
    </header>
  )
}

function Gallery() {
  const [current, setCurrent] = useState(0)
  const count = profiles.length
  function move(direction: number) {
    setCurrent(previous => (previous + count + direction) % count)
  }

  return (
    <>
      <div className="bar-photos" aria-hidden="true">
        {profiles.map(({ photo }, index) => (
          <img
            key={photo}
            className={index === current ? 'is-current' : undefined}
            src={`/home/${photo}.webp`}
            alt=""
            fetchPriority={index === 0 ? 'high' : 'low'}
          />
        ))}
      </div>
      <div className="bar-gallery" role="group" aria-label="Fotografie dei cocktail">
        <span className="bar-count" aria-live="polite" aria-atomic="true">
          0{current + 1}
          <span className="bar-track" aria-hidden="true">
            <span style={{ transform: `scaleX(${(current + 1) / count})` }} />
          </span>
          <span className="sr-only"> di </span>0{count}
          <span className="sr-only">. {profiles[current].alt}</span>
        </span>
        <Button size="large" variant="secondary" icon={<ArrowLeft />} iconPosition="only"
          aria-label="Foto precedente" onClick={() => move(-1)} />
        <Button size="large" icon={<ArrowRight />} iconPosition="only"
          aria-label="Foto successiva" onClick={() => move(1)} />
      </div>
    </>
  )
}

function Cocktails() {
  const [active, setActive] = useState<number | null>(1)

  return (
    <section id="cocktail" data-surface="light" aria-labelledby="cocktail-title">
      <div className="bar-tastes">
        <p className="bar-label">I cocktail</p>
        <h2 id="cocktail-title">Di cosa hai <em>voglia?</em></h2>
        <p className="bar-copy">Partiamo da un gusto. Al resto pensiamo insieme, al bancone.</p>
        {profiles.map(({ name, copy }, index) => (
          <div className="bar-profile" key={name}>
            <h3>
              <Button
                size="large"
                variant="ghost"
                fullWidth
                icon={<Plus />}
                iconPosition="end"
                data-index={String(index + 1).padStart(2, '0')}
                aria-expanded={active === index}
                aria-controls={`gusto-${index}`}
                onClick={() => setActive(active === index ? null : index)}
              >
                {name}
              </Button>
            </h3>
            <div className="bar-description" id={`gusto-${index}`} inert={active !== index}>
              <p className="bar-copy">{copy}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="bar-detail">
        {profiles.map(({ photo, alt }, index) => (
          <img key={photo} src={`/home/${photo}.webp`} alt={alt} draggable={false} aria-hidden={index !== (active ?? 1)} />
        ))}
      </div>
      <SmokeEffect lightSurface />
    </section>
  )
}

export default function Home() {
  const root = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotionPreference()

  useGSAP(() => {
    if (reduced) {
      root.current?.getAnimations({ subtree: true }).forEach(animation => animation.cancel())
      return
    }
    gsap.from('[data-enter]', {
      opacity: 0.48,
      y: motionTokens.distance.reveal,
      stagger: motionTokens.stagger,
      duration: motionTokens.duration.entrance,
      ease: motionTokens.ease.editorial,
      clearProps: 'opacity,transform',
    })
  }, { scope: root, dependencies: [reduced], revertOnUpdate: true })

  return (
    <Cursor className="loruni-bar" data-surface="dark" ref={root} id="inizio" enabled={!reduced}>
      <a className="skip-link" href="#main">Vai al contenuto</a>
      <div className="bar-opening">
        <Navigation />
        <main id="main" tabIndex={-1}>
          <div className="bar-hero">
            <SmokeEffect />
            <div className="bar-intro">
              <p className="bar-label" data-enter>Loruni Cocktail Bar</p>
              <h1>
                <span data-enter>Cocktail seri.</span>{' '}
                <em data-enter>Serate leggere<span>.</span></em>
              </h1>
              <div data-enter>
                <NavigationLink className="bar-cta" href="#cocktail" surface="primary"
                  icon={ArrowDownRight} iconPosition="end">Esplora i cocktail</NavigationLink>
              </div>
            </div>
            <div className="bar-bottom">
              <NavigationLink scia="plain" className="bar-scroll" href="#bar" icon={ArrowDown} iconPosition="start">Scorri</NavigationLink>
              <Gallery />
            </div>
          </div>
          <section id="bar" aria-labelledby="bar-title">
            <img className="bar-friends" src="/home/brindisi.webp" alt="Due amici ridono mentre brindano al bancone." loading="lazy" draggable={false} />
            <SmokeEffect />
            <div>
              <p className="bar-label">Il bar</p>
              <h2 id="bar-title">Vieni come <em>sei.</em></h2>
              <p className="bar-copy">
                Ci piace misurare un cocktail al millilitro e perdere il conto delle ore a chiacchierare.
                Che tu sappia già cosa bere o abbia solo voglia di sederti, da Loruni c’è posto per te.
              </p>
              <NavigationLink scia="underlined" className="bar-link" href="#cocktail" icon={ArrowDown}>Scegli il tuo gusto</NavigationLink>
            </div>
          </section>
          <Cocktails />
          <section id="contatti" aria-labelledby="contact-title">
            <SmokeEffect />
            <Brand tone="paper" variant="icon" decorative />
            <h2 id="contact-title">Ci <em>sentiamo?</em></h2>
            <Link className="bar-link" href={`mailto:${legalConfig.controller.privacyEmail}`} underlined icon={ArrowUpRight}>{legalConfig.controller.privacyEmail}</Link>
          </section>
        </main>
      </div>
      <SiteFooter note="Cocktail bar · For unique drinks" />
      <PageScroll home />
    </Cursor>
  )
}
