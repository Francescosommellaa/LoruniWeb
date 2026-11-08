import { Brand } from './Brand'
import { showCookiePreferences } from '../lib/cookie-consent'
import { legalDocuments } from '../lib/legal-config'

export function SiteFooter() {
  return (
    <footer className="site-footer flex items-center justify-between gap-6">
      <Brand variant="wordmark" tone="paper" className="footer-brand" />
      <nav className="footer-links" aria-label="Informazioni legali e consenso">
        {legalDocuments.map(document => (
          <a key={document.id} href={document.path}>{document.title}</a>
        ))}
        <button type="button" className="cookie-preferences" onClick={showCookiePreferences} aria-haspopup="dialog">
          Preferenze cookie
        </button>
      </nav>
      <span>Un nuovo inizio.</span>
    </footer>
  )
}
