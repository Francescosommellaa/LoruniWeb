import { ControlHint } from './ControlHint'
import './StatusDot.css'

const labels = {
  queued: 'In coda',
  building: 'In corso',
  ready: 'Pronto',
  error: 'Errore',
  canceled: 'Annullato',
  deleted: 'Eliminato',
}

export type StatusDotProps = {
  state: keyof typeof labels
} & ({ label?: boolean, decorative?: false } | { label?: false, decorative: true })

// As in Skeleton, only the animation created on entry can run. Restoring
// motion after a media change must not replay a previous state.
function pulseOnEntry(node: HTMLSpanElement | null) {
  if (!node) return
  const [wave] = node.getAnimations()
  wave?.effect?.updateTiming({ iterations: Infinity })
  node.style.animationIterationCount = '0'
}

export function StatusDot({ state, label = false, decorative = false }: StatusDotProps) {
  const name = labels[state]
  const standalone = !label && !decorative
  const dot = (
    <span className="loruni-status-dot" data-state={state}
      role={standalone ? 'img' : undefined} aria-label={standalone ? name : undefined}
      title={standalone ? name : undefined} aria-hidden={decorative || undefined}>
      <span className="status-dot-mark" aria-hidden="true">
        <span key={state} className="status-dot-wave" ref={pulseOnEntry} />
      </span>
      {label && name}
    </span>
  )
  return standalone ? <ControlHint>{dot}</ControlHint> : dot
}
