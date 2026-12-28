import { useLayoutEffect, useRef, useState } from 'react'
import { Field } from './Field'
import { rebound, restartElastic } from './elastic-choice'
import { useNativeToggle, type NativeToggleProps } from './useNativeToggle'
import './Switch.css'

export type SwitchProps = Omit<NativeToggleProps, 'aria-busy'> & {
  labelPosition?: 'start' | 'end'
}

// A second activation can land after the last frame but before finished
// removes the attribute. Flush that stale rule so the next run starts.
function stillMoving(part: HTMLElement) {
  if (!part.hasAttribute('data-bounce')) return false
  if (part.getAnimations().some(a => a instanceof CSSAnimation)) return true
  delete part.dataset.bounce
  part.getAnimations()
  return false
}

export function Switch({
  label, labelPosition = 'end', size = 'default', id, surface, description, required, disabled,
  onChange, onCheckedChange, 'aria-describedby': describedBy, ...props
}: SwitchProps) {
  const input = useRef<HTMLInputElement>(null)
  const { native, selected, update } = useNativeToggle(input, props)
  const thumb = useRef<HTMLSpanElement>(null)
  const previous = useRef(selected)
  const [hover, setHover] = useState<MediaQueryList | null>(null)
  const center = () => setHover(null)
  const release = () => input.current?.removeAttribute('data-press')

  useLayoutEffect(() => {
    hover?.addEventListener('change', center)
    return () => hover?.removeEventListener('change', center)
  }, [hover])

  useLayoutEffect(() => {
    const disk = thumb.current!
    const track = disk.parentElement!
    if (input.current!.matches(':disabled')) {
      release()
      delete track.dataset.bounce
      delete disk.dataset.bounce
    } else if (previous.current !== selected) {
      // The input has already toggled. Sample an interrupted snap before
      // changing its endpoint, otherwise start at the previous resting side.
      const from = stillMoving(track)
        ? getComputedStyle(track).getPropertyValue('--switch-position')
        : String(Number(previous.current))
      track.style.setProperty('--switch-from', from)
      track.style.setProperty('--switch-end', String(Number(selected)))
      restartElastic(track, 'switch-snap')
    }
    previous.current = selected
  }, [input, selected, disabled])

  return <div className="loruni-switch elastic-choice" data-size={size} data-label-position={labelPosition}
    onPointerEnter={event => {
      if (event.pointerType !== 'mouse' || event.buttons || input.current!.matches(':disabled')) return
      const motion = matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)')
      if (motion.matches) setHover(motion)
    }}
    onPointerLeave={event => {
      center()
      if (event.pointerType === 'mouse') release()
    }}
    onKeyDown={event => {
      center()
      if (event.key === ' ' && !event.defaultPrevented) input.current!.dataset.press = 'keyboard'
    }}
    onKeyUp={event => { if (event.key === ' ') release() }}
    onBlur={() => { if (input.current?.dataset.press === 'keyboard') release() }}
    onPointerDown={event => {
      center()
      // Touch can defer :active until after the finger is lifted.
      if (!event.isPrimary || event.button !== 0 || event.defaultPrevented) return
      if (event.target instanceof Element && event.target.closest('label') && input.current!.matches(':enabled')) {
        input.current!.dataset.press = 'active'
      }
    }}
    onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}>
    <Field inline id={id} label={label} surface={surface} required={required} disabled={disabled}
      helperText={description} aria-describedby={describedBy}>
      {control => <span className="switch-track elastic-frame" data-anticipate={hover ? '' : undefined}>
        <input {...props} {...control} {...native} type="checkbox" role="switch" onChange={event => {
          const next = event.currentTarget.checked
          const disk = thumb.current!
          stillMoving(disk)
          rebound(disk)
          update(next)
          onChange?.(event)
          onCheckedChange?.(next)
        }} />
        <span ref={thumb} className="switch-thumb elastic-indicator" aria-hidden="true"><span /></span>
      </span>}
    </Field>
  </div>
}
