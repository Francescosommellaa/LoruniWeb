import {
  useId, useImperativeHandle, useLayoutEffect, useRef, useState,
  type ComponentPropsWithRef, type KeyboardEvent, type ReactElement,
} from 'react'
import { ChevronDown } from 'lucide-react'
import { ActionButton } from './ActionButton'
import { SelectIcon, SelectItems, SelectOptions, type SelectOption, type SelectGroup } from './SelectOptions'
import { prepareSelection } from '../motion/selection'
import { Field, type FieldProps } from './Field'
import { positionSelect, prepareSelect, revealOption } from './select-position'
import '../styles/floating-menu.css'
import './Brace.css'
import './Select.css'

export type { SelectOption, SelectGroup } from './SelectOptions'
export { NestedSelect, type NestedSelectGroup, type NestedSelectProps } from './NestedSelect'
export type SelectProps = Omit<FieldProps, 'children' | 'validation' | 'helperText'> &
  Pick<ComponentPropsWithRef<'button'>, 'ref' | 'form' | 'name' | 'autoFocus' | 'onFocus' | 'onBlur'> & {
    value?: string
    defaultValue?: string
    onValueChange?: (value: string) => void
    options: readonly (SelectOption | SelectGroup)[]
    placeholder?: string
    size?: 'compact' | 'default' | 'touch' | 'large'
    icon?: ReactElement
    fullWidth?: boolean
    invalid?: boolean
    clearable?: boolean
    description?: string
    errorMessage?: string
    loading?: boolean
    emptyMessage?: string
    autoComplete?: string
  }

type TriggerProps = Pick<ComponentPropsWithRef<'button'>,
  'id' | 'ref' | 'form' | 'disabled' | 'autoFocus' | 'popoverTarget' | 'onFocus' | 'onBlur' |
  'onKeyDown' | 'onClick' | 'aria-controls' | 'aria-expanded' | 'aria-haspopup' |
  'aria-activedescendant' | 'aria-required' | 'aria-invalid' | 'aria-describedby'> & {
  icon?: ReactElement
  indicator: ReactElement
  selectedLabel?: string
  placeholder?: string
  busy?: boolean
}

export function SelectTrigger({ icon, indicator, selectedLabel, placeholder, busy, ...control }: TriggerProps) {
  return <button {...control} type="button" className="select-trigger" role="combobox" aria-busy={busy || undefined}>
    <SelectIcon icon={icon} busy={busy} />
    <span className="select-value" data-placeholder={selectedLabel === undefined || undefined}>
      {selectedLabel ?? placeholder}
    </span>
    {indicator}
  </button>
}

export function Select({
  id, label, surface, disabled: unavailable, required, description, invalid, errorMessage, 'aria-describedby': describedBy,
  value, defaultValue = '', onValueChange, options, placeholder = 'Seleziona', size = 'touch',
  icon, fullWidth = true, clearable, loading, emptyMessage = 'Nessuna opzione disponibile.',
  ref, form, name, autoComplete, onBlur, ...button
}: SelectProps) {
  const disabled = unavailable || loading
  const trigger = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const native = useRef<HTMLSelectElement>(null)
  useImperativeHandle(ref, () => trigger.current!, [])
  const listId = useId()
  const [local, setLocal] = useState(defaultValue)
  const [missing, setMissing] = useState(false)
  const [open, setOpen] = useState(false)
  const [cursor, setCursor] = useState<string>()
  const items = options.flatMap(item => 'options' in item ? item.options : [item])
  const enabled = items.filter(item => !item.disabled && item.value)
  const selected = enabled.find(item => item.value === (value ?? local))
  const active = open && !loading ? enabled.find(item => item.value === cursor) : undefined
  const ids = new Map(items.map((item, index) => [item, listId + '-' + index]))
  const selectedId = selected && ids.get(selected)
  const activeId = active && ids.get(active)
  const message = loading ? 'Caricamento in corso…' : !items.length ? emptyMessage : ''
  const error = invalid || (required && missing && !selected)
  const feedback = errorMessage || (invalid ? 'Scelta non valida.' : 'Scegli un’opzione.')

  useLayoutEffect(() => {
    const field = native.current!
    field.setCustomValidity(invalid ? feedback : '')
    const owner = field.form
    function reset(event: Event) {
      queueMicrotask(() => {
        if (event.defaultPrevented) return
        setMissing(false)
        setLocal(defaultValue)
        field.value = value ?? defaultValue
        menu.current?.hidePopover()
      })
    }
    owner?.addEventListener('reset', reset)
    return () => owner?.removeEventListener('reset', reset)
  }, [defaultValue, value, form, invalid, feedback])

  useLayoutEffect(() => {
    if (!open) return
    if (disabled) return menu.current!.hidePopover()
    return positionSelect(trigger.current!, menu.current!)
  }, [open, disabled, message, options])

  useLayoutEffect(() => {
    if (!open) return
    revealOption(menu.current!, activeId ?? selectedId)
  }, [open, activeId, selectedId])

  function choose(next: string) {
    if (disabled || trigger.current!.matches(':disabled')) return
    const item = enabled.find(option => option.value === next)
    if (next && !item) return
    if (item) prepareSelection(ids.get(item))
    menu.current!.hidePopover()
    trigger.current!.focus({ preventScroll: true })
    setMissing(false)
    if (value === undefined) setLocal(next)
    if (next !== (selected?.value ?? '')) onValueChange?.(next)
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>) {
    const { key } = event
    if (event.ctrlKey || event.metaKey || event.nativeEvent.isComposing) return
    if (key === 'Escape' || key === 'Tab') {
      if (open) menu.current!.hidePopover()
      return
    }
    const current = active ?? selected
    const index = current ? enabled.indexOf(current) : -1
    let next: SelectOption | undefined
    switch (key) {
      case 'Enter':
      case ' ':
        event.preventDefault()
        if (event.repeat) return
        if (!open) {
          event.currentTarget.click()
          setCursor((selected ?? enabled[0])?.value)
        } else if (current && !loading) choose(current.value)
        else menu.current!.hidePopover()
        return
      case 'Home': next = enabled[0]; break
      case 'End': next = enabled.at(-1); break
      case 'ArrowDown': next = !open && selected ? selected : enabled[Math.min(index + 1, enabled.length - 1)]; break
      case 'ArrowUp': next = !open && selected ? selected : index < 0 ? enabled.at(-1) : enabled[Math.max(index - 1, 0)]; break
      default: {
        if (key.length !== 1 || event.altKey) return
        const ordered = [...enabled.slice(index + 1), ...enabled.slice(0, index + 1)]
        next = ordered.find(item => item.label.toLocaleLowerCase().startsWith(key.toLocaleLowerCase()))
        if (!next) return
      }
    }
    event.preventDefault()
    if (!open) event.currentTarget.click()
    if (!loading) setCursor(next?.value)
  }

  return <Field {...{ id, label, surface, disabled, required }} helperText={description}
    aria-describedby={describedBy} validation={error ? { state: 'error', message: feedback }
      : required || invalid !== undefined || errorMessage ? { state: 'neutral' } : undefined}>
    {control => <div className="loruni-select floating-toggle" data-full={fullWidth || undefined}
      data-control-height={size}>
      <SelectTrigger {...button} id={control.id} ref={trigger} form={form} disabled={disabled}
        icon={icon} indicator={<ChevronDown className="floating-chevron" aria-hidden="true" />}
        selectedLabel={selected?.label} placeholder={loading ? 'Caricamento…' : placeholder}
        popoverTarget={listId} aria-controls={listId}
        aria-expanded={open} aria-haspopup="listbox" aria-activedescendant={activeId}
        aria-required={required} aria-invalid={control['aria-invalid']} busy={loading}
        aria-describedby={[control['aria-describedby'], message && listId + '-info'].filter(Boolean).join(' ') || undefined}
        onKeyDown={navigate} onClick={event => event.currentTarget.focus({ preventScroll: true })}
        onBlur={event => {
          if (!menu.current?.contains(event.relatedTarget)) menu.current?.hidePopover()
          onBlur?.(event)
        }} />
      {clearable && selected && !disabled &&
        <ActionButton action="remove" embedded className="select-clear" aria-label={'Cancella ' + label}
          onRemove={() => choose('')} />}
      <div ref={menu} id={listId} className="select-menu floating-menu brace" popover="auto"
        role="listbox" aria-label={label} aria-busy={loading || undefined} inert={!open} aria-hidden={!open}
        onMouseDown={event => event.preventDefault()}
        onBeforeToggle={event => {
          if (event.newState === 'open') prepareSelect(trigger.current!, event.currentTarget)
          setOpen(event.newState === 'open')
          setCursor(undefined)
        }}>
        <SelectItems open={open} activeId={activeId}>
          <SelectOptions {...{ options, selected, active, ids, choose, message }} />
        </SelectItems>
      </div>
      <span className="select-info" role="status" id={listId + '-info'}>{message}</span>
      <select hidden ref={native} {...{ name, form, disabled: unavailable, required, autoComplete }}
        value={selected?.value ?? ''} onChange={event => choose(event.target.value)}
        onInvalid={event => {
          event.preventDefault()
          setMissing(event.currentTarget.validity.valueMissing)
          trigger.current?.focus()
        }}>
        <option value="" />
        {items.map(item => <option key={item.value} disabled={item.disabled} value={item.value}>{item.label}</option>)}
      </select>
    </div>}
  </Field>
}
