import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const files = root => readdirSync(root, { recursive: true, withFileTypes: true })
  .filter(entry => entry.isFile()).map(entry => join(entry.parentPath, entry.name))

const portraits = new Map(['elena', 'marco', 'sara', 'andrea'].map(name =>
  [name, readFileSync('studio/avatar/avatar-' + name + '.webp')]))
const film = { mp4: readFileSync('studio/vermilion.mp4'), webp: readFileSync('studio/vermilion.webp') }

function checkCursors(root) {
  const cursors = new Set(['rest', 'hover', 'press', 'text', 'image', 'card', 'link', 'drag', 'disabled', 'loading',
    'expand', 'collapse', 'previous', 'next', 'draw', 'play', 'pause', 'email', 'phone', 'download'])
  for (const file of files(root)) {
    const path = file.replaceAll('\\', '/').slice(root.length + 1)
    if (!/cursor-(rest|hover|press|text|image|card|link|drag|disabled|loading|expand|collapse|previous|next|draw|play|pause|email|phone|download)-/.test(path) && !/^assets\/cursor-.*\.svg$/.test(path)) continue
    const cursor = /^assets\/cursor-(rest|hover|press|text|image|card|link|drag|disabled|loading|expand|collapse|previous|next|draw|play|pause|email|phone|download)-[\w-]+\.svg$/.exec(path)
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
  const photos = new Set(['spritz', 'negroni', 'salvia', 'martini', 'espresso', 'ciliegia'])
  const missingFilm = new Set(Object.keys(film))
  const missingPortraits = new Set(portraits.keys())
  let bookmark = false
  for (const file of files('dist-studio')) {
    const path = file.replaceAll('\\', '/').slice('dist-studio/'.length)
    assert.doesNotMatch(path, /message-circle-circle-color/, 'Feedback usa il fumetto nel colore del testo')
    if (/^assets\/cursor-.*\.svg$/.test(path)) {
      assert.match(path, /^assets\/cursor-(rest|hover|press|text|image|card|link|drag|disabled|loading|expand|collapse|previous|next|draw|play|pause|email|phone|download)-[\w-]+\.svg$/)
      continue
    }
    if (/^assets\/bookmark-outline-color-[\w-]+\.svg$/.test(path)) {
      assert.equal(bookmark, false, 'Segnalibro duplicato')
      assert.ok(readFileSync(file).equals(readFileSync('src/icons/actions/bookmark-outline-color.svg')), path)
      bookmark = true
      continue
    }
    const portrait = /^assets\/avatar-([a-z]+)-[\w-]+\.webp$/.exec(path)
    if (portrait) {
      assert.ok(missingPortraits.delete(portrait[1]), 'Ritratto di Avatar estraneo o duplicato ' + path)
      assert.ok(readFileSync(file).equals(portraits.get(portrait[1])), path)
      continue
    }
    const video = /^assets\/vermilion-[\w-]+\.(mp4|webp)$/.exec(path)
    if (video) {
      assert.ok(missingFilm.delete(video[1]), 'Asset Video duplicato ' + path)
      assert.ok(readFileSync(file).equals(film[video[1]]), path)
      continue
    }
    const photo = /^assets\/scroller-([a-z]+)-[\w-]+\.webp$/.exec(path)
    if (photo) {
      assert.ok(photos.delete(photo[1]), 'Foto estranea o duplicata ' + path)
      assert.ok(readFileSync(file).equals(readFileSync('studio/scroller/scroller-' + photo[1] + '.webp')), path)
      continue
    }
    assert.match(path, /^(index\.html|_headers|assets\/[\w.-]+\.(js|css)|fonts\/[\w.-]+\.(css|txt|ttf)|brand\/[\w-]+\.svg|favicon(?:-dark)?\.ico|design-system\.css)$/)
    if (/\.(html|css|js)$/.test(file)) {
      assert.doesNotMatch(readFileSync(file, 'utf8'), /googletagmanager|dataLayer|cookie-preferences|loruni-bar|privacy-policy|cookie-policy|\/home\//i)
    }
  }
  assert.deepEqual([...photos], [], 'Mancano foto di Scroller')
  assert.deepEqual([...missingFilm], [], 'Mancano asset di Video')
  assert.ok(bookmark, 'Manca il segnalibro di Empty State')
  assert.deepEqual([...missingPortraits], [], 'Mancano ritratti di Avatar')
  for (const asset of ['design-system.css', 'favicon.ico', 'favicon-dark.ico', 'brand/wordmark-ink.svg', 'brand/wordmark-paper.svg', 'fonts/fonts.css']) {
    assert.ok(readFileSync('dist-studio/' + asset).equals(readFileSync('public/' + asset)), asset)
  }
})

test('la distribuzione del sito non contiene pagine, link o codice dello Studio', () => {
  assert.ok(existsSync('dist/index.html'))
  checkCursors('dist')
  for (const file of files('dist')) {
    assert.doesNotMatch(file, /studio/i)
    assert.doesNotMatch(file, /vermilion.*\.(mp4|webp)$/i)
    if (/\.(mp4|webp)$/i.test(file)) {
      const content = readFileSync(file)
      assert.ok(!content.equals(film.mp4) && !content.equals(film.webp), file)
    }
    assert.doesNotMatch(file, /scroller-.*\.webp$/i)
    assert.doesNotMatch(file, /avatar-(?:elena|marco|sara|andrea).*\.webp$/i)
    if (/\.webp$/i.test(file)) {
      const bytes = readFileSync(file)
      for (const portrait of portraits.values()) assert.ok(!bytes.equals(portrait), file)
    }
    if (/\.(html|css|js)$/.test(file)) {
      assert.doesNotMatch(readFileSync(file, 'utf8'), /Loruni Studio|studio\.loruni\.it|studio-shell|#fondamenti|#componenti/i)
    }
  }
})
