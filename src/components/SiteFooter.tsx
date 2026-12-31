import { Brand } from './Brand'
import { NavigationLink } from './NavigationLink'
import { CookiePreferences } from './CookiePreferences'
import { legalDocuments } from '../lib/legal-config'
import { preparePage } from '../lib/prepare-page'

export function SiteFooter({ note = 'Un nuovo inizio.' }: { note?: string }) {
  return (
    <footer data-surface="dark" className="site-footer flex items-center justify-between">
      <Brand variant="wordmark" tone="paper" className="footer-brand" />
      <nav className="footer-links dark-controls" aria-label="Informazioni legali e consenso" onMouseOver={preparePage} onFocus={preparePage}>
        {legalDocuments.map(document => (
          <NavigationLink key={document.id} href={document.path} scia="underlined">{document.title}</NavigationLink>
        ))}
        <CookiePreferences footer />
      </nav>
      <span className="footer-note">{note}</span>
    </footer>
  )
}
