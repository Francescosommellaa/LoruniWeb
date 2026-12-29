import { createRoot } from 'react-dom/client'
import { Switch } from '../src/components/Switch'
import { StudioSurface, useStudioTheme, useSurface } from '../studio/theme'
import { useState } from 'react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { Link } from '../src/components/Link'
import { Checkbox } from '../src/components/Checkbox'
import { DisabledComparison } from '../studio/DisabledComparison'

const states = [
  ['Default', 'Colori CSS', 'css-color-4'],
  ['Hover', 'Dimensioni CSS', 'css-sizing-3'],
  ['Active', 'Testo CSS', 'css-text-3'],
  ['Focus', 'Font CSS', 'css-fonts-4'],
  ['Visited', 'Animazioni CSS', 'css-animations-1'],
]

function Samples() {
  const surface = useSurface()
  const [unavailable, setUnavailable] = useState(false)
  const [start, setStart] = useState(false)
  const [underlined, setUnderlined] = useState(false)
  const position = start ? 'start' : 'end'
  return (
    <article className="components component-guide">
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
        <Checkbox surface={surface} label="Icona a sinistra" size="touch" checked={start} onCheckedChange={setStart} />
        <Checkbox surface={surface} label="Sottolineatura a riposo" size="touch" checked={underlined} onCheckedChange={setUnderlined} />
        <Checkbox surface={surface} label="Disabilita i tre link" size="touch" checked={unavailable} onCheckedChange={setUnavailable} />
      </div>
      <h2>Nel testo</h2>
      <p className="link-copy" data-surface={surface}>Per scegliere il carattere e l’interlinea, consulta la <Link inline data-sample="default" href="#fondamenti/tipografia">guida alla tipografia e alle dimensioni del testo</Link>. Il link segue le righe del paragrafo e resta sottolineato.</p>
      <div className="link-states" data-surface={surface}>
        {states.map(([state, title, slug]) => (
          <div key={state}>
            <span>{state}</span>
            <Link rel="noreferrer" href={'https://www.w3.org/TR/' + slug + '/'} data-sample={state.toLowerCase()} icon={ArrowRight}>{title}</Link>
          </div>
        ))}
      </div>
      <DisabledComparison>
        {({ disabled }) => <>
          <Link data-sample="default" disabled={disabled} rel="noreferrer" href="https://www.w3.org/TR/css-color-4/">Colori CSS</Link>
          <Link data-sample="default" disabled={disabled} rel="noreferrer" href="https://www.w3.org/TR/css-sizing-3/" underlined>Dimensioni CSS</Link>
          <Link data-sample="default" disabled={disabled} rel="noreferrer" href="https://www.w3.org/TR/css-text-3/" icon={ArrowRight} iconPosition="start">Testo CSS</Link>
          <Link data-sample="default" disabled={disabled} rel="noreferrer" href="https://www.w3.org/TR/css-fonts-4/" target="_blank" underlined icon={ArrowUpRight}>Font CSS</Link>
          <p>Consulta la <Link data-sample="default" disabled={disabled} inline href="#fondamenti/tipografia">guida alla tipografia e alle dimensioni del testo</Link>.</p>
        </>}
      </DisabledComparison>
    </article>
  )
}

export function Reference() {
  const { surface, dark, change } = useStudioTheme()
  return (
    <StudioSurface.Provider value={surface}>
      <div className="studio-shell">
        {/* History must not restore a stale checkbox over the saved theme. */}
        <header><Switch autoComplete="off" label="Fondo scuro" size="touch" surface={surface} checked={dark} onCheckedChange={change} /></header>
        <main>
          <Samples />
          <div className="scia-study">
            <Link href="https://www.w3.org/TR/css-color-4/" rel="noreferrer" icon={ArrowRight}>Colori CSS</Link>
            <Link data-surface={surface} href="https://www.w3.org/TR/css-animations-1/" rel="noreferrer" icon={ArrowRight}>Animazioni CSS</Link>
          </div>
          <div className="link-guide">
            <div className="example-row native-variants">
              <Link href="https://www.w3.org/TR/css-fonts-4/" rel="noreferrer">Font CSS</Link>
              <Link href="https://www.w3.org/TR/css-sizing-3/" rel="noreferrer" underlined>Dimensioni CSS</Link>
            </div>
            <p><Link inline href="https://www.w3.org/TR/css-text-3/" rel="noreferrer">Regole del testo</Link></p>
          </div>
        </main>
      </div>
    </StudioSurface.Provider>
  )
}

createRoot(document.getElementById('root')!).render(<Reference />)
