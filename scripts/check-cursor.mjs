// Chrome with an existing Playwright installation, after pnpm studio:deploy.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4197, strictPort: true }, logLevel: 'error',
})
const url = process.argv[3] || 'http://127.0.0.1:4197/'

try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 740]]) {
    const touch = width < 700
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, reducedMotion: 'no-preference' })
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    page.on('console', e => { if (e.type() === 'error') errors.push(e.text()) })
    page.on('request', r => { if (new URL(r.url()).origin !== new URL(url).origin) errors.push('Richiesta esterna') })
    await page.goto(url + '#componenti')
    const entry = page.locator('a[href="#componenti/cursor"]')
    assert.ok(await entry.isVisible(), 'Cursor raggiungibile da Componenti')
    await entry.click()
    const stage = page.locator('.smoke-stage')
    const next = stage.getByRole('button', { name: 'Cambia scena' })
    const smoke = stage.locator('.smoke-field')
    const cursor = stage.locator('.smoke-cursor')
    const native = () => stage.evaluate(el => getComputedStyle(el).cursor !== 'none')
    const original = page.getByRole('button', { name: 'Originale' })
    await next.waitFor()
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(380)
    assert.equal(await page.locator('input[type=range]').count(), 4)
    for (const name of ['Tramonto', 'Eclissi', 'Chiaro', 'Scuro']) {
      assert.ok(await stage.getByText(name, { exact: true }).isVisible(), name)
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      if (touch) await next.tap()
      else await next.click()
    }
    await next.focus()
    await page.keyboard.press('Space')
    assert.ok(await stage.getByText('Eclissi', { exact: true }).isVisible())
    assert.ok(await next.evaluate(el => el === document.activeElement && el.matches(':focus-visible')))
    if (touch) {
      assert.ok(await native() && !await smoke.count() && !await cursor.count())
      assert.ok(await original.isDisabled())
    } else {
      await page.mouse.move(0, 0)
      await page.waitForTimeout(1250)
      const box = await stage.boundingBox()
      const x = Math.round(box.x + box.width * .61)
      const y = Math.round(box.y + box.height * .45)
      const snapshot = () => page.screenshot({ clip: { x: x - 80, y: y - 70, width: 160, height: 140 } })
      const rest = await snapshot()
      const move = async () => {
        await page.mouse.move(x - 145, y + 34)
        await page.mouse.move(x, y, { steps: 6 })
      }
      await page.getByLabel('Cursore', { exact: true }).uncheck()
      const frames = []
      for (const name of ['Velo', 'Vortice', 'Brace']) {
        await page.getByRole('radio', { name, exact: true }).check()
        await move()
        assert.ok(await native())
        const frame = await snapshot()
        assert.ok(!frame.equals(rest) && frames.every(other => !frame.equals(other)), 'Effetto visibile e distinto ' + name)
        frames.push(frame)
        await page.waitForTimeout(1250)
        assert.ok((await snapshot()).equals(rest), 'Dissolvenza completa')
      }
      for (const input of await page.locator('input[type=range]').all()) {
        const value = await input.inputValue()
        await input.press('ArrowRight')
        assert.notEqual(await input.inputValue(), value)
      }
      await page.getByLabel('Cursore', { exact: true }).check()
      await move()
      const point = await cursor.boundingBox()
      assert.ok(!await native() && Math.abs(point.x + point.width / 2 - x) <= 1 && Math.abs(point.y + point.height / 2 - y) <= 1)
      await next.hover()
      assert.ok(await cursor.isVisible())
      await page.mouse.down()
      await page.mouse.move(0, 0)
      await page.mouse.up()
      assert.ok(await stage.getByText('Eclissi', { exact: true }).isVisible())
      assert.ok(await native() && !await cursor.isVisible())
      await original.click()
      await move()
      assert.ok(await native() && (await snapshot()).equals(rest))
      await original.click()
      await move()
      assert.ok(!await native())
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await move()
      assert.ok(await native() && !await smoke.count() && !await cursor.count() && (await snapshot()).equals(rest))
      await next.click()
      assert.ok(await stage.getByText('Chiaro', { exact: true }).isVisible())
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      await move()
      assert.ok(!await native())
      await page.goBack()
      await entry.waitFor()
      assert.equal(await stage.count(), 0)
    }
    assert.deepEqual(errors, [])
    console.log('Cursor PASS', width, height, touch ? 'touch emulato' : 'mouse e tastiera')
    await page.close()
  }
} finally {
  await browser.close()
  await server?.close()
}
