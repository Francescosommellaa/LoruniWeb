import { codeToggle, expectCode } from './studio-code-panel.mjs'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4427, strictPort: true }, logLevel: 'error',
})
const browser = await chromium.launch({ channel: 'chrome' })

async function check(width, height) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 700,
    reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('http://127.0.0.1:4427/#componenti/button')
  const article = page.locator('main article')
  await article.evaluate(el => Promise.all([document.fonts.ready, ...el.getAnimations().map(a => a.finished)]))
  const example = article.locator('.component-example').filter({ has: page.getByRole('heading', { name: 'Varianti', exact: true }) })
  const toggle = codeToggle(example)
  const code = example.locator('pre code')
  const copy = example.getByRole('button', { name: /^Copia codice/ })
  assert.ok(await code.isHidden())
  await toggle.press('Enter')
  await expectCode(toggle, true)
  const source = await code.innerText()
  const lines = source.split('\n')
  assert.match(source, /<Button /)
  const backgrounds = []
  for (const mode of ['dark', 'light']) {
    await setTheme(page, mode)
    const numbers = example.locator('.code-lines[aria-hidden=true]')
    assert.ok(await numbers.isVisible(), 'Numeri di riga visibili')
    assert.equal(await numbers.innerText(), lines.map((_, i) => i + 1).join('\n'))
    assert.equal((await numbers.boundingBox()).height, (await code.boundingBox()).height)
    assert.equal((await numbers.boundingBox()).y, (await code.boundingBox()).y)
    assert.equal(await code.innerText(), source)
    const colors = await code.evaluate(el => ['import', "'react'", 'Button', 'variant'].map(word => {
      const token = [...el.children].find(node => node.textContent === word && node.getClientRects().length)
      return token && getComputedStyle(token).color
    }))
    assert.ok(colors.every(Boolean) && new Set(colors).size === 4, 'Sintassi TSX distinguibile')
    backgrounds.push(await example.locator('.studio-code').evaluate(el => getComputedStyle(el).backgroundColor))
    assert.ok(await copy.locator('.lucide-copy').isVisible())
    const box = await copy.boundingBox()
    assert.equal(box.width, box.height)
    if (width < 700) {
      assert.ok(box.width >= 48)
      const pre = example.locator('pre')
      await pre.focus()
      await page.keyboard.press('ArrowRight')
      await page.waitForFunction(() => document.activeElement.scrollLeft > 0)
      assert.equal((await copy.boundingBox()).x, box.x)
      await pre.evaluate(el => { el.scrollLeft = 0 })
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  }
  assert.notEqual(...backgrounds)
  await toggle.press('Space')
  await expectCode(toggle, false)
  assert.ok(await code.isHidden())
  assert.deepEqual(errors, [])
  await page.close()
  console.log(width, 'PASS · numerazione, sintassi TSX, copia a icona e scorrimento nei due temi')
}

try {
  for (const size of [[1440, 900], [390, 844], [320, 640]]) await check(...size)
} finally {
  await browser.close()
  await server.close()
}
