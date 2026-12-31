import { Checkbox } from './Checkbox'
import { RadioButton, RadioGroup } from './RadioButton'
import './Choicebox.css'

export type ChoiceboxOption = {
  value: string
  label: string
  description: string
  disabled?: boolean
}

type Selection<T> = {
  value?: T
  defaultValue?: T
  onValueChange?: (value: T) => void
}

export type ChoiceboxProps = {
  label: string
  options: readonly ChoiceboxOption[]
  surface?: 'light' | 'dark'
  name?: string
  disabled?: boolean
} & (
  | ({ multiple?: false } & Selection<string>)
  | ({ multiple: true } & Selection<string[]>)
)

export function Choicebox(props: ChoiceboxProps) {
  const { label, options, surface = 'light', name, disabled } = props
  if (!props.multiple) {
    return <RadioGroup className="loruni-choicebox" label={label} surface={surface} name={name}
      orientation="horizontal" disabled={disabled} value={props.value}
      defaultValue={props.defaultValue} onValueChange={props.onValueChange}>
      {options.map(option => <RadioButton key={option.value} {...option} />)}
    </RadioGroup>
  }

  return <fieldset className="loruni-choicebox loruni-field" data-surface={surface} disabled={disabled}
    onChange={event => {
      const group = event.currentTarget
      props.onValueChange?.(Array.from(group.querySelectorAll<HTMLInputElement>('input:checked'), el => el.value))
    }}>
    <legend>{label}</legend>
    <div className="choicebox-options">
      {options.map(option => <Checkbox key={option.value} {...option} surface={surface} name={name}
        disabled={disabled || option.disabled} checked={props.value?.includes(option.value)}
        defaultChecked={props.defaultValue?.includes(option.value)} />)}
    </div>
  </fieldset>
}
