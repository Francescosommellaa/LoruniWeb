import { useSurface } from './theme'
import { useRef, useState } from 'react'
import { Moon, Sparkles } from 'lucide-react'
import { Banner, type BannerProps } from '../src/components/Banner'
import { Button } from '../src/components/Button'
import { Checkbox } from '../src/components/Checkbox'
import { Select } from '../src/components/Select'
import { TextInput } from '../src/components/TextInput'
import { ComponentsLink } from './ComponentsLink'
import { DisabledComparison } from './DisabledComparison'
import './banner-page.css'

const sizes = ['small', 'medium', 'large'] as const
const actions = ['Button', 'NavigationLink', 'Nessuna'].map(label => ({ label, value: label }))
const initialTitle = 'Luce al tramonto'
const gradient = { label: 'Vedi gradienti', href: '#fondamenti/gradienti' }

function Example({ disabled }: { disabled: boolean }) {
  const [moon, setMoon] = useState(false)
  return <>
    <Banner title={initialTitle} icon={moon ? Moon : Sparkles} size="small"
      action={{ label: 'Cambia icona', disabled, onClick: () => setMoon(!moon) }} />
    <Banner title={initialTitle} size="small" action={{ ...gradient, disabled }} />
  </>
}

export function BannerPage() {
  const surface = useSurface()
  const [title, setTitle] = useState(initialTitle)
  const [description, setDescription] = useState('Sposta il puntatore sul banner per seguire la luce.')
  const [size, setSize] = useState('medium')
  const [kind, setKind] = useState('Button')
  const [icon, setIcon] = useState(true)
  const [moon, setMoon] = useState(false)
  const [dismissible, setDismissible] = useState(true)
  const [disabled, setDisabled] = useState(false)
  const [visible, setVisible] = useState(true)
  const [count, setCount] = useState(0)
  const toggle = useRef<HTMLButtonElement>(null)
  const action: BannerProps['action'] = kind === 'NavigationLink' ? { ...gradient, disabled }
    : kind === 'Button' ? { label: 'Cambia icona', disabled, onClick() {
      setIcon(true)
      setMoon(!moon)
    } } : undefined

  return (
    <article className="components component-guide">
      <ComponentsLink />
      <h1 id="titolo">Banner</h1>
      <h2>Immersiva</h2>
      <div className="banner-preview">
        <Banner title={title.trim() || initialTitle} description={description}
          icon={icon ? moon ? Moon : Sparkles : undefined} size={sizes.find(value => value === size)}
          action={action} dismissible={dismissible} visible={visible} onDismiss={() => {
            setCount(n => n + 1)
            setVisible(false)
            toggle.current?.focus({ preventScroll: true })
          }} />
      </div>
      <div className="banner-tools">
        <Button className="banner-visibility" ref={toggle} variant="outline"
          onClick={() => setVisible(!visible)}>{visible ? 'Nascondi banner' : 'Mostra banner'}</Button>
        <output>onDismiss · {count}</output>
      </div>
      <div className="banner-fields">
        <TextInput surface={surface} label="Titolo" placeholder={initialTitle} size="medium" value={title}
          onChange={e => setTitle(e.target.value)} />
        <TextInput surface={surface} label="Descrizione" size="medium" value={description} onChange={e => setDescription(e.target.value)} />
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
      <DisabledComparison>{({ disabled }) => <Example disabled={disabled} />}</DisabledComparison>
    </article>
  )
}
