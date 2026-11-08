// Confirmed by the site owner on 2026-11-08. No company or tax identifier assumed.
// Keep unresolved facts null until supported by the actual configuration/contracts.
import { privacyPolicy } from './privacy-policy.ts'

export const legalConfig = {
  updatedOn: '2026-11-08',
  displayDate: '8 novembre 2026',
  version: '2026-11-08.4',
  siteUrl: 'https://loruni.it',
  controller: {
    name: 'Francesco Sommella',
    capacity: 'persona fisica responsabile del sito loruni.it e del progetto commerciale LORUNI',
    address: 'Via Carlo Poerio 25, 80010 Quarto (NA)',
    privacyEmail: 'ciao@loruni.it',
    personalEmail: 'francescosommellaa@gmail.com',
    phone: '3773711446',
    phoneNote: 'Recapito temporaneo del titolare e del servizio clienti',
  },
  // These are future commercial details, not missing identity of the current controller.
  business: {
    vatNumber: null as string | null,
    venueAddress: null as string | null,
    publicPhone: null as string | null,
  },
  providerReview: {
    status: 'not_verified' as 'not_verified' | 'verified',
    reason: 'Compatibilità Hobby/uso commerciale e condizioni, ruoli e trasferimenti effettivamente applicabili ai servizi non dimostrati dalla sola documentazione pubblica.',
  },
  confirmations: {
    technicalLegalBasis: privacyPolicy.legalBases.technical,
    contactLegalBasis: privacyPolicy.legalBases.contact,
    hostingRetention: `LORUNI non ha un database dei visitatori né un archivio proprio dei log di accesso. Eventuali copie diagnostiche create dal titolare devono essere ridotte ai dati necessari ed eliminate entro ${privacyPolicy.retention.diagnosticDaysAfterClosure} giorni dalla chiusura del problema. I dati tecnici ricevuti direttamente da Vercel seguono i criteri del fornitore: necessità di erogazione del servizio, sicurezza e obblighi applicabili. Non è disponibile una durata complessiva verificata per ogni registro o copia della piattaforma.`,
    contactRetention: `Richieste generali via email o telefono: cancellazione entro ${privacyPolicy.retention.contactDaysAfterClosure} giorni dalla chiusura. Richieste sui diritti privacy: soli elementi necessari a documentare il riscontro per un massimo di ${privacyPolicy.retention.privacyRequestDaysAfterClosure} giorni dalla chiusura. Revisione almeno ogni ${privacyPolicy.retention.reviewIntervalDays} giorni, eliminando anche ciò che scadrebbe prima della revisione successiva, comprese copie e cestino gestibili. Una controversia o uno specifico obbligo possono giustificare la sola conservazione necessaria, con motivo e scadenza documentati; nessuna proroga automatica.`,
    analyticsRetention: `Nella proprietà GA4, l’8 novembre 2026 sono stati impostati ${privacyPolicy.retention.gaEventMonths} mesi per i dati evento e ${privacyPolicy.retention.gaUserMonths} mesi per i dati utente; rinnovo alla nuova attività disattivato. Google indica applicazione delle modifiche dopo 24 ore. Questi controlli non determinano la conservazione di tutti i report aggregati. LORUNI non prevede esportazioni sistematiche dei dati statistici.`,
    vercelStatisticsRetention: 'Vercel dichiara che la sessione visitatore di Web Analytics viene eliminata dopo 24 ore; questo non equivale alla cancellazione di tutti i dati aggregati o tecnici. Web Analytics e Speed Insights restano soggetti ai criteri di conservazione del fornitore. La finestra dei report del piano Hobby non è una garanzia sulla conservazione complessiva. LORUNI non crea archivi o esportazioni parallele di questi dati.',
    providerRoles: 'Il titolare decide finalità e attivazione degli strumenti del sito. Vercel riceve i dati tecnici per hosting/distribuzione e, previo consenso, visite e prestazioni. Google riceve i dati necessari a Tag Manager e Analytics dopo il consenso pertinente. Email e telefonate sono trattate dai servizi usati per quelle comunicazioni: il recapito Gmail utilizza Google; i DNS del dominio indicano instradamento Aruba. I ruoli e le condizioni dei fornitori dipendono dal singolo servizio e dagli accordi applicabili; non si attestano accordi individuali non verificati.',
    internationalTransfers: 'I fornitori possono trattare dati anche negli Stati Uniti o in altri paesi esterni allo Spazio economico europeo. Le loro informative descrivono localizzazioni e meccanismi di trasferimento, incluse decisioni di adeguatezza o clausole contrattuali ove applicabili. Non viene garantita una localizzazione esclusiva in UE né attestata l’applicabilità di una specifica garanzia al singolo account senza verifica. Puoi chiedere al titolare informazioni e copia dei riferimenti pertinenti.',
    emailProviders: 'Le email inviate al recapito Gmail sono gestite dal servizio Google. Per il dominio loruni.it i DNS pubblici indicano instradamento sull’infrastruttura Aruba; non permettono di determinare eventuali inoltri, copie o localizzazioni effettive. Le comunicazioni non transitano attraverso un modulo o un database di questo sito. Per informazioni sui servizi consulta le informative Google e Aruba collegate qui sotto.',
    analyticsCookieLifetime: `Il tag GA4 è configurato con cookie_flags=SameSite=Lax;Secure, cookie_expires=${privacyPolicy.googleTag.cookie_expires} (${privacyPolicy.retention.analyticsCookieDays} giorni) e cookie_update=false. La scadenza di _ga non viene prolungata a ogni pagina. Il cookie di sessione _ga_M783ZW5QCD ha mostrato invece un aggiornamento della scadenza con l’attività: 180 giorni dall’ultimo aggiornamento. I browser possono applicare limiti più brevi; alla revoca vengono rimossi i cookie conosciuti gestibili. La durata dei cookie è distinta dalla conservazione dei dati presso Google.`,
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
  // Transparent text is not evidence of a provider agreement or transfer mechanism.
  ...(legalConfig.providerReview.status !== 'verified' ? ['providerContractReview'] : []),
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
  arubaPrivacy: 'https://www.aruba.it/informativa_arubaspa.pdf',
  googleCookieSettings: 'https://developers.google.com/tag-platform/security/guides/customize-cookies',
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
    value: 'Le statistiche si avviano dopo consenso. Nei test Chromium sul dominio pubblico, con GTM Live versione3, non sono state osservate richieste Analytics prima del consenso, dopo rifiuto o con solo Marketing. Con Statistiche è stata ricevuta una richiesta page_view per documento autorizzato, con risposta HTTP 204; cookie _ga e _ga_M783ZW5QCD con Secure, SameSite Lax e 180 giorni. La revoca interrompe le nuove misurazioni e rimuove i cookie conosciuti gestibili.',
    status: 'verificato', source: 'GTM Live versione3 e prove Chromium reali; docs/PRIVACY-OPERATIONS.md', checkedOn: '2026-11-08',
  },
  google: {
    value: 'Google Analytics 4 viene usato per statistiche facoltative. Google Signals, personalizzazione pubblicitaria e raccolta granulare di posizione e dispositivo sono disattivati nella proprietà; raccolta di dati forniti dagli utenti e misurazione avanzata non sono attivate. Anche il tag imposta allow_google_signals e allow_ad_personalization_signals a false. Non sono aggiunti User-ID, email o numeri di telefono ai dati Analytics.',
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
    category: 'Statistiche', duration: `${privacyPolicy.retention.analyticsCookieDays} giorni configurati; scadenza non rinnovata a ogni pagina`,
    origin: 'Proprietario scritto da Google, dominio .loruni.it, path /; SameSite=Lax, Secure', consent: 'Richiesto: Statistiche',
    status: 'Durata e flag verificati in Chromium con la configurazione corretta dell’8 novembre 2026. Assente dopo rifiuto/solo Marketing e rimosso alla revoca; soggetto ai limiti del browser.',
  },
  {
    name: '_ga_M783ZW5QCD', provider: 'Google Analytics 4',
    purpose: 'Mantiene informazioni sulla sessione statistica.',
    category: 'Statistiche', duration: `${privacyPolicy.retention.analyticsCookieDays} giorni dall’ultimo aggiornamento della sessione osservato; il test ha rilevato il rinnovo di questo cookie all’attività`,
    origin: 'Proprietario scritto da Google, dominio .loruni.it, path /; SameSite=Lax, Secure', consent: 'Richiesto: Statistiche',
    status: 'Durata e flag verificati in Chromium con la configurazione corretta dell’8 novembre 2026. Assente dopo rifiuto/solo Marketing e rimosso alla revoca; soggetto ai limiti del browser.',
  },
  {
    name: 'Vercel Web Analytics / Speed Insights (senza cookie)', provider: 'Vercel',
    purpose: 'Conteggio delle visite e misurazione delle prestazioni; strumenti diversi dai cookie.',
    category: 'Statistiche', duration: 'Nessun cookie; sessione visitatore Web Analytics eliminata dopo 24 ore secondo Vercel. Per gli altri dati valgono i criteri del fornitore, distinti dalla finestra dei report.',
    origin: 'Script e endpoint sul dominio del sito, infrastruttura Vercel', consent: 'Richiesto in questa implementazione: Statistiche',
    status: 'Attivi in produzione dopo consenso nel deployment a2aedca; endpoint di entrambi verificati con HTTP200. Nessun nuovo cookie osservato nelle prove.',
  },
]
