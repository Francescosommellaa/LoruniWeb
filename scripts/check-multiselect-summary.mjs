import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { assertMultiple } from './selected-option.mjs'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 0 }, logLevel: 'error' })
const browser = await chromium.launch({ channel: 'chrome' })

async function check(width, height, theme) {
  const touch = width < 700
  const p = await browser.newPage({ viewport: { width, height }, hasTouch: touch,
    reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
  p.setDefaultTimeout(5000)
  const errors = []
  p.on('pageerror', e => errors.push(e.message))
  const field = name => p.getByRole('combobox', { name, exact: true })
  const ice = field('Ghiaccio')
  const popup = p.locator('.multiselect-menu:popover-open')
  const rows = popup.getByRole('option')
  const middle = rows.nth(1)
  const click = el => touch ? el.tap() : el.click()
  const settle = () => popup.evaluate(el => Promise.all(el.getAnimations({ subtree: true }).map(a => a.finished)))
  const geometry = () => rows.evaluateAll(items => items.map(el => el.getBoundingClientRect().toJSON()))
  const caption = async (input, total, names) => {
    const control = input.locator('..')
    assert.equal(await control.locator('.text-input-end').innerText(), total)
    assert.ok(await input.evaluate((el, names) => el.ariaDescribedByElements.some(n => n.innerText.includes(names)), names))
    const preview = control.locator('.multiselect-values')
    assert.ok(await preview.isVisible())
    assert.ok(await preview.evaluate((el, names) => {
      const style = getComputedStyle(el, '::before')
      return style.content.includes(names) && el.checkVisibility({ opacityProperty: true }) &&
        el.clientHeight > 0 && el.clientWidth > 0 && style.textOverflow === 'ellipsis'
    }, names))
    assert.equal(await input.inputValue(), '')
  }
  try {
    await p.goto(server.resolvedUrls.local[0] + '#componenti/multiselect')
    await setTheme(p, theme)
    await ice.waitFor()
    await p.evaluate(() => document.fonts.ready)
    await p.locator('article').evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
    await ice.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await caption(ice, '3 scelte', 'Cubetti, Tritato, Senza')
    await click(ice)
    await settle()
    assert.equal(await ice.locator('..').locator('.multiselect-values').count(), 0)
    const boxes = await geometry()
    const seam = async () => {
      const { x, y, width, height } = boxes[0]
      const shot = await p.screenshot({ clip: { x: Math.round(x + width / 2), y: Math.round(y + height - 2),
        width: 1, height: Math.round(boxes[1].y - y - height) + 4 } })
      return p.evaluate(async bytes => {
        const bitmap = await createImageBitmap(new Blob([new Uint8Array(bytes)]))
        const ctx = new OffscreenCanvas(1, bitmap.height).getContext('2d')
        ctx.drawImage(bitmap, 0, 0)
        return Array.from({ length: bitmap.height }, (_, y) => ctx.getImageData(0, y, 1, 1).data[0])
      }, [...shot])
    }
    const paper = theme === 'dark' ? 29 : 250
    const joined = await seam()
    assert.ok(!joined.includes(paper) && new Set(joined).size === 2, 'Fondo continuo con divisore visibile · ' + joined)
    await click(middle)
    await settle()
    assert.deepEqual(await rows.allInnerTexts(), ['Senza', 'Cubetti', 'Tritato'])
    assert.deepEqual(await geometry(), boxes)
    assert.ok((await seam()).includes(paper), 'Spazio visibile dopo la rimozione')
    for (let i = 0; i < 3; i++) await assertMultiple(rows.nth(i), theme, i !== 1)
    assert.deepEqual(await popup.locator('.multiselect-actions button').allInnerTexts(),
      ['Seleziona risultati', 'Deseleziona tutte'])
    await ice.press('Escape')
    await caption(ice, '2 scelte', 'Tritato, Senza')
    await ice.press('c')
    assert.equal(await ice.inputValue(), 'c')
    assert.deepEqual(await rows.allInnerTexts(), ['Cubetti'])
    await ice.press('ArrowDown')
    await ice.press('Enter')
    await settle()
    assert.deepEqual(await seam(), joined)
    if (!touch) {
      await middle.hover()
      await assertMultiple(middle, theme, true)
      await p.mouse.move(0, 0)
      await settle()
    }
    if (width !== 320) {
      const rotation = await middle.evaluate(async el => {
        el.click()
        // Let React commit the discrete event before sampling the CSS transition.
        await Promise.resolve()
        const sign = el.querySelector('.multiselect-sign')
        const animation = sign.getAnimations().find(a => a.transitionProperty === 'rotate')
        animation.pause()
        animation.currentTime = 105
        const angle = parseFloat(getComputedStyle(sign).rotate)
        el.click()
        return [animation.effect.getTiming().duration, angle]
      })
      assert.equal(rotation[0], 210)
      assert.ok(Math.abs(rotation[1] - 22.5) < 1)
      await p.emulateMedia({ reducedMotion: 'reduce' })
      await assertMultiple(middle, theme, true)
      await p.emulateMedia({ reducedMotion: 'no-preference' })
      assert.equal(await middle.evaluate(el => el.getAnimations({ subtree: true }).length), 0)
    }
    await ice.press('Escape')
    await caption(field('Ingredienti'), '250 scelte', 'Ananas')
    await caption(field('Guarnizioni'), '1 scelta', 'Menta')
    assert.deepEqual(errors, [])
    console.log('MultiSelect · riepilogo, unione, separazione e inversione', width, theme, 'OK')
  } finally {
    await p.close()
  }
}

try {
  for (const [width, height] of [[1440, 940], [390, 844], [320, 740]]) {
    for (const theme of ['light', 'dark']) await check(width, height, theme)
  }
} finally {
  await browser.close()
  await server.close()
}
