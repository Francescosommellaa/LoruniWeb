import { useEffectEvent, useImperativeHandle, useLayoutEffect, useRef, useState,
  type ComponentPropsWithRef, type CSSProperties } from 'react'
import { Field, type FieldProps } from './Field'
import { rebound, type ChoiceSize } from './elastic-choice'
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

const adjust = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'])

export function Slider({
  value, defaultValue, min = 0, max = 100, step = 1, onValueChange, onValueCommit,
  label, description, id, surface, size = 'default', disabled, fullWidth = true,
  showValue = true, showLimits, formatValue, marks = [], ref, form, 'aria-describedby': describedBy,
  onChange, onKeyDown, onKeyUp, onBlur, onPointerDown, onPointerMove, onPointerUp, onPointerCancel, ...props
}: SliderProps) {
  const input = useRef<HTMLInputElement>(null)
  const thumb = useRef<HTMLSpanElement>(null)
  useImperativeHandle(ref, () => input.current!, [])
  const [current, setCurrent] = useState(value ?? defaultValue ?? (min + max) / 2)
  const keyboard = useRef(false)
  const pending = useRef<number | null>(null)

  // Read back the browser's sanitized value, including step rounding anchored at min.
  useLayoutEffect(() => {
    setCurrent(input.current!.valueAsNumber)
  }, [value, defaultValue, min, max, step])

  function finishKeys() {
    keyboard.current = false
    const next = pending.current
    pending.current = null
    if (next !== null && !input.current?.matches(':disabled')) onValueCommit?.(next)
  }

  const commit = useEffectEvent(() => {
    const field = input.current!
    if (field.matches(':disabled')) return
    if (keyboard.current) pending.current = field.valueAsNumber
    else onValueCommit?.(field.valueAsNumber)
  })
  const restore = useEffectEvent(() => {
    const field = input.current
    if (!field) return
    pending.current = null
    keyboard.current = false
    if (value !== undefined) field.valueAsNumber = value
    setCurrent(field.valueAsNumber)
  })
  useLayoutEffect(() => {
    const field = input.current!
    const owner = field.form
    function reset(event: Event) {
      // A reset button can run microtasks before the native reset action.
      setTimeout(() => {
        if (!event.defaultPrevented) restore()
      }, 0)
    }
    // React onChange follows input. Native change ends a pointer gesture.
    field.addEventListener('change', commit)
    owner?.addEventListener('reset', reset)
    return () => {
      field.removeEventListener('change', commit)
      owner?.removeEventListener('reset', reset)
    }
  }, [form])

  const ratio = (n: number) => max > min ? (n - min) / (max - min) : 0
  const format = formatValue ?? String
  // Keep the travel fixed when a fractional step adds digits between whole limits.
  const fraction = String(step).split('.')[1]?.length ?? 0
  const reserve = fraction ? { paddingInlineStart: (fraction + 1) + 'ch' } : undefined
  const ticks = [...new Set(marks.filter(n => n >= min && n <= max))].sort((a, b) => a - b)
  const labels = showLimits ? [...new Set([min, ...ticks, max])] : ticks
  return <div className="loruni-slider" data-full={fullWidth || undefined}>
    <Field label={label} id={id} surface={surface} disabled={disabled}
      helperText={description} aria-describedby={describedBy}>
      {control => <div className="slider-row elastic-choice" data-size={size}>
        <div className="slider-axis">
          <input {...control} {...props} type="range" ref={input} form={form} min={min} max={max} step={step}
            value={value} defaultValue={value === undefined ? defaultValue : undefined}
            aria-valuetext={props['aria-valuetext'] ?? formatValue?.(current)}
            onChange={event => {
              const next = event.currentTarget.valueAsNumber
              if (value === undefined) setCurrent(next)
              onChange?.(event)
              onValueChange?.(next)
            }}
            onKeyDown={event => {
              onKeyDown?.(event)
              if (!event.defaultPrevented && adjust.has(event.key)) keyboard.current = true
            }}
            onKeyUp={event => {
              if (adjust.has(event.key)) finishKeys()
              onKeyUp?.(event)
            }}
            onBlur={event => {
              finishKeys()
              onBlur?.(event)
            }}
            onPointerDown={event => {
              onPointerDown?.(event)
              if (!event.isPrimary || event.button !== 0 || event.defaultPrevented || event.currentTarget.matches(':disabled')) return
              finishKeys()
              delete thumb.current!.dataset.bounce
              event.currentTarget.dataset.press = 'active'
            }}
            onPointerMove={event => {
              if (event.isPrimary && event.currentTarget.dataset.press) event.currentTarget.dataset.press = 'dragging'
              onPointerMove?.(event)
            }}
            onPointerUp={event => {
              if (event.isPrimary && event.currentTarget.dataset.press) {
                delete event.currentTarget.dataset.press
                rebound(thumb.current!)
              }
              onPointerUp?.(event)
            }}
            onPointerCancel={event => {
              if (event.isPrimary) delete event.currentTarget.dataset.press
              onPointerCancel?.(event)
            }} />
          <span className="slider-track" aria-hidden="true">
            <span className="slider-fill elastic-fill" style={{ '--progress': ratio(current) } as CSSProperties}>
              <span className="slider-thumb elastic-indicator" ref={thumb} />
            </span>
          </span>
          {labels.length > 0 && <span className="slider-scale" aria-hidden="true">
            {labels.map(n => <span key={n} className={ticks.includes(n) ? 'slider-mark' : undefined}
              style={{ insetInlineStart: ratio(n) * 100 + '%' }}>{n}</span>)}
          </span>}
        </div>
        {showValue && <span className="slider-value" aria-hidden="true">
          <span className="slider-reserve" style={reserve}>{format(min)}</span>
          <span className="slider-reserve" style={reserve}>{format(max)}</span>
          <span>{format(current)}</span>
        </span>}
      </div>}
    </Field>
  </div>
}
