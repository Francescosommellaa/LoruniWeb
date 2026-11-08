// Confirmed by the site owner on 2026-11-08. No company or tax identifier assumed.
// Keep unresolved facts null until supported by the actual configuration/contracts.
export const legalConfig = {
  updatedOn: '2026-11-08',
  displayDate: '8 novembre 2026',
  version: '2026-11-08.1',
  siteUrl: 'https://loruni.it',
  controller: {
    name: 'Francesco Sommella',
    capacity: 'persona fisica responsabile del sito loruni.it e del progetto commerciale LORUNI',
    address: 'Via Carlo Poerio 25, 80010 Quarto (NA)',
    privacyEmail: 'ciao@loruni.it',
    personalEmail: 'francescosommellaa@gmail.com',
    phone: '3773711446',
    phoneNote: 'Recapito temporaneo del titolare e del servizio clienti',
    dpo: null as string | null,
  },
  confirmations: {
    technicalLegalBasis: null as string | null,
    contactLegalBasis: null as string | null,
    hostingRetention: null as string | null,
    contactRetention: null as string | null,
    analyticsRetention: null as string | null,
    providerRoles: null as string | null,
    internationalTransfers: null as string | null,
    emailProviders: null as string | null,
    analyticsCookieLifetime: null as string | null,
  },
  // Setting this true requires a completed review, not just filling the fields.
  approvedForPublication: false,
}

export const legalDocuments = [
  {
    id: 'privacy', path: '/privacy-policy', title: 'Privacy Policy',
    description: 'Informazioni sui dati personali, sui servizi del sito Loruni e sui tuoi diritti.',
  },
  {
    id: 'cookies', path: '/cookie-policy', title: 'Cookie Policy',
    description: 'Cookie, statistiche facoltative e gestione delle preferenze sul sito Loruni.',
  },
] as const

export type LegalDocument = typeof legalDocuments[number]

export function getLegalDocument(pathname: string): LegalDocument | undefined {
  const path = pathname.replace(/\/$/, '').replace(/\.html$/, '')
  return legalDocuments.find(document => document.path === path)
}

export const legalPublicationIssues = [
  ...Object.entries(legalConfig.confirmations).filter(([, value]) => !value).map(([key]) => key),
  ...(!legalConfig.controller.dpo ? ['dpoStatus'] : []),
  ...(!legalConfig.approvedForPublication ? ['finalReview'] : []),
]

export const legalPagesAreComplete = legalPublicationIssues.length === 0

// Only authored path/title constants are inserted into CookieConsent's HTML API.
export const legalLinksHtml = legalDocuments.map(document =>
  `<a href="${document.path}">${document.title}</a>`,
).join(' · ')

export const legalSources = {
  gdpr: 'https://eur-lex.europa.eu/eli/reg/2016/679/oj/ita',
  code: 'https://www.garanteprivacy.it/codice',
  cookies: 'https://www.garanteprivacy.it/home/docweb/-/docweb-display/docweb/9677876',
  cookieFaq: 'https://www.garanteprivacy.it/faq/Cookie',
  rights: 'https://www.garanteprivacy.it/home/diritti/come-agire-per-tutelare-i-tuoi-dati-personali',
  googlePrivacy: 'https://policies.google.com/privacy?hl=it',
  googlePartners: 'https://policies.google.com/technologies/partner-sites?hl=it',
  googleCookies: 'https://support.google.com/analytics/answer/11397207?hl=it',
  vercelPrivacy: 'https://vercel.com/legal/privacy-notice',
  vercelDpa: 'https://vercel.com/legal/dpa',
}

export const cookieInventory = [
  {
    name: 'loruni_consent', provider: 'LORUNI, tramite CookieConsent locale',
    purpose: 'Ricorda categorie scelte, revisione, identificativo e date della scelta.',
    category: 'Necessari', duration: '182 giorni dalla scelta o dalla sua modifica',
    origin: 'Proprietario, host loruni.it, percorso /', consent: 'Non richiesto per questa funzione tecnica',
    status: 'Verificato: impostato dopo una scelta, anche di rifiuto.',
  },
  {
    name: '_ga', provider: 'Google Analytics 4',
    purpose: 'Distingue i browser nelle statistiche mediante un identificativo.',
    category: 'Statistiche', duration: 'Durata effettiva da verificare dopo la pubblicazione GTM',
    origin: 'Potenziale cookie proprietario scritto dal servizio Google', consent: 'Richiesto: Statistiche',
    status: 'Potenziale: non osservato nell’audit del sito pubblico dell’8 novembre 2026.',
  },
  {
    name: '_ga_* (nome completo da rilevare)', provider: 'Google Analytics 4',
    purpose: 'Mantiene informazioni sulla sessione statistica.',
    category: 'Statistiche', duration: 'Durata effettiva da verificare dopo la pubblicazione GTM',
    origin: 'Potenziale cookie proprietario scritto dal servizio Google', consent: 'Richiesto: Statistiche',
    status: 'Potenziale: non osservato nell’audit del sito pubblico dell’8 novembre 2026.',
  },
]
