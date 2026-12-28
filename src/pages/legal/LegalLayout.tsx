import type { ReactNode } from 'react'
import { Brand } from '../../components/Brand'
import { ArrowLeft } from 'lucide-react'
import { NavigationLink } from '../../components/NavigationLink'
import { SiteFooter } from '../../components/SiteFooter'
import { preparePage } from '../../lib/prepare-page'
import { legalConfig, legalPagesAreComplete, type LegalDocument } from '../../lib/legal-config'
import './legal.css'

export interface LegalSection {
  id: string
  title: string
  content: ReactNode
}

export function Confirmation({ value, missing }: { value: string | null; missing: string }) {
  return <p className={!value ? 'legal-pending' : undefined}>{value || `Da confermare: ${missing}.`}</p>
}

export function LegalLayout({ document, sections }: { document: LegalDocument; sections: LegalSection[] }) {
  return (
    <div className="site-shell legal-shell">
      <a className="skip-link" href="#main">Vai al contenuto</a>
      <header className="site-header flex items-center justify-between" onMouseOver={preparePage} onFocus={preparePage}>
        <a className="brand-home" href="/" aria-label="Loruni — pagina iniziale">
          <Brand variant="wordmark" decorative className="header-brand" />
        </a>
        <NavigationLink className="legal-home" href="/" surface="ghost" icon={ArrowLeft} iconPosition="start">Torna al sito</NavigationLink>
      </header>
      <main id="main" className="legal-main" tabIndex={-1}>
        <div className="legal-heading">
          <p className="legal-eyebrow">Informazioni legali</p>
          <h1>{document.title}</h1>
          <p className="legal-intro">{document.description}</p>
          <p className="legal-date">Aggiornamento: <time dateTime={legalConfig.updatedOn}>{legalConfig.displayDate}</time></p>
        </div>
        {!legalPagesAreComplete && (
          <aside className="legal-review" aria-labelledby="legal-review-title">
            <h2 id="legal-review-title">Versione in verifica</h2>
            <p>Identità e recapiti attuali del titolare sono confermati. Finalità, basi e criteri di conservazione sono descritti nelle sezioni pertinenti. Restano limiti nella verifica delle condizioni dei fornitori, esplicitati nel testo: questa versione non attesta la conformità legale definitiva. I dati commerciali del locale saranno aggiornati quando disponibili.</p>
          </aside>
        )}
        <div className="legal-grid">
          <nav className="legal-toc" aria-label={`Indice ${document.title}`}>
            <p>In questa pagina</p>
            <ol>{sections.map(section => <li key={section.id}><NavigationLink className="index-entry" matchLocation href={`#${section.id}`}>{section.title}</NavigationLink></li>)}</ol>
          </nav>
          <article className="legal-body" aria-label={document.title} onMouseOver={preparePage} onFocus={preparePage}>
            {sections.map((section, index) => (
              <section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`}>
                <h2 id={`${section.id}-title`}>{index + 1}. {section.title}</h2>
                {section.content}
              </section>
            ))}
          </article>
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
