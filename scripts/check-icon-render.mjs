import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { build } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const { output } = await build({
  configFile: false, publicDir: false, logLevel: 'error',
  build: { write: false, rollupOptions: { input: 'scripts/icon-reference.tsx' } },
})
const icons = output.filter(file => file.fileName.endsWith('.svg'))
assert.equal(icons.length, 3, 'Solo gli SVG importati devono entrare nella build')

const browser = await chromium.launch({ channel: 'chrome' })
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 844 }, hasTouch: width < 700 })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.route('**/*', route => {
      const url = new URL(route.request().url())
      const file = output.find(asset => '/' + asset.fileName === url.pathname)
      if (url.pathname === '/') return route.fulfill({
        contentType: 'text/html',
        headers: { 'Content-Security-Policy': "default-src 'self'; img-src 'self' blob:" },
        body: `<!doctype html><meta name="viewport" content="width=device-width">
          <link rel="stylesheet" href="/tokens.css">
          <link rel="stylesheet" href="/${output.find(asset => asset.fileName.endsWith('.css')).fileName}">
          <main></main><script type="module" src="/${output.find(asset => asset.isEntry).fileName}"></script>`,
      })
      if (url.pathname === '/tokens.css') return route.fulfill({ contentType: 'text/css',
        body: readFileSync('public/design-system.css', 'utf8') + '\nsection { display:flex; width:72px }' })
      if (!file) return route.abort()
      if (file.type === 'chunk') return route.fulfill({ contentType: 'text/javascript', body: file.code })
      return route.fulfill({ contentType: icons.includes(file) ? 'image/svg+xml' : 'text/css',
        body: Buffer.from(file.source) })
    })
    await page.goto('http://localhost/')
    await page.getByRole('img', { name: 'Instagram' }).waitFor({ timeout: 5000 })
    assert.equal(await page.getByRole('img').count(), 1)
    assert.equal(await page.getByRole('button', { name: 'Salva' }).count(), 1)
    assert.equal(await page.getByRole('link', { name: 'Home' }).count(), 1)
    assert.equal(await page.getByRole('link', { name: 'Instagram' }).count(), 1)
    assert.deepEqual(await page.locator('button svg, a svg').evaluateAll(nodes =>
      nodes.map(node => node.getBoundingClientRect().width)), [16, 20, 24])
    const rows = page.locator('section')
    await page.locator('img').evaluateAll(images => Promise.all(images.map(image => image.decode())))
    const original = await rows.last().screenshot()
    assert.ok(original.equals(await rows.first().screenshot()), 'I pixel devono coincidere con gli originali')
    assert.deepEqual(errors, [])
    console.log(width, 'px · icone, nomi accessibili e dimensioni verificati')
    await page.close()
  }
} finally {
  await browser.close()
}
