import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4587, strictPort: true }, logLevel: 'error',
})
const base = process.argv[3] || 'http://127.0.0.1:4587/'
const browser = await chromium.launch({ channel: 'chrome' })
const failures = []
async function check(name, run) {
  try {
    await run()
    console.log('PASS', name)
  } catch (error) {
    failures.push(error)
    console.error('FAIL', name, error.message)
  }
}

async function example(route, theme, width) {
  const page = await browser.newPage({ viewport: { width, height: width === 320 ? 740 : 844 },
    hasTouch: true, reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
  page.on('pageerror', error => failures.push(error))
  await page.goto(base + '#componenti/' + route)
  await setTheme(page, theme)
  await page.locator('article').evaluate(async el => {
    await document.fonts.ready
    await Promise.all(el.getAnimations().map(a => a.finished))
  })
  return page
}

try {
  for (const theme of ['chiaro', 'scuro']) {
    const page = await example('slider', theme, 390)
    const temp = page.getByRole('slider', { name: 'Temperatura', exact: true })
    await check('Reset al primo fotogramma, ' + theme, async () => {
      for (const cancel of [true, false]) {
        await temp.press('End')
        const state = await temp.evaluate(async (input, abort) => {
          if (abort) input.form.addEventListener('reset', e => e.preventDefault(), { once: true })
          input.form.reset()
          await new Promise(resolve => requestAnimationFrame(resolve))
          const axis = input.parentElement
          const track = axis.querySelector('.slider-track').getBoundingClientRect()
          const thumb = axis.querySelector('.slider-thumb').getBoundingClientRect()
          const fill = axis.querySelector('.slider-fill').getBoundingClientRect()
          const center = track.left + track.height / 2 + (track.width - track.height) * (input.valueAsNumber + 10) / 20
          return {
            value: new FormData(input.form).get(input.name),
            text: input.getAttribute('aria-valuetext'),
            label: axis.nextElementSibling.lastElementChild.innerText,
            error: Math.max(Math.abs(thumb.left + thumb.width / 2 - center), Math.abs(fill.right - fill.height / 2 - center)),
          }
        }, cancel)
        assert.equal(state.value, cancel ? '10' : '-2.5')
        assert.ok(state.error < 1, JSON.stringify(state))
        assert.equal(state.text, cancel ? '10 °C' : '-2,5 °C')
        assert.equal(state.label, state.text)
      }
    })
    await check('Rilascio e cambio immediato del movimento, ' + theme, async () => {
      const field = page.getByRole('slider', { name: 'Intensità', exact: true })
      const thumb = field.locator('..').locator('.slider-thumb')
      const bouncing = () => thumb.evaluate(el => el.getAnimations().some(a => a.animationName === 'elastic-bounce'))
      for (let i = 0; i < 4; i++) {
        await field.tap()
        assert.ok(await bouncing())
        await page.emulateMedia({ reducedMotion: 'reduce' })
        assert.equal(await thumb.evaluate(el => getComputedStyle(el).scale), '1')
        await page.emulateMedia({ reducedMotion: 'no-preference' })
        assert.equal(await bouncing(), false, 'Rimbalzo ripartito senza un nuovo tocco')
      }
    })
    await page.close()
    const radio = await example('radio-button', theme, 320)
    await check('Radio dopo il tocco, ' + theme, async () => {
      const group = radio.getByRole('radiogroup', { name: 'Ghiaccio', exact: true })
      await group.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
      for (const name of ['Cubetti', 'Senza ghiaccio', 'Cubetti']) {
        await radio.emulateMedia({ reducedMotion: 'reduce' })
        const input = group.getByRole('radio', { name, exact: true })
        await input.locator('xpath=ancestor::label').tap()
        assert.ok(await input.isChecked())
        await radio.emulateMedia({ reducedMotion: 'no-preference' })
        assert.deepEqual(await group.evaluate(el => el.getAnimations({ subtree: true })
          .map(a => a.transitionProperty || a.animationName || a.id)), [])
        assert.equal(await input.evaluate(el => el.nextElementSibling.getBoundingClientRect().width), 12)
      }
    })
    await radio.close()
  }
  if (failures.length) throw new AggregateError(failures, 'Recupero dei controlli elastici')
} finally {
  await browser.close()
  await server?.close()
}
