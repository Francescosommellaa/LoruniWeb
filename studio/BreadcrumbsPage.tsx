import { useSurface } from './theme'
import { useState } from 'react'
import { House, Layers, Palette } from 'lucide-react'
import { Breadcrumbs, type BreadcrumbItem } from '../src/components/Breadcrumbs'
import { Checkbox } from '../src/components/Checkbox'
import { NumberInput } from '../src/components/NumberInput'
import { Select } from '../src/components/Select'
import { TextInput } from '../src/components/TextInput'
import { ComponentsLink } from './ComponentsLink'
import './breadcrumbs-page.css'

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

export function BreadcrumbsPage() {
  const surface = useSurface()
  const [path, setPath] = useState(paths[0].value)
  const [title, setTitle] = useState('Aurora')
  const [size, setSize] = useState('medium')
  const [limit, setLimit] = useState<number | null>(3)
  const [icons, setIcons] = useState(true)
  const [only, setOnly] = useState(true)
  const [collapse, setCollapse] = useState(true)
  const isAlcoholFree = path === 'alcoholFree'
  const items: BreadcrumbItem[] = [
    { ...home, icon: icons ? House : undefined, iconOnly: icons && only },
    ...(isAlcoholFree ? [menu, alcoholFree] : [cocktails]),
    { label: title.trim() || (isAlcoholFree ? 'Rugiada' : 'Aurora') },
  ]

  return (
    <article className="components component-guide">
      <ComponentsLink />
      <h1 id="titolo">Breadcrumbs</h1>
      <p className="lead">Essenziale mostra dove ti trovi. Prova i livelli senza lasciare la scheda. L’ultima voce indica la pagina aperta.</p>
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
          <TextInput surface={surface} label="Pagina corrente" size="medium" value={title} onChange={event => setTitle(event.target.value)} />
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
      <h2>Stati</h2>
      <p>Passa su Cocktail, tieni premuto o raggiungilo con Tab. Cambia il colore del link, mentre testo, icona e separatori restano fermi.</p>
      <div className="breadcrumb-states">
        <section>
          <h3>Default · Hover · Pressed · Focus visible</h3>
          <Breadcrumbs label="Stati del link" items={[{ ...cocktails, icon: Layers }, { label: 'Aurora' }]} />
        </section>
        <section>
          <h3>Current</h3>
          <Breadcrumbs label="Pagina corrente" items={[menu, { label: 'Analcolici', icon: Palette }]} />
          <p>La voce Analcolici usa il colore di Disabled. Tab salta questa voce.</p>
        </section>
        <section>
          <h3>Collapsed</h3>
          <Breadcrumbs label="Percorso compresso" items={drinks} maxItems={2} />
          <p>Apri i tre punti con Invio o Spazio. Scorri i livelli con le frecce e torna al comando con Esc.</p>
        </section>
        <section>
          <h3>Truncated</h3>
          <Breadcrumbs label="Percorso con testo lungo" items={[home,
            { ...menu, label: 'Le proposte della stagione estiva' },
            { label: 'Cocktail agli agrumi e alle erbe aromatiche' }]} />
          <p>Il testo si accorcia nello spazio disponibile. Il nome completo rimane accessibile.</p>
        </section>
      </div>
      <h2>Proprietà</h2>
      <dl>
        <div><dt>items</dt><dd>Livelli in ordine, dalla radice alla pagina corrente. Scegli Analcolici per provare un percorso più lungo.</dd></div>
        <div><dt>label</dt><dd>Nome completo della voce. Sul percorso identifica la navigazione per chi usa un lettore di schermo.</dd></div>
        <div><dt>href</dt><dd>Destinazione di ogni voce precedente. Cambiando percorso cambiano anche i link. L’ultima voce resta senza destinazione.</dd></div>
        <div><dt>icon</dt><dd>Icona prima del nome. Il separatore chevron-right resta fisso.</dd></div>
        <div><dt>iconOnly</dt><dd>Mostra la sola icona, conservando il nome della voce.</dd></div>
        <div><dt>size</dt><dd>Small, medium o large. La dimensione iniziale è medium.</dd></div>
        <div><dt>maxItems</dt><dd>Numero di livelli visibili, esclusi i tre punti. Il valore iniziale è 3, il minimo è 2.</dd></div>
        <div><dt>collapse</dt><dd>Quando il percorso supera il limite, raccoglie i livelli intermedi nel menu. Disattiva la compressione per mostrarli tutti.</dd></div>
      </dl>
    </article>
  )
}
