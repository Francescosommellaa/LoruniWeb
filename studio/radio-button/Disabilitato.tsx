import { RadioButton, RadioGroup } from '../../src/components/RadioButton'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <>
    <RadioGroup surface={surface} label="Guarnizione" size="large" disabled defaultValue="lime">
      <RadioButton value="lime" label="Lime" />
      <RadioButton value="arancia" label="Scorza di arancia essiccata con un rametto di rosmarino" />
    </RadioGroup>
    <div data-example="disabled"><Campione surface={surface} /></div>
  </>
}

export function Campione({ surface = 'light', disabled = true }: { surface?: 'light' | 'dark', disabled?: boolean }) {
  return <RadioGroup surface={surface} disabled={disabled} label="Servizio" defaultValue="tavolo">
    <RadioButton value="tavolo" label="Al tavolo" />
    <RadioButton value="banco" label="Al banco" />
  </RadioGroup>
}
