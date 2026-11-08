import { legalConfig, legalPagesAreComplete, type LegalDocument } from './legal-config'

export function applyLegalMetadata(document: LegalDocument) {
  window.document.title = `${document.title} — Loruni`
  window.document.querySelector('meta[name="description"]')?.setAttribute('content', document.description)
  const canonical = window.document.createElement('link')
  canonical.rel = 'canonical'
  canonical.href = `${legalConfig.siteUrl}${document.path}`
  if (!window.document.querySelector('link[rel="canonical"]')) window.document.head.append(canonical)
  if (!legalPagesAreComplete && !window.document.querySelector('meta[name="robots"]')) {
    const robots = window.document.createElement('meta')
    robots.name = 'robots'
    robots.content = 'noindex, follow'
    window.document.head.append(robots)
  }
}
