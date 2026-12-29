import { useContext, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import type { LucideIcon } from 'lucide-react'
import { anchorAttributes, FieldsetDisabled, type ContentAnchorProps } from './control-contract'
import { Scia, SciaContent } from './Scia'
import './Link.css'

export type LinkProps = ContentAnchorProps & {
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

export function Link(props: LinkProps) {
  const { children, icon: Icon, iconPosition = 'end', inline, underlined, className = '', ...anchor } = props
  const disabled = useContext(FieldsetDisabled) || props.disabled
  const attributes = anchorAttributes('Link', props, children, { ...anchor, disabled })
  if (!children.trim()) throw new Error('Link richiede un testo')
  const icon = Icon && <Icon aria-hidden="true" />
  return (
    <a key={disabled ? 'disabled' : 'available'} {...attributes} data-inline={inline || undefined}
      className={['loruni-link', 'scia-anchor', className].filter(Boolean).join(' ')}>
      <SciaContent icon={icon} position={iconPosition} inline={inline}>
        {inline ? <InlineText>{children}</InlineText> : <Scia underlined={underlined}>{children}</Scia>}
      </SciaContent>
    </a>
  )
}
