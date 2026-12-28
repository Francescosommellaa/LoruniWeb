import { useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { Field } from './Field'
import { rebound } from './elastic-choice'
import { useSliderInput } from './useSliderInput'
import { SliderRow, type SliderProps } from './Slider'

export type RangeValue = readonly [number, number]
export type RangeSliderProps = Pick<SliderProps,
  'label' | 'description' | 'size' | 'surface' | 'min' | 'max' | 'step' | 'marks' | 'disabled' |
  'showValue' | 'showLimits' | 'formatValue' | 'fullWidth' | 'name' | 'form' | 'id' | 'aria-describedby' |
  'aria-invalid' | 'aria-errormessage' | 'onFocus' | 'onBlur' | 'onKeyDown' | 'onKeyUp'> & {
    value?: RangeValue
    defaultValue?: RangeValue
    onValueChange?: (values: RangeValue) => void
    onValueCommit?: (values: RangeValue) => void
  }

type Drag = {
  id: number
  index: number
  start: number
  joined: boolean
  changed: boolean
}

function decimals(value: number) {
  const [base, exponent] = String(value).split('e')
  return Math.max(0, (base.split('.')[1]?.length ?? 0) - Number(exponent ?? 0))
}

export function RangeSlider({
  label, id, description, surface, name, form, size = 'default', disabled, fullWidth = true,
  min = 0, max = 100, step = 1, marks, showLimits, showValue = true, formatValue,
  value, defaultValue = [min, max], onValueChange, onValueCommit,
  'aria-describedby': describedBy, onKeyDown, onKeyUp, onBlur, ...native
}: RangeSliderProps) {
  const [local, setLocal] = useState(defaultValue)
  const drag = useRef<Drag | null>(null)
  const source = value ?? local
  const increment = step === 'any' || step > 0 ? step : 1
  // Anchor the grid at the global minimum even when the lower bound moves.
  function snap(n: number) {
    const clamped = Math.max(min, Math.min(n, max))
    if (increment === 'any' || max <= min) return clamped
    const precision = Math.min(100, Math.max(decimals(min), decimals(increment)))
    const count = Math.round((clamped - min) / increment)
    const at = (i: number) => Number((min + i * increment).toFixed(precision))
    const result = at(count)
    return result > max ? at(count - 1) : result
  }
  const low = snap(Math.min(...source))
  const high = snap(Math.max(...source))
  const initial = [snap(Math.min(...defaultValue)), snap(Math.max(...defaultValue))]
  const ratio = (n: number) => max > min ? (n - min) / (max - min) : 0
  const format = formatValue ?? String
  const events = { form, onKeyDown, onKeyUp, onBlur }
  const lower = useSliderInput(events, n => onValueCommit?.([n, high]), () => {
    if (value === undefined) setLocal(defaultValue)
  }, value === undefined ? low : undefined)
  const upper = useSliderInput(events, n => onValueCommit?.([low, n]), undefined, value === undefined ? high : undefined)
  const handles = [lower, upper]

  useLayoutEffect(() => {
    if (disabled) {
      drag.current = null
      for (const handle of [lower, upper]) {
        delete handle.input.current!.dataset.press
        delete handle.thumb.current!.dataset.bounce
      }
    }
  }, [disabled, lower, upper])

  function update(index: number, n: number) {
    const pair: RangeValue = index === 0 ? [Math.min(n, high), high] : [low, Math.max(n, low)]
    if (pair[0] === low && pair[1] === high) return
    if (value === undefined) setLocal(pair)
    onValueChange?.(pair)
    if (drag.current) drag.current.changed = true
  }

  function point(event: PointerEvent) {
    const box = event.currentTarget.getBoundingClientRect()
    const side = lower.input.current!.offsetWidth
    const x = event.clientX - box.left - side / 2
    const travel = Math.max(1, box.width - side)
    const distance = event.currentTarget.matches(':dir(rtl)') ? travel - x : x
    return { position: distance / travel, radius: side / 2 / travel }
  }

  function press(index: number) {
    const handle = handles[index]
    handle.finishKeys()
    delete handle.thumb.current!.dataset.bounce
    handle.input.current!.focus({ preventScroll: true })
    handle.input.current!.dataset.press = 'active'
  }

  function begin(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || drag.current || lower.input.current!.matches(':disabled')) return
    // Keep focus on the selected input instead of the non-focusable hit area.
    event.preventDefault()
    const { position, radius } = point(event)
    const index = position <= (ratio(low) + ratio(high)) / 2 ? 0 : 1
    const onDisk = Math.abs(position - ratio(index ? high : low)) <= radius
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { id: event.pointerId, index, start: position, joined: low === high && onDisk, changed: false }
    press(index)
    if (!onDisk) update(index, snap(min + position * (max - min)))
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const active = drag.current
    if (!active || active.id !== event.pointerId) return
    const { position } = point(event)
    if (active.joined) {
      if (position === active.start) return
      delete handles[active.index].input.current!.dataset.press
      active.index = position < active.start ? 0 : 1
      active.joined = false
      press(active.index)
    }
    handles[active.index].input.current!.dataset.press = 'dragging'
    update(active.index, snap(min + position * (max - min)))
  }

  function end(event: PointerEvent<HTMLDivElement>) {
    const active = drag.current
    if (!active || active.id !== event.pointerId) return
    drag.current = null
    const handle = handles[active.index]
    delete handle.input.current!.dataset.press
    if (event.type === 'pointerup' && !handle.input.current!.matches(':disabled')) {
      rebound(handle.thumb.current!)
      if (active.changed) onValueCommit?.([low, high])
    }
  }

  return <div className="loruni-slider range-slider" data-full={fullWidth || undefined}>
    <Field label={label} id={id} surface={surface} disabled={disabled}
      helperText={description} aria-describedby={describedBy}>
      {control => <SliderRow pair size={size} min={min} max={max} step={step} marks={marks} showLimits={showLimits}
        display={showValue ? format(low) + ' – ' + format(high) : undefined} format={format}>
        <div className="range-hit" onPointerDown={begin} onPointerMove={move}
          onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}>
          {handles.map(({ input, keys }, index) => {
            const n = index ? high : low
            return <input key={index} {...control} {...native} {...keys} ref={input} type="range"
              id={index ? control.id + '-max' : control.id} name={name} form={form}
              aria-label={label + (index ? ', massimo' : ', minimo')} aria-valuetext={formatValue?.(n)}
              min={index ? low : min} max={index ? max : high} step={increment}
              value={value === undefined ? undefined : n}
              defaultValue={value === undefined ? initial[index] : undefined}
              style={{ '--position': ratio(n) } as CSSProperties}
              onChange={event => update(index, event.currentTarget.valueAsNumber)} />
          })}
        </div>
        <span className="slider-track" aria-hidden="true">
          <span className="slider-fill elastic-fill"
            style={{ '--start': ratio(low), '--progress': ratio(high) - ratio(low) } as CSSProperties}>
            {handles.map(({ thumb }, i) => <span key={i} className="slider-thumb elastic-indicator" ref={thumb} />)}
          </span>
        </span>
      </SliderRow>}
    </Field>
  </div>
}
