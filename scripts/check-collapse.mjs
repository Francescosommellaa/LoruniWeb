import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { writeFileSync, unlinkSync } from 'node:fs'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'
import { paint, ratio } from './disabled-contrast.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4427, strictPort: true }, logLevel: 'error',
})
const url = (process.argv[3] || 'http://127.0.0.1:4427/') + '#componenti/collapse'
// Hosted controls own their own motion, including interrupted and infinite waves.
const settle = (el, returningTitle) => el.evaluate(async (node, title) => {
  const arrow = title && [...node.querySelectorAll('.collapse-trigger')]
    .find(button => button.innerText.trim() === title).querySelector('.floating-chevron')
  const rotation = () => arrow.getAnimations().find(a => a.transitionProperty === 'rotate')
  await Promise.all(node.getAnimations({ subtree: true })
    .filter(a => a.effect.target.matches('.collapse-panel, .collapse-track, .collapse-trigger > .floating-chevron'))
    .map(a => {
      if (a.effect.target !== arrow || a.transitionProperty !== 'rotate') return a.finished
      return a.finished.catch(error => {
        const back = rotation()
        if (error.name !== 'AbortError' || !back || back === a ||
            a.effect.getKeyframes().at(-1).rotate !== '18deg' ||
            back.effect.getKeyframes().at(-1).rotate !== 'none') throw error
        return back.finished
      })
    }))
  if (arrow) {
    await rotation()?.finished
    if (getComputedStyle(arrow).rotate !== 'none') throw Error(title + ' non è tornato a riposo')
  }
}, returningTitle)

function compile(modules) {
  const files = []
  try {
    for (const source of modules) {
      const file = 'src/collapse-' + randomUUID() + '.tsx'
      writeFileSync(file, source, { flag: 'wx' })
      files.push(file)
    }
    execFileSync(process.execPath, ['node_modules/typescript/bin/tsc', '--ignoreConfig', '--noEmit',
      '--strict', '--skipLibCheck', '--target', 'es2023', '--module', 'esnext', '--moduleResolution',
      'bundler', '--jsx', 'react-jsx', '--resolveJsonModule', '--types', 'vite/client', ...files], { stdio: 'inherit' })
  } finally {
    for (const file of files) unlinkSync(file)
  }
}

async function motion(page, demo, width) {
  const area = demo.locator('.collapse-item').first()
  const trigger = area.locator('.collapse-trigger')
  const panel = area.locator('.collapse-panel')
  const arrow = trigger.locator('.floating-chevron')
  const state = () => arrow.evaluate(icon => {
    const style = getComputedStyle(icon)
    const rect = icon.getBoundingClientRect()
    return {
      angle: parseFloat(style.rotate) || 0, color: style.color,
      fill: getComputedStyle(icon.parentElement).backgroundColor,
      center: [rect.x + rect.width / 2, rect.y + rect.height / 2].map(Math.round),
    }
  })
  if (width === 1440) {
    await page.mouse.move(0, 0)
    await trigger.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    const rest = await state()
    assert.equal(rest.fill, 'rgba(0, 0, 0, 0)')
    await trigger.hover()
    await settle(area)
    assert.deepEqual(await state(), { ...rest, angle: 18 })
    await page.mouse.move(0, 0)
    await settle(area)
    assert.deepEqual(await state(), rest)
    await trigger.hover()
    await settle(area)
    await page.mouse.down()
    await settle(area)
    const pressed = await state()
    assert.notEqual(pressed.color, rest.color)
    assert.deepEqual(pressed, { ...rest, color: pressed.color })
    await page.mouse.up()
  } else await trigger.tap()
  await settle(area)
  assert.equal((await state()).angle, 0)
  assert.equal(await arrow.evaluate(el => new DOMMatrix(getComputedStyle(el).transform).b), 1)
  if (width === 1440) {
    await page.mouse.move(0, 0)
    await trigger.hover()
    await settle(area)
    assert.equal((await state()).angle, -18)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.equal((await state()).angle, 0)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await settle(area)
    assert.equal((await state()).angle, 0)
  }
  const height = (await panel.boundingBox()).height
  assert.ok(height > 0)
  const all = demo.locator('.loruni-button')
  assert.ok(await all.evaluate(n => !n.closest('.loruni-collapse')))
  const checkGroup = async states => {
    assert.deepEqual(await demo.locator('.collapse-trigger').evaluateAll(nodes =>
      nodes.map(n => n.ariaExpanded === 'true')), states)
    assert.equal(await demo.locator('output').innerText(), states.filter(Boolean).length + ' di 3 aperte')
    assert.equal(await all.innerText(), states.every(Boolean) ? 'Chiudi tutto' : 'Apri tutto')
  }
  await checkGroup([true, false, false])
  await all.press('Enter')
  await settle(demo)
  await checkGroup([true, true, true])
  assert.equal(await demo.getByRole('checkbox').count(), 6)
  const box = area.getByRole('checkbox', { name: 'Riempire il portaghiaccio' })
  await box.press('Space')
  assert.ok(await box.isChecked())
  // A controlled close must restore focus even when it starts inside the panel.
  await all.evaluate(button => button.click())
  assert.ok(await trigger.evaluate(n => n === document.activeElement))
  await settle(demo)
  await checkGroup([false, false, false])
  assert.equal((await panel.boundingBox()).height, 0)
  if (width < 700) await all.tap()
  else await all.click()
  await settle(demo)
  assert.ok(await box.isChecked())
  await demo.locator('.collapse-trigger').nth(1).press('Space')
  await checkGroup([true, false, true])
  await all.press('Enter')
  await checkGroup([true, true, true])
  await all.press('Enter')
  await settle(demo)
  await checkGroup([false, false, false])
  assert.ok(await all.evaluate(n => n === document.activeElement))

  // Sample the same paint on both sides of each reversal.
  const frames = await area.evaluate(async el => {
    const button = el.querySelector('button')
    const panel = el.querySelector('.collapse-panel')
    const arrow = button.querySelector('.floating-chevron')
    const frame = () => [panel.getBoundingClientRect().height,
      new DOMMatrix(getComputedStyle(arrow).transform).a, Number(getComputedStyle(panel.firstChild).opacity)]
    const timeline = () => el.getAnimations({ subtree: true }).filter(a => a instanceof CSSTransition)
    const step = async ms => {
      button.click()
      await Promise.resolve()
      const start = frame()
      const durations = {}
      for (const a of timeline()) {
        durations[a.transitionProperty] = a.effect.getTiming().duration
        a.pause()
        a.currentTime = ms
      }
      return { start, mid: frame(), durations }
    }
    return [await step(130), await step(25), await step(100)]
  })
  const [opening, closing, reopening] = frames
  if (width === 320) {
    assert.deepEqual(frames.map(f => f.mid), [[height, 0, 1], [0, 1, 1], [height, 0, 1]])
    assert.ok(frames.every(f => !Object.keys(f.durations).length))
  } else {
    assert.equal(opening.durations['grid-template-rows'], 270)
    assert.equal(opening.durations.transform, 170)
    assert.equal(opening.durations.opacity, 145)
    assert.ok(opening.mid[0] > 0 && opening.mid[0] < height)
    assert.ok(opening.mid[1] > 0 && opening.mid[1] < 1 && opening.mid[2] > 0 && opening.mid[2] < 1)
    assert.deepEqual(closing.start, opening.mid)
    assert.ok(closing.mid[0] < opening.mid[0] && closing.mid[0] > 0)
    assert.deepEqual(reopening.start, closing.mid)
    assert.ok(reopening.mid[0] > closing.mid[0])
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.equal((await panel.boundingBox()).height, height)
    assert.equal(await panel.evaluate(n => getComputedStyle(n).overflow), 'visible')
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    assert.equal(await area.evaluate(n => n.getAnimations({ subtree: true })
      .filter(a => a instanceof CSSTransition).length), 0)
  }
}

async function check(width, height, theme) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 700,
    reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', e => { if (e.type() === 'error') errors.push(e.text()) })
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText(text) {
      if (window.deny) return Promise.reject(new Error('denied'))
      window.written = text
      return Promise.resolve()
    } } })
  })
  await page.goto(url)
  const guide = page.locator('article.collapse-guide')
  await page.locator('main article').first().waitFor()
  assert.equal(await guide.locator('h1').allTextContents().then(t => t[0]), 'Collapse')
  await page.evaluate(() => document.fonts.ready)
  await setTheme(page, theme)
  await guide.evaluate(el => Promise.all(el.getAnimations().filter(a => a.animationName === 'enter').map(a => a.finished)))
  await settle(guide)
  const demo = id => guide.locator('[aria-labelledby="componenti/collapse/' + id + '"] .collapse-demo')
  const triggers = el => el.locator('.collapse-trigger')
  await motion(page, demo('stati'), width)
  const sizes = demo('dimensioni')
  assert.deepEqual(await triggers(sizes).evaluateAll(nodes => nodes.map(n => n.offsetHeight)),
    width === 1440 ? [32, 80] : [48, 68])
  assert.deepEqual(await triggers(sizes).evaluateAll(nodes => nodes.map(n => getComputedStyle(n).fontSize)),
    width === 1440 ? ['14px', '24px'] : ['14px', '20px'])
  assert.ok(await guide.locator('.loruni-collapse:has(> .collapse-item:only-child)').evaluateAll(nodes =>
    nodes.length >= 9 && nodes.every(n => [n, n.firstElementChild].every(el =>
      getComputedStyle(el).borderTopWidth === '0px' && getComputedStyle(el).borderBottomWidth === '0px'))))
  assert.equal(await guide.locator('.collapse-item:only-child > .loruni-separatore:visible, ' +
    '.loruni-collapse[data-size=small] > .collapse-item > .loruni-separatore:visible').count(), 0)
  const items = demo('multiple').locator('.collapse-item')
  assert.ok(await items.evaluateAll(nodes => nodes.every(n =>
    getComputedStyle(n).borderTopWidth === '0px' && getComputedStyle(n).borderBottomWidth === '0px')))
  assert.deepEqual(await items.evaluateAll(nodes => nodes.map(n => {
    const row = n.getBoundingClientRect()
    const lines = [...n.querySelectorAll(':scope > .loruni-separatore')].filter(el => el.getClientRects().length)
    return lines.map(el => {
      const rect = el.getBoundingClientRect()
      const css = getComputedStyle(el)
      const edge = rect.top === row.top ? 'top' : rect.bottom === row.bottom ? 'bottom' : 'inside'
      const visible = el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
        rect.height === 1 && rect.width === row.width && css.borderTopStyle === 'solid' &&
        css.borderTopColor === getComputedStyle(el.closest('.example-frame')).borderTopColor
      return visible ? edge + ' ' + css.borderTopWidth : 'invalid'
    })
  })), [['top 1px'], ['top 1px', 'bottom 1px']])
  assert.deepEqual(await sizes.locator('.loruni-button').evaluateAll(nodes => nodes.map(n => n.offsetHeight)),
    width === 1440 ? [40, 40] : [48, 48])
  const expanded = el => triggers(el).evaluateAll(nodes => nodes.map(n => n.ariaExpanded === 'true'))
  const hit = el => width < 700 ? el.tap() : el.click()
  const portions = sizes.getByRole('button', { name: 'Cambia dosi' })
  assert.equal(await portions.count(), 2)
  for (const n of [1, 2, 3, 4, 1]) {
    assert.deepEqual(await sizes.locator('dl').evaluateAll(lists =>
      lists.map(list => [...list.querySelectorAll('dd')].map(el => el.innerText))),
      Array(2).fill([12 * n + ' cl', 2 * n + ' cl', String(3 * n)]))
    await hit(portions.nth(n % 2))
  }
  const group = demo('default')
  const first = triggers(group).first()
  const second = triggers(group).nth(1)
  assert.deepEqual(await expanded(group), [true, false, false])
  await hit(second)
  assert.deepEqual(await expanded(group), [false, true, false])
  await second.press('Space')
  assert.deepEqual(await expanded(group), [false, false, false])
  await second.press('Shift+Tab')
  assert.ok(await first.evaluate(el => el.matches(':focus-visible') && parseFloat(getComputedStyle(el).outlineWidth) >= 2))
  await first.press('Enter')
  // Reopening Base moves Ghiaccio under the stationary pointer and back out.
  await settle(group, 'Ghiaccio')
  assert.deepEqual(await expanded(group), [true, false, false])
  assert.ok(await triggers(guide).evaluateAll(nodes => nodes.every(el => {
    const panel = document.getElementById(el.getAttribute('aria-controls'))
    return !el.querySelector('button,a,input,[tabindex]') && panel?.getAttribute('aria-labelledby') === el.id &&
      panel.inert === (el.ariaExpanded === 'false')
  })))

  const multi = demo('multiple')
  await hit(triggers(multi).nth(1))
  assert.deepEqual(await expanded(multi), [true, true])
  await hit(triggers(multi).first())
  assert.deepEqual(await expanded(multi), [false, true])
  const disabled = demo('disabled')
  assert.ok(await disabled.locator('button:disabled').count() >= 3)
  assert.equal(await disabled.locator('button:enabled').count(), 0)
  const before = await expanded(disabled)
  const expectedInk = theme === 'light' ? [189, 189, 190] : [69, 69, 72]
  for (const size of ['small', 'medium']) {
    const rows = sizes.locator('.loruni-collapse[data-size=' + size + '] .collapse-trigger')
    const available = rows.first()
    const active = await paint(available)
    assert.ok(await available.isEnabled() && ratio(active.ink, active.fill) >= 4.5)
    const blocked = disabled.locator('.loruni-collapse[data-size=' + size + '] .collapse-trigger:disabled')
    assert.ok(await blocked.count() > 0)
    for (const row of await blocked.all()) {
      const ink = await paint(row)
      assert.deepEqual(ink.ink, expectedInk)
      assert.deepEqual(ink.fill, active.fill)
      assert.ok(ratio(ink.ink, active.ink) >= 3)
      const parts = row.locator('span, svg')
      assert.equal(await parts.count(), 3)
      for (const part of await parts.all()) assert.deepEqual((await paint(part)).ink, expectedInk)
      const appearance = () => row.evaluate(el => [el, ...el.children].map(node => {
        const css = getComputedStyle(node)
        return [css.color, css.backgroundColor, css.rotate, css.transform, css.opacity, node.getAnimations().length]
      }))
      const rest = await appearance()
      await row.evaluate(n => n.scrollIntoView({ block: 'center', behavior: 'instant' }))
      const box = await row.boundingBox()
      const x = box.x + box.width / 2
      const y = box.y + box.height / 2
      if (width === 1440) {
        await page.mouse.move(x, y)
        assert.deepEqual(await appearance(), rest)
        await page.mouse.down()
        assert.deepEqual(await appearance(), rest)
        await page.mouse.up()
        await page.mouse.move(0, 0)
      } else await page.touchscreen.tap(x, y)
      assert.deepEqual(await appearance(), rest)
    }
  }
  await disabled.locator('button:disabled').evaluateAll(nodes => nodes.forEach(el => el.click()))
  assert.deepEqual(await expanded(disabled), before)

  const nested = demo('contenuti')
  assert.deepEqual(await nested.locator('.loruni-collapse').evaluateAll(nodes =>
    nodes.map(n => n.dataset.size)), ['medium', 'small'])
  const field = nested.getByRole('textbox')
  await field.fill('Rosmarino')
  const fieldHeight = (await field.boundingBox()).height
  await hit(triggers(nested).nth(1))
  await settle(nested)
  assert.ok(await nested.getByRole('table').isVisible())
  const outer = triggers(nested).first()
  await outer.press('Space')
  assert.equal(await field.count(), 0)
  await settle(nested)
  await outer.press('Enter')
  await settle(nested)
  assert.equal(await field.inputValue(), 'Rosmarino')
  assert.equal((await field.boundingBox()).height, fieldHeight)
  assert.ok(await nested.getByRole('table').isVisible())
  assert.ok(await nested.locator('img').evaluate(img => img.naturalWidth > 0 && img.clientWidth > 0))
  assert.ok(await nested.locator('.collapse-panel').evaluateAll(nodes => nodes.every(n => n.scrollHeight <= n.clientHeight + 1)))

  const examples = guide.locator('.component-example')
  assert.ok(await examples.count() >= 6)
  if (width === 1440 && theme === 'light') compile(await examples.locator('.studio-code pre').allTextContents())
  for (const example of await examples.all()) {
    const show = example.getByRole('button', { name: 'Mostra codice', exact: true })
    const code = example.locator('.studio-code pre')
    assert.ok(await show.isVisible() && await code.isHidden())
    await show.press('Enter')
    await settle(example)
    assert.ok(await code.isVisible())
    const copy = example.getByRole('button', { name: /^Copia codice/ })
    await hit(copy)
    assert.equal(await page.evaluate(() => window.written), await code.textContent())
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await show.press('Space')
    await settle(example)
    assert.ok(await code.isHidden())
  }
  await page.evaluate(() => { window.deny = true })
  const nestedExample = guide.locator('.component-example[aria-labelledby="componenti/collapse/contenuti"]')
  await nestedExample.getByRole('button', { name: 'Mostra codice' }).press('Enter')
  await settle(nestedExample)
  await hit(nestedExample.getByRole('button', { name: /^Copia codice/ }))
  await nestedExample.getByText('Copia manualmente il codice qui sotto.').waitFor()
  assert.deepEqual(errors, [])
  console.log(width, theme, 'Collapse OK')
  await page.close()
}

try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 740]]) {
    for (const theme of ['light', 'dark']) await check(width, height, theme)
  }
} finally {
  await browser.close()
  await server?.close()
}
