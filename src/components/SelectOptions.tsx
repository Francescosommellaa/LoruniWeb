import type { ReactElement, ReactNode } from 'react'
import { Plus } from 'lucide-react'
import { Shaker } from './Shaker'
import { Exploration } from '../motion/Exploration'

export type SelectOption = {
  value: string
  label: string
  icon?: ReactElement
  disabled?: boolean
}
export type SelectGroup = { label: string, options: readonly SelectOption[] }

export function SelectItems({ activeId, open, children }: {
  activeId?: string
  open: boolean
  children: ReactNode
}) {
  return <div className="select-items select-options">
    <Exploration options open={open} activeId={activeId} />
    {children}
  </div>
}

export function SelectIcon({ icon, busy, editable }: {
  icon?: ReactElement
  busy?: boolean
  editable?: boolean
}) {
  if (!busy && !icon) return null
  return <span className={editable ? 'text-input-start' : undefined} aria-hidden="true">
    {busy ? <Shaker decorative /> : icon}
  </span>
}

export function SelectOptions({ options, selected, active, ids, choose, message, renderLabel }: {
  options: readonly (SelectOption | SelectGroup)[]
  selected?: SelectOption | ReadonlySet<string>
  active?: SelectOption
  ids: Map<SelectOption, string>
  choose: (value: string) => void
  message: string
  renderLabel?: (label: string) => ReactNode
}) {
  const multiple = selected && !('value' in selected)
  function option(item: SelectOption) {
    const checked = multiple ? selected.has(item.value) : selected?.value === item.value
    return <div key={item.value} id={ids.get(item)} role="option" aria-selected={checked}
      aria-label={renderLabel ? item.label : undefined}
      aria-disabled={item.disabled || undefined} data-current={active === item || undefined}
      onClick={() => { if (!item.disabled) choose(item.value) }}>
      {item.icon && <span aria-hidden="true">{item.icon}</span>}
      <span className="select-label">{renderLabel ? renderLabel(item.label) : item.label}</span>
      {multiple && <Plus className="multiselect-sign" aria-hidden="true" />}
    </div>
  }

  return message ? <div className="floating-caption" aria-hidden="true">{message}</div> :
    options.map(item => 'options' in item ?
      <div key={item.label} role="group" aria-label={item.label}>
        <div className="floating-caption" aria-hidden="true">{item.label}</div>
        {item.options.map(option)}
      </div> : option(item))
}
