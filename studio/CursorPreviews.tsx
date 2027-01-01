import { useEffect, useId, useState, type ReactNode } from 'react'
import { ArrowUpRight, Download, Mail, Phone, Star } from 'lucide-react'
import { ActionButton } from '../src/components/ActionButton'
import { Button } from '../src/components/Button'
import { Collapse, CollapseItem } from '../src/components/Collapse'
import { Link } from '../src/components/Link'
import { NavigationLink } from '../src/components/NavigationLink'
import { Slider } from '../src/components/Slider'
import { Input } from '../src/components/Input'
import { Cursor } from '../src/components/cursor/Cursor'
import { cursorAssets } from '../src/components/cursor/cursor-assets'

type ExampleProps = {
  kind: keyof typeof cursorAssets
  reverse?: keyof typeof cursorAssets
  label: string
  description: string
  children?: ReactNode
}

function Example({ kind, reverse, label, description, children }: ExampleProps) {
  return <figure data-preview={kind}>
    <div className="preview-scene">{children}</div>
    <figcaption className="preview-caption">
      <strong><span className="gesture-key" aria-hidden="true">
        <img alt="" src={cursorAssets[kind]} draggable={false} />
        {reverse && <img alt="" src={cursorAssets[reverse]} draggable={false} />}
      </span>{label}</strong>
      <span>{description}</span>
    </figcaption>
  </figure>
}

function Destination({ children, result, id }: { children: ReactNode, result: string, id?: string }) {
  const [visible, setVisible] = useState(false)
  return <div className="preview-result" onAuxClick={event => {
    if (event.button === 1) event.preventDefault()
  }} onClick={event => {
    if (!(event.target instanceof Element && event.target.closest('a'))) return
    event.preventDefault()
    setVisible(true)
  }}>
    {children}
    <span role="status" id={id}>{visible && result}</span>
  </div>
}

function LoadMenu() {
  const [state, setState] = useState<'idle' | 'loading' | 'ready'>('idle')
  useEffect(() => {
    if (state !== 'loading') return
    const timer = window.setTimeout(() => setState('ready'), 1800)
    return () => clearTimeout(timer)
  }, [state])
  return <div className="preview-result">
    <Button size="large" loading={state === 'loading'} onClick={() => setState('loading')}>Carica la carta</Button>
    <span role="status">{state === 'loading' ? 'Caricamento…' : state === 'ready' ? drinks.join(' · ') : ''}</span>
  </div>
}

const drinks = ['Aurora', 'Luna', 'Vortice']

export function CursorPreviews({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [saved, setSaved] = useState(false)
  const [count, setCount] = useState(0)
  const [level, setLevel] = useState(50)
  const [drink, setDrink] = useState(0)
  const drinkId = useId()
  const step = (direction: number) => setDrink(i => (i + drinks.length + direction) % drinks.length)
  return <Cursor enabled buttonStates className="cursor-examples cursor-previews">
    <Example kind="rest" label="Riposo" description="Il puntino resta fermo al centro. Qui il clic non ha effetto." />
    <Example kind="hover" label="Attiva o disattiva" description="L’anello si allarga sul pulsante. Premi per riempire o svuotare la stella.">
      <Button type="button" size="large" icon={<Star fill={saved ? 'currentColor' : 'none'} />} aria-pressed={saved} onClick={() => setSaved(!saved)}>Preferito</Button>
    </Example>
    <Example kind="press" label="Premi e rilascia" description="L’anello si stringe. Rilascia sul pulsante per contare o fuori per annullare.">
      <Button type="button" size="large" onClick={() => setCount(n => n + 1)}>{`Premi · ${count}`}</Button>
    </Example>
    <Example kind="text" label="Modifica il testo" description="Scegli il punto di inserimento o seleziona il nome per sostituirlo.">
      <Input surface={surface} label="Nome del cocktail" defaultValue="Vortice" placeholder="Es. Vortice" autoComplete="off" />
    </Example>
    <Example kind="image" label="Miniatura" description="I due angoli indicano un’immagine. Qui il trascinamento non lascia scia.">
      <div className="preview-sunset" role="img" aria-label="Sole al tramonto" />
    </Example>
    <Example kind="card" label="Apri un’altra pagina" description="La freccia obliqua indica un cambio di pagina. Qui il link aprirebbe una nuova scheda.">
      <Destination result="Si aprirebbe la pagina Video in una nuova scheda.">
        <NavigationLink scia="plain" data-card="" href="#componenti/video" target="_blank" icon={ArrowUpRight}>Video</NavigationLink>
      </Destination>
    </Example>
    <Example kind="link" label="Resta sulla pagina" description="La catena porta a un punto di questa pagina. Segui il link per leggere la ricetta qui sotto.">
      <Destination id="ricetta" result="Pompelmo rosa, lime e soda">
        <NavigationLink href="#ricetta" scia="underlined">Vedi ricetta</NavigationLink>
      </Destination>
    </Example>
    <Example kind="drag" label="Regola il valore" description="Trascina la presa o usa le frecce. Finché tieni premuto, il punto resta sulla presa.">
      <div className="preview-slider">
        <Slider surface={surface} id="cursor-level" label="Percentuale" size="touch" step={5} value={level}
          onValueChange={setLevel} showValue={false} aria-valuetext={level + '%'} />
        <output htmlFor="cursor-level">{level}%</output>
      </div>
    </Example>
    <Example kind="disabled" label="Non disponibile" description="La barra indica che il cocktail è esaurito. Il pulsante non risponde.">
      <Button type="button" variant="primary" size="large" disabled>Esaurito</Button>
    </Example>
    <Example kind="loading" label="Attendi" description="Avvia la prova. Finché vedi la clessidra, un altro clic non ripete l’azione.">
      <LoadMenu />
    </Example>
    <Example kind="expand" reverse="collapse" label="Apri o chiudi" description="La punta verso il basso apre gli ingredienti. Verso l’alto li richiude.">
      <Collapse size="small">
        <CollapseItem title="Ingredienti" value="ingredienti">Arancia, salvia e tonica.</CollapseItem>
      </Collapse>
    </Example>
    <Example kind="previous" reverse="next" label="Sfoglia" description="La freccia a destra apre il prossimo cocktail qui. Quella a sinistra torna al precedente.">
      <div className="preview-directions">
        <ActionButton action="left" aria-controls={drinkId} aria-label="Cocktail precedente" onStep={step} />
        <output id={drinkId}>{drinks[drink]}</output>
        <ActionButton action="right" aria-controls={drinkId} aria-label="Cocktail successivo" onStep={step} />
      </div>
    </Example>
    <Example kind="email" label="Scrivi un’email" description="La busta indica che si aprirà un nuovo messaggio nell’app di posta.">
      <Destination result="Prova di composizione · Nessun invio">
        <Link href="mailto:bar@example.invalid" icon={Mail} iconPosition="start" underlined>Scrivi al bar</Link>
      </Destination>
    </Example>
    <Example kind="phone" label="Telefona" description="La cornetta indica che il dispositivo proporrà di chiamare il numero.">
      <Destination result="Prova di chiamata · Nessuna telefonata">
        <Link href="tel:+12025550123" icon={Phone} iconPosition="start" underlined>Chiama il bar</Link>
      </Destination>
    </Example>
    <Example kind="download" label="Scarica un file" description="La freccia sulla base indica un download. Qui puoi provarlo senza salvare il file.">
      <Destination result="Icona del sito · Formato ICO">
        <NavigationLink href="/favicon.ico" download="loruni.ico" icon={Download} iconPosition="start">Scarica l’icona</NavigationLink>
      </Destination>
    </Example>
  </Cursor>
}
