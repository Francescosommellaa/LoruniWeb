import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFile } from 'node:fs/promises'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4498, strictPort: true }, logLevel: 'error',
})

async function check(width, height, theme) {
  const hasTouch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch,
    reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
  page.setDefaultTimeout(4000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  await page.goto('http://127.0.0.1:4498/#componenti')
  await page.locator('article h1').waitFor()
  const link = page.locator('article a[href="#componenti/tooltip"]')
  assert.equal(await link.count(), 1, 'Tooltip nel catalogo')
  await link.click()
  await page.getByRole('heading', { level: 1, name: 'Tooltip' }).waitFor()
  await setTheme(page, theme)
  await page.evaluate(() => document.fonts.ready)
  const examples = page.locator('.tooltip-guide .component-example')
  assert.equal(await examples.count(), 7)
  const open = page.locator('[role=tooltip]:popover-open')
  const first = examples.first().getByRole('button', { name: 'Limone', exact: true })
  const center = el => el.evaluate(node => node.scrollIntoView({ block: 'center', behavior: 'instant' }))
  const visible = async trigger => {
    await open.waitFor()
    await open.evaluate(node => Promise.all(node.getAnimations().map(a => a.finished)))
    assert.ok(await open.evaluate(node => {
      const box = node.getBoundingClientRect()
      const style = getComputedStyle(node)
      return node.classList.contains('material-tooltip') && style.opacity === '1' &&
        style.boxShadow !== 'none' && node.innerText.trim() && box.width && box.height &&
        box.left >= 0 && box.right <= innerWidth && box.top >= 0 && box.bottom <= innerHeight &&
        node.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2))
    }))
    assert.ok((await trigger.getAttribute('aria-describedby')).split(' ').includes(await open.getAttribute('id')))
  }
  await center(first)
  if (!hasTouch) {
    await first.hover()
    await page.waitForTimeout(50)
    assert.equal(await open.count(), 0)
    await visible(first)
    assert.ok((await open.boundingBox()).y < (await first.boundingBox()).y)
    await open.hover()
    await page.waitForTimeout(250)
    await visible(first)
    await page.keyboard.press('Escape')
    assert.equal(await open.count(), 0)
    await page.mouse.move(1, 1)
    await first.focus()
    await page.keyboard.press('Tab')
    const second = examples.first().getByRole('button', { name: 'Menta', exact: true })
    await visible(second)
    assert.ok((await open.boundingBox()).y < (await second.boundingBox()).y)
    await page.keyboard.press('Escape')
    assert.ok(await second.evaluate(el => el.matches(':focus-visible')))
    assert.equal(await open.count(), 0)
    await page.keyboard.press('Shift+Tab')
    await open.waitFor()
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await visible(first)
    assert.equal(await open.evaluate(el => el.getAnimations().length), 0)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    assert.equal(await open.evaluate(el => el.getAnimations().length), 0)
    await page.keyboard.press('Escape')
  }
  const modules = ['Posizione', 'Immediato', 'Allineamento', 'Contenuto', 'Stato', 'Comando', 'Aspetto']
  for (const [i, example] of (await examples.all()).entries()) {
    const buttons = example.locator('.example-row button')
    assert.ok(await buttons.count())
    for (const trigger of await buttons.all()) {
      await center(trigger)
      if (hasTouch) await trigger.tap()
      else await trigger.hover()
      await visible(trigger)
      if (width === 1440 && !i) {
        assert.equal(await open.getAttribute('data-side'), 'top')
        const t = await open.boundingBox()
        const b = await trigger.boundingBox()
        assert.ok(t.y + t.height < b.y && Math.abs(t.x + t.width / 2 - b.x - b.width / 2) < 1)
      }
      if (i === 5) {
        if (!hasTouch) await trigger.click()
        assert.equal(await trigger.getAttribute('aria-pressed'), 'true')
      }
      if (hasTouch) await page.touchscreen.tap(2, height / 2)
      else await page.mouse.move(1, 1)
      await open.waitFor({ state: 'detached' })
    }
    const toggle = example.getByRole('button', { name: 'Mostra codice', exact: true })
    assert.equal(await toggle.getAttribute('aria-expanded'), 'false')
    await toggle.press('Enter')
    const code = example.locator('pre code')
    await code.waitFor()
    const source = await readFile('studio/tooltip/' + modules[i] + '.tsx', 'utf8')
    assert.equal(await code.textContent(), source.replaceAll('../../src/components/', './components/').replaceAll('\r\n', '\n').trim())
    await toggle.press('Space')
    await code.waitFor({ state: 'hidden' })
  }
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  assert.deepEqual(errors, [])
  await page.close()
  console.log(width, theme, 'Tooltip, posizione, interazione e sette moduli OK')
}

try {
  for (const size of [[1440, 960], [768, 940], [390, 844], [320, 740]]) {
    for (const theme of ['light', 'dark']) await check(...size, theme)
  }
} finally {
  await browser.close()
  await server.close()
}
