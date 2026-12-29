import { buttonReference } from './button-reference.mjs'
// Run after both builds with the existing Playwright installation.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const studio = await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4382, strictPort: true }, logLevel: 'error',
})
const check = (node, expected) => node.evaluate(el => {
  const style = getComputedStyle(el)
  return [el.offsetHeight, parseFloat(style.borderTopLeftRadius)]
}).then(actual => assert.deepEqual(actual, expected, node.toString()))

try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 740]]) {
    const touch = width < 700
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch })
    const open = async (route, selector) => {
      await page.goto('http://127.0.0.1:4382/#' + route)
      await page.waitForSelector(selector)
      await page.evaluate(() => document.fonts.ready)
    }
    await open('componenti/button', '.button-types button')
    const reference = await buttonReference(page)
    for (const [size, height] of [['small', 32], ['medium', 40], ['large', 48]]) {
      const h = touch ? 48 : height
      const r = h === 32 ? 8 : 12
      await check(page.locator('.button-sizes [data-size=' + size + ']'), [h, r])
      for (const variant of ['primary', 'secondary', 'outline', 'ghost']) {
        const selector = ' [data-size=' + size + '][data-variant=' + variant + ']'
        const buttons = [reference.locator('.variant-sizes' + selector)]
        if (size === 'medium') buttons.push(page.locator('.button-types' + selector))
        for (const button of buttons) {
          await check(button, [h, r])
          const inset = ['primary', 'secondary'].includes(variant) ? 0 : 1
          await check(button.locator('.button-wave'), [h - 2 * inset, r - inset])
        }
      }
    }
    await reference.close()
    await open('componenti/navigation-link', '.navigation-preview nav')
    await check(page.locator('.navigation-preview nav a[aria-current]').first(), [48, 12])
    assert.deepEqual(await page.locator('.navigation-sizes a').evaluateAll(nodes =>
      nodes.map(a => [a.offsetHeight, parseFloat(getComputedStyle(a).borderRadius)])
    ), touch ? [[48, 12], [48, 12], [48, 12]] : [[32, 8], [40, 12], [48, 12]])
    await page.locator('.switcher button').click()
    const menu = page.locator('#destinations')
    await menu.waitFor()
    assert.deepEqual(await menu.evaluate(el => {
      const style = getComputedStyle(el)
      return [style.borderRadius, style.padding, getComputedStyle(el.querySelector('a')).borderRadius]
    }), ['16px', '8px', '8px'])
    await page.keyboard.press('Escape')
    await open('fondamenti/dimensioni', '.control-height i')
    assert.deepEqual(await page.locator('.control-height i').evaluateAll(nodes =>
      nodes.map(el => [el.offsetHeight, parseFloat(getComputedStyle(el).borderRadius)])
    ), [[32, 8], [40, 12], [48, 12], [56, 16]])
    await open('panoramica', '.gallery a')
    assert.ok(await page.locator('.gallery a').evaluateAll(nodes =>
      nodes.length > 0 && nodes.every(a => getComputedStyle(a).borderRadius === getComputedStyle(a.querySelector('.cover')).borderRadius)
    ))
    console.log(width, 'PASS · taglie, maschere, menu, scala e schede')
    await page.close()
  }
} finally {
  await browser.close()
  await studio.close()
}
