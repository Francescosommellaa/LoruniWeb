import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { test } from 'node:test'
import { privacyPolicy, retentionDeadline, retentionExpired, retentionDueForReview } from '../src/lib/privacy-policy.ts'
import { legalConfig, legalPublicationIssues } from '../src/lib/legal-config.ts'

test('retention starts at closure and expires at the exact boundary, including leap years', () => {
  const closed = new Date('2028-02-29T12:30:00Z')
  const original = closed.getTime()
  assert.equal(retentionDeadline('contact', closed).getTime(), original + 180 * 86400000)
  assert.equal(closed.getTime(), original, 'do not mutate the source record')
  const deadline = retentionDeadline('privacyRequest', closed)
  assert.equal(retentionExpired('privacyRequest', closed, new Date(deadline.getTime() - 1)), false)
  assert.equal(retentionExpired('privacyRequest', closed, deadline), true)
  assert.throws(() => retentionDeadline('contact', 'not a date'), TypeError)
  assert.throws(() => retentionDeadline('unclassified', closed), TypeError)
  assert.throws(() => retentionExpired('contact', closed, new Date('invalid')), TypeError)
  assert.equal(retentionDueForReview('privacyRequest', closed, new Date(deadline.getTime() - 30 * 86400000 - 1)), false)
  assert.equal(retentionDueForReview('privacyRequest', closed, new Date(deadline.getTime() - 30 * 86400000)), true)
  assert.equal(retentionDueForReview('privacyRequest', closed, deadline), true)
})

test('public disclosures use adopted policies without pretending provider contracts are verified', () => {
  assert.equal(legalConfig.confirmations.technicalLegalBasis, privacyPolicy.legalBases.technical)
  assert.equal(legalConfig.confirmations.contactLegalBasis, privacyPolicy.legalBases.contact)
  assert.ok(Object.values(legalConfig.confirmations).every(value => typeof value === 'string' && value.length > 20))
  assert.ok(!legalPublicationIssues.includes('dpoStatus'))
  assert.ok(legalPublicationIssues.includes('providerContractReview'))
  assert.equal(legalConfig.approvedForPublication, false)
  assert.equal(privacyPolicy.governance.dpo, 'non_required_current_scope')
  assert.equal(privacyPolicy.governance.dpia, 'non_required_current_scope')
  const unresolved = Object.entries(legalConfig).flatMap(([group, value]) =>
    value && typeof value === 'object' ? Object.entries(value).filter(([, item]) => item === null).map(([key]) => `${group}.${key}`) : [])
  assert.deepEqual(unresolved, ['business.vatNumber', 'business.venueAddress', 'business.publicPhone'])
})

test('new browser persistence or direct network integrations require a privacy review', async () => {
  // The current landing has no application persistence or direct fetch calls.
  // Do not bypass this gate with an allowlist entry: add a retention decision,
  // deletion enforcement and a focused behavioral test for the new data flow.
  async function inspect(directory) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const path = `${directory}/${entry.name}`
      if (entry.isDirectory()) await inspect(path)
      else if (/\.tsx?$/.test(path)) {
        const source = await readFile(path, 'utf8')
        assert.doesNotMatch(source, /\b(?:localStorage|sessionStorage|indexedDB)\s*(?:\.|\[)/, `${path}: persistence needs a retention/deletion review`)
        assert.doesNotMatch(source, /\b(?:fetch|XMLHttpRequest|WebSocket)\s*\(|\bsendBeacon\s*\(/, `${path}: new data flow needs a privacy review`)
      }
    }
  }
  await inspect('src')
})

// Hosting migration: fail if runtime SDKs, consent hooks or collector URLs are reintroduced.
test('no previous hosting analytics integrations remain in runtime or dependencies', async () => {
  const forbidden = /@vercel\/(?:analytics|speed-insights)|syncVercelStatistics|\/_vercel\//i
  for (const path of ['package.json', 'pnpm-lock.yaml']) {
    assert.doesNotMatch(await readFile(path, 'utf8'), forbidden, path)
  }
  async function inspect(directory) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const path = `${directory}/${entry.name}`
      if (entry.isDirectory()) await inspect(path)
      else if (/\.tsx?$/.test(path)) {
        assert.doesNotMatch(await readFile(path, 'utf8'), /Vercel/i, path)
      }
    }
  }
  await inspect('src')
})
