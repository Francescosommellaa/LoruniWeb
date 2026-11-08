// Decisions adopted for the current landing page on 2026-11-08.
// Provider-controlled retention is described separately; it is not a site SLA.
export const privacyPolicy = {
  adoptedOn: '2026-11-08',
  scope: 'Landing informativa di un cocktail bar; nessun account, pagamento, modulo o prenotazione online.',
  governance: {
    mfa: 'Confermata dal titolare per tutti gli account l’8 novembre 2026.',
    dpo: 'non_required_current_scope',
    dpia: 'non_required_current_scope',
    reassessOn: 'Nuovi trattamenti ad alto rischio, profilazione, dati particolari o monitoraggio su larga scala.',
  },
  legalBases: {
    technical: 'Articolo 6, paragrafo 1, lettera f), GDPR: interesse legittimo a fornire le pagine richieste, ricordare e rispettare le scelte e proteggere il servizio da abusi. Dati limitati al funzionamento e alla sicurezza, separati dalle statistiche facoltative; puoi opporti nei presupposti di legge.',
    contact: 'Per informazioni generali: articolo 6, paragrafo 1, lettera f), GDPR, interesse legittimo a rispondere alla richiesta spontanea usando soltanto i dati pertinenti. Per richieste di misure precontrattuali dell’interessato: articolo 6, paragrafo 1, lettera b). Per l’esercizio dei diritti privacy: articolo 6, paragrafo 1, lettera c), obblighi previsti dal GDPR.',
    statistics: 'Articolo 6, paragrafo 1, lettera a), GDPR: consenso facoltativo alla categoria Statistiche, revocabile in ogni momento.',
  },
  retention: {
    consentDays: 182,
    analyticsCookieDays: 180,
    analyticsIdentityCookieRenewal: false,
    gaEventMonths: 2,
    gaUserMonths: 2,
    gaResetOnActivity: false,
    contactDaysAfterClosure: 180,
    privacyRequestDaysAfterClosure: 365,
    incidentDaysAfterClosure: 730,
    diagnosticDaysAfterClosure: 7,
    reviewIntervalDays: 30,
  },
  storage: {
    // No application database, mailbox access, or server deletion job exists.
    applicationDatabase: false,
    telemetryExports: false,
    contactEnforcement: 'manual_monthly_review',
    providerEnforcement: 'provider_controls_and_policies',
  },
  publicTelemetryPaths: ['/', '/privacy-policy', '/cookie-policy'],
  googleTag: {
    cookie_flags: 'SameSite=Lax;Secure',
    cookie_expires: 180 * 86400,
    cookie_update: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  },
} as const

// Reuse for future queues/backends. Time starts when the request is closed,
// never when somebody opens or edits its record. A legal hold is separate.
const managedRetention = {
  contact: privacyPolicy.retention.contactDaysAfterClosure,
  privacyRequest: privacyPolicy.retention.privacyRequestDaysAfterClosure,
  incident: privacyPolicy.retention.incidentDaysAfterClosure,
  diagnostic: privacyPolicy.retention.diagnosticDaysAfterClosure,
} as const
export type ManagedRecordKind = keyof typeof managedRetention

export function retentionDeadline(kind: ManagedRecordKind, closedAt: string | Date): Date {
  const closed = new Date(closedAt)
  if (!Number.isFinite(closed.getTime())) throw new TypeError('Data di chiusura non valida')
  if (!Object.hasOwn(managedRetention, kind)) throw new TypeError('Tipo di conservazione non definito')
  return new Date(closed.getTime() + managedRetention[kind] * 86400000)
}

export function retentionExpired(kind: ManagedRecordKind, closedAt: string | Date, now: Date): boolean {
  if (!Number.isFinite(now.getTime())) throw new TypeError('Data di verifica non valida')
  return now.getTime() >= retentionDeadline(kind, closedAt).getTime()
}

// A monthly review removes records that would expire before the next review,
// so batching never adds another month to the stated maximum retention.
export function retentionDueForReview(kind: ManagedRecordKind, closedAt: string | Date, now: Date): boolean {
  if (!Number.isFinite(now.getTime())) throw new TypeError('Data di verifica non valida')
  return retentionDeadline(kind, closedAt).getTime() <= now.getTime() + privacyPolicy.retention.reviewIntervalDays * 86400000
}
