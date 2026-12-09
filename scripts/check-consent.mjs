import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import vm from 'node:vm'

let moduleId = 0
async function harness(run) {
  const scripts = []
  const timers = []
  let reloads = 0
  const oldWindow = globalThis.window
  const oldDocument = globalThis.document
  const dataLayer = []
  globalThis.window = {
    dataLayer,
    gtag() { dataLayer.push(arguments) },
    setTimeout(callback, delay) { timers.push({ callback, delay }) },
    location: { reload() { reloads++ } },
  }
  globalThis.document = {
    createElement: () => ({}),
    head: { append: script => scripts.push(script) },
  }
  try {
    const module = await import(`../src/lib/consent-mode.ts?test=${++moduleId}`)
    await run({ ...module, scripts, timers, dataLayer, reloads: () => reloads })
  } finally {
    if (oldWindow === undefined) delete globalThis.window
    else globalThis.window = oldWindow
    if (oldDocument === undefined) delete globalThis.document
    else globalThis.document = oldDocument
  }
}

const denied = { preferences: false, analytics: false, marketing: false }
const all = { preferences: true, analytics: true, marketing: true }
const updates = queue => queue.filter(item => item.event === 'cookie_consent_update')

test('all eight category combinations map independently to Google consent', async () => {
  await harness(({ googleConsent }) => {
    for (let mask = 0; mask < 8; mask++) {
      const selection = { preferences: !!(mask & 1), analytics: !!(mask & 2), marketing: !!(mask & 4) }
      const state = accepted => accepted ? 'granted' : 'denied'
      assert.deepEqual(googleConsent(selection), {
        analytics_storage: state(selection.analytics),
        ad_storage: state(selection.marketing),
        ad_user_data: state(selection.marketing),
        ad_personalization: state(selection.marketing),
        functionality_storage: state(selection.preferences),
        personalization_storage: state(selection.preferences),
        security_storage: 'granted',
      })
    }
  })
})

test('rejection/preferences do not load GTM; duplicate state does not publish', async () => {
  await harness(({ syncGoogleConsent, scripts, dataLayer }) => {
    syncGoogleConsent(denied, 'first', 1)
    syncGoogleConsent(denied, 'changed', 1)
    syncGoogleConsent({ ...denied, preferences: true }, 'changed', 1)
    assert.equal(scripts.length, 0)
    assert.equal(updates(dataLayer).length, 2)
    assert.equal(updates(dataLayer)[0].consent_source, 'first')
    assert.equal(window['ga-disable-G-M783ZW5QCD'], true)
  })
})

test('stored marketing-only consent loads one container, keeps GA disabled', async () => {
  await harness(({ syncGoogleConsent, scripts, dataLayer }) => {
    syncGoogleConsent({ ...denied, marketing: true }, 'restored', 1)
    assert.equal(window['ga-disable-G-M783ZW5QCD'], true)
    assert.equal(updates(dataLayer)[0].consent_source, 'restored')
    assert.equal(scripts.length, 1)
    assert.equal(scripts[0].src, 'https://www.googletagmanager.com/gtm.js?id=GTM-TDJ3BSZL')
    assert.equal(dataLayer[0][0], 'consent')
    assert.equal(dataLayer[0][1], 'update')
    assert.equal(dataLayer[1].event, 'cookie_consent_update')
    assert.equal(dataLayer[2].event, 'gtm.js')
    syncGoogleConsent(all, 'changed', 1)
    assert.equal(scripts.length, 1)
    assert.equal(window['ga-disable-G-M783ZW5QCD'], false)
    assert.equal(updates(dataLayer)[1].consent_sequence, 2)
  })
})

test('revocation stops GA immediately and reloads without waiting for blocked GTM', async () => {
  await harness(({ syncGoogleConsent, scripts, timers, dataLayer, reloads }) => {
    syncGoogleConsent(all, 'first', 1)
    // No onload/eventCallback simulated: the container can be blocked forever.
    syncGoogleConsent({ ...denied, analytics: true }, 'changed', 1)
    assert.equal(window['ga-disable-G-M783ZW5QCD'], true)
    assert.equal(updates(dataLayer).at(-1).consent_source, 'revoked')
    assert.equal(updates(dataLayer).at(-1).consent_reload_required, true)
    syncGoogleConsent(all, 'changed', 1)
    assert.equal(updates(dataLayer).length, 2)
    assert.equal(scripts.length, 1)
    assert.equal(timers.length, 1)
    assert.equal(timers[0].delay, 0)
    timers[0].callback()
    assert.equal(reloads(), 1)
  })
})

test('analytics revocation preserves Marketing and reloads while GTM is pending', async () => {
  await harness(({ syncGoogleConsent, scripts, timers, dataLayer, reloads }) => {
    syncGoogleConsent({ ...denied, analytics: true, marketing: true }, 'first', 1)
    syncGoogleConsent({ ...denied, marketing: true }, 'changed', 1)
    assert.equal(window['ga-disable-G-M783ZW5QCD'], true)
    const revoked = updates(dataLayer).at(-1)
    assert.equal(revoked.consent_source, 'revoked')
    assert.equal(revoked.consent_analytics, false)
    assert.equal(revoked.consent_marketing, true)
    assert.equal(revoked.consent_reload_required, true)
    syncGoogleConsent(all, 'changed', 1)
    assert.equal(updates(dataLayer).length, 2)
    assert.equal(scripts.length, 1)
    assert.equal(timers.length, 1)
    assert.equal(timers[0].delay, 0)
    timers[0].callback()
    assert.equal(reloads(), 1)
  })
})

test('preferences-only revocation does not reload a page without GTM', async () => {
  await harness(({ syncGoogleConsent, timers, dataLayer }) => {
    syncGoogleConsent({ ...denied, preferences: true }, 'first', 1)
    syncGoogleConsent(denied, 'changed', 1)
    assert.equal(updates(dataLayer).at(-1).consent_source, 'revoked')
    assert.equal(updates(dataLayer).at(-1).consent_reload_required, false)
    assert.equal(timers.length, 0)
  })
})

test('GTM bridge calls the native API before ready, denies malformed input and suppresses reload events', async () => {
  const code = await readFile(new URL('../docs/gtm/consent-bridge.js', import.meta.url), 'utf8')
  function execute(fields) {
    const calls = []
    vm.runInNewContext(code, {
      data: { ...fields, gtmOnSuccess: () => calls.push(['success']) },
      require(name) {
        if (name === 'updateConsentState') return state => calls.push(['update', state])
        if (name === 'createQueue') return key => {
          assert.equal(key, 'dataLayer')
          return event => calls.push(['push', event])
        }
        throw new Error(`Unexpected API ${name}`)
      },
    })
    return JSON.parse(JSON.stringify(calls))
  }
  const accepted = execute({ ...all, reloadRequired: false, sequence: 1, revision: 1, source: 'first' })
  assert.deepEqual(accepted.map(call => call[0]), ['update', 'push', 'success'])
  assert.equal(accepted[1][1].event, 'cookie_consent_ready')
  assert.equal(accepted[0][1].analytics_storage, 'granted')
  const marketingOnly = execute({ ...denied, marketing: true, reloadRequired: false, sequence: 1, revision: 1, source: 'restored' })
  assert.deepEqual(marketingOnly.map(call => call[0]), ['update', 'push', 'success'])
  assert.equal(marketingOnly[0][1].analytics_storage, 'denied')
  assert.equal(marketingOnly[0][1].ad_storage, 'granted')
  assert.equal(marketingOnly[1][1].event, 'cookie_consent_ready')
  assert.equal(marketingOnly[1][1].consent_analytics, false)
  assert.equal(marketingOnly[1][1].consent_marketing, true)
  const revoked = execute({ ...denied, reloadRequired: true })
  assert.deepEqual(revoked.map(call => call[0]), ['update', 'success'])
  const malformed = execute({ analytics: 'true', marketing: 1, preferences: undefined })
  assert.equal(malformed[0][1].analytics_storage, 'denied')
  assert.equal(malformed[0][1].ad_storage, 'denied')
  assert.deepEqual(malformed.map(call => call[0]), ['update', 'success'])
  // This checks the bridge contract, not the real GTM scheduler or permissions.
})
