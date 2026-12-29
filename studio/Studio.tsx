import { Switch } from '../src/components/Switch'
import { StudioSurface, useStudioTheme } from './theme'
import { useLayoutEffect, useRef, useSyncExternalStore, type ComponentType } from 'react'
import { preload } from 'react-dom'
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronDown } from 'lucide-react'
import { Brand } from '../src/components/Brand'
import { PageScroll } from '../src/components/PageScroll'
import { NavigationLink } from '../src/components/NavigationLink'
import { Colors, Typography, Gradients, Scale, Radii, Materials, Motion, Marks } from './foundations'
import { markVariants } from './marks'
import { LinkPage } from './LinkPage'
import { NavigationLinkPage } from './NavigationLinkPage'
import { BreadcrumbsPage } from './BreadcrumbsPage'
import { BackToTopPage } from './BackToTopPage'
import { StudioSearch } from './StudioSearch'
import { buttonSections } from './button-sections'
import { ButtonPage } from './ButtonPage'
import { BannerPage } from './BannerPage'
import { TextInputPage } from './TextInputPage'
import { NumberInputPage } from './NumberInputPage'
import { SelectPage } from './SelectPage'
import { MultiSelectPage } from './MultiSelectPage'
import { DatePickerPage } from './DatePickerPage'
import { TimePickerPage } from './TimePickerPage'
import { CheckboxPage } from './CheckboxPage'
import { RadioButtonPage } from './RadioButtonPage'
import { SwitchPage } from './SwitchPage'
import { SliderPage } from './SliderPage'
import { FileUploadPage } from './FileUploadPage'
import { RangeSliderPage } from './RangeSliderPage'
import { ComboboxPage } from './ComboboxPage'
import '../src/styles/floating-menu.css'
import { TextareaPage } from './TextareaPage'
import { BracePage } from './BracePage'
import { CursorPage } from './CursorPage'

const topics = [
  { id: 'colori', title: 'Colori', intro: 'Vermilion dà risalto ai dettagli. Per testi, azioni e superfici scegli il colore in base alla sua funzione.', content: Colors },
  { id: 'tipografia', title: 'Tipografia', intro: 'Due famiglie, una per la voce del marchio e una per l’interfaccia. Ogni campione indica corpo, interlinea e peso.', content: Typography },
  { id: 'gradienti', title: 'Gradienti', intro: 'Due sfumature lineari e una radiale. Usa le zone più scure per il testo chiaro e lascia libera la parte luminosa.', content: Gradients },
  { id: 'spaziature', title: 'Spaziature', intro: 'Avvicina gli elementi che appartengono allo stesso gruppo. Aumenta lo spazio tra gruppi e sezioni. Le misure in pixel sono riferite a una base di 16 px.', content: () => <Scale kind="spacing" /> },
  { id: 'raggi', title: 'Raggi e bordi', intro: 'Per le superfici annidate mantieni, quando possibile, lo stesso centro di curvatura.', content: Radii },
  { id: 'materiali', title: 'Materiali', intro: 'Ogni materiale combina fondo, bordo, raggio e ombra. Scegli il livello più basso che distingue il contenuto da ciò che lo circonda.', content: Materials },
  { id: 'dimensioni', title: 'Dimensioni', intro: 'Distingui la dimensione dell’icona dall’area che risponde al tocco. Nei controlli touch usa l’altezza dedicata.', content: () => <><h2>Altezza dei controlli</h2><Scale kind="control-height" /><h2>Icone</h2><Scale kind="icon" /></> },
  { id: 'movimento', title: 'Movimento', intro: 'Un passaggio rapido di luce accompagna il cambio di scena. La sfocatura resta sullo sfondo.', content: Motion },
  { id: 'marchio', title: 'Marchio', intro: 'Per gli spazi piccoli scegli il logotipo o il pittogramma. Riserva il logo completo ai formati grandi.', content: Marks },
]

const sections = ['Panoramica', 'Fondamenti', 'Componenti']
const link = (id: string) => '#fondamenti/' + id

// All views share one bundle. Only the artwork and the italic face can still be cold.
function prepare(id: string) {
  function warm() {
    if (id === 'tipografia' || id === 'panoramica' || id === 'cursor') {
      void document.fonts.load('italic 400 1rem "Instrument Serif"').catch(() => {})
    }
    if (id !== 'marchio' && id !== 'panoramica') return
    const visible = new Set(Array.from(document.images, image => image.getAttribute('src')))
    function warmMark(variant: string, tone: string) {
      const src = `${import.meta.env.BASE_URL}brand/${variant}-${tone}.svg`
      if (!visible.has(src)) preload(src, { as: 'image' })
    }
    if (id === 'panoramica') {
      warmMark('icon', 'paper')
      warmMark('wordmark', 'paper')
    } else {
      for (const variant of markVariants) {
        warmMark(variant, 'ink')
        warmMark(variant, 'paper')
      }
    }
  }
  return { onMouseEnter: warm, onFocus: warm }
}

function Corners() {
  // All arcs share the same centre. The light travels on the exact stroke it reveals.
  return (
    <svg viewBox="0 0 100 50" preserveAspectRatio="xMidYMin slice" fill="none">
      <defs>
        <linearGradient id="corner-light" x1="0" y1="1" x2="1" y2="0">
          <stop stopColor="var(--accent)" />
          <stop offset=".45" stopColor="var(--colori-base-vermilion-100)" />
          <stop offset="1" stopColor="var(--accent)" />
        </linearGradient>
      </defs>
      {[22, 16, 10].map(radius => {
        const d = `M${49 - radius} 52 V33.5 A${radius} ${radius} 0 0 1 49 ${33.5 - radius} H102`
        return (
          <g key={radius}>
            <path d={d} pathLength="1" className="glow" stroke="url(#corner-light)" />
            <path d={d} pathLength="1" className="stroke" />
          </g>
        )
      })}
    </svg>
  )
}

function Artwork({ id }: { id: string }) {
  switch (id) {
    case 'marchio': return <Brand variant="wordmark" tone="paper" decorative />
    case 'tipografia': return <div className="letters"><span>Aa</span><em>Aa</em></div>
    case 'raggi': return <Corners />
    case 'materiali': return <><i data-surface="light" className="material-base" /><i data-surface="light" className="material-menu" /></>
    default: return <><i /><i /><i /><i /><i /></>
  }
}

function Cover({ id }: { id: string }) {
  return (
    <div className={'cover ' + id} aria-hidden="true">
      {id === 'movimento' ? <div className="trail" /> :
        id === 'gradienti' ? <div className="halo"><div className="art" /></div> :
        <div className="art"><Artwork id={id} /></div>}
    </div>
  )
}

function Overview() {
  return (
    <>
      <div className="hero">
        <div className="light" aria-hidden="true" />
        <Brand variant="icon" tone="paper" decorative />
        <div className="hero-copy">
          <h1 id="titolo">Design <em>System</em></h1>
          <p>La guida all’identità visiva di Loruni, dai colori del marchio ai dettagli dell’interfaccia.</p>
          <NavigationLink className="hero-link" href="#fondamenti" icon={ArrowRight}>Esplora i fondamenti</NavigationLink>
        </div>
      </div>
      <h2 className="index-title">Fondamenti</h2>
      <div className="gallery">
        {topics.map(({ id, title }) => (
          <NavigationLink href={link(id)} key={id} {...prepare(id)}>
            <Cover id={id} />
            <span>{title}<ArrowUpRight /></span>
          </NavigationLink>
        ))}
      </div>
    </>
  )
}

function Foundations({ topic }: { topic: typeof topics[number] }) {
  const next = topics[(topics.indexOf(topic) + 1) % topics.length]
  return (
    <div className="reader">
      <nav aria-label="Fondamenti">
        {topics.map(item => (
          <NavigationLink className="index-entry" key={item.id} href={link(item.id)} {...prepare(item.id)} aria-current={item === topic ? 'page' : undefined}>
            {item.title}
          </NavigationLink>
        ))}
      </nav>
      <article key={topic.id}>
        <h1 id="titolo">{topic.title}</h1>
        <p className="lead">{topic.intro}</p>
        <topic.content />
        <NavigationLink className="index-entry next" href={link(next.id)} {...prepare(next.id)} icon={ArrowRight}>{next.title}</NavigationLink>
      </article>
    </div>
  )
}

type ComponentPage = { href: string, title: string, warm?: string, page: ComponentType }
const componentGroups: { title: string, pages: ComponentPage[] }[] = [
  {
    title: 'Azioni e navigazione',
    pages: [
      { href: '#componenti/button', title: 'Button', page: ButtonPage },
      { href: '#componenti/link', title: 'Link', page: LinkPage },
      { href: '#componenti/navigation-link', title: 'NavigationLink', page: NavigationLinkPage },
      { href: '#componenti/breadcrumbs', title: 'Breadcrumbs', page: BreadcrumbsPage },
      { href: '#componenti/back-to-top', title: 'BackToTop', page: BackToTopPage },
    ],
  },
  {
    title: 'Campi di input',
    pages: [
      { href: '#componenti/text-input', title: 'Text Input', page: TextInputPage },
      { href: '#componenti/number-input', title: 'Number Input', page: NumberInputPage },
      { href: '#componenti/textarea', title: 'Textarea', page: TextareaPage },
      { href: '#componenti/select', title: 'Select', page: SelectPage },
      { href: '#componenti/combobox', title: 'Combobox', page: ComboboxPage },
      { href: '#componenti/multiselect', title: 'MultiSelect', page: MultiSelectPage },
      { href: '#componenti/date-picker', title: 'Date Picker', page: DatePickerPage },
      { href: '#componenti/time-picker', title: 'Time Picker', page: TimePickerPage },
      { href: '#componenti/checkbox', title: 'Checkbox', page: CheckboxPage },
      { href: '#componenti/radio-button', title: 'Radio Button', page: RadioButtonPage },
      { href: '#componenti/switch', title: 'Switch', page: SwitchPage },
      { href: '#componenti/slider', title: 'Slider', page: SliderPage },
      { href: '#componenti/range-slider', title: 'RangeSlider', page: RangeSliderPage },
      { href: '#componenti/file-upload', title: 'File Upload', page: FileUploadPage },
    ],
  },
  {
    title: 'Elementi visivi ed effetti',
    pages: [
      { href: '#componenti/banner', title: 'Banner', page: BannerPage },
      { href: '#componenti/brace', title: 'Brace', page: BracePage, warm: 'marchio' },
      { href: '#componenti/cursor', title: 'Cursor & Smoke Effect', page: CursorPage, warm: 'cursor' },
    ],
  },
]
const componentPages = componentGroups.flatMap(group => group.pages)

const searchGroups = [
  { title: 'Studio', pages: [{ title: 'Panoramica', href: '#panoramica' }, { title: 'Componenti', href: '#componenti' }] },
  { title: 'Fondamenti', pages: topics.map(topic => ({ title: topic.title, href: link(topic.id) })) },
  ...componentGroups,
  { title: 'Button', pages: Object.entries(buttonSections).map(([id, title]) => ({ title, href: '#componenti/button/' + id })) },
]

function ComponentNavigation({ current }: { current: ComponentPage }) {
  const index = componentPages.indexOf(current)
  const previous = componentPages[index - 1]
  const next = componentPages[index + 1]
  return (
    <nav className="component-pages" aria-label="Sfoglia i componenti">
      {previous && (
        <div>
          <small id="previous-component">Precedente</small>
          <NavigationLink rel="prev" surface="ghost" aria-describedby="previous-component" href={previous.href} icon={ArrowLeft} iconPosition="start"
            {...(previous.warm && prepare(previous.warm))}>{previous.title}</NavigationLink>
        </div>
      )}
      {next && (
        <div>
          <small id="next-component">Successivo</small>
          <NavigationLink rel="next" surface="ghost" aria-describedby="next-component" href={next.href} icon={ArrowRight}
            {...(next.warm && prepare(next.warm))}>{next.title}</NavigationLink>
        </div>
      )}
    </nav>
  )
}

function Components() {
  return (
    <article className="components">
      <h1 id="titolo">Componenti</h1>
      <p className="lead">Prova i controlli dell’interfaccia e confronta le loro varianti.</p>
      {componentGroups.map(group => (
        <section className="index-group" key={group.title}>
          <h2>{group.title}</h2>
          {group.pages.map(({ href, title, warm }) => (
            <NavigationLink key={href} className="index-entry next" href={href} icon={ArrowRight}
              {...(warm && prepare(warm))}>{title}</NavigationLink>
          ))}
        </section>
      ))}
    </article>
  )
}

function SiteSwitcher({ surface, dark, change }: ReturnType<typeof useStudioTheme>) {
  const menu = useRef<HTMLDivElement>(null)
  return (
    <div className="identity">
      <a href="#panoramica" {...prepare('panoramica')}><Brand variant="wordmark" tone={surface === 'dark' ? 'paper' : 'ink'} /></a>
      <div className="switcher floating-toggle" onBlur={event => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
          menu.current?.hidePopover()
        }
      }}>
        <button className="floating-trigger" type="button" popoverTarget="destinations">Studio <ChevronDown className="floating-chevron" aria-hidden="true" /></button>
        <div className="floating-menu" id="destinations" data-surface="light" popover="auto" ref={menu} onClick={event => {
          if (event.target instanceof Element && event.target.closest('a[href]')) menu.current?.hidePopover()
        }}>
          <NavigationLink href="#panoramica" aria-current="true" {...prepare('panoramica')}>
            Studio <Check aria-hidden="true" />
          </NavigationLink>
          <NavigationLink href="https://loruni.it/" rel="noreferrer" icon={ArrowUpRight}>Sito web</NavigationLink>
        </div>
      </div>
      <Switch label="Fondo scuro" size="touch" surface={surface} checked={dark} onCheckedChange={change} />
      <StudioSearch groups={searchGroups} />
    </div>
  )
}

function SectionNav({ section }: { section: string }) {
  const nav = useRef<HTMLElement>(null)
  const indicator = useRef<HTMLSpanElement>(null)
  const target = useRef('')

  useLayoutEffect(() => {
    const bar = nav.current!
    const line = indicator.current!
    const active = bar.querySelector('a[aria-current]')
    line.hidden = !active
    if (!active) return
    const align = (animate: boolean) => {
      const { left, width } = active.getBoundingClientRect()
      const position = `translateX(${left - bar.getBoundingClientRect().left}px) scaleX(${width})`
      if (position === target.current) return
      target.current = position
      line.classList.toggle('moving', animate)
      line.style.transform = position
    }
    // Animate navigation only. A font swap or reflow should track the label immediately.
    align(Boolean(target.current))
    // Start with the navigation event even if the previous page is still being composited.
    for (const transition of line.getAnimations()) {
      if (transition.pending) transition.startTime = performance.now()
    }
    const resize = new ResizeObserver(() => align(false))
    resize.observe(bar)
    bar.querySelectorAll('a').forEach(item => resize.observe(item))
    return () => resize.disconnect()
  }, [section])

  return (
    <nav ref={nav} aria-label="Design System">
      {sections.map(item => (
        <NavigationLink key={item} href={'#' + item.toLowerCase()} {...prepare(item.toLowerCase())} aria-current={section === item ? 'page' : undefined}>
          {item}
        </NavigationLink>
      ))}
      <span className="indicator" aria-hidden="true" ref={indicator} />
    </nav>
  )
}

function subscribe(update: () => void) {
  window.addEventListener('popstate', update)
  window.addEventListener('hashchange', update)
  return () => {
    window.removeEventListener('popstate', update)
    window.removeEventListener('hashchange', update)
  }
}

export function Studio() {
  const theme = useStudioTheme()
  const hash = useSyncExternalStore(subscribe, () => location.hash)
  const previous = useRef(hash)
  const [page, slug] = hash.slice(1).split('/')
  const section = sections.find(item => item.toLowerCase() === page) ?? sections[0]
  const topicId = slug === 'ombre' ? 'materiali' : slug
  const topic = topics.find(item => item.id === topicId) ?? topics[0]
  const buttonSection = hash.startsWith('#componenti/button/')
  const component = componentPages.find(item => item.href === (buttonSection ? '#componenti/button' : hash))
  const Page = component?.page ?? (section === 'Componenti' ? Components : Overview)
  const title = component ? component.title + ' · Componenti'
    : section === 'Fondamenti' ? topic.title + ' · Fondamenti'
    : section === 'Panoramica' ? 'Design System' : section

  useLayoutEffect(() => {
    // Enter only on navigation. Restoring motion must not move a live example.
    const article = document.querySelector('main article')
    if (article instanceof HTMLElement) {
      const entrance = article.getAnimations().find(a => a instanceof CSSAnimation && a.animationName === 'enter')
      if (entrance?.pending) entrance.startTime = performance.now()
      const finish = () => { if (article.isConnected) article.style.animationName = 'none' }
      if (entrance) void entrance.finished.then(finish, finish)
      else finish()
    }
    document.title = title + ' · Loruni Studio'
    const heading = buttonSection && document.getElementById(hash.slice(1))
    if (heading) {
      previous.current = hash
      heading.focus({ preventScroll: true })
      heading.scrollIntoView({ block: 'start', behavior: 'instant' })
    } else if (previous.current !== hash) {
      previous.current = hash
      document.querySelector('main')?.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    }
  }, [buttonSection, hash, title])

  return (
    <StudioSurface value={theme.surface}>
      <svg className="theme-vapor" aria-hidden="true" width="320" height="180">
        <filter id="studio-vapor" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".014 .036" numOctaves="4" seed="23" />
          <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 4 0 0 -1.6" />
        </filter>
        <rect width="100%" height="100%" filter="url(#studio-vapor)" />
      </svg>
      <div className="studio-shell">
        <a className="skip" href="#contenuto" onClick={event => {
          event.preventDefault()
          document.querySelector('main')?.focus()
        }}>Vai al contenuto</a>
        <header className="scroll-header">
          <SiteSwitcher {...theme} />
          <SectionNav section={section} />
        </header>
        <main id="contenuto" tabIndex={-1} aria-labelledby="titolo">
          {section === 'Fondamenti' ? <Foundations topic={topic} /> : <Page />}
          {component && <ComponentNavigation current={component} />}
        </main>
        <PageScroll background={theme.surface} route={hash} />
      </div>
    </StudioSurface>
  )
}
