import type { ControlSize } from './ControlSurface'
import './Shaker.css'

export type ShakerProps = {
  size?: ControlSize | 'xl'
  className?: string
} & ({ decorative: true, label?: never } | { decorative?: false, label?: string })

export function Shaker({ size = 'medium', decorative, label = 'Caricamento', className }: ShakerProps) {
  const shaker = (
    <svg className={className ? 'loruni-shaker motion-shake ' + className : 'loruni-shaker motion-shake'} data-shaker-size={size}
      viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 5V2.8a.8.8 0 0 1 .8-.8h4.4a.8.8 0 0 1 .8.8V5" />
      <path d="M5.5 9.5C5.5 7 7.5 5 10 5h4c2.5 0 4.5 2 4.5 4.5H5.5Z" />
      <path d="m6 9.5 2 11.4a1.3 1.3 0 0 0 1.3 1.1h5.4a1.3 1.3 0 0 0 1.3-1.1L18 9.5" />
    </svg>
  )
  if (decorative) return shaker
  return (
    <span role="status" className="shaker-status">
      {shaker}
      <span>{label}</span>
    </span>
  )
}
