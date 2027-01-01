import { ArrowUp, Copy } from 'lucide-react'

type Shape = 'back-to-top' | 'copy' | 'dots' | 'menu' | 'left' | 'right'

export function MotionGlyph({ action }: { action: Shape }) {
  if (action === 'back-to-top') return <ArrowUp />
  if (action === 'copy') return <Copy />
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {action === 'dots' ? <>
      <path d="M4 12h16" />
      <path d="M4 12h16" />
      <path d="M4 12h16" />
    </> : action === 'menu' ? <>
      <path d="M3 6h18" />
      <path d="M3 12h18" />
      <path d="M3 18h18" />
    </> : <>
      <path d="M4 12h15" />
      <path d="m12 5 7 7-7 7" />
    </>}
  </svg>
}

export function Eye({ visible }: { visible: boolean }) {
  return <svg className="action-eye" data-revealed={visible || undefined} aria-hidden="true"
    viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <g className="eye-upper"><path d="M2 12C6 3 18 3 22 12" /></g>
    <g className="eye-lower"><path d="M2 12C6 21 18 21 22 12" /></g>
    <circle cx="12" cy="12" r="3" />
    <g className="eye-lashes"><path d="M5 12.4 3.3 14.6M9.5 13.9 9 17M14.5 13.9 15 17M19 12.4 20.7 14.6" /></g>
  </svg>
}

export function Cross({ cancel, removable }: { cancel?: boolean, removable?: boolean }) {
  return <svg className="action-cross" data-cancel={cancel ? '' : undefined}
    viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M6 6 18 18" />
    <path d="M18 6 6 18" />
    {removable && <circle cx="12" cy="12" r="10" pathLength="1" />}
  </svg>
}
