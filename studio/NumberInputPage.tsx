import { NumberInput } from '../src/components/NumberInput'

export function NumberInputSample({ surface = 'light', disabled = true }: { surface?: 'light' | 'dark', disabled?: boolean }) {
  return <>
    <NumberInput surface={surface} label="Dose" defaultValue={25} suffix="ml" disabled={disabled} />
    <NumberInput surface={surface} label="Porzioni" mode="contatore" defaultValue={2} disabled={disabled} />
  </>
}
