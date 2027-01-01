import { useImperativeHandle, useLayoutEffect, useState,
  type ComponentPropsWithRef, type CSSProperties, type ReactNode } from 'react'
import { Field, type FieldProps } from './Field'
import { rebound, type ChoiceSize } from '../motion/elastic-choice'
import { useSliderInput } from './useSliderInput'
import './Slider.css'

export type SliderProps = Omit<ComponentPropsWithRef<'input'>,
  'type' | 'role' | 'size' | 'children' | 'dangerouslySetInnerHTML' | 'value' | 'defaultValue' |
  'min' | 'max' | 'step' | 'multiple' | 'list' | 'required' | 'readOnly' | 'checked' | 'defaultChecked' |
  'aria-checked' | 'aria-busy' | 'aria-valuemin' | 'aria-valuemax' | 'aria-valuenow'> &
  Pick<FieldProps, 'label' | 'surface'> & {
    value?: number
    defaultValue?: number
    onValueChange?: (value: number) => void
    onValueCommit?: (value: number) => void
    min?: number
    max?: number
    step?: number | 'any'
    size?: ChoiceSize
    description?: string
    fullWidth?: boolean
    showValue?: boolean
    showLimits?: boolean
    formatValue?: (value: number) => string
    marks?: readonly number[]
  }

type RowProps = Pick<SliderProps, 'size' | 'showLimits' | 'marks' | 'step'> & {
  min: number
  max: number
  format: (n: number) => string
  display?: string
  pair?: boolean
  children: ReactNode
}

export function SliderRow({ size, min, max, step, showLimits, marks = [], format, display, pair, children }: RowProps) {
  const reserveText = (n: number) => pair ? format(n) + ' – ' + format(n) : format(n)
  const ratio = (n: number) => max > min ? (n - min) / (max - min) : 0
  // Keep the travel fixed when a fractional step adds digits between whole limits.
  const fraction = String(step).split('.')[1]?.length ?? 0
  const reserve = fraction ? { paddingInlineStart: (fraction + 1) * (pair ? 2 : 1) + 'ch' } : undefined
  const ticks = [...new Set(marks.filter(n => n >= min && n <= max))].sort((a, b) => a - b)
  const labels = showLimits ? [...new Set([min, ...ticks, max])] : ticks
  return <div className="slider-row elastic-choice" data-size={size}>
    <div className="slider-axis">
      {children}
      {labels.length > 0 && <span className="slider-scale" aria-hidden="true">
        {labels.map(n => <span key={n} className={ticks.includes(n) ? 'slider-mark' : undefined}
          style={{ insetInlineStart: ratio(n) * 100 + '%' }}>{n}</span>)}
      </span>}
    </div>
    {display !== undefined && <span className="slider-value" aria-hidden="true">
      <span className="slider-reserve" style={reserve}>{reserveText(min)}</span>
      <span className="slider-reserve" style={reserve}>{reserveText(max)}</span>
      <span>{display}</span>
    </span>}
  </div>
}

export function Slider({
  value, defaultValue, min = 0, max = 100, step = 1, onValueChange, onValueCommit,
  label, description, id, surface, size = 'default', disabled, fullWidth = true,
  showValue = true, showLimits, formatValue, marks = [], ref, form, 'aria-describedby': describedBy,
  onChange, onKeyDown, onKeyUp, onBlur, onPointerDown, onPointerMove, onPointerUp, onPointerCancel, ...props
}: SliderProps) {
  const [current, setCurrent] = useState(value ?? defaultValue ?? (min + max) / 2)
  const { input, thumb, keys, finishKeys } = useSliderInput({
    form, disabled, onKeyDown, onKeyUp, onBlur, previewReset: value === undefined ? setCurrent : undefined,
  }, onValueCommit, field => {
    if (value !== undefined) field.valueAsNumber = value
    setCurrent(field.valueAsNumber)
  })
  useImperativeHandle(ref, () => input.current!, [input])

  // Read back the browser's sanitized value, including step rounding anchored at min.
  useLayoutEffect(() => {
    setCurrent(input.current!.valueAsNumber)
  }, [input, value, defaultValue, min, max, step])

  const ratio = (n: number) => max > min ? (n - min) / (max - min) : 0
  const format = formatValue ?? String
  return <div className="loruni-slider" data-full={fullWidth || undefined}>
    <Field label={label} id={id} surface={surface} disabled={disabled}
      helperText={description} aria-describedby={describedBy}>
      {control => <SliderRow size={size} min={min} max={max} step={step} showLimits={showLimits} marks={marks}
        format={format} display={showValue ? format(current) : undefined}>
        <input {...control} {...props} type="range" ref={input} form={form} min={min} max={max} step={step}
          value={value} defaultValue={value === undefined ? defaultValue : undefined}
          aria-valuetext={props['aria-valuetext'] ?? formatValue?.(current)}
          onChange={event => {
            const next = event.currentTarget.valueAsNumber
            if (value === undefined) setCurrent(next)
            onChange?.(event)
            onValueChange?.(next)
          }}
          {...keys}
          onPointerDown={event => {
            if (event.currentTarget.matches(':disabled')) return
            onPointerDown?.(event)
            if (!event.isPrimary || event.button !== 0 || event.defaultPrevented) return
            finishKeys()
            delete thumb.current!.dataset.bounce
            event.currentTarget.dataset.press = 'active'
          }}
          onPointerMove={event => {
            if (event.currentTarget.matches(':disabled')) return
            if (event.isPrimary && event.currentTarget.dataset.press) event.currentTarget.dataset.press = 'dragging'
            onPointerMove?.(event)
          }}
          onPointerUp={event => {
            if (event.currentTarget.matches(':disabled')) return
            if (event.isPrimary && event.currentTarget.dataset.press) {
              delete event.currentTarget.dataset.press
              rebound(thumb.current!)
            }
            onPointerUp?.(event)
          }}
          onPointerCancel={event => {
            if (event.currentTarget.matches(':disabled')) return
            if (event.isPrimary) delete event.currentTarget.dataset.press
            onPointerCancel?.(event)
          }} />
        <span className="slider-track" aria-hidden="true">
          <span className="slider-fill elastic-fill" style={{ '--progress': ratio(current) } as CSSProperties}>
            <span className="slider-thumb elastic-indicator" ref={thumb} />
          </span>
        </span>
      </SliderRow>}
    </Field>
  </div>
}
