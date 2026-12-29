import { Banner } from '../src/components/Banner'
import { Breadcrumbs } from '../src/components/Breadcrumbs'
import { PageDirections } from '../studio/navigation-link/PageDirections'
import { SectionNav } from '../studio/navigation-link/SectionNav'
import { createRoot } from 'react-dom/client'
import { Switch } from '../src/components/Switch'
import { StudioSurface, useStudioTheme } from '../studio/theme'
import { ArrowDown, ArrowLeft, ArrowRight, House } from 'lucide-react'
import { NavigationLink } from '../src/components/NavigationLink'
import { DisabledComparison } from '../studio/DisabledComparison'

const destinations = [
  ['Button', '#componenti/button'],
  ['Link', '#componenti/link'],
  ['NavigationLink', '#componenti/navigation-link'],
]

export function Reference() {
  const { surface, dark, change } = useStudioTheme()
  return (
    <StudioSurface.Provider value={surface}>
      <div className="studio-shell">
        <header><Switch label="Fondo scuro" size="touch" surface={surface} checked={dark} onCheckedChange={change} /></header>
        <main>
          <article className="components component-guide navigation-guide">
            <div className="navigation-preview">
              {['Verticale', 'Orizzontale'].map(layout => (
                <section key={layout}>
                  <h2>Menu {layout.toLowerCase()}</h2>
                  <nav aria-label={'Componenti · ' + layout}>
                    {destinations.map(([title, href]) => (
                      <NavigationLink className="index-entry" matchLocation key={href} href={href}>{title}</NavigationLink>
                    ))}
                  </nav>
                </section>
              ))}
            </div>
            <div className="navigation-states">
              {([['Default', 'default'], ['Hover', 'hover'], ['Active', 'active'], ['Focus', 'focus']] as const).map(([state, sample]) => (
                <div key={state}>
                  <span>{state}</span>
                  {destinations.slice(1).map(([title, href]) => (
                    <NavigationLink matchLocation key={href} href={href} surface="ghost" data-sample={sample}>{title}</NavigationLink>
                  ))}
                </div>
              ))}
            </div>
            <div className="navigation-surfaces">
              <div><NavigationLink href="#fondamenti/colori" surface="primary" icon={ArrowRight}>Colori</NavigationLink><span>Primary</span></div>
              <div><NavigationLink href="#fondamenti/materiali" surface="secondary">Materiali</NavigationLink><span>Secondary</span></div>
              <div><NavigationLink href="#fondamenti" surface="ghost" icon={ArrowLeft} iconPosition="start">Torna a Fondamenti</NavigationLink><span>Ghost</span></div>
            </div>
            <DisabledComparison>
              {({ disabled }) => <>
                <NavigationLink disabled={disabled} href="#componenti/button">Button</NavigationLink>
                <NavigationLink disabled={disabled} href="#fondamenti/materiali" size="small">Materiali</NavigationLink>
                <NavigationLink disabled={disabled} href="#fondamenti/colori" surface="primary" icon={ArrowRight}>Colori</NavigationLink>
                <NavigationLink disabled={disabled} href="#fondamenti/dimensioni" surface="secondary" size="small">Dimensioni</NavigationLink>
                <NavigationLink disabled={disabled} href="#fondamenti" surface="ghost" icon={ArrowLeft} iconPosition="start">Fondamenti</NavigationLink>
                <NavigationLink disabled={disabled} href="#panoramica" icon={House} aria-label="Pagina iniziale" />
                <NavigationLink disabled={disabled} href="#fondamenti/raggi" surface="secondary" fullWidth icon={ArrowRight}>Raggi e bordi delle superfici</NavigationLink>
                <NavigationLink disabled={disabled} href="#fondamenti/tipografia"><span aria-hidden="true">Aa</span>Tipografia</NavigationLink>
                <NavigationLink disabled={disabled} href="https://loruni.it/#bar" scia="plain" icon={ArrowDown} iconPosition="start">Scorri</NavigationLink>
                <NavigationLink disabled={disabled} href="https://loruni.it/#cocktail" scia="underlined" icon={ArrowDown}>Scegli il tuo gusto</NavigationLink>
              </>}
            </DisabledComparison>
          </article>
          <section className="native-navigation">
            <Banner title="Luce al tramonto" size="small" action={{ label: 'Vedi gradienti', href: '#fondamenti/gradienti' }} />
            <Breadcrumbs label="Percorso compresso" maxItems={2} items={[
              { label: 'Panoramica', href: '#panoramica' }, { label: 'Fondamenti', href: '#fondamenti' },
              { label: 'Colori', href: '#fondamenti/colori' }, { label: 'Neutri' },
            ]} />
            <NavigationLink scia="plain" data-card="" href="#componenti/button">Pulsanti</NavigationLink>
            <NavigationLink scia="underlined" href="#componenti/link">Scopri Link</NavigationLink>
            <SectionNav sections={['Panoramica', 'Fondamenti', 'Componenti']} section="Componenti" label="Sezioni" />
            <PageDirections current="#componenti/collapse" label="Direzioni" catalog={[
              { title: 'Banner', href: '#componenti/banner' }, { title: 'Collapse', href: '#componenti/collapse' },
              { title: 'Brace', href: '#componenti/brace' },
            ]} />
          </section>
        </main>
      </div>
    </StudioSurface.Provider>
  )
}

createRoot(document.getElementById('root')!).render(<Reference />)
