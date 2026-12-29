import { createContext, useContext, useId, useLayoutEffect, useRef, useState, type ReactNode, type Ref } from 'react'
import { ChevronDown, ChevronRight, type LucideIcon } from 'lucide-react'
import '../styles/floating-menu.css'
import './Collapse.css'

type Selection<T> = {
  value?: T
  defaultValue?: T
  onValueChange?: (value: T) => void
}

export type CollapseProps = {
  children: ReactNode
  size?: 'small' | 'medium'
  disabled?: boolean
} & (
  | ({ mode?: 'default' } & Selection<string | null>)
  | ({ mode: 'multiple' } & Selection<readonly string[]>)
)

export type CollapseItemProps = {
  value: string
  title: string
  icon?: LucideIcon
  disabled?: boolean
  children: ReactNode
  'aria-describedby'?: string
}

const Group = createContext<{
  small: boolean
  disabled: boolean
  open: (key: string) => boolean
  toggle: (key: string) => void
} | null>(null)

export function Collapse(props: CollapseProps) {
  const { size = 'medium', disabled = false, children } = props
  const [local, setLocal] = useState(props.defaultValue)
  const current = props.value === undefined ? local : props.value
  const keys = typeof current === 'string' ? [current] : current ?? []
  const open = (key: string) => props.mode === 'multiple' ? keys.includes(key) : keys[0] === key

  function toggle(key: string) {
    if (props.mode === 'multiple') {
      const next = open(key) ? keys.filter(item => item !== key) : [...keys, key]
      if (props.value === undefined) setLocal(next)
      props.onValueChange?.(next)
    } else {
      const next = open(key) ? null : key
      if (props.value === undefined) setLocal(next)
      props.onValueChange?.(next)
    }
  }

  return <Group value={{ small: size === 'small', disabled, open, toggle }}>
    <div className="loruni-collapse" data-size={size}>{children}</div>
  </Group>
}

export function CollapseItem({ value, title, icon: Icon, disabled, children, 'aria-describedby': description }: CollapseItemProps) {
  const group = useContext(Group)
  const id = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState<{ motion: MediaQueryList, expanded: boolean } | null>(null)
  const center = () => setHover(null)
  if (!group) throw new Error('CollapseItem richiede un Collapse.')
  const expanded = group.open(value)
  const unavailable = group.disabled || disabled
  const Chevron = group.small ? ChevronDown : ChevronRight

  // Like Switch, anticipate once per mouse entry. Don't replay after a press
  // or when the motion preference changes under a stationary pointer.
  if (hover && (unavailable || hover.expanded !== expanded)) center()
  useLayoutEffect(() => {
    hover?.motion.addEventListener('change', center)
    return () => hover?.motion.removeEventListener('change', center)
  }, [hover])

  // A controlled change can close a panel while one of its fields has focus.
  useLayoutEffect(() => {
    if (!expanded && panel.current?.contains(document.activeElement)) trigger.current?.focus()
  }, [expanded])

  return <div className="collapse-item">
    <button ref={trigger} id={id} type="button" className="collapse-trigger"
      data-control-height={group.small ? 'compact' : 'default'}
      aria-expanded={expanded} aria-controls={id + '-panel'} aria-describedby={description}
      disabled={unavailable} data-anticipate={hover ? '' : undefined}
      onPointerEnter={event => {
        if (unavailable || event.pointerType !== 'mouse' || event.buttons) return
        const motion = matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)')
        if (motion.matches) setHover({ motion, expanded })
      }}
      onPointerDown={center} onPointerLeave={center} onPointerCancel={center} onKeyDown={center}
      onClick={() => group.toggle(value)}>
      {Icon && <Icon aria-hidden="true" />}
      <span>{title}</span>
      <Chevron className="floating-chevron" aria-hidden="true" />
    </button>
    <CollapsePanel ref={panel} id={id + '-panel'} aria-labelledby={id} expanded={expanded}>{children}</CollapsePanel>
  </div>
}

export function CollapsePanel({ expanded, children, ...props }: {
  id: string, expanded: boolean, children: ReactNode, ref?: Ref<HTMLDivElement>,
  'aria-labelledby'?: string, 'aria-label'?: string
}) {
  return <div {...props} role="group" aria-hidden={!expanded} inert={!expanded} className="collapse-panel">
    <div className="collapse-track">
      <div className="collapse-content">{children}</div>
    </div>
  </div>
}
