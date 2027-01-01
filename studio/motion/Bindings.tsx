// These examples are type checked by Studio. Show only the imports used by each example.
import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Vapor } from '../../src/components/Vapor'
import { Cover } from '../../src/motion/Cover'
import { NavigationLink } from '../../src/components/NavigationLink'
import { Plus, Check, ChevronDown, Play, Pause, RotateCcw } from 'lucide-react'
import { Wave } from '../../src/motion/Wave'
import { Button } from '../../src/components/Button'
import { choicePress, rebound } from '../../src/motion/elastic-choice'
import { snapSwitch } from '../../src/motion/switch-motion'
import { MotionGlyph, Eye, Cross } from '../../src/motion/MotionGlyph'
import { Reveal } from '../../src/motion/Reveal'
import { Exploration } from '../../src/motion/Exploration'
import { useChevron } from '../../src/motion/use-chevron'
import { afterFade, repeatOnEntry } from '../../src/motion/runtime'
import { Pulse, Shimmer } from '../../src/motion/Cycles'
import { stepNumber } from '../../src/motion/step'
import { useTargetLine } from '../../src/motion/useTargetLine'
import { useSceneEntrance } from '../../src/motion/useSceneEntrance'
import { useReducedMotionPreference } from '../../src/components/MotionProvider'
import { useSectionLine } from '../../src/motion/useSectionLine'
import { cursorStyle, animateCursor } from '../../src/motion/cursor-transition'
import { usePointerEffects } from '../../src/motion/pointer-surface'
import { SmokePhoto } from '../../src/motion/SmokeEffect'
import { scrollToStep } from '../../src/motion/action-scroll'
import { horizontalWheel } from '../../src/motion/scroller-wheel'
import { useThemeTransition } from '../../src/motion/useThemeTransition'
import { usePageScroll } from '../../src/motion/usePageScroll'
import { ImpulsoSoft } from '../../src/motion/ImpulsoSoft'
import { Nebbia } from '../../src/motion/Nebbia'

export function Onda({ children }: { children: ReactNode }) {
  return <span className="control-surface" data-variant="primary" style={{ cursor: 'inherit' }}>
    <Wave />
    <span className="button-content">{children}</span>
  </span>
}

export function Casella({ label }: { label: string }) {
  const mark = useRef<HTMLSpanElement>(null)
  return <div className="elastic-choice" {...choicePress}>
    <label className="field-label">
      <span className="checkbox-square elastic-indicator motion-tick" ref={mark}>
        <input type="checkbox" onChange={() => rebound(mark.current!)} />
        <Check aria-hidden="true" />
      </span>
      {label}
    </label>
  </div>
}

export function Nucleo({ name, label }: { name: string, label: string }) {
  const mark = useRef<HTMLSpanElement>(null)
  return <div className="elastic-choice loruni-radio" {...choicePress}>
    <label className="field-label">
      <span className="radio-circle elastic-indicator" ref={mark}>
        <input type="radio" name={name} onChange={() => rebound(mark.current!)} />
        <span className="radio-core motion-core" aria-hidden="true" />
      </span>
      {label}
    </label>
  </div>
}

export function Scatto({ position }: { position: number }) {
  const track = useRef<HTMLSpanElement>(null)
  const previous = useRef(position)
  useLayoutEffect(() => {
    if (previous.current === position) return
    snapSwitch(track.current!, previous.current, position)
    previous.current = position
  }, [position])
  return <span ref={track} aria-hidden="true" className="elastic-choice motion-snap"
    style={{ display: 'inline-block', '--switch-position': position, '--limit': 0.1 } as CSSProperties}>
    <span style={{ display: 'block', translate: 'calc(var(--switch-position) * 100%) 0' }}>●</span>
  </span>
}

export function Rimbalzo({ children }: { children: ReactNode }) {
  const mark = useRef<HTMLSpanElement>(null)
  return <button type="button" className="elastic-choice"
    onClick={() => rebound(mark.current!)}>
    <span className="elastic-indicator" ref={mark}>{children}</span>
  </button>
}

export function Menu({ action, open, toggle }: {
  action: 'menu' | 'dots', open: boolean, toggle: () => void
}) {
  return <Button className={'action-button action-' + action} iconPosition="only"
    icon={<MotionGlyph action={action} />}
    aria-label="Menu" aria-expanded={open} onClick={toggle} />
}

export function Chiudi({ close }: { close: () => void }) {
  return <Button className="action-button" aria-label="Chiudi" onClick={close}
    iconPosition="only" icon={<Cross />} />
}

export function Occhio({ visible, toggle }: { visible: boolean, toggle: () => void }) {
  return <Button className="action-button action-password" iconPosition="only"
    aria-label={(visible ? 'Nascondi' : 'Mostra') + ' password'} onClick={toggle}
    icon={<Eye visible={visible} />} />
}

export function Contatore({ increment }: { increment: () => void }) {
  const mark = useRef<HTMLSpanElement>(null)
  return <button type="button" className="elastic-choice action-step action-increment"
    aria-label="Aumenta" onClick={() => {
      increment()
      rebound(mark.current!)
    }}>
    <span ref={mark} className="elastic-indicator">
      <Plus aria-hidden="true" />
    </span>
  </button>
}

export function Copia({ done, copy }: { done: boolean, copy: () => void }) {
  return <Button className="action-button action-copy" confirmed={done}
    icon={<MotionGlyph action="copy" />} iconPosition="only"
    aria-label={done ? 'Copiato' : 'Copia'} onClick={copy} />
}

export function Apri({ id, children }: { id: string, children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const gesture = useChevron(open)
  return <>
    <button type="button" {...gesture} aria-expanded={open}
      aria-controls={id} data-chevron="down" onClick={() => setOpen(!open)}>
      Dettagli <ChevronDown className="floating-chevron" aria-hidden="true" />
    </button>
    <Reveal id={id} expanded={open} aria-label="Dettagli">{children}</Reveal>
  </>
}

export function Lista({ children, open, activeId }: {
  children: ReactNode, open: boolean, activeId?: string
}) {
  return <div className="select-options">
    <Exploration options open={open} activeId={activeId} />
    {children}
  </div>
}

export function Salita({ children }: { children: ReactNode }) {
  return <div className="motion-rise motion-fade">{children}</div>
}

export function Bordo({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  return <>
    <button type="button" onClick={() => ref.current?.showModal()}>Apri</button>
    <dialog ref={ref} aria-label="Dettagli" className="motion-panel motion-edge motion-backdrop"
      style={{ '--panel-origin': 'translateX(100%)' } as CSSProperties}>
      {children}
      <button type="button" onClick={() => ref.current?.close()}>Chiudi</button>
    </dialog>
  </>
}

export function Suggerimento({ visible, children }: { visible: boolean, children: ReactNode }) {
  return <span role="tooltip" className="motion-panel motion-measured"
    aria-hidden={!visible} data-shown={visible || undefined}
    style={{ '--panel-origin': 'translateY(var(--motion-distance))' } as CSSProperties}>
    {children}
  </span>
}

export function Avviso({ open, children }: { open: boolean, children: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const node = panel.current!
    if (open) node.showPopover()
    else if (node.matches(':popover-open')) node.hidePopover()
  }, [open])
  return <div ref={panel} popover="manual" role="status" className="motion-panel"
    style={{ '--panel-origin': 'translateY(var(--motion-entry-distance))' } as CSSProperties}>
    {children}
  </div>
}

export function Uscita({ open, remove, children }: {
  open: boolean, remove: () => void, children: ReactNode
}) {
  const panel = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (!open) return afterFade(panel.current, remove)
  }, [open, remove])
  return <div ref={panel} inert={!open} className="motion-dismiss">
    <div style={{ minHeight: 0, overflow: 'clip' }}>{children}</div>
  </div>
}

export function Ingresso({ children }: { children: ReactNode }) {
  return <span className="motion-scale" style={{ display: 'inline-block' }}>{children}</span>
}

export function Quantita({ value }: { value: number }) {
  const row = useRef<HTMLDivElement>(null)
  const previous = useRef(value)
  useLayoutEffect(() => {
    if (previous.current !== value) stepNumber(row.current!, value - previous.current)
    previous.current = value
  }, [value])
  return <div ref={row} className="elastic-choice motion-number">
    <output data-digit="" style={{ display: 'inline-block' }}>{value}</output>
  </div>
}

export function Scossa({ children }: { children: ReactNode }) {
  return <span className="motion-shake" style={{ display: 'inline-block' }}>{children}</span>
}

export function Pulsazione({ state }: { state: string }) {
  return <span style={{ position: 'relative', display: 'inline-block', borderRadius: '50%' }}>
    <Pulse key={state} play={repeatOnEntry} />
    <span aria-hidden="true">●</span>
  </span>
}

export function Trama({ loading, children }: { loading: boolean, children: ReactNode }) {
  return <div aria-busy={loading} style={{ position: 'relative', overflow: 'clip' }}>
    {loading && <Shimmer play={repeatOnEntry} />}
    <div inert={loading} style={{ visibility: loading ? 'hidden' : 'visible' }}>{children}</div>
  </div>
}

export function Attesa({ pending, children }: { pending: boolean, children: ReactNode }) {
  return <span className="motion-progress" data-pending={pending || undefined}>
    {children}
  </span>
}

export function Avanzamento({ progress }: { progress: number }) {
  return <div style={{ overflow: 'hidden' }}>
    <div className="motion-progress" style={{
      '--progress-property': 'transform',
      transform: 'translateX(' + (progress - 1) * 100 + '%)',
      height: 'var(--motion-distance)', background: 'currentColor'
    } as CSSProperties} />
  </div>
}

export function Linea({ current, hover }: { current: number, hover?: number }) {
  const active = useSectionLine(current)
  const visible = !!hover && hover !== current
  const preview = useSectionLine(hover || current, visible)
  return <>
    <span ref={preview} className="section-line section-hover"
      aria-hidden="true" data-hover={visible || undefined} />
    <span ref={active} className="section-line indicator" aria-hidden="true" />
  </>
}

export function Puntatore({ children }: { children: ReactNode }) {
  const host = useRef<HTMLDivElement>(null)
  const active = usePointerEffects()
  useLayoutEffect(() => {
    if (active) return animateCursor(host.current!)
  }, [active])
  return <div ref={host} data-cursor={active || undefined} style={cursorStyle}>{children}</div>
}

export function Fumo({ src, alt }: { src: string, alt: string }) {
  return <SmokePhoto src={src} alt={alt} style={{ width: '100%' }} />
}

export function Barra({ children }: { children: ReactNode }) {
  return <div className="brace" tabIndex={0} role="region"
    aria-label="Elenco" style={{ maxHeight: '12rem', overflow: 'auto' }}>
    {children}
  </div>
}

export function Scorrimento({ children }: { children: ReactNode }) {
  const area = useRef<HTMLDivElement>(null)
  const pending = useRef<AbortController | null>(null)
  const wheel = useRef<ReturnType<typeof horizontalWheel> | null>(null)
  useLayoutEffect(() => {
    wheel.current = horizontalWheel(area.current!)
    return () => {
      wheel.current?.dispose()
      pending.current?.abort()
    }
  }, [])
  return <>
    <div ref={area} style={{ display: 'flex', overflow: 'auto' }}>{children}</div>
    <button type="button" onClick={() => {
      wheel.current?.stop()
      const node = area.current!
      pending.current = scrollToStep(node, node.scrollLeft + node.clientWidth) ?? null
    }}>Avanti</button>
  </>
}

export function Tema({ apply }: { apply: () => void }) {
  const { reveal, cancel } = useThemeTransition()
  useLayoutEffect(() => cancel, [cancel])
  return <>
    <Vapor className="theme-vapor" />
    <button type="button" onClick={event => reveal(event.currentTarget, apply)}>Tema</button>
  </>
}

export function Testata({ route, header, children }: {
  route: string, header: ReactNode, children: ReactNode
}) {
  const { end, returnToTop, atBottom } = usePageScroll(false, route)
  return <div>
    <header className="scroll-header" style={{ position: 'sticky' }}>{header}</header>
    <main tabIndex={-1}>{children}</main>
    <div ref={end} className="page-end">
      <button type="button" onClick={returnToTop} hidden={!atBottom}>Torna in alto</button>
    </div>
  </div>
}

export function Lettura() {
  return <>
    <ImpulsoSoft />
    <Nebbia />
  </>
}

export function Immagine({ ready, children }: { ready: boolean, children: ReactNode }) {
  return <div className="motion-crossfade">
    <span data-visible={ready}>{children}</span>
  </div>
}

export function Superficie({ active, children }: { active: boolean, children: ReactNode }) {
  return <div className="motion-surface" style={{
    backgroundColor: active ? 'var(--colori-semantici-ui-surface-subtle)' : 'transparent'
  }}>{children}</div>
}

export function Copertina({ id, href, label }: { id: string, href: string, label: string }) {
  return <NavigationLink className="motion-cover" href={href}>
    <Cover id={id} />
    <span>{label}</span>
  </NavigationLink>
}

export function Simboli({ playing, ended }: { playing: boolean, ended: boolean }) {
  return <span className="motion-swap" data-playing={playing} data-ended={ended} aria-hidden="true">
    <Play /><Pause /><RotateCcw />
  </span>
}

export function Tinta({ ink, tint, label }: { ink: string, tint: string, label: string }) {
  return <span className="motion-palette" style={{
    '--badge-ink': ink, '--badge-tint': tint,
    backgroundColor: 'var(--badge-tint)', color: 'var(--badge-ink)'
  } as CSSProperties}>{label}</span>
}

export function Tratto({ links }: { links: { href: string, label: string }[] }) {
  const [target, setTarget] = useState<HTMLAnchorElement | null>(null)
  const indicator = useTargetLine(target)
  return <nav style={{ display: 'flex', position: 'relative', gap: '1rem' }}
    onMouseLeave={() => setTarget(null)}
    onMouseOver={event => {
      if (event.target instanceof HTMLAnchorElement) setTarget(event.target)
    }}
    onFocus={event => {
      if (event.target instanceof HTMLAnchorElement) setTarget(event.target)
    }}
    onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setTarget(null)
    }}>
    {links.map(({ href, label }) =>
      <NavigationLink key={href} href={href}>{label}</NavigationLink>)}
    <span ref={indicator} className="motion-target-line" data-visible={!!target} aria-hidden="true" />
  </nav>
}

export function Sequenza({ title, children }: { title: string, children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotionPreference()
  useSceneEntrance(root, reduced, 'section')
  return <div ref={root}>
    <section>
      <h2 data-enter>{title}</h2>
      <div data-enter>{children}</div>
    </section>
  </div>
}
