import { useId, useLayoutEffect, useRef, useState } from 'react'
import { Monitor, MoonStar, Sun } from 'lucide-react'
import { rebound } from './elastic-choice'
import { snapSwitch, stillMoving } from './switch-motion'
import './Switch.css'
import './ThemeSwitch.css'

const themes = [
  { value: 'system', label: 'Sistema', Icon: Monitor },
  { value: 'light', label: 'Chiaro', Icon: Sun },
  { value: 'dark', label: 'Scuro', Icon: MoonStar },
] as const

type Theme = typeof themes[number]['value']
type ThemeSwitchProps = {
  surface: 'light' | 'dark'
  value: Theme
  onChange: (value: Theme) => void
}

export function ThemeSwitch({ surface, value, onChange }: ThemeSwitchProps) {
  const name = useId()
  const thumb = useRef<HTMLSpanElement>(null)
  const position = themes.findIndex(theme => theme.value === value) / 2
  const previous = useRef(position)
  const release = () => thumb.current?.removeAttribute('data-press')
  const [hover, setHover] = useState<MediaQueryList | null>(null)
  const center = () => setHover(null)

  useLayoutEffect(() => {
    hover?.addEventListener('change', center)
    return () => hover?.removeEventListener('change', center)
  }, [hover])

  useLayoutEffect(() => {
    if (previous.current === position) return
    const disk = thumb.current!
    stillMoving(disk)
    rebound(disk)
    snapSwitch(disk.parentElement!, previous.current, position)
    previous.current = position
  }, [position])

  return <div className="loruni-switch elastic-choice theme-switch" data-size="large">
    <div className="switch-track" role="radiogroup" aria-label="Tema" data-surface={surface}
      data-anticipate={hover ? '' : undefined}
      onPointerDown={event => {
        center()
        if (event.isPrimary && event.button === 0) thumb.current!.dataset.press = 'active'
      }}
      onPointerLeave={event => { if (event.pointerType === 'mouse') release() }}
      onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}
      onKeyDown={event => {
        center()
        if (event.key === ' ') thumb.current!.dataset.press = 'keyboard'
      }}
      onKeyUp={release} onBlur={() => { if (thumb.current?.dataset.press === 'keyboard') release() }}>
      <span ref={thumb} className="switch-thumb elastic-indicator" aria-hidden="true" />
      {themes.map(({ value: option, label, Icon }) =>
        <label key={option} title={label}
          onPointerEnter={event => {
            if (event.pointerType !== 'mouse' || event.buttons) return
            const motion = matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference) and (forced-colors: none)')
            if (motion.matches) setHover(motion)
          }}
          onPointerLeave={center}>
          <input type="radio" name={name} value={option} aria-label={label} autoComplete="off"
            checked={value === option} onChange={() => onChange(option)} />
          <Icon aria-hidden="true" />
        </label>)}
    </div>
  </div>
}
