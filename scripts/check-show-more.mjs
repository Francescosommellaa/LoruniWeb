import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'
import { codeToggle, expectCode } from './studio-code-panel.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const url = process.argv[3] || 'http://127.0.0.1:4693/'
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4693, strictPort: true }, logLevel: 'error',
})
const browser = await chromium.launch({ channel: 'chrome' })

async function state(button, expanded) {
  const values = await button.evaluate(async el => {
    const panel = document.getElementById(el.getAttribute('aria-controls'))
    const chevron = el.querySelector('.floating-chevron')
    await Promise.all([...panel.getAnimations({ subtree: true }), ...chevron.getAnimations()].map(a => a.finished))
    const visible = node => node.checkVisibility({ opacityProperty: true, visibilityProperty: true })
    return [el.type, el.getAttribute('aria-expanded'), panel.inert, panel.getAttribute('aria-hidden'),
      panel.offsetHeight > 0, visible(panel.querySelector('p')), visible(chevron), visible(el),
      new DOMMatrix(getComputedStyle(chevron).transform).a < 0, el.scrollWidth <= el.clientWidth]
  })
  assert.deepEqual(values, ['button', String(expanded), !expanded, String(!expanded),
    expanded, expanded, true, true, expanded, true])
  assert.match(await button.innerText(), expanded ? /^Mostra meno$/ : /^Mostra (altro|altri 3 ingredienti)$/)
}

async function check(width, height, theme) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 700,
    reducedMotion: width === 320 ? 'reduce' : 'no-preference', permissions: ['clipboard-read', 'clipboard-write'] })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', e => { if (e.type() === 'error') errors.push(e.text()) })
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status()) })
  await page.goto(url + '#componenti/mostra-altro')
  await page.locator('article').first().waitFor()
  const guide = page.locator('article.component-documentation.mostra-altro-guide')
  assert.equal(await guide.count(), 1, 'Scheda Mostra altro nel template Button')
  await setTheme(page, theme)
  const examples = guide.locator('.component-example')
  assert.deepEqual(await guide.locator('h2').allTextContents(),
    ['Di base', 'Già aperto', 'Senza bordo', 'Buone pratiche'])
  const buttons = examples.locator('.loruni-show-more button')
  assert.equal(await buttons.count(), 3)
  assert.equal(new Set(await buttons.evaluateAll(nodes => nodes.map(n => n.getAttribute('aria-controls')))).size, 3)
  for (const i of [0, 1, 2]) {
    const example = examples.nth(i)
    const button = buttons.nth(i)
    const panel = example.locator('.loruni-show-more .collapse-panel')
    const appearance = await button.evaluate(el => {
      const css = getComputedStyle(el)
      const lines = [...el.parentElement.querySelectorAll(':scope > .loruni-separatore')]
      return [css.borderWidth, css.backgroundColor, el.offsetWidth < el.parentElement.clientWidth,
        el.offsetHeight >= (matchMedia('(any-pointer: coarse)').matches ? 48 : 32),
        lines.length, lines.every(line => line.offsetWidth > 0 && line.offsetHeight === 1 &&
          line.checkVisibility({ opacityProperty: true, visibilityProperty: true }))]
    })
    assert.deepEqual(appearance, ['0px', 'rgba(0, 0, 0, 0)', true, true, i === 2 ? 0 : 2, true])
    await state(button, i === 1)
    if (i === 1) {
      await button.press('Space')
      await state(button, false)
    }
    await button.focus()
    if (width < 700) await button.tap()
    else await button.press('Enter')
    await state(button, true)
    assert.ok(await panel.evaluate(el => el.contains(document.activeElement)))
    await page.keyboard.press('Tab')
    assert.ok(await button.evaluate(el => el.matches(':focus-visible')))
    await button.press('Space')
    await state(button, false)
    assert.ok(await button.evaluate(el => document.activeElement === el))
    const toggle = codeToggle(example)
    await expectCode(toggle, false)
    await toggle.press('Enter')
    await expectCode(toggle, true)
    const code = await example.locator('pre code').textContent()
    assert.match(code, /<ShowMore/)
    await example.getByRole('button', { name: /Copia codice/ }).click()
    assert.equal((await page.evaluate(() => navigator.clipboard.readText())).replaceAll('\r\n', '\n'), code)
    await toggle.press('Space')
    await expectCode(toggle, false)
  }
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  const first = buttons.first()
  if (width !== 320) {
    const middle = await first.evaluate(async el => {
      const panel = document.getElementById(el.getAttribute('aria-controls'))
      el.click()
      await Promise.resolve()
      const motion = panel.getAnimations().find(a => a.transitionProperty === 'grid-template-rows')
      motion.pause()
      motion.currentTime = 135
      const half = panel.getBoundingClientRect().height
      const end = panel.scrollHeight
      el.click()
      await Promise.resolve()
      return [half, end, panel.getBoundingClientRect().height]
    })
    assert.ok(middle[0] > 0 && middle[0] < middle[1] && Math.abs(middle[0] - middle[2]) < 1)
    await state(first, false)
    await first.evaluate(el => el.click())
    await page.emulateMedia({ reducedMotion: 'reduce' })
  } else await first.tap()
  await state(first, true)
  assert.equal(await first.evaluate(el => el.parentElement.getAnimations({ subtree: true }).length), 0)
  await first.press('Space')
  await state(first, false)
  assert.deepEqual(errors, [])
  await page.close()
  console.log(width, theme, '· Mostra altro OK')
}

try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 740]]) {
    for (const theme of ['light', 'dark']) await check(width, height, theme)
  }
} finally {
  await browser.close()
  await server?.close()
}
