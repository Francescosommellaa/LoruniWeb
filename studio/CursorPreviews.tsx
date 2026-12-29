import { useSurface } from './theme'
import { useState, type ReactNode } from 'react'
import { ArrowUpRight, Star } from 'lucide-react'
import { Button } from '../src/components/Button'
import { NavigationLink } from '../src/components/NavigationLink'
import { Slider } from '../src/components/Slider'
import { TextInput } from '../src/components/TextInput'
import { Cursor } from '../src/components/cursor/Cursor'
import type { cursorAssets } from '../src/components/cursor/cursor-assets'
import './cursor-previews.css'

type ExampleProps = {
  kind: keyof typeof cursorAssets
  label: string
  description: string
  children?: ReactNode
}

function Example({ kind, label, description, children }: ExampleProps) {
  return <figure data-preview={kind}>
    <div className="preview-scene">{children}</div>
    <figcaption className="preview-caption">{label}
      <span>{description}</span>
    </figcaption>
  </figure>
}

export function CursorPreviews() {
  const surface = useSurface()
  const [saved, setSaved] = useState(false)
  const [count, setCount] = useState(0)
  const [level, setLevel] = useState(50)
  return <section className="cursor-examples" aria-labelledby="gestures-title">
    <h2 id="gestures-title">Gesti del cursore</h2>
    <p>Passa con il mouse sui controlli e provali. Con il tocco puoi usarli direttamente.</p>
    <Cursor enabled className="cursor-previews">
      <Example kind="rest" label="Riposo" description="Muovi il mouse sulle onde e segui il puntino." />
      <Example kind="hover" label="Pulsante" description="L’anello si allarga sul pulsante.">
        <Button type="button" size="large" icon={<Star />} aria-pressed={saved} onClick={() => setSaved(!saved)}>Preferito</Button>
      </Example>
      <Example kind="press" label="Pressione" description="Tieni premuto. L’anello si stringe fino al rilascio.">
        <Button type="button" size="large" onClick={() => setCount(n => n + 1)}>{`Premi · ${count}`}</Button>
      </Example>
      <Example kind="text" label="Testo" description="Scegli il punto di inserimento e modifica il nome.">
        <TextInput surface={surface} label="Nome del cocktail" defaultValue="Vortice" autoComplete="off" />
      </Example>
      <Example kind="image" label="Immagine" description="Due angoli incorniciano il dettaglio.">
        <div className="preview-sunset" role="img" aria-label="Sole al tramonto" />
      </Example>
      <Example kind="card" label="Card" description="La freccia indica che puoi aprire la scheda.">
        <NavigationLink scia="plain" data-card="" href="#componenti/button" icon={ArrowUpRight}>Pulsanti</NavigationLink>
      </Example>
      <Example kind="link" label="Link" description="La catena segnala un collegamento.">
        <NavigationLink href="#componenti/link" scia="underlined">Scopri Link</NavigationLink>
      </Example>
      <Example kind="drag" label="Trascinamento" description="Quando vedi le frecce, trascina la presa.">
        <div className="preview-slider">
          <Slider surface={surface} id="cursor-level" label="Percentuale" size="touch" step={5} value={level}
            onValueChange={setLevel} showValue={false} aria-valuetext={level + '%'} />
          <output htmlFor="cursor-level">{level}%</output>
        </div>
      </Example>
      <Example kind="disabled" label="Non disponibile" description="La barra indica che il comando è bloccato.">
        <Button type="button" size="large" disabled>Esaurito</Button>
      </Example>
    </Cursor>
  </section>
}
