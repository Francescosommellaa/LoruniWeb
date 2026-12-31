import { ChevronDown, ChevronRight } from 'lucide-react'
import '../styles/floating-menu.css'
import './Chevron.css'

export type ChevronDirection = 'right' | 'down'

export function Chevron({ direction }: { direction: ChevronDirection }) {
  const Icon = direction === 'down' ? ChevronDown : ChevronRight
  return <Icon className="floating-chevron" aria-hidden="true" />
}
