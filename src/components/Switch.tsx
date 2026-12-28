import { useLayoutEffect, useRef } from 'react'
import { Field } from './Field'
import { restartElastic } from './elastic-choice'
import { useNativeToggle, type NativeToggleProps } from './useNativeToggle'
import './Switch.css'

export type SwitchProps = Omit<NativeToggleProps, 'aria-busy'> & {
  labelPosition?: 'start' | 'end'
}

export function Switch({
  label, labelPosition = 'end', size = 'default', id, surface, description, required, disabled,
  onChange, onCheckedChange, 'aria-describedby': describedBy, ...props
}: SwitchProps) {
  const input = useRef<HTMLInputElement>(null)
  const { native, selected, update } = useNativeToggle(input, props)
  const thumb = useRef<HTMLSpanElement>(null)
  const previous = useRef(selected)

  useLayoutEffect(() => {
    const disk = thumb.current!
    if (input.current!.matches(':disabled')) {
      delete disk.dataset.bounce
    } else if (previous.current !== selected) {
      // The input has already toggled. Sample an interrupted snap before
      // changing its endpoint, otherwise start at the previous resting side.
      const from = disk.hasAttribute('data-bounce')
        ? getComputedStyle(disk).getPropertyValue('--switch-position')
        : String(Number(previous.current))
      disk.style.setProperty('--switch-from', from)
      disk.style.setProperty('--switch-end', String(Number(selected)))
      restartElastic(disk, 'switch-snap')
    }
    previous.current = selected
  }, [input, selected, disabled])

  return <div className="loruni-switch elastic-choice" data-size={size} data-label-position={labelPosition}>
    <Field inline id={id} label={label} surface={surface} required={required} disabled={disabled}
      helperText={description} aria-describedby={describedBy}>
      {control => <span className="switch-track elastic-indicator">
        <input {...props} {...control} {...native} type="checkbox" role="switch" onChange={event => {
          const next = event.currentTarget.checked
          update(next)
          onChange?.(event)
          onCheckedChange?.(next)
        }} />
        <span ref={thumb} className="switch-thumb" aria-hidden="true"><span /></span>
      </span>}
    </Field>
  </div>
}
