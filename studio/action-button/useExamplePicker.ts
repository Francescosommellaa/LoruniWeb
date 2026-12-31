import { useId, useRef, useState, type FocusEvent, type KeyboardEvent } from 'react'
import type { PickerPanelProps } from '../../src/components/PickerField'
import '../../src/components/Picker.css'

export function useExamplePicker(label: string, initial: string) {
  const id = useId()
  const input = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState(initial)
  const [draft, setDraft] = useState<string>()

  function toggle(next: boolean) {
    setOpen(next)
    setDraft(undefined)
  }

  function close() {
    input.current?.focus({ preventScroll: true })
    toggle(false)
  }

  const panel: PickerPanelProps = {
    id, input, label, open, selected, text: draft ?? selected, empty: false,
    preview: setDraft, close: () => toggle(false),
    choose(value) { setSelected(value); close() },
  }
  const trigger = { ref: input, 'aria-controls': id, expanded: open, onExpandedChange: toggle }
  const bar = {
    onBlur(event: FocusEvent) {
      if (!event.currentTarget.contains(event.relatedTarget)) toggle(false)
    },
    onKeyDown(event: KeyboardEvent) {
      if (open && event.key === 'Escape') {
        event.preventDefault()
        close()
      }
    },
  }
  return { bar, trigger, panel }
}
