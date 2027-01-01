import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowDownRight, ArrowLeft, ArrowRight, Mail, Menu, Plus, X } from 'lucide-react'
import { Brand } from './components/Brand'
import { Button } from './components/Button'
import { CollapsePanel } from './components/Collapse'
import { Link } from './components/Link'
import { NavigationLink } from './components/NavigationLink'
import { Separatore } from './components/Separatore'
import { Topbar } from './components/Topbar'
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
    <div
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
      <Topbar
        identity={<>
          <a href="#inizio" onClick={() => setOpen(false)}>
            <Brand variant="wordmark" tone="paper" />
          </a>
          <Button
            ref={toggle}
            className="bar-toggle"
            size="large"
            variant="secondary"
            rounded
            icon={open ? <X /> : <Menu />}
            iconPosition="only"
            aria-label={open ? 'Chiudi menu' : 'Apri menu'}
            aria-controls="bar-nav"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          />
        </>}
        navigation={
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
              icon={ArrowDown} iconPosition="end">Contattaci</NavigationLink>
            <span ref={indicator} className="bar-indicator" data-visible={!!target} aria-hidden="true" />
          </nav>
        }
      />
      <Separatore />
    </div>
  )
}

function Gallery({ current, move }: { current: number, move: (direction: number) => void }) {
  return (
    <>
      <div className="bar-portrait" aria-hidden="true" data-enter>
        <div className="bar-photos">
          {profiles.map(({ photo }, index) => (
            <img
              key={photo}
              className={index === current ? 'is-current' : undefined}
              src={`/home/${photo}.webp`}
              alt=""
              draggable={false}
              fetchPriority={index === 0 ? 'high' : 'low'}
            />
          ))}
          <SmokeEffect key={current} />
        </div>
      </div>
      <div className="bar-gallery dark-controls" role="group" aria-label="Fotografie dei cocktail">
        <span className="bar-caption" aria-hidden="true">
          {profiles.map(({ name }, index) => (
            <span key={name} className={index === current ? 'is-current' : undefined}>{name}</span>
          ))}
        </span>
        <span className="bar-count" aria-live="polite" aria-atomic="true">
          <span className="sr-only">{profiles[current].name}. </span>
          0{current + 1}
          <span className="bar-track" aria-hidden="true">
            <span style={{ transform: `scaleX(${(current + 1) / profiles.length})` }} />
          </span>
          <span className="sr-only"> di </span>0{profiles.length}
          <span className="sr-only">. {profiles[current].alt}</span>
        </span>
        <Button size="large" rounded variant="outline" icon={<ArrowLeft />} iconPosition="only"
          data-cursor-action="previous" aria-label="Foto precedente" onClick={() => move(-1)} />
        <Button size="large" rounded variant="outline" icon={<ArrowRight />} iconPosition="only"
          data-cursor-action="next" aria-label="Foto successiva" onClick={() => move(1)} />
      </div>
    </>
  )
}

type Choice = { index: number, expanded: boolean }

function Cocktails({ choice, choose }: { choice: Choice, choose: (choice: Choice) => void }) {
  return (
    <section id="cocktail" data-surface="light" aria-labelledby="cocktail-title">
      <div className="bar-question" data-enter>
        <p className="bar-label">I cocktail</p>
        <h2 id="cocktail-title">Di cosa hai <em>voglia?</em></h2>
        <p className="bar-copy">Partiamo da un gusto. Al resto pensiamo insieme, al bancone.</p>
      </div>
      <div className="bar-detail" data-enter>
        {profiles.map(({ photo, alt }, index) => (
          <img key={photo} src={`/home/${photo}.webp`} alt={alt} draggable={false} aria-hidden={index !== choice.index} />
        ))}
        <SmokeEffect key={choice.index} />
      </div>
      <div className="bar-tastes">
        {profiles.map(({ name, copy }, index) => {
          const expanded = choice.index === index && choice.expanded
          return (
            <div className="bar-profile" key={name}>
              <h3>
                <Button
                  id={`profilo-${index}`}
                  size="large"
                  variant="ghost"
                  fullWidth
                  icon={<Plus />}
                  iconPosition="end"
                  data-index={String(index + 1).padStart(2, '0')}
                  aria-expanded={expanded}
                  aria-controls={`gusto-${index}`}
                  onClick={() => choose({ index, expanded: !expanded })}
                >
                  {name}
                </Button>
              </h3>
              <CollapsePanel id={`gusto-${index}`} aria-labelledby={`profilo-${index}`} expanded={expanded}>
                <p className="bar-copy">{copy}</p>
              </CollapsePanel>
            </div>
          )
        })}
      </div>
    </section>
  )
}

export default function Home() {
  const root = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotionPreference()
  const skipEntrances = useRef(false)
  const [choice, choose] = useState<Choice>({ index: 0, expanded: true })

  function move(direction: number) {
    choose(({ index }) => ({
      index: (index + profiles.length + direction) % profiles.length,
      expanded: true,
    }))
  }

  useGSAP(() => {
    if (reduced) {
      skipEntrances.current = true
      root.current?.getAnimations({ subtree: true }).forEach(animation => animation.cancel())
      return
    }
    if (skipEntrances.current || !('IntersectionObserver' in window)) return

    // Prepare each entrance inside the GSAP context. Scrolling only starts it once.
    const entrances = new Map<Element, gsap.core.Tween>()
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue
        observer.unobserve(target)
        entrances.get(target)?.play()
      }
    }, { rootMargin: '48px' })
    for (const scene of root.current!.querySelectorAll('main > *')) {
      const parts = scene.querySelectorAll('[data-enter]')
      if (!parts.length) continue
      entrances.set(scene, gsap.from(parts, {
        paused: true,
        opacity: 0.65,
        y: motionTokens.distance.reveal,
        stagger: motionTokens.stagger,
        duration: motionTokens.duration.entrance,
        ease: motionTokens.ease.editorial,
        clearProps: 'opacity,transform',
      }))
      observer.observe(scene)
    }
    return () => {
      observer.disconnect()
      entrances.clear()
    }
  }, { scope: root, dependencies: [reduced], revertOnUpdate: true })

  return (
    <Cursor className="loruni-bar" data-surface="dark" ref={root} id="inizio" enabled={!reduced}>
      <a className="skip-link" href="#main">Vai al contenuto</a>
      <div className="bar-opening">
        <Navigation />
        <main id="main" tabIndex={-1}>
          <div className="bar-hero">
            <div className="bar-intro">
              <p className="bar-label" data-enter>Cocktail Bar</p>
              <h1>
                <span data-enter>Cocktail seri.</span>{' '}
                <em data-enter>Serate leggere<span>.</span></em>
              </h1>
              <div data-enter>
                <NavigationLink className="bar-cta" href="#cocktail" surface="primary"
                  icon={ArrowDownRight} iconPosition="end">Esplora i cocktail</NavigationLink>
              </div>
            </div>
            <NavigationLink scia="plain" className="bar-scroll" href="#bar" icon={ArrowDown} iconPosition="start">Scorri</NavigationLink>
            <Gallery current={choice.index} move={move} />
          </div>
          <section id="bar" aria-labelledby="bar-title">
            <div className="bar-background" data-enter>
              <img className="bar-friends" src="/home/brindisi.webp" alt="Due amici ridono mentre brindano al bancone." loading="lazy" draggable={false} />
              <SmokeEffect />
            </div>
            <div className="bar-story">
              <p className="bar-label">Il bar</p>
              <h2 id="bar-title" data-enter>Vieni come <em>sei.</em></h2>
              <p className="bar-copy" data-enter>
                Ci piace misurare un cocktail al millilitro e perdere il conto delle ore a chiacchierare.
                Che tu sappia già cosa bere o abbia solo voglia di sederti, da Loruni c’è posto per te.
              </p>
              <NavigationLink scia="underlined" className="bar-link" href="#cocktail" icon={ArrowDown}>Scegli il tuo gusto</NavigationLink>
            </div>
          </section>
          <Cocktails choice={choice} choose={choose} />
          <section id="contatti" aria-labelledby="contact-title">
            <div data-enter><Brand tone="paper" variant="outline" decorative /></div>
            <h2 id="contact-title" data-enter>Ci <em>sentiamo?</em></h2>
            <Link className="bar-link" href={`mailto:${legalConfig.controller.privacyEmail}`} underlined icon={Mail}>{legalConfig.controller.privacyEmail}</Link>
          </section>
        </main>
      </div>
      <SiteFooter note="Cocktail bar · For unique drinks" />
      <PageScroll home />
    </Cursor>
  )
}
