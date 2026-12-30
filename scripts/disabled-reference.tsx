import { createRoot } from 'react-dom/client'
import { useState } from 'react'
import { Checkbox } from '../src/components/Checkbox'
import { Choicebox } from '../src/components/Choicebox'
import { DestructiveConfirmationInput } from '../src/components/DestructiveConfirmationInput'
import { Esempio as ConfirmationDisabled } from '../studio/destructive-confirmation-input/Disabilitato'
import { Esempio as InputSample } from '../studio/input/Disabilitato'
import { Campione as TextareaSample } from '../studio/textarea/Disabilitato'
import { NumberInputSample } from '../studio/NumberInputPage'
import { Campione as SelectSample } from '../studio/select/Disabilitato'
import { Campione as ComboboxSample } from '../studio/combobox/Disabilitato'
import { Campione as MultiSelectSample } from '../studio/multiselect/Disabilitato'
import { Campione as DatePickerSample } from '../studio/date-picker/Disabilitato'
import { Campione as TimePickerSample } from '../studio/time-picker/Disabilitato'
import { Campione as CheckboxSample } from '../studio/checkbox/Disabilitato'
import { Campione as RadioButtonSample } from '../studio/radio-button/Disabilitato'
import { Campione as SliderSample } from '../studio/slider/Disabilitato'
import { Campione as RangeSliderSample } from '../studio/range-slider/Disabilitato'
import { Campione as FileUploadSample } from '../studio/file-upload/Disabilitato'

// Exercise the original mixed and editable groups away from the public examples.
const note = [
  { value: 'agrumi', label: 'Agrumi', description: 'Scorza di limone e pompelmo rosa.' },
  { value: 'erbe', label: 'Erbe', description: 'Salvia, basilico e menta fresca.' },
  { value: 'spezie', label: 'Spezie', description: 'Pepe nero e cardamomo.', disabled: true },
]
const profili = [
  { value: 'fresco', label: 'Fresco', description: 'Lime e menta, con un finale leggero.' },
  { value: 'intenso', label: 'Intenso', description: 'Cacao e caffè, con un finale amaro.' },
]

const surface = document.documentElement.dataset.surface === 'dark' ? 'dark' : 'light'

export function EditableChoices() {
  const [modifica, consentiModifica] = useState(false)
  return <>
    <Choicebox multiple surface={surface} label="Note aromatiche"
      options={note} defaultValue={['agrumi']} />
    <Checkbox surface={surface} label="Modifica il profilo"
      checked={modifica} onCheckedChange={consentiModifica} />
    <Choicebox surface={surface} label="Profilo del cocktail"
      options={profili} defaultValue="fresco" disabled={!modifica} />
  </>
}

function ConfirmationPair() {
  const [value, setValue] = useState('Al')
  return <section data-field="destructive-confirmation-input">
    <DestructiveConfirmationInput surface={surface} verificationPhrase="Alba"
      value={value} onChange={event => setValue(event.currentTarget.value)} />
    <ConfirmationDisabled surface={surface} />
    <button type="button">Successivo</button>
  </section>
}

const fields = {
  'textarea': TextareaSample,
  'number-input': NumberInputSample,
  'select': SelectSample,
  'combobox': ComboboxSample,
  'multiselect': MultiSelectSample,
  'date-picker': DatePickerSample,
  'time-picker': TimePickerSample,
  'checkbox': CheckboxSample,
  'radio-button': RadioButtonSample,
  'slider': SliderSample,
  'range-slider': RangeSliderSample,
  'file-upload': FileUploadSample,
}

createRoot(document.getElementById('root')!).render(
  <div className="studio-shell">
    <main>
      <article className="components input-page">
        <div className="component-documentation input-guide">
          <div className="example-frame">
            <div className="example-row">
              <div data-example="available" data-field="text-input">
                <InputSample surface={surface} disabled={false} />
              </div>
            </div>
          </div>
        </div>
        {Object.entries(fields).map(([name, Sample]) =>
          <div className="disabled-pair" data-surface={surface} key={name}>
            <div data-example="available" data-field={name}>
              <Sample surface={surface} disabled={false} />
            </div>
          </div>)}
        <section className="example-row"><EditableChoices /></section>
        <ConfirmationPair />
      </article>
    </main>
  </div>,
)
