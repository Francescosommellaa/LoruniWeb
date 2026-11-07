export interface ConsentSelection {
  preferences: boolean
  analytics: boolean
  marketing: boolean
}

type ConsentState = 'granted' | 'denied'
export type ConsentSource = 'first' | 'restored' | 'changed' | 'revoked'

declare global {
  interface Window {
    dataLayer: (IArguments | Record<string, unknown>)[]
    gtag: (command: 'consent', action: 'update', values: Record<string, ConsentState>) => void
    'ga-disable-G-M783ZW5QCD': boolean
  }
}

let previousSelection: ConsentSelection | undefined
let sequence = 0
let gtmRequested = false
let reloadPending = false

export function googleConsent(selection: ConsentSelection): Record<string, ConsentState> {
  const state = (accepted: boolean): ConsentState => accepted ? 'granted' : 'denied'
  return {
    analytics_storage: state(selection.analytics),
    ad_storage: state(selection.marketing),
    ad_user_data: state(selection.marketing),
    ad_personalization: state(selection.marketing),
    functionality_storage: state(selection.preferences),
    personalization_storage: state(selection.preferences),
    // Only necessary security purposes; no security vendor is installed here.
    security_storage: 'granted',
  }
}

function loadTagManager() {
  if (gtmRequested) return
  gtmRequested = true
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' })
  const script = document.createElement('script')
  script.id = 'loruni-gtm'
  script.async = true
  script.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-TDJ3BSZL'
  document.head.append(script)
  // No retries or consent dependency on onload: blockers leave the queue inert.
}

/** Called only from CookieConsent callbacks, after its state has been loaded. */
export function syncGoogleConsent(
  selection: ConsentSelection,
  source: Exclude<ConsentSource, 'revoked'>,
  revision: number,
) {
  const previous = previousSelection
  if (reloadPending || (previous &&
    previous.preferences === selection.preferences &&
    previous.analytics === selection.analytics &&
    previous.marketing === selection.marketing)) return

  const revoked = !!previous && (
    (previous.preferences && !selection.preferences) ||
    (previous.analytics && !selection.analytics) ||
    (previous.marketing && !selection.marketing)
  )
  // A loaded vendor cannot be unloaded reliably. Stop GA immediately, then
  // reload without waiting for GTM, a network request or an event callback.
  reloadPending = revoked && gtmRequested
  window['ga-disable-G-M783ZW5QCD'] = reloadPending || !selection.analytics
  previousSelection = { ...selection }

  window.gtag('consent', 'update', googleConsent(selection))
  window.dataLayer.push({
    event: 'cookie_consent_update',
    consent_source: revoked ? 'revoked' : source,
    consent_revision: revision,
    consent_sequence: ++sequence,
    consent_preferences: selection.preferences,
    consent_analytics: selection.analytics,
    consent_marketing: selection.marketing,
    consent_reload_required: reloadPending,
  })
  // The event above is synchronization ONLY, never a measurement trigger.
  // The GTM bridge must use updateConsentState and then cookie_consent_ready.
  // gtag's queued update alone does not guarantee ordering before an event.
  if (reloadPending) {
    window.setTimeout(() => window.location.reload(), 0)
  } else if (selection.analytics || selection.marketing) {
    loadTagManager()
  }
}
