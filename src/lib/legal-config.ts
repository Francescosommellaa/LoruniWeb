// Confirmed by the site owner on 2026-11-08. No company or tax identifier assumed.
// Keep unresolved facts null until supported by the actual configuration/contracts.
export const legalConfig = {
  updatedOn: '2026-11-08',
  displayDate: '8 novembre 2026',
  version: '2026-11-08.3',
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
    analyticsRetention: 'Nella proprietà GA4 verificata l’8 novembre 2026: dati evento 2 mesi; dati utente 14 mesi, con reimpostazione alla nuova attività attiva. Questi controlli non determinano la durata di tutti i report aggregati. Eventuali esportazioni e altri archivi richiedono una verifica separata.' as string | null,
    vercelStatisticsRetention: null as string | null,
    providerRoles: null as string | null,
    internationalTransfers: null as string | null,
    emailProviders: null as string | null,
    analyticsCookieLifetime: 'Dopo la pubblicazione GTM versione 2, nei test Chromium dell’8 novembre 2026 sono stati osservati _ga e _ga_M783ZW5QCD, dominio .loruni.it e percorso /. Scadenza rilevata: 13 dicembre 2027, circa 400 giorni dalla prova, rinnovata al caricamento successivo. È un riscontro di questo browser, non una durata garantita per ogni dispositivo o il periodo di conservazione dei dati Google.' as string | null,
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
  vercelTerms: 'https://vercel.com/legal/terms',
  vercelLogs: 'https://vercel.com/docs/logs/runtime',
  vercelAnalytics: 'https://vercel.com/docs/analytics/privacy-policy',
  vercelSpeed: 'https://vercel.com/docs/speed-insights/privacy-policy',
  googleRetention: 'https://support.google.com/analytics/answer/7667196?hl=it',
  googleTerms: 'https://business.safety.google/adsprocessorterms/',
  arubaDkim: 'https://guide.aruba.it/hosting-e-domini/email/gestione-email/sicurezza-e-storico-accessi/usare-dkim',
}

export interface LegalEvidence {
  value: string
  status: 'verificato' | 'dichiarato dal titolare' | 'da confermare'
  source: string
  checkedOn: string
}

// Evidence is distinct from legal approval and from the publication gate above.
export const legalAudit = {
  production: {
    value: 'GTM versione 2 è stato pubblicato l’8 novembre 2026. Nei successivi test Chromium sul dominio pubblico non sono state osservate richieste Analytics prima del consenso, dopo rifiuto o con solo Marketing. Con Statistiche è stata ricevuta una richiesta page_view per documento autorizzato, con risposta HTTP 204 da Google; osservati i cookie _ga e _ga_M783ZW5QCD. La revoca interrompe le nuove misurazioni e rimuove i cookie gestiti, anche tra schede della stessa origine.',
    status: 'verificato', source: 'GTM Live versione2 e prove Chromium reali; docs/GTM-PRODUCTION-VERIFICATION.md', checkedOn: '2026-11-08',
  },
  google: {
    value: 'Verifica account GA4 dell’8 novembre 2026: Google Signals e misurazione avanzata disattivati; nessun collegamento Google Ads. Le impostazioni della proprietà consentono invece la personalizzazione degli annunci in 307 regioni su 307 e la raccolta granulare di posizione e dispositivo è attiva. Il tag GTM Live imposta allow_google_signals e allow_ad_personalization_signals al booleano false; raccolta automatica di dati forniti dagli utenti e interazioni automatiche aggiuntive del contenitore sono state disattivate. Le impostazioni della proprietà restano un livello distinto da rivalutare.',
    status: 'verificato', source: 'GA4, Amministrazione → Raccolta dei dati / Stream di dati / Collegamenti Google Ads', checkedOn: '2026-11-08',
  },
  hosting: {
    value: 'Vercel distribuisce le risorse del sito. Dopo il deployment a2aedca pubblicato dal titolare l’8 novembre 2026, Web Analytics è stato abilitato nel piano incluso e sono stati verificati gli endpoint reali di Web Analytics e Speed Insights. Entrambi si attivano esclusivamente con Statistiche accettate; le funzioni tecniche di hosting restano distinte dalla misurazione facoltativa.',
    status: 'verificato', source: 'Vercel produzione a2aedca, dashboard e risposte HTTP200 dei collector; docs/GTM-PRODUCTION-VERIFICATION.md', checkedOn: '2026-11-08',
  },
  email: {
    value: 'I DNS pubblici del dominio indicano un MX su mx.loruni.it, SPF con include Aruba, un record DKIM sul selettore a1 e DMARC con p=none. L’instradamento è riconducibile all’infrastruttura Aruba. Questo non prova dove siano conservati i messaggi, gli inoltri attivi, la firma dei messaggi effettivi o i tempi di conservazione. Il recapito Gmail utilizza inoltre il servizio di posta Google.',
    status: 'verificato', source: 'DNS MX/TXT e PTR dell’8 novembre 2026; guida ufficiale Aruba DKIM; recapito Gmail dichiarato dal titolare', checkedOn: '2026-11-08',
  },
  vercelStatistics: {
    value: 'Questa versione integra Vercel Web Analytics per le visite e Speed Insights per le prestazioni, esclusivamente dopo consenso Statistiche. Secondo Vercel non usano cookie; ricevono dati della richiesta e dati tecnici come browser, dispositivo e area geografica, oltre alle pagine o alle metriche di prestazione. Il codice filtra gli URL ai tre percorsi pubblici conosciuti, senza query o frammenti, e non aggiunge eventi personalizzati. Il referrer e i metadati gestiti internamente dagli script restano soggetti al comportamento del fornitore.',
    status: 'verificato', source: 'SDK ufficiali, src/lib/vercel-statistics.ts, documentazione Vercel e prove produzione dopo deployment a2aedca', checkedOn: '2026-11-08',
  },
} satisfies Record<string, LegalEvidence>

export const cookieInventory = [
  {
    name: 'loruni_consent', provider: 'LORUNI, tramite CookieConsent locale',
    purpose: 'Ricorda categorie scelte, revisione, identificativo e date della scelta.',
    category: 'Necessari', duration: '182 giorni dalla scelta o dalla sua modifica',
    origin: 'Proprietario, host-only loruni.it, path /; Secure, SameSite=Lax, leggibile da JavaScript', consent: 'Non richiesto per questa funzione tecnica',
    status: 'Osservato in produzione l’8 novembre 2026: scadenza 9 maggio 2027 dopo la scelta di prova. Nessun valore o identificativo riportato.',
  },
  {
    name: '_ga', provider: 'Google Analytics 4',
    purpose: 'Distingue i browser nelle statistiche mediante un identificativo.',
    category: 'Statistiche', duration: 'Circa 400 giorni osservati in Chromium; scadenza 13 dicembre 2027 nella prova dell’8 novembre 2026, rinnovo al caricamento',
    origin: 'Proprietario scritto da Google, dominio .loruni.it, path /; SameSite=Lax, Secure non presente nella prova', consent: 'Richiesto: Statistiche',
    status: 'Osservato dopo consenso con GTM Live versione2; assente dopo rifiuto/solo Marketing e rimosso alla revoca. Scadenze soggette ai browser.',
  },
  {
    name: '_ga_M783ZW5QCD', provider: 'Google Analytics 4',
    purpose: 'Mantiene informazioni sulla sessione statistica.',
    category: 'Statistiche', duration: 'Circa 400 giorni osservati in Chromium; scadenza 13 dicembre 2027 nella prova dell’8 novembre 2026, rinnovo al caricamento',
    origin: 'Proprietario scritto da Google, dominio .loruni.it, path /; SameSite=Lax, Secure non presente nella prova', consent: 'Richiesto: Statistiche',
    status: 'Osservato dopo consenso con GTM Live versione2; assente dopo rifiuto/solo Marketing e rimosso alla revoca. Scadenze soggette ai browser.',
  },
  {
    name: 'Vercel Web Analytics / Speed Insights (senza cookie)', provider: 'Vercel',
    purpose: 'Conteggio delle visite e misurazione delle prestazioni; strumenti diversi dai cookie.',
    category: 'Statistiche', duration: 'Nessuna scadenza cookie; conservazione lato fornitore da confermare',
    origin: 'Script e endpoint sul dominio del sito, infrastruttura Vercel', consent: 'Richiesto in questa implementazione: Statistiche',
    status: 'Attivi in produzione dopo consenso nel deployment a2aedca; endpoint di entrambi verificati con HTTP200. Nessun nuovo cookie osservato nelle prove.',
  },
]
