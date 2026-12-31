// Run against the same Studio build and Chrome installation as check-button.mjs.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4192, strictPort: true }, logLevel: 'error',
})
const url = (process.argv[3] || 'http://127.0.0.1:4192/') + '#componenti/button'

try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 740]]) {
    const touch = width < 700
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, reducedMotion: 'no-preference' })
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    await page.goto(url)
    const example = name => page.locator('.button-types [data-size=medium][data-variant=' + name.toLowerCase() + ']')
    const button = example('Primary')
    const output = page.locator('.button-variants output')
    const check = button.locator('.lucide-check')
    const label = button.getByText('Continua', { exact: true })
    const moving = target => target.evaluate(el => el.getAnimations({ subtree: true }).some(a => a.playState === 'running'))
    const confirmed = async () => {
      await check.waitFor({ timeout: 500 })
      assert.ok(await check.evaluate(el => Number(getComputedStyle(el).opacity) > 0 && el.getBoundingClientRect().width >= 16))
      assert.equal(await label.evaluate(el => getComputedStyle(el.parentElement).opacity), '0')
    }
    await button.waitFor()
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(300)
    await button.evaluate(el => el.scrollIntoView({ block: 'center' }))
    const initial = await button.boundingBox()
    if (!touch) {
      for (const name of ['Primary', 'Secondary', 'Outline', 'Ghost']) {
        const button = example(name)
        const label = button.getByText('Continua', { exact: true })
        const check = button.locator('.lucide-check')
        await page.mouse.move(0, 0)
        await page.waitForTimeout(320)
        const rest = await label.boundingBox()
        await button.hover()
        assert.ok(await moving(button), name + ' hover in movimento')
        await page.waitForTimeout(350)
        const hover = await label.boundingBox()
        assert.deepEqual(hover, rest, name + ' posizione stabile al passaggio')
        await page.mouse.down()
        await page.waitForTimeout(170)
        assert.deepEqual(await label.boundingBox(), rest, name + ' posizione stabile in pressione')
        await page.mouse.move(0, 0)
        await page.mouse.up()
        assert.equal(await check.count(), 0)
        assert.match(await output.innerText(), /\b0\b/)
        await page.waitForTimeout(350)
        assert.deepEqual(await label.boundingBox(), rest)
      }
      await button.hover()
      await page.waitForTimeout(55)
      await page.mouse.move(0, 0)
      await page.waitForTimeout(350)
      assert.deepEqual(await button.boundingBox(), initial)
      await button.click()
    } else await button.tap()
    await page.waitForTimeout(190)
    await confirmed()
    assert.equal((await button.boundingBox()).width, initial.width)
    assert.match(await output.innerText(), /\b1\b/)
    await button.focus()
    await page.keyboard.press('Enter')
    await page.keyboard.press('Space')
    const point = await button.boundingBox()
    const input = touch ? page.touchscreen : page.mouse
    const x = point.x + point.width / 2, y = point.y + point.height / 2
    if (touch) await input.tap(x, y)
    else await input.click(x, y)
    await page.waitForTimeout(180)
    await confirmed()
    assert.match(await output.innerText(), /\b1\b/)
    assert.equal(await button.getAttribute('aria-disabled'), 'true')
    assert.ok(await button.evaluate(el => document.activeElement === el))
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.equal(await moving(button), false)
    await confirmed()
    await check.waitFor({ state: 'detached', timeout: 1600 })
    assert.equal(await label.evaluate(el => getComputedStyle(el.parentElement).opacity), '1')
    await page.keyboard.press('Space')
    await confirmed()
    assert.match(await output.innerText(), /\b2\b/)
    await page.keyboard.press('Enter')
    assert.match(await output.innerText(), /\b2\b/)
    assert.equal(await moving(button), false)
    for (const state of ['Disabled', 'Loading']) {
      const sample = page.locator(state === 'Disabled' ? '.button-disabled [data-example=disabled] [data-variant=primary]:disabled' :
        '.button-loading-icon [data-size=medium][data-variant=primary][aria-busy=true]')
      assert.ok(await sample.isDisabled())
      const before = await sample.innerHTML()
      await sample.evaluate(el => el.click())
      assert.equal(await sample.locator('.lucide-check').count(), 0)
      assert.equal(await sample.innerHTML(), before)
      assert.match(await output.innerText(), /\b2\b/)
    }
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    const sample = page.locator('.button-types button').first()
    await sample.click()
    await page.waitForTimeout(180)
    assert.ok(await sample.locator('.lucide-check').isVisible())
    await page.locator('.component-pages a[rel=next]').click()
    await page.waitForURL('**/#componenti/link')
    await page.locator('.link-preview').first().waitFor()
    await sample.waitFor({ state: 'detached' })
    assert.deepEqual(errors, [])
    console.log(width, 'Gesto, conferma e movimento ridotto OK', url)
    await page.close()
  }
} finally {
  await browser.close()
  await server?.close()
}
