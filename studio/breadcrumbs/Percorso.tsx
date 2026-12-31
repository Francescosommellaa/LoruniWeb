import { useState } from 'react'
import { House } from 'lucide-react'
import { Breadcrumbs, type BreadcrumbItem } from '../../src/components/Breadcrumbs'
import { Checkbox } from '../../src/components/Checkbox'
import { NumberInput } from '../../src/components/NumberInput'
import { Select } from '../../src/components/Select'
import { Input } from '../../src/components/Input'

const home = { label: 'Inizio', href: '#inizio', icon: House, iconOnly: true }
const cocktails = { label: 'Cocktail', href: '#cocktail' }
const menu = { label: 'Menu', href: '#menu' }
const alcoholFree = { label: 'Analcolici', href: '#analcolici' }
const drinks = [home, menu, alcoholFree, { label: 'Rugiada' }]
const sizes = ['small', 'medium', 'large'] as const
const paths = [
  { label: 'Cocktail', value: 'cocktails' },
  { label: 'Analcolici', value: 'alcoholFree' },
]

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [path, setPath] = useState(paths[0].value)
  const [title, setTitle] = useState('Aurora')
  const [size, setSize] = useState('medium')
  const [limit, setLimit] = useState<number | null>(3)
  const [icons, setIcons] = useState(true)
  const [only, setOnly] = useState(true)
  const [collapse, setCollapse] = useState(true)
  const isAlcoholFree = path === 'alcoholFree'
  const defaultTitle = isAlcoholFree ? 'Rugiada' : 'Aurora'
  const items: BreadcrumbItem[] = [
    { ...home, icon: icons ? House : undefined, iconOnly: icons && only },
    ...(isAlcoholFree ? [menu, alcoholFree] : [cocktails]),
    { label: title.trim() || defaultTitle },
  ]

  return (
    <section className="breadcrumb-lab" aria-label="Anteprima">
      <div className="breadcrumb-preview">
        <Breadcrumbs label="Percorso di esempio" items={items} size={sizes.find(value => value === size)}
          maxItems={limit ?? undefined} collapse={collapse} />
      </div>
      <div className="breadcrumb-fields">
        <Select surface={surface} label="Percorso" size="default" options={paths} value={path} onValueChange={value => {
          setPath(value)
          setTitle(value === 'alcoholFree' ? 'Rugiada' : 'Aurora')
        }} />
        <Input surface={surface} label="Pagina corrente" size="medium" placeholder={defaultTitle}
          value={title} onChange={event => setTitle(event.target.value)} />
        <Select surface={surface} label="Dimensione" size="default" value={size} options={sizes.map(value => ({ value, label: value }))} onValueChange={setSize} />
        <NumberInput surface={surface} label="Livelli visibili" size="medium" min={2} max={drinks.length} value={limit}
          disabled={!collapse} onValueChange={setLimit} />
      </div>
      <div className="link-options" role="group" aria-label="Opzioni dell’anteprima">
        <Checkbox surface={surface} label="Icona iniziale" size="touch" checked={icons} onCheckedChange={setIcons} />
        <Checkbox surface={surface} label="Solo icona" size="touch" disabled={!icons} checked={icons && only} onCheckedChange={setOnly} />
        <Checkbox surface={surface} label="Comprimi il percorso" size="touch" checked={collapse} onCheckedChange={setCollapse} />
      </div>
    </section>
  )
}
