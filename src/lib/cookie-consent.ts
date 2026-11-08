import * as CookieConsent from 'vanilla-cookieconsent'
import { syncGoogleConsent, type ConsentSelection } from './consent-mode'
import { getLegalDocument, legalLinksHtml } from './legal-config'
import { syncVercelStatistics } from './vercel-statistics'
import { privacyPolicy } from './privacy-policy'

// Increment when purposes/vendors change; update the copy and inventory too.
export const CONSENT_REVISION = 2
const analyticsCookies = [/^_ga(?:_|$)/, /^_gid$/, /^_gat(?:_|$)/]
const marketingCookies = [/^_gcl_(?:au|aw|dc|gs|gb)$/]

function cookiesToClear(patterns: RegExp[]): CookieConsent.CookieItem[] {
  const cookies: CookieConsent.CookieItem[] = patterns.map(name => ({ name, path: '/' }))
  // Also clear known first-party cookies scoped to the parent production domain.
  if (location.hostname === 'loruni.it' || location.hostname.endsWith('.loruni.it')) {
    cookies.push(...patterns.map(name => ({ name, path: '/', domain: '.loruni.it' })))
  }
  return cookies
}

function clearRejectedCookies(selection: ConsentSelection) {
  const cookies = [
    ...(!selection.analytics ? cookiesToClear(analyticsCookies) : []),
    ...(!selection.marketing ? cookiesToClear(marketingCookies) : []),
  ]
  for (const cookie of cookies) {
    CookieConsent.eraseCookies(cookie.name, cookie.path, cookie.domain)
  }
}

function selectionFromCookie(cookie: CookieConsent.CookieValue): ConsentSelection {
  return {
    preferences: cookie.categories.includes('preferences'),
    analytics: cookie.categories.includes('analytics'),
    marketing: cookie.categories.includes('marketing'),
  }
}

let initialization: Promise<void> | undefined
let firstConsent = false
let consentChannel: BroadcastChannel | undefined
let rememberedCookie = ''

// The payload contains no consent identifier or choices. Other tabs reload the
// official cookie state, so expired, deleted and revised choices fail closed too.
const cookieSnapshot = () => JSON.stringify(CookieConsent.getCookie())
function rememberConsent(notify: boolean) {
  rememberedCookie = cookieSnapshot()
  if (notify) consentChannel?.postMessage('consent-changed')
}

function installConsentSynchronization() {
  rememberConsent(false)
  const reconcile = () => {
    if (rememberedCookie === cookieSnapshot()) return
    window['ga-disable-G-M783ZW5QCD'] = true
    syncVercelStatistics(false)
    window.location.reload()
  }
  if (typeof BroadcastChannel === 'function') {
    consentChannel = new BroadcastChannel('loruni-consent')
    consentChannel.addEventListener('message', event => {
      if (event.data === 'consent-changed') reconcile()
    })
  }
  // Fallback for browsers without BroadcastChannel, and for cookie expiry or
  // deletion while a tab is inactive. Installed once by the cached initialization.
  window.addEventListener('focus', reconcile)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') reconcile()
  })
}

export function initializeCookieConsent(): Promise<void> {
  // Outside React effects, with a cached promise: StrictMode cannot double-run it.
  initialization ??= CookieConsent.run({
    mode: 'opt-in',
    // Reading an information notice must not require a consent decision.
    autoShow: !getLegalDocument(window.location.pathname),
    revision: CONSENT_REVISION,
    disablePageInteraction: false,
    hideFromBots: false,
    manageScriptTags: false, // Google via GTM; Vercel via the statistics gate.
    cookie: {
      name: 'loruni_consent',
      domain: '', // host-only; no cross-subdomain consent assumed
      path: '/',
      secure: true,
      sameSite: 'Lax',
      expiresAfterDays: privacyPolicy.retention.consentDays,
    },
    guiOptions: {
      consentModal: { layout: 'box wide', position: 'bottom left', equalWeightButtons: true },
      preferencesModal: { layout: 'box', equalWeightButtons: true },
    },
    categories: {
      necessary: { enabled: true, readOnly: true },
      preferences: { enabled: false },
      analytics: { enabled: false, autoClear: { cookies: cookiesToClear(analyticsCookies) } },
      marketing: { enabled: false, autoClear: { cookies: cookiesToClear(marketingCookies) } },
    },
    // onFirstConsent is followed by onConsent; do not publish twice.
    onFirstConsent: () => { firstConsent = true },
    onConsent: ({ cookie }) => {
      const selection = selectionFromCookie(cookie)
      clearRejectedCookies(selection)
      rememberConsent(firstConsent)
      syncVercelStatistics(selection.analytics)
      syncGoogleConsent(selection, firstConsent ? 'first' : 'restored', CONSENT_REVISION)
      firstConsent = false
    },
    onChange: ({ cookie }) => {
      const selection = selectionFromCookie(cookie)
      clearRejectedCookies(selection)
      rememberConsent(true)
      syncVercelStatistics(selection.analytics)
      syncGoogleConsent(selection, 'changed', CONSENT_REVISION)
    },
    onModalReady: ({ modalName, modal }) => {
      if (modalName !== 'consentModal') return
      // Keep visual order and keyboard order identical. Retain official buttons,
      // listeners, semantics and focus management; only move their DOM nodes.
      const group = modal.querySelector('.cm__btn-group')
      for (const role of ['necessary', 'show', 'all']) {
        const button = modal.querySelector<HTMLButtonElement>(`[data-role="${role}"]`)
        if (button) group?.append(button)
      }
      modal.querySelectorAll('.cm__btn-group').forEach(element => {
        if (!element.childElementCount) element.remove()
      })
    },
    language: {
      default: 'it',
      translations: {
        it: {
          consentModal: {
            title: 'I cookie, secondo te.',
            description: 'Usiamo un cookie tecnico per ricordare la tua scelta. Con il tuo consenso attiviamo le statistiche Google Analytics e Vercel Web Analytics e le misure di prestazione Vercel Speed Insights. Preferenze e marketing sono predisposti per servizi futuri. Puoi rifiutare e cambiare idea in qualsiasi momento.',
            acceptNecessaryBtn: 'Rifiuta tutti',
            showPreferencesBtn: 'Personalizza',
            acceptAllBtn: 'Accetta tutti',
            revisionMessage: 'Abbiamo aggiornato le finalità o i servizi. Ti chiediamo di scegliere di nuovo.',
            footer: legalLinksHtml,
          },
          preferencesModal: {
            title: 'Le tue preferenze sui cookie',
            acceptNecessaryBtn: 'Rifiuta tutti',
            acceptAllBtn: 'Accetta tutti',
            savePreferencesBtn: 'Salva le mie scelte',
            closeIconLabel: 'Chiudi senza modificare le preferenze',
            serviceCounterLabel: 'Servizio|Servizi',
            sections: [
              {
                description: 'Scegli separatamente le categorie facoltative. Puoi riaprire questo pannello dal comando “Preferenze cookie” nel footer. Se revochi un’autorizzazione dopo l’avvio dei servizi, la pagina si ricarica per interromperli.',
              },
              {
                title: 'Necessari · sempre attivi',
                description: 'Il cookie loruni_consent conserva le categorie scelte e la revisione per 182 giorni sul dispositivo. Non serve a misurare le visite o a fare pubblicità. Non puoi disattivarlo da questo pannello.',
                linkedCategory: 'necessary',
              },
              {
                title: 'Preferenze',
                description: 'Categoria riservata a future funzioni facoltative, come la memorizzazione di impostazioni personali. Al momento non è collegata ad alcun servizio. Prima di aggiungerne uno aggiorneremo queste informazioni e richiederemo una nuova scelta.',
                linkedCategory: 'preferences',
              },
              {
                title: 'Statistiche',
                description: 'Autorizza Google Analytics 4 tramite Google Tag Manager, Vercel Web Analytics per le visite e Vercel Speed Insights per le prestazioni. Gli strumenti Vercel non usano cookie secondo la documentazione del fornitore, ma qui richiedono comunque questa scelta. Script e invii restano bloccati se rifiuti; la revoca interrompe gli invii e ricarica la pagina.',
                linkedCategory: 'analytics',
              },
              {
                title: 'Marketing',
                description: 'Servizi pubblicitari non ancora attivi. Se verranno introdotti Google Ads o Meta Pixel, aggiorneremo le informazioni e richiederemo una nuova scelta. Questa categoria è facoltativa e indipendente dalle statistiche.',
                linkedCategory: 'marketing',
              },
              {
                title: 'Informative e diritti',
                description: `Puoi consultare ${legalLinksHtml} senza accettare cookie facoltativi. Le pagine distinguono le informazioni confermate da quelle ancora in verifica. Aprire un collegamento non modifica la tua scelta.`,
              },
            ],
          },
        },
      },
    },
  }).then(() => {
    // Also remove known stale optional cookies on an expired/invalid consent.
    if (!CookieConsent.validConsent()) {
      clearRejectedCookies({ preferences: false, analytics: false, marketing: false })
    }
    installConsentSynchronization()
  })
  return initialization
}

export function showCookiePreferences() {
  void initializeCookieConsent().then(() => CookieConsent.showPreferences())
}
