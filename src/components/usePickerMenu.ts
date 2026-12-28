import { useLayoutEffect, useRef } from 'react'
import type { PickerPanelProps } from './PickerField'
import { positionSelect, prepareSelect, revealOption } from './select-position'

export function usePickerMenu({ open, input, id, close }: PickerPanelProps) {
  const menu = useRef<HTMLDivElement>(null)
  const focusGrid = useRef(false)
  useLayoutEffect(() => {
    const popup = menu.current
    if (!popup) return
    if (!open) {
      if (popup.matches(':popover-open')) popup.hidePopover()
      return
    }
    const field = input.current!
    prepareSelect(field, popup)
    popup.showPopover()
    focusGrid.current = true
    return positionSelect(field, popup)
  }, [open, input])

  useLayoutEffect(() => {
    if (!open || !focusGrid.current) return
    focusGrid.current = false
    const popup = menu.current!
    const target = popup.querySelector<HTMLButtonElement>('[role="gridcell"] button[tabindex="0"]')
      ?? popup.querySelector<HTMLButtonElement>('[data-picker-fallback]')!
    target.focus({ preventScroll: true })
    revealOption(popup, target.id)
  })

  return {
    menu,
    requestGridFocus(focus = true) { focusGrid.current = focus },
    dialog: {
      id, ref: menu, role: 'dialog', popover: 'manual' as const, inert: !open, 'aria-hidden': !open,
      onPointerDown(event: React.PointerEvent) {
        if (!(event.target as Element).closest('button:enabled')) event.preventDefault()
      },
      onBeforeToggle(event: React.ToggleEvent) {
        if (event.newState === 'closed' && open) close()
      },
    },
  }
}
