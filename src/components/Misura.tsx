import type { CSSProperties } from 'react'
import './Misura.css'

type RingProps = {
  variant?: 'ring'
  'aria-labelledby': string
  size?: 20 | 32 | 64 | 128
  surface?: 'light' | 'dark'
  arc?: 'primary' | 'equal'
  color?: string | ((value: number) => string)
  secondaryColor?: string
} & (
  | { value: number, showValue?: boolean, indeterminate?: false }
  | { indeterminate: true, value?: never, showValue?: never }
)

type PieProps = {
  variant: 'pie'
  value: number
  size?: number
  width?: number
  height?: number
  color?: string
  'aria-label'?: string
}

export type MisuraProps = RingProps | PieProps

const clamp = (value: number) => Math.max(0, Math.min(100, value))

function Pie({ value, size, width, height, color, 'aria-label': label }: PieProps) {
  const percent = Number.isFinite(value) ? clamp(value) : 0
  const style = { width: width ?? size, height: height ?? size, color, '--misura-value': percent }
  return (
    <svg className="misura-pie motion-progress" style={style as CSSProperties} viewBox="0 0 16 16"
      fill="none" stroke="currentColor" role={label ? 'img' : undefined}
      aria-hidden={label ? undefined : true} aria-label={label ? label + ' · ' + percent + '%' : undefined}>
      <circle cx="8" cy="8" r="6.25" strokeWidth="1.5" />
      <circle className="misura-sector" cx="8" cy="8" r="2" strokeWidth="4"
        pathLength="100" transform="rotate(-90 8 8)" />
    </svg>
  )
}

function scale(value: number) {
  if (value < 33) return 'var(--misura-low)'
  if (value < 66) return 'var(--misura-mid)'
  return 'var(--misura-high)'
}

export function Misura(props: MisuraProps) {
  if (props.variant === 'pie') return <Pie {...props} />
  const {
    value, indeterminate, showValue, size = 64, surface = 'light', arc = 'primary',
    color = scale, secondaryColor, 'aria-labelledby': label,
  } = props
  const pending = indeterminate || !Number.isFinite(value)
  const percent = pending ? undefined : clamp(value)
  const stroke = size === 20 ? 15 : 10
  const circle = { cx: 50, cy: 50, r: (100 - stroke) / 2, strokeWidth: stroke, pathLength: 100 }
  const ink = typeof color === 'string' ? color :
    percent === undefined ? 'currentColor' : color(percent)

  return (
    <span className="loruni-misura motion-progress" role="progressbar" aria-labelledby={label}
      aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}
      data-size={size} data-surface={surface} data-arc={arc} data-pending={pending || undefined}
      style={{ '--misura-value': percent ?? 25, '--misura-ink': ink, '--misura-track': secondaryColor } as CSSProperties}>
      <svg viewBox="0 0 100 100" fill="none" strokeLinecap="round" aria-hidden="true">
        <circle {...circle} className="misura-rest" transform="rotate(-90 50 50) translate(0 100) scale(1 -1)" />
        <circle {...circle} className="misura-fill" transform="rotate(-90 50 50)" />
      </svg>
      {showValue && percent !== undefined && size !== 20 && <span aria-hidden="true">{Math.round(percent)}</span>}
    </span>
  )
}
