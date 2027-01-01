import { motionMedia } from '../motion/runtime'
import { useLayoutEffect, useRef, useState } from 'react'
import { ChoiceSwitch, type ChoiceSwitchProps } from './ChoiceSwitch'
import { Field } from './Field'
import { rebound } from '../motion/elastic-choice'
import { snapSwitch, stillMoving } from '../motion/switch-motion'
import { useNativeToggle, type NativeToggleProps } from './useNativeToggle'
import './Switch.css'

type BinarySwitchProps = Omit<NativeToggleProps, 'aria-busy' | 'label'> & (
  | { label?: never, 'aria-label': string, labelPosition?: never }
  | { label: string, labelPosition?: 'start' | 'end' }
)

export type SwitchProps<T extends string = string> = BinarySwitchProps | ChoiceSwitchProps<T>

export function Switch<T extends string>(props: SwitchProps<T>) {
  return 'options' in props ? <ChoiceSwitch {...props} /> : <BinarySwitch {...props} />
}

function BinarySwitch(options: BinarySwitchProps) {
  const {
    label, labelPosition = 'end', size = 'default', id, surface, description, required, disabled,
    onChange, onCheckedChange, 'aria-describedby': describedBy, ...props
  } = options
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
      snapSwitch(track, Number(previous.current), Number(selected))
    }
    previous.current = selected
  }, [input, selected, disabled])

  return <div className="loruni-switch elastic-choice" data-size={size} data-label-position={label === undefined ? 'none' : labelPosition}
    onPointerEnter={event => {
      if (event.pointerType !== 'mouse' || event.buttons || input.current!.matches(':disabled')) return
      const motion = matchMedia(motionMedia.hover)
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
    <Field inline id={id} label={label ?? ''} surface={surface} required={required} disabled={disabled}
      helperText={description} aria-describedby={describedBy}>
      {control => <span className="switch-track elastic-frame motion-snap" data-anticipate={hover ? '' : undefined}>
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
