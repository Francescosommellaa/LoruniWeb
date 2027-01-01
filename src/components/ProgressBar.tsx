import { useId, type CSSProperties } from 'react'
import './ProgressBar.css'

export type ProgressBarProps = {
  id?: string
  label: string
  value: number
  max?: number
  surface?: 'light' | 'dark'
  tone?: 'neutral' | 'support' | 'accent' | 'info' | 'warning' | 'success' | 'error'
  size?: 'small' | 'medium' | 'large'
  width?: CSSProperties['width']
  stops?: readonly string[]
}

const format = new Intl.NumberFormat('it-IT', { maximumSignificantDigits: 15 }).format

export function ProgressBar({
  id, label, value, max, surface = 'light', tone = 'neutral', size = 'medium', width, stops = [],
}: ProgressBarProps) {
  const name = useId()
  const custom = max !== undefined && Number.isFinite(max) && max > 0
  const total = custom ? max : 100
  const current = Number.isFinite(value) ? Math.min(total, Math.max(0, value)) : 0
  const ratio = current / total
  const amount = custom ? format(current) + ' di ' + format(total) : format(current) + '%'
  const step = Math.floor(ratio * stops.length)
  const phase = !stops.length ? undefined : step === stops.length
    ? 'Tutte le fasi concluse'
    : 'Fase ' + (step + 1) + ' di ' + stops.length + ' · ' + stops[step]

  return (
    <div className="loruni-progress" data-surface={surface} data-tone={tone} data-size={size} style={{ width }}>
      <div className="progress-caption">
        <span id={name}>{label}</span>
        <span aria-hidden="true">{amount}</span>
      </div>
      <div className="progress-track" id={id} role="progressbar" aria-labelledby={name}
        aria-valuemin={0} aria-valuemax={total} aria-valuenow={current}
        aria-valuetext={phase ? amount + ' · ' + phase : amount}>
        <span className="progress-fill motion-progress" style={{ transform: 'translateX(' + (ratio - 1) * 100 + '%)' }} />
        {stops.slice(1).map((_, index) =>
          <span key={index} className="progress-stop" style={{ left: (index + 1) / stops.length * 100 + '%' }} />
        )}
      </div>
      {phase && <span className="progress-phase" aria-hidden="true">{phase}</span>}
    </div>
  )
}
