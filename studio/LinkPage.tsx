import { useState } from 'react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { Link } from '../src/components/Link'
import { Switch } from '../src/components/Switch'
import { Checkbox } from '../src/components/Checkbox'
import { DisabledComparison } from './DisabledComparison'
import { ControlChoice } from './ControlChoice'
import { ComponentsLink } from './ComponentsLink'
import './link-page.css'

const states = [
  ['Default', 'Colori CSS', 'css-color-4'],
  ['Hover', 'Dimensioni CSS', 'css-sizing-3'],
  ['Active', 'Testo CSS', 'css-text-3'],
  ['Focus', 'Font CSS', 'css-fonts-4'],
  ['Visited', 'Animazioni CSS', 'css-animations-1'],
]

export function LinkPage() {
  const [dark, setDark] = useState(false)
  const surface = dark ? 'dark' : 'light'
  const [unavailable, setUnavailable] = useState(false)
  const [start, setStart] = useState(false)
  const [underlined, setUnderlined] = useState(false)
  const position = start ? 'start' : 'end'
  return (
    <article className="components component-guide">
      <ComponentsLink />
      <h1 id="titolo">Link</h1>
      <p className="lead">Usa Link per una pagina esterna o per un riferimento nel testo. Per passare da una pagina all’altra del sito usa NavigationLink.</p>
      <p>Le anteprime aprono le specifiche CSS del W3C. Provale con Tab e Invio, poi torna indietro.</p>
      <Switch label="Fondo scuro" checked={dark} onCheckedChange={setDark} />
      <section className="link-preview" data-surface={surface} aria-label="Anteprima">
        <div>
          <span>Con icona</span>
          <Link disabled={unavailable} rel="noreferrer" href="https://www.w3.org/TR/css-color-4/" icon={ArrowRight} iconPosition={position}
            underlined={underlined}>Colori CSS</Link>
        </div>
        <div>
          <span>Senza icona</span>
          <Link disabled={unavailable} rel="noreferrer" href="https://www.w3.org/TR/css-sizing-3/" underlined>Dimensioni CSS</Link>
        </div>
        <div>
          <span>In una nuova scheda</span>
          <Link disabled={unavailable} rel="noreferrer" href="https://www.w3.org/TR/css-animations-1/" target="_blank" icon={ArrowUpRight}
            iconPosition={position} underlined={underlined}>Animazioni CSS</Link>
        </div>
      </section>
      <div className="link-options" role="group" aria-label="Opzioni dell’anteprima">
        <Checkbox label="Icona a sinistra" size="touch" checked={start} onCheckedChange={setStart} />
        <Checkbox label="Sottolineatura a riposo" size="touch" checked={underlined} onCheckedChange={setUnderlined} />
        <Checkbox label="Disabilita i tre link" size="touch" checked={unavailable} onCheckedChange={setUnavailable} />
      </div>
      <h2>Nel testo</h2>
      <p className="link-copy" data-surface={surface}>Per scegliere il carattere e l’interlinea, consulta la <Link inline data-sample="default" href="#fondamenti/tipografia">guida alla tipografia e alle dimensioni del testo</Link>. Il link segue le righe del paragrafo e resta sottolineato.</p>
      <h2>Stati</h2>
      <p>Al passaggio testo, icona e linea diventano arancioni. Scia traccia la linea e la pressione la ispessisce. Con Tab, Impulso Soft contorna il link senza cambiarne il colore.</p>
      <div className="link-states" data-surface={surface}>
        {states.map(([state, title, slug]) => (
          <div key={state}>
            <span>{state}</span>
            <Link rel="noreferrer" href={'https://www.w3.org/TR/' + slug + '/'} data-sample={state.toLowerCase()} icon={ArrowRight}>{title}</Link>
          </div>
        ))}
      </div>
      <p>Questi campioni ignorano la cronologia. Nelle anteprime in alto, i link già aperti assumono una tonalità terra quando il browser riconosce la visita. Al passaggio e alla pressione prevale l’arancione.</p>
      <DisabledComparison>
        {({ disabled }) => <>
          <Link data-sample="default" disabled={disabled} rel="noreferrer" href="https://www.w3.org/TR/css-color-4/">Colori CSS</Link>
          <Link data-sample="default" disabled={disabled} rel="noreferrer" href="https://www.w3.org/TR/css-sizing-3/" underlined>Dimensioni CSS</Link>
          <Link data-sample="default" disabled={disabled} rel="noreferrer" href="https://www.w3.org/TR/css-text-3/" icon={ArrowRight} iconPosition="start">Testo CSS</Link>
          <Link data-sample="default" disabled={disabled} rel="noreferrer" href="https://www.w3.org/TR/css-fonts-4/" target="_blank" underlined icon={ArrowUpRight}>Font CSS</Link>
          <p>Consulta la <Link data-sample="default" disabled={disabled} inline href="#fondamenti/tipografia">guida alla tipografia e alle dimensioni del testo</Link>.</p>
        </>}
      </DisabledComparison>
      <p>In Disabled testo, icona e linea diventano grigi. La linea a riposo rimane visibile. Il link non riceve il focus e non reagisce al passaggio o alla pressione.</p>
      <h2>Proprietà</h2>
      <dl>
        <div><dt>href</dt><dd>Indirizzo obbligatorio. Accetta URL, frammenti, mailto: e tel:.</dd></div>
        <div><dt>disabled</dt><dd>Mantieni un indirizzo valido nelle proprietà. Finché il link è disabilitato, il browser lo espone senza destinazione e Tab lo salta.</dd></div>
        <div><dt>children</dt><dd>Testo che identifica la destinazione anche fuori dal paragrafo.</dd></div>
        <div><dt>target, rel</dt><dd>Con _blank il link annuncia la nuova scheda e aggiunge noopener. Gli altri valori di rel restano validi, tranne opener.</dd></div>
        <div><dt>icon</dt><dd>Con iconPosition scegli start o end per affiancare l’icona al testo.</dd></div>
        <div><dt>inline</dt><dd>Nel testo eredita il carattere e mantiene la linea anche su più righe.</dd></div>
        <div><dt>underlined</dt><dd>Mostra la linea a riposo sui link autonomi. Scia interessa solo il testo.</dd></div>
      </dl>
      <ControlChoice />
    </article>
  )
}
