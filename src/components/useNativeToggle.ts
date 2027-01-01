import { useEffectEvent, useImperativeHandle, useLayoutEffect, useState, type ComponentPropsWithRef, type RefObject } from 'react'
import type { ChoiceSize } from '../motion/elastic-choice'
import type { FieldProps } from './Field'

export type NativeToggleProps = Omit<ComponentPropsWithRef<'input'>,
  'type' | 'role' | 'size' | 'children' | 'aria-checked' | 'aria-invalid' | 'defaultValue' | 'dangerouslySetInnerHTML'> &
  Pick<FieldProps, 'label' | 'surface'> & {
    size?: ChoiceSize
    onCheckedChange?: (checked: boolean) => void
    description?: string
  }

// Native reset does not dispatch change. Read the final DOM value, or restore
// the owner's latest controlled value after its reset handler has run.
export function useNativeToggle(
  input: RefObject<HTMLInputElement | null>,
  { ref, checked, defaultChecked = false, form }: Pick<NativeToggleProps, 'ref' | 'checked' | 'defaultChecked' | 'form'>,
  afterReset?: (input: HTMLInputElement) => void,
) {
  useImperativeHandle(ref, () => input.current!, [input])
  const [local, setLocal] = useState(defaultChecked)
  const restore = useEffectEvent((field: HTMLInputElement) => {
    if (checked === undefined) setLocal(field.checked)
    else field.checked = checked
    afterReset?.(field)
  })
  useLayoutEffect(() => {
    const owner = input.current!.form
    function reset(event: Event) {
      queueMicrotask(() => {
        if (!event.defaultPrevented && input.current?.form === owner) restore(input.current)
      })
    }
    owner?.addEventListener('reset', reset)
    return () => owner?.removeEventListener('reset', reset)
  }, [input, form])
  return {
    selected: checked ?? local,
    native: { ref: input, form, checked, defaultChecked: checked === undefined ? defaultChecked : undefined },
    update: (next: boolean) => { if (checked === undefined) setLocal(next) },
  }
}
