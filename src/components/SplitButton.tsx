import { useRef, type ReactElement } from 'react'
import { Button, type ButtonSize } from './Button'
import { Chevron } from './Chevron'
import { useChevron } from './use-chevron'
import { useActionMenu, type Command } from './useActionMenu'
import './SplitButton.css'

export type SplitButtonProps = {
  label: string
  onSelect: () => void
  items: readonly Command[]
  menuButtonLabel: string
  menuAlignment?: 'bottom-start' | 'bottom-end'
  size?: ButtonSize
  variant?: 'primary' | 'secondary'
  disabled?: boolean
} & ({ icon?: ReactElement, iconOnly?: false } | { icon: ReactElement, iconOnly: true })

export function SplitButton({
  label, onSelect, items, menuButtonLabel, menuAlignment = 'bottom-start',
  size = 'medium', variant = 'primary', disabled, icon, iconOnly,
}: SplitButtonProps) {
  const anchor = useRef<HTMLDivElement>(null)
  const commands = [{ label, onSelect }, ...items]
  if (!menuButtonLabel.trim() || commands.some(item => !item.label.trim()) ||
      new Set(commands.map(item => item.label.trim())).size !== commands.length) {
    throw Error('SplitButton richiede un nome per il menu e azioni con nomi distinti')
  }
  if (!items.length || items.length > 4) throw Error('SplitButton richiede da una a quattro alternative')

  const { control, panel, open } = useActionMenu({
    anchor, items: commands, 'aria-label': menuButtonLabel, disabled, alignEnd: menuAlignment === 'bottom-end',
  })
  const gesture = useChevron(open, disabled)
  const shared = { size, variant, disabled }
  return <>
    <div className="split-button" ref={anchor}>
      {iconOnly
        ? <Button {...shared} onClick={onSelect} icon={icon} iconPosition="only" aria-label={label} />
        : <Button {...shared} onClick={onSelect} prefixIcon={icon}>{label}</Button>}
      <Button {...shared} {...gesture} {...control}
        onKeyDown={event => {
          gesture.onKeyDown()
          control.onKeyDown?.(event)
        }}
        aria-label={menuButtonLabel} data-chevron="down"
        icon={<Chevron direction="down" />} iconPosition="only" />
    </div>
    {panel}
  </>
}
