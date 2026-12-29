import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const files = root => readdirSync(root, { recursive: true, withFileTypes: true })
  .filter(entry => entry.isFile()).map(entry => join(entry.parentPath, entry.name))

function checkCursors(root) {
  const cursors = new Set(['rest', 'hover', 'press', 'text', 'image', 'card', 'link', 'drag', 'disabled', 'loading'])
  for (const file of files(root)) {
    const path = file.replaceAll('\\', '/').slice(root.length + 1)
    if (!/cursor-(rest|hover|press|text|image|card|link|drag|disabled|loading)-/.test(path) && !/^assets\/cursor-.*\.svg$/.test(path)) continue
    const cursor = /^assets\/cursor-(rest|hover|press|text|image|card|link|drag|disabled|loading)-[\w-]+\.svg$/.exec(path)
    assert.ok(cursor, path)
    assert.ok(cursors.delete(cursor[1]), 'Stato Cursor duplicato')
    assert.ok(readFileSync(file).equals(readFileSync('src/components/cursor/cursor-' + cursor[1] + '.svg')), path)
  }
  assert.deepEqual([...cursors], [], 'Mancano i cursori in ' + root)
}

test('lo Studio mantiene un ingresso distinto e distribuisce solo asset condivisi e codice proprio', () => {
  assert.ok(existsSync('dist-studio/index.html'), 'Build Studio assente')
  const index = readFileSync('dist-studio/index.html', 'utf8')
  assert.match(index, /<title>Loruni Studio/)
  assert.match(index, /noindex/)
  assert.match(index, /href="\/favicon\.ico\?v=[a-f0-9]+"[^>]*media="\(prefers-color-scheme: light\)"/)
  assert.match(index, /href="\/favicon-dark\.ico\?v=[a-f0-9]+"[^>]*media="\(prefers-color-scheme: dark\)"/)
  assert.match(index, /href="\/design-system.css"/)
  const headers = readFileSync('dist-studio/_headers', 'utf8')
  assert.match(headers, /Cache-Control: private, no-store/)
  assert.match(headers, /X-Robots-Tag: noindex/)
  assert.match(headers, /frame-ancestors 'none'/)
  checkCursors('dist-studio')
  let feedbackIcon = false
  for (const file of files('dist-studio')) {
    const path = file.replaceAll('\\', '/').slice('dist-studio/'.length)
    if (/^assets\/message-circle-circle-color-[\w-]+\.svg$/.test(path)) {
      assert.equal(feedbackIcon, false, 'Icona Feedback duplicata')
      assert.ok(readFileSync(file).equals(readFileSync('src/icons/actions/message-circle-circle-color.svg')),
        'Icona Feedback diversa dall’originale')
      feedbackIcon = true
      continue
    }
    if (/^assets\/cursor-.*\.svg$/.test(path)) {
      assert.match(path, /^assets\/cursor-(rest|hover|press|text|image|card|link|drag|disabled|loading)-[\w-]+\.svg$/)
      continue
    }
    assert.match(path, /^(index\.html|_headers|assets\/[\w.-]+\.(js|css)|fonts\/[\w.-]+\.(css|txt|ttf)|brand\/[\w-]+\.svg|favicon(?:-dark)?\.ico|design-system\.css)$/)
    if (/\.(html|css|js)$/.test(file)) {
      assert.doesNotMatch(readFileSync(file, 'utf8'), /googletagmanager|dataLayer|cookie-preferences|loruni-bar|privacy-policy|cookie-policy|\/home\//i)
    }
  }
  assert.ok(feedbackIcon, 'Icona Feedback mancante')
  for (const asset of ['design-system.css', 'favicon.ico', 'favicon-dark.ico', 'brand/wordmark-ink.svg', 'brand/wordmark-paper.svg', 'fonts/fonts.css']) {
    assert.ok(readFileSync('dist-studio/' + asset).equals(readFileSync('public/' + asset)), asset)
  }
})

test('la distribuzione del sito non contiene pagine, link o codice dello Studio', () => {
  assert.ok(existsSync('dist/index.html'))
  checkCursors('dist')
  for (const file of files('dist')) {
    assert.doesNotMatch(file, /studio/i)
    if (/\.(html|css|js)$/.test(file)) {
      assert.doesNotMatch(readFileSync(file, 'utf8'), /Loruni Studio|studio\.loruni\.it|studio-shell|#fondamenti|#componenti/i)
    }
  }
})
