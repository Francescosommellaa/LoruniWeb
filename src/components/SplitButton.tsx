import { useRef, type ReactElement } from 'react'
import { Button, type ButtonSize } from './Button'
import { ActionButton } from './ActionButton'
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
  size = 'medium', variant = 'secondary', disabled, icon, iconOnly,
}: SplitButtonProps) {
  const anchor = useRef<HTMLDivElement>(null)
  const commands = [{ label, onSelect }, ...items]
  if (!menuButtonLabel.trim() || commands.some(item => !item.label.trim()) ||
      new Set(commands.map(item => item.label.trim())).size !== commands.length) {
    throw Error('SplitButton richiede un nome per il menu e azioni con nomi distinti')
  }
  if (!items.length || items.length > 4) throw Error('SplitButton richiede da una a quattro alternative')

  const { control, panel } = useActionMenu({
    anchor, items: commands, 'aria-label': menuButtonLabel, disabled, alignEnd: menuAlignment === 'bottom-end',
  })
  const shared = { size, variant, disabled }
  return <>
    <div className="split-button" ref={anchor}>
      {iconOnly
        ? <ActionButton {...shared} action="command" onAction={onSelect} icon={icon} aria-label={label} />
        : <Button {...shared} onClick={onSelect} prefixIcon={icon}>{label}</Button>}
      <ActionButton {...shared} action="chevron" direction="down" menu={control} aria-label={menuButtonLabel} />
    </div>
    {panel}
  </>
}
