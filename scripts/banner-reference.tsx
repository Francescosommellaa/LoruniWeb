import { useState } from 'react'
import { Sparkles } from 'lucide-react'
import { Banner } from '../src/components/Banner'
import { Checkbox } from '../src/components/Checkbox'
import { Input } from '../src/components/Input'
import { Select } from '../src/components/Select'

// Test-only combinations. Public examples never import the probe.
const sizes = ['small', 'medium', 'large'] as const
const actions = ['Button', 'NavigationLink', 'Nessuna'].map(label => ({ label, value: label }))

export function BannerReference() {
  const surface = document.documentElement.dataset.surface === 'dark' ? 'dark' : 'light'
  const [title, setTitle] = useState('Luce al tramonto')
  const [description, setDescription] = useState('Aperitivo in terrazza')
  const [size, setSize] = useState('medium')
  const [kind, setKind] = useState('Button')
  const [icon, setIcon] = useState(true)
  const [dismissible, setDismissible] = useState(true)
  const [disabled, setDisabled] = useState(false)
  return <>
    <div className="banner-preview">
      <Banner title={title.trim() || 'Luce al tramonto'} description={description}
        size={sizes.find(value => value === size)} icon={icon ? Sparkles : undefined} dismissible={dismissible}
        action={kind === 'NavigationLink' ? { label: 'Vedi programma', href: '#programma', disabled }
          : kind === 'Button' ? { label: 'Cambia icona', disabled, onClick: () => setIcon(!icon) } : undefined} />
    </div>
    <Input surface={surface} label="Titolo" value={title} onChange={e => setTitle(e.target.value)} />
    <Input surface={surface} label="Descrizione" placeholder="Es. Aperitivo in terrazza"
      value={description} onChange={e => setDescription(e.target.value)} />
    <Select surface={surface} label="Dimensione" value={size} onValueChange={setSize}
      options={sizes.map(value => ({ value, label: value[0].toUpperCase() + value.slice(1) }))} />
    <Select surface={surface} label="Azione" value={kind} options={actions} onValueChange={setKind} />
    <Checkbox surface={surface} label="Icona" checked={icon} onCheckedChange={setIcon} size="touch" />
    <Checkbox surface={surface} label="Chiusura" checked={dismissible} onCheckedChange={setDismissible} size="touch" />
    <Checkbox surface={surface} label="Disabled" checked={disabled} onCheckedChange={setDisabled}
      disabled={kind === 'Nessuna'} size="touch" />
  </>
}
