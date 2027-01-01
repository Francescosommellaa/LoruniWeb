import { gestureCount } from './motion/gestures'
import { Exploration } from '../src/motion/Exploration'
import { Cursor, DocumentCursor } from '../src/components/cursor/Cursor'
import { ThemeSwitch } from '../src/components/ThemeSwitch'
import { Topbar } from '../src/components/Topbar'
import { StudioSurface, useStudioTheme } from './theme'
import { useLayoutEffect, useRef, useSyncExternalStore } from 'react'
import { preload } from 'react-dom'
import { ArrowRight, ArrowUpRight, ChevronDown } from 'lucide-react'
import { Brand } from '../src/components/Brand'
import { Vapor } from '../src/components/Vapor'
import { PageScroll } from '../src/components/PageScroll'
import { NavigationLink } from '../src/components/NavigationLink'
import { Gradients, Scale, Radii, Materials, Motion, Marks } from './foundations'
import { FoundationDocumentation } from './FoundationDocumentation'
import { colorsGuide } from './ColorsGuide'
import { typographyGuide } from './TypographyGuide'
import { markVariants } from './marks'
import { linkGuide } from './LinkPage'
import { navigationGuide } from './NavigationLinkPage'
import { SectionNav } from './navigation-link/SectionNav'
import { TopicNav } from './navigation-link/TopicNav'
import { breadcrumbsGuide } from './BreadcrumbsPage'
import { StudioSearch } from './StudioSearch'
import { demoActions } from './demo-actions'
import { ComponentDocumentation } from './ComponentDocumentation'
import { guideSections, type ComponentPage } from './component-guide'
import { buttonGuide } from './ButtonPage'
import { splitButtonGuide } from './SplitButtonPage'
import { actionButtonGuide } from './ActionButtonPage'
import { toastGuide } from './ToastPage'
import { errorGuide } from './ErrorPage'
import { tooltipGuide } from './TooltipPage'
import { bannerGuide } from './BannerPage'
import { collapseGuide } from './CollapsePage'
import { showMoreGuide } from './ShowMorePage'
import { misuraGuide } from './MisuraPage'
import { progressBarGuide } from './ProgressBarPage'
import { grigliaGuide } from './GrigliaPage'
import { destructiveActionModalGuide } from './DestructiveActionModalPage'
import { modalGuide } from './ModalPage'
import { foglioGuide } from './FoglioPage'
import { badgeGuide } from './BadgePage'
import { iconCircleGuide } from './IconCirclePage'
import { statusDotGuide } from './StatusDotPage'
import { avatarGuide } from './AvatarPage'
import { videoGuide } from './VideoPage'
import { shakerGuide } from './ShakerPage'
import { skeletonGuide } from './SkeletonPage'
import { emptyStateGuide } from './EmptyStatePage'
import { scrollerGuide } from './ScrollerPage'
import { separatoreGuide } from './SeparatorePage'
import { inputGuide } from './InputPage'
import { labelGuide } from './LabelPage'
import { numberInputGuide } from './NumberInputGuide'
import { selectGuide } from './SelectPage'
import { multiSelectGuide } from './MultiSelectPage'
import { filtersGuide } from './FiltersPage'
import { datePickerGuide } from './DatePickerPage'
import { timePickerGuide } from './TimePickerPage'
import { checkboxGuide } from './CheckboxPage'
import { radioButtonGuide } from './RadioButtonPage'
import { choiceboxGuide } from './ChoiceboxPage'
import { switchGuide } from './SwitchPage'
import { sliderGuide } from './SliderPage'
import { fileUploadGuide } from './FileUploadPage'
import { feedbackGuide } from './FeedbackPage'
import { fieldsetGuide } from './FieldsetPage'
import { rangeSliderGuide } from './RangeSliderPage'
import { comboboxGuide } from './ComboboxPage'
import '../src/styles/floating-menu.css'
import { textareaGuide } from './TextareaPage'
import { confirmationInputGuide } from './DestructiveConfirmationInputPage'
import { braceGuide } from './BracePage'
import { Brace } from '../src/components/Brace'
import { cursorGuide } from './CursorPage'

const topics = [
  { id: 'colori', title: 'Colori', guide: colorsGuide },
  { id: 'tipografia', title: 'Tipografia', guide: typographyGuide },
  { id: 'gradienti', title: 'Gradienti', intro: 'Due sfumature lineari e una radiale. Usa le zone più scure per il testo chiaro e lascia libera la parte luminosa.', content: Gradients },
  { id: 'spaziature', title: 'Spaziature', intro: 'Avvicina gli elementi che appartengono allo stesso gruppo. Aumenta lo spazio tra gruppi e sezioni. Le misure in pixel sono riferite a una base di 16 px.', content: () => <Scale kind="spacing" /> },
  { id: 'raggi', title: 'Raggi e bordi', intro: 'Per le superfici annidate mantieni, quando possibile, lo stesso centro di curvatura.', content: Radii },
  { id: 'materiali', title: 'Materiali', intro: 'Ogni materiale combina fondo, bordo, raggio e ombra. Scegli il livello più basso che distingue il contenuto da ciò che lo circonda.', content: Materials },
  { id: 'dimensioni', title: 'Dimensioni', intro: 'Distingui la dimensione dell’icona dall’area che risponde al tocco. Nei controlli touch usa l’altezza dedicata.', content: () => <><h2>Altezza dei controlli</h2><Scale kind="control-height" /><h2>Icone</h2><Scale kind="icon" /></> },
  { id: 'movimento', title: 'Movimento', intro: `Esplora quattro animazioni condivise e ${gestureCount} gesti nei componenti. Ogni esempio include il codice per riutilizzarlo.`, content: () => <Motion catalog={componentPages} /> },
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
      warmMark('outline', 'paper')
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
        <Brand variant="outline" tone="paper" decorative />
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
            <span>{title}<ArrowRight aria-hidden="true" /></span>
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
      <TopicNav label="Fondamenti" current={link(topic.id)}
        items={topics.map(({ id, title }) => ({ title, href: link(id), ...prepare(id) }))} />
      <article key={topic.id} className={topic.guide && 'guide-layout foundation-documentation'}>
        {topic.guide
          ? <FoundationDocumentation path={link(topic.id).slice(1)} title={topic.title} guide={topic.guide} />
          : <>
            <h1 id="titolo">{topic.title}</h1>
            <p className="lead">{topic.intro}</p>
            <topic.content />
          </>}
        <NavigationLink className="index-entry next" href={link(next.id)} {...prepare(next.id)} icon={ArrowRight}>{next.title}</NavigationLink>
      </article>
    </div>
  )
}

const visualPages: ComponentPage[] = [
  { href: '#componenti/toast', title: 'Toast', guide: toastGuide },
  { href: '#componenti/error', title: 'Error', guide: errorGuide },
  { href: '#componenti/banner', title: 'Banner', guide: bannerGuide },
  { href: '#componenti/tooltip', title: 'Tooltip', guide: tooltipGuide },
  { href: '#componenti/collapse', title: 'Collapse', guide: collapseGuide },
  { href: '#componenti/mostra-altro', title: 'Mostra altro', guide: showMoreGuide },
  { href: '#componenti/misura', title: 'Misura', guide: misuraGuide },
  { href: '#componenti/progress-bar', title: 'Progress Bar', guide: progressBarGuide },
  { href: '#componenti/griglia', title: 'Griglia', guide: grigliaGuide },
  { href: '#componenti/scroller', title: 'Scroller', guide: scrollerGuide },
  { href: '#componenti/separatore', title: 'Separatore', guide: separatoreGuide },
  { href: '#componenti/modal', title: 'Modal', guide: modalGuide },
  { href: '#componenti/foglio', title: 'Foglio', guide: foglioGuide },
  { href: '#componenti/destructive-action-modal', title: 'Destructive Action Modal', guide: destructiveActionModalGuide },
  { href: '#componenti/skeleton', title: 'Skeleton', guide: skeletonGuide },
  { href: '#componenti/empty-state', title: 'Empty State', guide: emptyStateGuide },
  { href: '#componenti/shaker', title: 'Shaker', guide: shakerGuide },
  { href: '#componenti/badge', title: 'Badge', guide: badgeGuide },
  { href: '#componenti/icon-circle', title: 'Icon Circle', guide: iconCircleGuide },
  { href: '#componenti/status-dot', title: 'Status Dot', guide: statusDotGuide },
  { href: '#componenti/avatar', title: 'Avatar', guide: avatarGuide },
  { href: '#componenti/video', title: 'Video', guide: videoGuide },
  { href: '#componenti/brace', title: 'Brace', guide: braceGuide, warm: 'marchio' },
  { href: '#componenti/cursor', title: 'Cursor & Smoke Effect', guide: cursorGuide, warm: 'cursor' },
]

const componentGroups: { title: string, pages: ComponentPage[] }[] = [
  {
    title: 'Azioni e navigazione',
    pages: [
      { href: '#componenti/button', title: 'Button', guide: buttonGuide },
      { href: '#componenti/link', title: 'Link', guide: linkGuide },
      { href: '#componenti/navigation-link', title: 'NavigationLink', guide: navigationGuide },
      { href: '#componenti/breadcrumbs', title: 'Breadcrumbs', guide: breadcrumbsGuide },
      { href: '#componenti/action-button', title: 'Action Button', guide: actionButtonGuide },
      { href: '#componenti/split-button', title: 'Split Button', guide: splitButtonGuide },
      { href: '#componenti/switch', title: 'Switch', guide: switchGuide },
    ],
  },
  {
    title: 'Campi di input',
    pages: [
      { href: '#componenti/input', title: 'Input', guide: inputGuide },
      { href: '#componenti/label', title: 'Label', guide: labelGuide },
      { href: '#componenti/number-input', title: 'Number Input', guide: numberInputGuide },
      { href: '#componenti/textarea', title: 'Textarea', guide: textareaGuide },
      { href: '#componenti/destructive-confirmation-input', title: 'Destructive Confirmation Input', guide: confirmationInputGuide },
      { href: '#componenti/select', title: 'Select', guide: selectGuide },
      { href: '#componenti/combobox', title: 'Combobox', guide: comboboxGuide },
      { href: '#componenti/multiselect', title: 'MultiSelect', guide: multiSelectGuide },
      { href: '#componenti/filtri', title: 'Filtri', guide: filtersGuide },
      { href: '#componenti/date-picker', title: 'Date Picker', guide: datePickerGuide },
      { href: '#componenti/time-picker', title: 'Time Picker', guide: timePickerGuide },
      { href: '#componenti/checkbox', title: 'Checkbox', guide: checkboxGuide },
      { href: '#componenti/radio-button', title: 'Radio Button', guide: radioButtonGuide },
      { href: '#componenti/choicebox', title: 'Choicebox', guide: choiceboxGuide },
      { href: '#componenti/slider', title: 'Slider', guide: sliderGuide },
      { href: '#componenti/range-slider', title: 'RangeSlider', guide: rangeSliderGuide },
      { href: '#componenti/file-upload', title: 'File Upload', guide: fileUploadGuide },
      { href: '#componenti/feedback', title: 'Feedback', guide: feedbackGuide },
      { href: '#componenti/fieldset', title: 'Fieldset', guide: fieldsetGuide },
    ],
  },
  { title: 'Elementi visivi ed effetti', pages: visualPages },
]
const componentPages = componentGroups.flatMap(group => group.pages)

const searchGroups = [
  { title: 'Studio', pages: [{ title: 'Panoramica', href: '#panoramica' }, { title: 'Componenti', href: '#componenti' }] },
  { title: 'Fondamenti', pages: topics.map(topic => ({ title: topic.title, href: link(topic.id) })) },
  ...componentGroups,
  ...componentPages.flatMap(guideSections),
]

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

function SiteSwitcher({ surface }: { surface: 'light' | 'dark' }) {
  const menu = useRef<HTMLDivElement>(null)
  return (
    <div className="switcher floating-toggle" onBlur={event => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
        menu.current?.hidePopover()
      }
    }}>
      <button className="floating-trigger" type="button" popoverTarget="destinations">Studio <ChevronDown className="floating-chevron" aria-hidden="true" /></button>
      <div className="floating-menu" id="destinations" data-surface={surface} popover="auto" ref={menu} onClick={event => {
        if (event.target instanceof Element && event.target.closest('a[href]')) menu.current?.hidePopover()
      }}>
        <Brace nativeFocus label="Destinazioni" surface={surface}>
          <NavigationLink href="#panoramica" aria-current="true" {...prepare('panoramica')}>Studio</NavigationLink>
          <NavigationLink href="https://loruni.it/" target="_blank" rel="noreferrer" icon={ArrowUpRight}>Sito web</NavigationLink>
          <Exploration />
        </Brace>
      </div>
    </div>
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

function resolvePage(route: string) {
  const hash = route === '#componenti/back-to-top' ? '#componenti/action-button/back-to-top'
    : route === '#componenti/text-input' ? '#componenti/input' : route
  const [page, slug] = hash.slice(1).split('/')
  const section = sections.find(item => item.toLowerCase() === page) ?? sections[0]
  const topicId = slug === 'ombre' ? 'materiali' : slug
  const topic = topics.find(item => item.id === topicId) ?? topics[0]
  const component = componentPages.find(item => item.href === hash ||
    hash.startsWith(item.href + '/'))
  return { hash, section, topic, component }
}

function changesPage(hash: string) {
  // Anchors inside a sample, such as #ricetta, are local to that sample.
  if (!sections.some(name => name.toLowerCase() === hash.slice(1).split('/')[0])) return false
  const current = resolvePage(location.hash)
  const next = resolvePage(hash)
  return current.section !== next.section || current.component !== next.component ||
    (next.section === 'Fondamenti' && current.topic !== next.topic)
}

export function Studio() {
  return <DocumentCursor changesPage={changesPage}><StudioShell /></DocumentCursor>
}

function StudioShell() {
  const theme = useStudioTheme()
  const route = useSyncExternalStore(subscribe, () => location.hash)
  const { hash, section, topic, component } = resolvePage(route)
  const previous = useRef(hash)
  const subsection = component && hash !== component.href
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
    const target = hash === '#componenti/button/stati' ? '#componenti/button/varianti'
      : hash === '#componenti/feedback/prefisso' || hash === '#componenti/feedback/suffisso'
        ? '#componenti/feedback/icone' : hash
    const heading = subsection && document.getElementById(target.slice(1))
    if (heading) {
      previous.current = hash
      heading.setAttribute('data-focus-entry', '')
      heading.focus({ preventScroll: true })
      heading.scrollIntoView({ block: 'start', behavior: 'instant' })
    } else if (previous.current !== hash) {
      previous.current = hash
      document.querySelector('main')?.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    }
  }, [subsection, hash, title])

  return (
    <StudioSurface value={theme.surface}>
      <Vapor className="theme-vapor" />
      <div className="studio-shell">
        <a className="skip" href="#contenuto" onClick={event => {
          event.preventDefault()
          document.querySelector('main')?.focus()
        }}>Vai al contenuto</a>
        <Topbar className="scroll-header"
          identity={<>
            <a className="identity" href="#panoramica" {...prepare('panoramica')}>
              <Brand variant="wordmark" tone={theme.surface === 'dark' ? 'paper' : 'ink'} />
            </a>
            <SiteSwitcher surface={theme.surface} />
          </>}
          navigation={<SectionNav section={section} sections={sections} label="Design System" prepare={prepare} />}
          actions={<>
            <Cursor enabled>
              <ThemeSwitch surface={theme.surface} value={theme.preference} onChange={theme.change} />
            </Cursor>
            <StudioSearch groups={searchGroups} />
          </>} />
        <main {...(component && demoActions)} id="contenuto" tabIndex={-1} aria-labelledby="titolo">
          {section === 'Fondamenti' ? <Foundations topic={topic} />
            : component ? <ComponentDocumentation key={component.href} current={component} catalog={componentPages} prepare={prepare} />
            : section === 'Componenti' ? <Components /> : <Overview />}
        </main>
        <PageScroll background={theme.surface} route={hash} />
      </div>
    </StudioSurface>
  )
}
