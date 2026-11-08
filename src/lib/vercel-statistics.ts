import * as CookieConsent from 'vanilla-cookieconsent'
import { privacyPolicy } from './privacy-policy'

let allowed = false
let loading: Promise<void> | undefined

// Only public document paths may enter telemetry. Future routes need review.
export function publicStatisticsUrl(raw: string): string | null {
  try {
    const url = new URL(raw)
    const path = url.pathname.replace(/\/$/, '').replace(/\.html$/, '') || '/'
    if (!(privacyPolicy.publicTelemetryPaths as readonly string[]).includes(path)) return null
    return `${url.origin}${path}`
  } catch {
    return null
  }
}

function canSend() {
  // Recheck the official cookie at send time too (expiry/revision/other tabs).
  return allowed && CookieConsent.validConsent() && CookieConsent.acceptedCategory('analytics')
}

export function syncVercelStatistics(accepted: boolean) {
  allowed = accepted
  if (!accepted || !import.meta.env.PROD) return
  // Outside React: one initialization per document, including StrictMode.
  loading ??= Promise.all([
    import('@vercel/analytics'),
    import('@vercel/speed-insights'),
  ]).then(([analytics, speed]) => {
    if (!canSend()) return
    analytics.inject({
      mode: 'production', debug: false,
      // Relative paths avoid development CDN scripts and keep the site origin.
      scriptSrc: '/_vercel/insights/script.js',
      beforeSend: event => {
        const url = publicStatisticsUrl(event.url)
        return canSend() && event.type === 'pageview' && url ? { ...event, url } : null
      },
    })
    speed.injectSpeedInsights({
      debug: false, sampleRate: 1, softNavs: false,
      scriptSrc: '/_vercel/speed-insights/script.js',
      beforeSend: event => {
        const url = publicStatisticsUrl(event.url)
        return canSend() && url ? { ...event, url, route: new URL(url).pathname } : null
      },
    })
  }).catch(() => {
    // A blocked SDK leaves the site usable. No retries or consent bypass.
  })
}
