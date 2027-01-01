import { Exploration } from '../../src/motion/Exploration'
import { useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent } from 'react'
import { ChevronDown } from 'lucide-react'
import { positionSelect, prepareSelect } from '../../src/components/select-position'
import { NavigationLink } from '../../src/components/NavigationLink'
import { VerticalMenu, type MenuProps } from './Vertical'

const narrow = matchMedia('(max-width: 50rem)')
const anchored = CSS.supports('position-area: bottom')
function subscribe(update: () => void) {
  narrow.addEventListener('change', update)
  return () => narrow.removeEventListener('change', update)
}

export function TopicNav(props: MenuProps) {
  const compact = useSyncExternalStore(subscribe, () => narrow.matches)
  return compact ? <CompactNav {...props} /> : <VerticalMenu {...props} />
}

function CompactNav({ items, current, label }: MenuProps) {
  const title = items.find(item => item.href === current)?.title ?? label
  const id = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const focusOnOpen = useRef<HTMLAnchorElement | null>(null)
  const [open, setOpen] = useState(false)

  useLayoutEffect(() => {
    panel.current?.hidePopover()
  }, [current])

  useLayoutEffect(() => {
    if (open && !anchored) return positionSelect(trigger.current!, panel.current!)
  }, [open])

  function reveal(menu: HTMLElement) {
    const target = focusOnOpen.current ?? menu.querySelector<HTMLElement>('a:focus') ??
      menu.querySelector<HTMLElement>('[aria-current]')
    if (target) menu.scrollTop = target.offsetTop - (menu.clientHeight - target.offsetHeight) / 2
    focusOnOpen.current?.focus({ preventScroll: true })
    focusOnOpen.current = null
  }

  function navigate(event: KeyboardEvent<HTMLElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const links = Array.from(panel.current!.querySelectorAll<HTMLAnchorElement>('a[href]'))
    const index = links.findIndex(a => a === event.target)
    let next
    switch (event.key) {
      case 'ArrowDown': next = Math.min(index + 1, links.length - 1); break
      case 'ArrowUp': next = index < 0 ? links.length - 1 : Math.max(0, index - 1); break
      case 'Home': next = 0; break
      case 'End': next = links.length - 1; break
      default: return
    }
    event.preventDefault()
    if (open) links[next]?.focus()
    else {
      focusOnOpen.current = links[next]
      trigger.current!.click()
    }
  }

  return (
    <nav className="compact-nav floating-toggle" aria-label={label} onKeyDown={navigate}
      onBlur={event => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) panel.current?.hidePopover()
      }}>
      <button type="button" ref={trigger} className="floating-trigger" popoverTarget={id}
        aria-label={label + ', ' + title} aria-controls={id} aria-expanded={open}>
        {title}<ChevronDown className="floating-chevron" aria-hidden="true" />
      </button>
      <div id={id} ref={panel} className="select-menu floating-menu brace" popover="auto" inert={!open} aria-hidden={!open}
        onBeforeToggle={event => {
          if (!anchored && event.newState === 'open') prepareSelect(trigger.current!, event.currentTarget)
          setOpen(event.newState === 'open')
        }}
        onToggle={event => {
          if (event.newState === 'open') reveal(event.currentTarget)
          else focusOnOpen.current = null
        }}
        onClick={event => {
          if (event.target instanceof Element && event.target.closest('a[href]')) event.currentTarget.hidePopover()
        }}>
        {items.map(({ title, href, ...events }) => (
          <NavigationLink key={href} className="index-entry" href={href} {...events}
            aria-current={href === current ? 'page' : undefined}>{title}</NavigationLink>
        ))}
        <Exploration open={open} />
      </div>
    </nav>
  )
}
