import { createRoot } from 'react-dom/client'
import { Brand } from '../src/components/Brand'
import './studio.css'

const sections = [
  {
    id: 'panoramica',
    label: 'Panoramica',
    title: 'Design System',
    intro: 'La guida all’identità visiva e ai componenti digitali di Loruni.',
    content: (
      <>
        <h2>Come consultare la guida</h2>
        <p>In Fondamenti trovi i caratteri, gli stili e le indicazioni per usare il marchio. La sezione Componenti raccoglierà gli elementi dell’interfaccia e le loro varianti.</p>
      </>
    ),
  },
  {
    id: 'fondamenti',
    label: 'Fondamenti',
    title: 'Fondamenti',
    intro: 'Lo Studio usa gli stessi stili e gli stessi originali del sito.',
    content: (
      <>
        <h2>Tipografia</h2>
        <p>Arimo per la lettura e i controlli dell’interfaccia. Instrument Serif per i titoli e le espressioni del marchio.</p>
        <h2>Stili e marchio</h2>
        <p>Colori, spaziature, dimensioni, raggi, gradienti e ombre seguono una scala condivisa. Nei formati piccoli si usa il logotipo senza diciture o il solo simbolo.</p>
      </>
    ),
  },
  {
    id: 'componenti',
    label: 'Componenti',
    title: 'Componenti',
    intro: 'Il catalogo dei componenti è in preparazione.',
    content: <p>Per conoscere gli stili e il marchio di Loruni, consulta i Fondamenti.</p>,
  },
]

const root = createRoot(document.getElementById('root')!)

function render() {
  const section = sections.find(item => item.id === location.hash.slice(1)) ?? sections[0]
  document.title = section.title + ' · Loruni Studio'
  root.render(
    <div className="studio-shell">
      <a className="skip" href="#contenuto" onClick={event => {
        event.preventDefault()
        document.querySelector('main')?.focus()
      }}>Vai al contenuto</a>
      <header>
        <Brand variant="wordmark" />
        <span>Studio</span>
      </header>
      <div className="layout">
        <nav aria-label="Design System">
          {sections.map(item => (
            <a key={item.id} href={'#' + item.id} aria-current={section === item ? 'page' : undefined}>
              {item.label}
            </a>
          ))}
        </nav>
        <main id="contenuto" tabIndex={-1} aria-labelledby="titolo">
          <h1 id="titolo">{section.title}</h1>
          <p className="intro">{section.intro}</p>
          {section.content}
        </main>
      </div>
    </div>,
  )
}

window.addEventListener('hashchange', () => {
  render()
  document.querySelector('main')?.focus()
})
render()
