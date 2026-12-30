import { useState } from 'react'
import { BadgeCheck, ConciergeBell, UserRound, Users } from 'lucide-react'
import { choices } from '../drink-options'
import { Button } from '../../src/components/Button'
import { Select } from '../../src/components/Select'

const roles = [
  { label: 'Servizio', options: [
    { label: 'Barista', value: 'barista', icon: <UserRound /> },
    { label: 'Responsabile', value: 'responsabile', icon: <BadgeCheck />, disabled: true },
    { label: 'Sala', value: 'sala', icon: <ConciergeBell /> },
  ] },
  { label: 'Supporto', options: choices('Accoglienza', 'Magazzino') },
]

const shifts = choices('Mattina', 'Pomeriggio', 'Sera')

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [role, setRole] = useState('')
  const [confirmed, setConfirmed] = useState(false)
  const [shift, setShift] = useState('Mattina')
  return <>
    <Select surface={surface} size="default" label="Turno" value={shift} options={shifts}
      onValueChange={setShift} invalid={shift === 'Mattina'} errorMessage="Scegli Pomeriggio o Sera." />
    <form className="select-example" onSubmit={event => {
      event.preventDefault()
      setConfirmed(true)
    }} onReset={() => {
      setRole('')
      setConfirmed(false)
    }}>
      <Select surface={surface} label="Ruolo" name="ruolo" icon={<Users />} required clearable
        placeholder="Scegli un ruolo" description="Seleziona un ruolo di servizio o supporto."
        errorMessage="Scegli un ruolo." value={role} options={roles}
        onValueChange={next => { setRole(next); setConfirmed(false) }} />
      <div className="select-actions">
        <Button type="submit" size="small" confirmed={confirmed}>Verifica</Button>
        <Button type="reset" variant="outline" size="small">Ripristina</Button>
      </div>
    </form>
  </>
}
