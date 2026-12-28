import { Brand } from './Brand'
import { Link } from './Link'
import { showCookiePreferences } from '../lib/cookie-consent'
import { legalDocuments } from '../lib/legal-config'
import { preparePage } from '../lib/prepare-page'

export function SiteFooter({ note = 'Un nuovo inizio.' }: { note?: string }) {
  return (
    <footer data-surface="dark" className="site-footer flex items-center justify-between">
      <Brand variant="wordmark" tone="paper" className="footer-brand" />
      <nav className="footer-links" aria-label="Informazioni legali e consenso" onMouseOver={preparePage} onFocus={preparePage}>
        {legalDocuments.map(document => (
          <Link key={document.id} href={document.path} underlined>{document.title}</Link>
        ))}
        <button type="button" className="cookie-preferences" onClick={showCookiePreferences} aria-haspopup="dialog">
          Preferenze cookie
        </button>
      </nav>
      <span className="footer-note">{note}</span>
    </footer>
  )
}
