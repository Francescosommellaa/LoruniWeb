import { motionMedia } from '../motion/runtime'
import { useContext, useId, useLayoutEffect, useRef, useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import { FieldsetDisabled } from './control-contract'
import { rebound, type ChoiceSize } from '../motion/elastic-choice'
import { snapSwitch, stillMoving } from '../motion/switch-motion'
import { ControlHint } from './ControlHint'
import './ChoiceSwitch.css'

type Option<T> = { value: T, label: string, Icon: LucideIcon, disabled?: boolean }

export type ChoiceSwitchProps<T extends string> = {
  'aria-label': string
  options: readonly [Option<T>, Option<T>, Option<T>]
  value: NoInfer<T>
  onValueChange: (value: T) => void
  size?: ChoiceSize
  surface?: 'light' | 'dark'
  disabled?: boolean
}

export function ChoiceSwitch<T extends string>({
  'aria-label': title, options, value, onValueChange, size = 'default', surface = 'light', disabled,
}: ChoiceSwitchProps<T>) {
  const name = useId()
  const locked = useContext(FieldsetDisabled) || disabled || options.every(option => option.disabled)
  const thumb = useRef<HTMLSpanElement>(null)
  const position = options.findIndex(option => option.value === value) / 2
  const previous = useRef(position)
  const release = () => thumb.current?.removeAttribute('data-press')
  const [hover, setHover] = useState<MediaQueryList | null>(null)
  const center = () => setHover(null)

  useLayoutEffect(() => {
    hover?.addEventListener('change', center)
    return () => hover?.removeEventListener('change', center)
  }, [hover])

  useLayoutEffect(() => {
    const disk = thumb.current!
    if (locked) {
      release()
      delete disk.dataset.bounce
      delete disk.parentElement!.dataset.bounce
      previous.current = position
      return
    }
    if (previous.current === position) return
    stillMoving(disk)
    rebound(disk)
    snapSwitch(disk.parentElement!, previous.current, position)
    previous.current = position
  }, [position, locked])

  return <div className="loruni-switch elastic-choice choice-switch" data-size={size}>
    <div className="switch-track motion-snap" role="radiogroup" aria-label={title} aria-disabled={locked || undefined} data-surface={surface}
      data-anticipate={hover && !locked ? '' : undefined}
      onPointerLeave={event => { if (event.pointerType === 'mouse') release() }}
      onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}
      onKeyDown={event => {
        center()
        if (event.key === ' ') thumb.current!.dataset.press = 'keyboard'
      }}
      onKeyUp={release} onBlur={() => { if (thumb.current?.dataset.press === 'keyboard') release() }}>
      <span ref={thumb} className="switch-thumb elastic-indicator" aria-hidden="true" />
      {options.map(({ value: option, label, Icon, disabled: unavailable }) =>
        <ControlHint key={option}><label title={label} aria-disabled={locked || unavailable || undefined}
          onPointerDown={event => {
            center()
            if (!locked && !unavailable && event.isPrimary && event.button === 0) {
              thumb.current!.dataset.press = 'active'
            }
          }}
          onPointerEnter={event => {
            if (locked || unavailable || event.pointerType !== 'mouse' || event.buttons) return
            const motion = matchMedia(motionMedia.hoverVisual)
            if (motion.matches) setHover(motion)
          }}
          onPointerLeave={center}>
          <input type="radio" name={name} value={option} aria-label={label} autoComplete="off"
            disabled={locked || unavailable} checked={value === option} onChange={() => onValueChange(option)} />
          <Icon aria-hidden="true" />
        </label></ControlHint>)}
    </div>
  </div>
}
