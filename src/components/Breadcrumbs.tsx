import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { ChevronRight, type LucideIcon } from 'lucide-react'
import { ActionButton } from './ActionButton'
import { ControlHint } from './ControlHint'
import type { ControlSize } from './ControlSurface'
import { NavigationLink } from './NavigationLink'
import { validDestination } from './control-contract'
import './ControlSurface.css'
import './Breadcrumbs.css'

export type BreadcrumbItem = {
  label: string
  href?: string
  icon?: LucideIcon
  iconOnly?: boolean
}

export type BreadcrumbsProps = {
  items: readonly BreadcrumbItem[]
  label?: string
  size?: ControlSize
  maxItems?: number
  collapse?: boolean
}

function CurrentLevel({ label, icon: Icon, iconOnly }: BreadcrumbItem) {
  return (
    <ControlHint>
      <span aria-current="page" title={label} data-crumb-icon-only={iconOnly || undefined}>
        {Icon && <Icon aria-hidden="true" />}
        <span>{label}</span>
      </span>
    </ControlHint>
  )
}

function Level({ item }: { item: BreadcrumbItem }) {
  const { label, href, icon: Icon, iconOnly } = item
  if (!validDestination(href)) throw Error('Destinazione Breadcrumbs non valida')
  return (
    <NavigationLink href={href} title={label} data-crumb-icon-only={iconOnly || undefined}
      aria-label={iconOnly ? label : undefined}>
      <>{Icon && <Icon aria-hidden="true" />}</>
      <span className="breadcrumb-label">{label}</span>
    </NavigationLink>
  )
}

export function Breadcrumbs({
  items, label = 'Percorso', size = 'medium', maxItems = 3, collapse = true,
}: BreadcrumbsProps) {
  const id = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLOListElement>(null)
  const [start, setStart] = useState<'first' | 'last' | null>(null)
  const open = start !== null
  const limit = Number.isFinite(maxItems) ? Math.max(2, Math.floor(maxItems)) : items.length
  const hidden = collapse && items.length > limit ? items.slice(1, 1 + items.length - limit) : []
  useLayoutEffect(() => {
    if (!start) return
    const links = menu.current?.querySelectorAll('a')
    if (!links?.length) setStart(null)
    else links[start === 'first' ? 0 : links.length - 1].focus()
  }, [start, hidden.length])
  if (!items.length) return null
  for (const item of items) {
    if (!item.label.trim() || (item.iconOnly && !item.icon)) throw Error('Livello Breadcrumbs incompleto')
  }

  function navigate(event: KeyboardEvent<HTMLOListElement>) {
    const links = Array.from(event.currentTarget.querySelectorAll('a'))
    const index = links.findIndex(link => link === event.target)
    const last = links.length - 1
    switch (event.key) {
      case 'ArrowDown': links[index === last ? 0 : index + 1].focus(); break
      case 'ArrowUp': links[index === 0 ? last : index - 1].focus(); break
      case 'Home': links[0].focus(); break
      case 'End': links[last].focus(); break
      case 'Escape': trigger.current?.focus(); setStart(null); break
      case 'Tab': {
        const next = trigger.current?.parentElement?.nextElementSibling?.querySelector('a')
        if (event.shiftKey && index === 0) trigger.current?.focus()
        else if (!event.shiftKey && index === last && next) next.focus()
        else return
        setStart(null)
        break
      }
      default: return
    }
    event.preventDefault()
  }

  return (
    <nav className="breadcrumbs" aria-label={label} data-size={size}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setStart(null)
      }}>
      <ol className="breadcrumb-path">
        {items.map((item, index) => {
          if (index > 1 && index <= hidden.length) return null
          return (
            <li key={index}>
              {index > 0 && <ChevronRight className="breadcrumb-separator" aria-hidden="true" />}
              {index === 1 && hidden.length ? (
                <ActionButton action="dots" embedded ref={trigger} aria-label="Livelli intermedi" expanded={open}
                  aria-controls={id} onExpandedChange={expanded => setStart(expanded ? 'first' : null)}
                  onKeyDown={event => {
                    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                      event.preventDefault()
                      setStart(event.key === 'ArrowUp' ? 'last' : 'first')
                    }
                    if (event.key === 'Escape') setStart(null)
                  }} />
              ) : index === items.length - 1 ? <CurrentLevel {...item} /> : <Level item={item} />}
            </li>
          )
        })}
      </ol>
      {hidden.length > 0 && (
        <ol id={id} ref={menu} hidden={!open} aria-label="Livelli intermedi" onKeyDown={navigate}>
          {hidden.map((item, index) => <li key={index}><Level item={item} /></li>)}
        </ol>
      )}
    </nav>
  )
}
