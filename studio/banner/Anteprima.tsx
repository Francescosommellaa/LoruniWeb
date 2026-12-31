import { useRef, useState } from 'react'
import { Moon, Sparkles } from 'lucide-react'
import { Banner, type BannerProps } from '../../src/components/Banner'
import { Button } from '../../src/components/Button'
import { Checkbox } from '../../src/components/Checkbox'
import { Select } from '../../src/components/Select'
import { Input } from '../../src/components/Input'

const sizes = ['small', 'medium', 'large'] as const
const actions = ['Button', 'NavigationLink', 'Nessuna'].map(label => ({ label, value: label }))
const initialTitle = 'Luce al tramonto'
const program = { label: 'Vedi programma', href: '#programma' }

type Props = { surface?: 'light' | 'dark', onDismiss?: () => void }

export function Esempio({ surface = 'light', onDismiss }: Props) {
  const [title, setTitle] = useState(initialTitle)
  const [description, setDescription] = useState('Sposta il puntatore sul banner per seguire la luce.')
  const [size, setSize] = useState('medium')
  const [kind, setKind] = useState('Button')
  const [icon, setIcon] = useState(true)
  const [moon, setMoon] = useState(false)
  const [dismissible, setDismissible] = useState(true)
  const [disabled, setDisabled] = useState(false)
  const [visible, setVisible] = useState(true)
  const toggle = useRef<HTMLButtonElement>(null)
  const action: BannerProps['action'] = kind === 'NavigationLink' ? { ...program, disabled }
    : kind === 'Button' ? { label: 'Cambia icona', disabled, onClick() {
      setIcon(true)
      setMoon(!moon)
    } } : undefined

  return (
    <div className="banner-lab">
      <div className="banner-preview">
        <Banner title={title.trim() || initialTitle} description={description}
          icon={icon ? moon ? Moon : Sparkles : undefined} size={sizes.find(value => value === size)}
          action={action} dismissible={dismissible} visible={visible} onDismiss={() => {
            onDismiss?.()
            setVisible(false)
            toggle.current?.focus({ preventScroll: true })
          }} />
      </div>
      <div className="banner-tools">
        <Button className="banner-visibility" ref={toggle} variant="outline"
          onClick={() => setVisible(!visible)}>{visible ? 'Nascondi banner' : 'Mostra banner'}</Button>
      </div>
      <div className="banner-fields">
        <Input surface={surface} label="Titolo" placeholder={initialTitle} size="medium" value={title}
          onChange={e => setTitle(e.target.value)} />
        <Input surface={surface} label="Descrizione" size="medium" placeholder="Es. Aperitivo in terrazza"
          value={description} onChange={e => setDescription(e.target.value)} />
        <Select surface={surface} label="Dimensione" size="default" value={size} onValueChange={setSize}
          options={sizes.map(value => ({ value, label: value[0].toUpperCase() + value.slice(1) }))} />
        <Select surface={surface} label="Azione" size="default" value={kind} options={actions} onValueChange={setKind} />
      </div>
      <div className="link-options" role="group" aria-label="Opzioni del banner">
        <Checkbox surface={surface} label="Icona" checked={icon} onCheckedChange={setIcon} size="touch" />
        <Checkbox surface={surface} label="Chiusura" checked={dismissible} onCheckedChange={setDismissible} size="touch" />
        <Checkbox surface={surface} label="Disabled" checked={disabled} onCheckedChange={setDisabled}
          disabled={!action} size="touch" />
      </div>
    </div>
  )
}
