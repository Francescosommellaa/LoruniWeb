import type { ReactNode } from 'react'
import { Collapse, CollapseItem } from '../src/components/Collapse'
import { Apertura } from './motion/Apertura'
import AperturaCode from './motion/Apertura.tsx?raw'
import { Ingresso } from './motion/Ingresso'
import IngressoCode from './motion/Ingresso.tsx?raw'
import { Avanzamento } from './motion/Avanzamento'
import AvanzamentoCode from './motion/Avanzamento.tsx?raw'
import { Menu } from './navigation-link/Menu'
import vertical from './navigation-link/Vertical.tsx?raw'
import { demoActions } from './demo-actions'
import { useSurface } from './theme'
import { Code } from './Code'
import './motion-library.css'

function Study({ name, time, text, usage, code, children }: {
  name: string, time: string, text: string, usage: string, code: string, children: ReactNode
}) {
  return <section className="motion-sample">
    <div>
      <h3>{name}</h3>
      <small>{time}</small>
      <p>{text}</p>
    </div>
    <div className="motion-demo">{children}</div>
    <Collapse size="small">
      <CollapseItem title="Mostra codice" value="code">
        <p className="motion-usage">{usage}</p>
        <Code title={name} code={code.replaceAll('../../src/', './').trim()} />
      </CollapseItem>
    </Collapse>
  </section>
}

export function MotionLibrary() {
  const surface = useSurface()
  return <div className="motion-library">
    <h2>Animazioni riutilizzabili</h2>
    <p>Prova i gesti sui controlli. Cambia direzione a metà movimento e osserva da dove ripartono.</p>
    <Study name="Esplorazione e selezione" time="400 ms"
      text="Passa da Orari a Carta. Il fondo tenue parte dalla scelta e vi ritorna quando esci. Seleziona un’altra voce per spostare il fondo pieno. Select usa lo stesso gesto."
      usage="Inserisci Exploration nello stesso contenitore dei link. Assegna aria-current alla voce selezionata e lascia che il menu gestisca focus e destinazioni."
      code={vertical}>
      <div className="navigation-preview" {...demoActions}><Menu /></div>
    </Study>
    <Study name="Apertura e chiusura" time="270 ms in entrata · 180 ms in uscita"
      text="Apri la finestra e chiudila con Esc. Tooltip parte dal comando, Toast dal margine e Foglio dal bordo. Le liste di Select si richiudono in 270 ms."
      usage="Modal usa motion-panel e motion-backdrop. Il pannello definisce il punto di partenza con --panel-origin. Per una superficie che scorre dal bordo usa Foglio."
      code={AperturaCode}>
      <Apertura surface={surface} />
    </Study>
    <Study name="Ingresso" time="210 ms · 4 px"
      text="Il testo sale di poco. Il simbolo cresce dal 91% alla sua dimensione. Error usa lo stesso ingresso del simbolo. Nei filtri il movimento del testo include una breve dissolvenza."
      usage="EmptyState usa motion-rise per il testo. Con enter, IconCircle applica motion-scale al solo simbolo. Aggiungi motion-fade a motion-rise se il contenuto deve anche sfumare."
      code={IngressoCode}>
      <Ingresso />
    </Study>
    <Study name="Avanzamento e direzione" time="320 ms · freccia in 210 ms"
      text="Cambia il valore e confronta la barra con lo spicchio. Come in Scia, il movimento segue il tracciato. La freccia anticipa la direzione senza spostare il testo."
      usage="ProgressBar e Misura usano motion-progress. Passa lo stesso valore a entrambi. Button sposta soltanto il prefisso o il suffisso nella direzione del passo."
      code={AvanzamentoCode}>
      <Avanzamento surface={surface} />
    </Study>
  </div>
}
