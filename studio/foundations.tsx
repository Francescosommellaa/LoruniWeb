import { demoActions } from './demo-actions'
import { useSurface } from './theme'
import { useRef, useState } from 'react'
import { Brand } from '../src/components/Brand'
import { Button } from '../src/components/Button'
import { Input } from '../src/components/Input'
import { Link } from '../src/components/Link'
import { ArrowRight } from 'lucide-react'
import { markVariants, variants } from './marks'
import { pixels, value } from './token-values'
import { Code } from './Code'
import '../src/styles/materials.css'

// Keep the order and names of the shared stylesheet. Resolve aliases only for the displayed values.
const sheet = document.querySelector<HTMLLinkElement>('link[href="/design-system.css"]')?.sheet
const root = Array.from(sheet?.cssRules ?? []).find(rule => rule instanceof CSSStyleRule && rule.selectorText === ':root')
const tokens = root instanceof CSSStyleRule ? root.style : undefined
const names = tokens ? Array.from(tokens) : []
const group = (prefix: string) => names.filter(name => name.startsWith('--' + prefix + '-'))
const css = (name: string) => 'var(' + name + ')'
const label = (name: string, prefix: string) => name.slice(prefix.length + 3).replaceAll('-', ' ')

function cssBlock(properties: string[]) {
  const declarations = properties.map(name => {
    const raw = tokens!.getPropertyValue(name).trim()
    const formatted = name.startsWith('--gradient-')
      ? raw.replace('(', '(\n    ').replaceAll(', ', ',\n    ').replace(/\)$/, '\n  )')
      : raw
    return '  ' + name + ': ' + formatted + ';'
  })
  return [':root {', ...declarations, '}'].join('\n')
}

function Swatches({ prefix, title }: { prefix: string, title: string }) {
  const colors = group(prefix)
  return (
    <section>
      <h2>{title}</h2>
      <div className="swatches">
        {colors.map(name => (
          <div key={name}>
            <div className="chip" style={{ backgroundColor: css(name) }} />
            <strong>{label(name, prefix)}</strong>
            <code>{value(name).replace(/^(#[\da-f]{6})ff$/i, '$1').toUpperCase()}</code>
          </div>
        ))}
      </div>
      <details>
        <summary>Variabili CSS</summary>
        <Code language="css" title={title} code={cssBlock(colors)} />
      </details>
    </section>
  )
}

export function Colors() {
  return (
    <>
      <Swatches title="Marchio" prefix="colori-semantici-brand" />
      <p>Usa Neutral per la base della pagina ed Earth 500 come supporto. Riserva Vermilion 500 agli accenti che servono davvero. Mantienili entro circa il 10% della pagina.</p>
      <p>Se più comandi sono visibili insieme, parti da Secondary. Usa Primary per quello che deve emergere. Considera anche i gradienti e il tono caldo di Earth 200, usato da Action Primary.</p>
      <Swatches title="Interfaccia" prefix="colori-semantici-ui" />
      <h2>Stati</h2>
      <p>Abbina testo e fondo dello stesso stato. Rendi il significato esplicito anche a chi non distingue i colori.</p>
      <div className="statuses">
        {Object.entries({success: 'Confermato', error: 'Errore', warning: 'Attenzione', info: 'Informazione'}).map(([id, text]) => (
          <span key={id} style={{color: css('--colori-semantici-ui-status-' + id + '-foreground'),
            background: css('--colori-semantici-ui-status-' + id + '-background')}}>{text}</span>
        ))}
      </div>
      <Swatches title="Neutral" prefix="colori-base-neutral" />
      <Swatches title="Vermilion" prefix="colori-base-vermilion" />
      <Swatches title="Earth" prefix="colori-base-earth" />
      <Swatches title="Colori di stato" prefix="colori-base-status" />
    </>
  )
}

export function Typography() {
  return (
    <>
      {(['brand', 'ui'] as const).map(family => (
        <section key={family}>
          <h2>{family === 'brand' ? 'Instrument Serif' : 'Arimo'}</h2>
          <p>{family === 'brand' ? 'Titoli e passaggi editoriali. Usa il corsivo per dare enfasi.' : 'Titoli funzionali, testi di lettura, etichette e didascalie.'}</p>
          {group('font-' + family).map(name => {
            const style = name.slice('--font-'.length)
            const prefix = '--typography-' + style
            return (
              <div className="specimen" key={name}>
                <span className={'type-' + style}>{family === 'brand' ? 'Dopo le sei' : 'Carta dei cocktail'}</span>
                <div>
                  <code>.type-{style}</code>
                  <small>{pixels(prefix + '-font-size')} / {pixels(prefix + '-line-height')} · {value(prefix + '-font-weight')}</small>
                </div>
              </div>
            )
          })}
        </section>
      ))}
    </>
  )
}

const gradientTitle = (name: string) => label(name, 'gradient-gradients').replace('linear', 'Lineare').replace('radial', 'Radiale')

export function Gradients() {
  return (
    <>
      {group('gradient-gradients').map(name => (
        <section key={name}>
          <h2>{gradientTitle(name)}</h2>
          <div className="gradient" style={{backgroundImage: css(name)}} />
          <code>{name}</code>
          <details>
            <summary>Composizione CSS</summary>
            <Code language="css" title={gradientTitle(name)} code={cssBlock([name])} />
          </details>
        </section>
      ))}
    </>
  )
}

export function Scale({ kind }: { kind: 'spacing' | 'radius' | 'control-height' | 'border' | 'icon' }) {
  const prefix = 'dimensions-' + kind
  return (
    <div className={'scale ' + kind}>
      {group(prefix).map(name => (
        <div key={name}>
          <code>{name}</code>
          <i aria-hidden="true" data-control-height={kind === 'control-height' ? label(name, prefix) : undefined} style={{
            width: kind === 'spacing' || kind === 'icon' ? css(name) : undefined,
            height: kind === 'control-height' || kind === 'border' ? css(name) : undefined,
            borderRadius: kind === 'radius' ? css(name) : undefined,
          }} />
          <span>{pixels(name)}</span>
        </div>
      ))}
    </div>
  )
}

export function Radii() {
  return (
    <>
      <h2>Raggi concentrici</h2>
      <div className="geometry">
        <div className="outer"><div>16 px</div></div>
        <div>
          <strong>24 px − 8 px = 16 px</strong>
          <p>Parti dal raggio esterno e sottrai la distanza fra i due profili, bordo incluso. Qui il raggio 2XL racchiude un XL con 8 px di spazio su ogni lato.</p>
        </div>
      </div>
      <p>La regola vale per profili paralleli. Se lo spazio è pari o superiore al raggio, l’angolo interno diventa retto. Per cerchi e capsule usa Full.</p>
      <h2>Controlli rettangolari</h2>
      <p>Usa 8 px per Compact, 12 px per Default e Touch, 16 px per Large. Il Button Large usa l’altezza Touch di 48 px. Il raggio resta di 12 px anche quando un campo di testo cresce su più righe.</p>
      <p>Il quadrato della Checkbox usa un raggio di 6 px. Il token --radius-indicator sottrae Border Strong (2 px) a Radius M (8 px).</p>
      <h2>Raggi</h2>
      <Scale kind="radius" />
      <h2>Bordi</h2>
      <Scale kind="border" />
    </>
  )
}

const materials = [
  {
    title: 'Superficie',
    intro: 'Per i contenuti che occupano spazio nella pagina.',
    levels: [
      ['base', 'Base', 'Un bordo senza ombra delimita il contenuto.', 'm'],
      ['small', 'Piccola', 'Un rilievo leggero separa le voci di un elenco.', 'm'],
      ['medium', 'Media', 'Una scheda si distingue dal fondo della pagina.', 'l'],
      ['large', 'Grande', 'Una scheda in evidenza emerge tra le altre.', 'xl'],
    ],
  },
  {
    title: 'Fluttuante',
    intro: 'Per gli elementi che si aprono sopra la pagina.',
    levels: [
      ['tooltip', 'Tooltip', 'Un suggerimento vicino al comando.', 'm'],
      ['menu', 'Menu', 'Un elenco di opzioni sopra il contenuto.', 'xl'],
      ['modal', 'Modale', 'Una finestra di dialogo in primo piano.', 'xl'],
      ['fullscreen', 'Schermo intero', 'Un pannello che copre tutta la vista.', '2xl'],
    ],
  },
]

export function Materials() {
  return materials.map(({ title, intro, levels }) => (
    <section key={title}>
      <h2>{title}</h2>
      <p>{intro}</p>
      <div className="material-grid">
        {levels.map(([id, name, use, radius]) => (
          <figure key={id}>
            <div className="material-stage"><span className={'material-' + id}>{name}</span></div>
            <figcaption>
              <code>material-{id}</code>
              <small>Raggio {pixels('--dimensions-radius-' + radius)}</small>
              <p>{use}</p>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  ))
}

const nebbiaSamples = ['ui-body-l', 'ui-body-s', 'brand-heading-s', 'brand-editorial-m', 'brand-heading-l']

function NebbiaStudy() {
  const [sample, setSample] = useState(nebbiaSamples[0])
  return (
    <>
      <h2>Nebbia</h2>
      <p>Trascina su più righe e cambia direzione. La sfumatura segue il gesto e svanisce al rilascio. Cambia tema per confrontare il velo sullo stesso testo. Prova caratteri e dimensioni diversi.</p>
      <label className="nebbia-type">
        Campione tipografico
        <select value={sample} onChange={event => setSample(event.target.value)}>
          {nebbiaSamples.map(name => {
            const token = '--typography-' + name
            const family = value(token + '-font-family').replaceAll("'", '')
            const style = value(token + '-font-style') === 'italic' ? ' corsivo' : ''
            return <option key={name} value={name}>{family}{style} · {pixels(token + '-font-size')}</option>
          })}
        </select>
      </label>
      <div className="nebbia-study" key={sample} style={{ font: css('--font-' + sample) }}>
        <p>Entra la luce del pomeriggio. Sul bancone, la scorza di un’arancia si arriccia accanto al bicchiere.</p>
        <p>Scende la sera. Un cubetto di ghiaccio si incrina e il suono si perde tra le voci del locale.</p>
      </div>
      <p>Su touch tieni premuta una parola, poi sposta le maniglie. Puoi copiare il testo come di consueto.</p>
    </>
  )
}

export function Motion() {
  const surface = useSurface()
  const field = useRef<HTMLInputElement>(null)
  return (
    <>
      <div className="motion-study" aria-hidden="true"><div className="trail" /></div>
      <h2>Cambio di tema</h2>
      <p>Accanto a Studio scegli Sistema, Chiaro o Scuro. Il cerchio scatta tra le icone con lo stesso rimbalzo dello Switch. Quando cambia il fondo, un velo di fumo sfuma nel nuovo colore e lascia il testo a fuoco. Puoi invertire il gesto in qualsiasi momento.</p>
      <h2>Scia</h2>
      <p>Passa sui link o raggiungili con Tab. Il testo resta fermo. La linea segue il colore del testo e si disegna da sinistra a destra. Una lieve sfumatura segue la punta e svanisce. Prova a invertire il gesto a metà. Con il movimento ridotto la linea appare subito.</p>
      <div className="scia-study" {...demoActions}>
        <Link href="https://example.invalid/carta" rel="noreferrer" icon={ArrowRight}>Carta serale</Link>
        <Link data-surface={surface} href="https://example.invalid/ricette" rel="noreferrer" icon={ArrowRight}>Ricette estive</Link>
      </div>
      <p>Attiva un link per vedere il colore di visita. La prova si azzera quando lasci questa pagina.</p>
      <h2>Gesti del cursore</h2>
      <p>Il simbolo indica l’azione disponibile sotto il mouse. Quando passi da un comando all’altro, il segno cambia in 168 ms. Se torni indietro a metà, il passaggio si accorcia. Mentre regoli uno slider, il punto resta al centro della presa. Trascinando sulle immagini grandi o sui video lasci una scia di fumo. Il fumo si schiarisce nelle ombre e si scurisce sulle zone luminose. Con movimento ridotto o colori forzati restano i comandi e il puntatore di sistema.</p>
      <h2>Impulso Soft</h2>
      <div className="impulso-study">
        <div>
          <Button variant="primary" icon={<ArrowRight />} iconPosition="end" onClick={() => field.current?.focus()}>Vai al campo</Button>
        </div>
        <div data-surface={surface}>
          <Input ref={field} label="Nota di degustazione" surface={surface}
            autoComplete="off" spellCheck={false} placeholder="Es. scorza di cedro" />
        </div>
      </div>
      <p>Con un clic o un tocco sul campo resta il bordo neutro. Per vedere il focus da tastiera passa dal pulsante al campo con Tab e torna con Maiusc + Tab. In 220 ms l’impulso si dissolve. Resta un contorno di 2 px, grigio scuro su chiaro e bianco su scuro, a 2 px dal bordo. Con il movimento ridotto appare solo il contorno.</p>
      <h2>Misura</h2>
      <p>Quando cambia la percentuale, il numero si aggiorna subito. Gli archi e lo spicchio si muovono in 320 ms. Se inverti la direzione, ripartono dalla posizione raggiunta. Il bordo dello spicchio resta fermo. Durante il calcolo l’anello compie due giri e si ferma. Con il movimento ridotto resta visibile il messaggio di attesa.</p>
      <h2>Action Button</h2>
      <p>Apri il menu e richiudilo a metà gesto. Le linee tornano dalla posizione raggiunta. Nel menu delle azioni e in Breadcrumbs il punto centrale si solleva al passaggio del mouse. Quando apri il menu, i punti esterni formano una X. La X di chiusura ruota al passaggio del mouse e si restringe alla pressione. Quando mostri la password, le palpebre si chiudono e la pupilla si ritira. Nascondila a metà gesto per invertire il movimento. Al rilascio il più sale e il meno scende. Se tieni premuto, il valore si aggiorna più volte e il segno rimbalza una volta sola. Il chevron anticipa la rotazione al passaggio del mouse, come in Collapse. Le frecce si allungano nella direzione del passo. Quando la copia riesce, i due fogli lasciano spazio alla spunta per 900 ms.</p>
      <NebbiaStudy />
      <h2>Un gesto per ogni anteprima</h2>
      <p>Ogni gesto accelera e rallenta gradualmente. Il bianco guida i colori e rimane in primo piano anche quando gli altri cerchi si fermano. Le lettere si incontrano sulla linea di base e un punto Vermilion si espande nel gradiente.</p>
      <p>Un blocco si divide per mostrare gli spazi. Dal quadrato più grande si aprono a ventaglio quelli più piccoli. La luce segue i bordi dal basso lungo la curva. In Materiali i due piani si separano e quello in primo piano si solleva.</p>
      <p>Una scia accompagna il movimento. Una fascia di luce rivela il marchio senza deformarlo. Le etichette restano ferme.</p>
      <h2>Una linea che segue la scelta</h2>
      <p>La linea sotto la sezione attiva scorre verso la nuova voce e si adatta alla sua larghezza. Se cambi direzione, riparte dal punto che ha raggiunto.</p>
      <h2>Scorrimento e ritorno in alto</h2>
      <p>Sul sito e nello Studio la barra di navigazione si nasconde quando scendi e ricompare appena risali. Se apri il menu o raggiungi una voce con Tab, la barra resta visibile.</p>
      <p>Scorri fino in fondo a questa pagina. Sul bordo inferiore si apre una linea. Passaci sopra o raggiungila con Tab per trasformarla in un cerchio con una freccia. Su touch trovi già il cerchio.</p>
      <p>Attiva la freccia per tornare in alto. La risalita parte piano, accelera e rallenta prima di fermarsi. Puoi interromperla in qualsiasi momento. Con il movimento ridotto arrivi subito in cima.</p>
      <h2>Il menu nasce dal pulsante</h2>
      <p>Apri Studio nella barra in alto. Il menu parte dal bordo del pulsante, si allarga per accogliere le voci e si richiude nello stesso punto.</p>
      <h2>Cambio di pagina</h2>
      <p>Al passaggio del puntatore o al focus da tastiera, lo Studio prepara le risorse interne che mancano. La pagina si apre subito e completa il movimento in 210 ms.</p>
      <h2>Movimento ridotto</h2>
      <p>Con la riduzione del movimento attiva, la composizione appare subito nella posizione finale. Se cambi la preferenza durante l’animazione, la scia si ferma.</p>
    </>
  )
}

export function Marks() {
  const surface = useSurface()
  return (
    <>
      <p>Usa la versione nera su chiaro e quella bianca su scuro. Imposta solo la larghezza e conserva le proporzioni originali, senza filtri. La versione con fondo mantiene la tavola quadrata.</p>
      {markVariants.map(variant => (
        <section key={variant}>
          <h2>{variants[variant]}</h2>
          {variant === 'outline' && (
            <p>Sui gradienti preferisci questa variante. Il contorno disegna la cerchia di Loruni e la sfocatura del fondo suggerisce il movimento al suo interno.</p>
          )}
          <div className={'marks ' + variant}>
            <div><Brand variant={variant} tone={surface === 'dark' ? 'paper' : 'ink'} /></div>
          </div>
        </section>
      ))}
    </>
  )
}
