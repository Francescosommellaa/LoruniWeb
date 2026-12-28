import { useLayoutEffect, useRef, useState, type ComponentPropsWithRef, type CSSProperties } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Scia } from './Scia'
import './Link.css'

export type AnchorProps = Omit<ComponentPropsWithRef<'a'>,
  'children' | 'role' | 'aria-disabled' | 'aria-pressed' | 'onClick' | 'onClickCapture'
> & { href: string }

export type LinkProps = Omit<AnchorProps, 'dangerouslySetInnerHTML' | 'aria-busy'> & {
  children: string
  icon?: LucideIcon
  iconPosition?: 'start' | 'end'
  underlined?: boolean
  inline?: boolean
}

// Scia positions its stroke in a single box. A wrapped phrase needs one box
// per text fragment, without splitting the selectable text or restarting the effect.
function InlineText({ children }: { children: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [lines, setLines] = useState<CSSProperties[]>([])
  useLayoutEffect(() => {
    const label = ref.current!
    const container = label.parentElement!.parentElement!
    function measure() {
      const rects = label.getClientRects()
      const first = rects[0]
      if (!first) return setLines([])
      setLines(Array.from(rects, rect => ({
        left: rect.left - first.left, top: rect.bottom - first.top, width: rect.width,
      })))
    }
    const observer = new ResizeObserver(measure)
    observer.observe(container)
    document.fonts.addEventListener('loadingdone', measure)
    measure()
    return () => {
      observer.disconnect()
      document.fonts.removeEventListener('loadingdone', measure)
    }
  }, [children])
  return (
    <span ref={ref} className="link-inline">
      <Scia underlined>{children}</Scia>
      {lines.map((style, index) => (
        <span key={index} className="link-line" aria-hidden="true" style={style}><Scia>{''}</Scia></span>
      ))}
    </span>
  )
}

export function Link({
  children, icon: Icon, iconPosition = 'end', inline, underlined, className = '', href,
  target, rel, 'aria-label': label, ...anchor
}: LinkProps) {
  if (!href.trim() || href.trim() === '#' || /^javascript:/i.test(href.trim())) {
    throw new Error('Link richiede una destinazione')
  }
  if (!children.trim()) throw new Error('Link richiede un testo')
  const icon = Icon && <Icon aria-hidden="true" />
  const blank = target?.toLowerCase() === '_blank'
  const tokens = blank ? rel?.toLowerCase().split(/\s+/).filter(t => t && t !== 'opener') : undefined
  return (
    <a {...anchor} href={href} target={target} data-inline={inline || undefined}
      rel={blank ? [...new Set([...(tokens ?? []), 'noopener'])].join(' ') : rel}
      aria-description={blank && anchor['aria-labelledby']
        ? [anchor['aria-description'], 'Apertura in una nuova scheda'].filter(Boolean).join('. ')
        : anchor['aria-description']}
      aria-label={blank ? `${label ?? children} (nuova scheda)` : label}
      className={['loruni-link', className].filter(Boolean).join(' ')}>
      {!inline && <span className="link-hit" aria-hidden="true" />}
      {iconPosition === 'start' && icon}
      {inline ? <InlineText>{children}</InlineText> : <Scia underlined={underlined}>{children}</Scia>}
      {iconPosition === 'end' && icon}
    </a>
  )
}
