import { useId } from 'react'
import { Label } from '../../src/components/Label'
import '../../src/components/Field.css'
import '../../src/components/TextInput.css'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const id = useId()
  return (
    <div className="loruni-field" data-surface={surface}>
      <div className="field-label">
        <Label htmlFor={id}>Nome del cocktail</Label>
      </div>
      <div className="text-input">
        <input id={id} type="text" placeholder="Es. Luna" autoComplete="off" />
      </div>
    </div>
  )
}
