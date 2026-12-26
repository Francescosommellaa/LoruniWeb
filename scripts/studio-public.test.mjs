import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { test } from 'node:test'

// Reject known disclosures without printing a matching value or a minified bundle.
function checkText(text, path) {
  const forbidden = [
    /(?:loruni-dev|lorunistudio\.pages\.dev|studio\.loruni\.it|cloudflareaccess\.com|Solo founder|prima revisione|autorizzerai|approvarlo)/i,
    /(?:[a-z]:[\\/]+(?:Users|LoruniWeb)[\\/]|\/home\/[^/]+\/|\.env\.|sourceMappingURL=)/i,
    /(?:-----BEGIN [\w ]*PRIVATE KEY-----|gh[pousr]_[a-z0-9]{20,}|github_pat_|Bearer\s+[\w.-]{12,}|(?:api[_-]?key|client[_-]?secret|access[_-]?token|password)["']?\s*[:=]\s*["'][^"']{6,})/i,
  ]
  if (forbidden.some(pattern => pattern.test(text))) throw new Error('Contenuto non pubblicabile in ' + path)
}

test('la consegna esclude riferimenti operativi, mappe e credenziali', () => {
  for (const path of readdirSync('dist-studio', { recursive: true })) {
    if (/\.(html|js|css|svg)$/.test(path) || path === '_headers') {
      checkText(readFileSync('dist-studio/' + path, 'utf8'), path)
    }
  }
})

test('le varianti negative bloccano la pubblicazione senza riportare il valore', () => {
  for (const text of ['Solo founder', '//# sourceMappingURL=app.js.map', 'client_secret="example-value"', 'Bearer example-value']) {
    assert.throws(() => checkText(text, 'test.js'), { message: 'Contenuto non pubblicabile in test.js' })
  }
})
