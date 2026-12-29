import { codeToggle, expectCode } from './studio-code-panel.mjs'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4429, strictPort: true }, logLevel: 'error',
})
const browser = await chromium.launch({ channel: 'chrome' })

async function check(width) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, hasTouch: width < 700,
    reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
  await page.goto('http://127.0.0.1:4429/#componenti/button')
  const article = page.locator('main article')
  await article.evaluate(el => Promise.all([document.fonts.ready, ...el.getAnimations().map(a => a.finished)]))
  await setTheme(page, width === 390 ? 'light' : 'dark')
  const example = article.locator('.component-example').filter({ has: page.getByRole('heading', { name: 'Varianti', exact: true }) })
  const toggle = codeToggle(example)
  await expectCode(toggle, false)
  const fog = page.locator('.nebbia i')
  const settle = () => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
  if (width === 1440) {
    await toggle.evaluate(el => scrollBy({ top: el.getBoundingClientRect().top - 140, behavior: 'instant' }))
    const a = await toggle.boundingBox()
    const b = await article.getByRole('heading', { name: 'Prefisso e suffisso' }).boundingBox()
    await page.mouse.move(a.x + 43, a.y + 22)
    await page.mouse.down()
    await page.mouse.move(b.x + 135, b.y + 20, { steps: 20 })
    await page.mouse.up()
    await settle()
    const selected = await page.evaluate(() => getSelection().toString())
    assert.match(selected, /Solo icona/)
    assert.equal(await fog.count(), 5, 'Due Mostra codice, due titoli e una descrizione visibili')
    assert.doesNotMatch(selected, /Prove registrate|import |export function/)
  }

  await toggle.press('Enter')
  await expectCode(toggle, true)
  const pre = example.locator('.studio-code pre')
  await pre.evaluate(el => {
    el.scrollIntoView({ block: 'center', behavior: 'instant' })
    getSelection().selectAllChildren(el.querySelector('code'))
  })
  await settle()
  assert.ok(await fog.count() > 0)
  if (width < 700) {
    await pre.evaluate(el => { el.scrollLeft = el.scrollWidth })
    await settle()
    assert.ok(await fog.count() > 0)
    assert.ok(await fog.evaluateAll(nodes => nodes.every(node => getComputedStyle(node).clipPath !== 'none')))
  }
  // Closing with the keyboard must invalidate geometry even without a new selection.
  await toggle.press('Space')
  await expectCode(toggle, false)
  await settle()
  assert.ok(await pre.isHidden())
  assert.equal(await fog.count(), 0, 'Nessun velo sul codice chiuso')
  assert.ok(await pre.evaluate(el => {
    const selection = getSelection()
    return selection.rangeCount === 1 && !selection.isCollapsed &&
      el.contains(selection.getRangeAt(0).commonAncestorContainer)
  }), 'La chiusura conserva la selezione nativa del codice')
  await page.close()
  console.log(width, 'PASS · selezione visibile, ritaglio e chiusura')
}

try {
  for (const width of [1440, 390, 320]) await check(width)
} finally {
  await browser.close()
  await server.close()
}
