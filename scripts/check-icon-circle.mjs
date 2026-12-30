import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { unlinkSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { paint, ratio } from './disabled-contrast.mjs'
import { codeToggle, expectCode } from './studio-code-panel.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 0 }, logLevel: 'error' })
const base = process.argv[3] || server.resolvedUrls.local[0]
const browser = await chromium.launch({ channel: 'chrome' })
const ids = ['dimensioni', 'colori', 'evidenza', 'stato', 'giudizio', 'guida']
const route = '#componenti/icon-circle'
const settle = el => el.evaluate(node => Promise.all(node.getAnimations({ subtree: true }).map(a => a.finished)))

async function ratings(page, touch) {
  const group = page.locator('.feedback-inline .feedback-ratings')
  const inputs = group.getByRole('radio')
  const faces = group.locator('svg')
  await group.scrollIntoViewIfNeeded()
  await settle(group)
  assert.deepEqual(await inputs.evaluateAll(nodes => nodes.map(n => n.ariaLabel)),
    ['Molto negativa', 'Negativa', 'Positiva', 'Molto positiva'])
  const initial = await Promise.all((await faces.all()).map(face => paint(face)))
  assert.equal(new Set(initial.map(c => c.ink.join())).size, 4, 'quattro tinte distinte a riposo')
  const [red, amber, blue, green] = initial.map(c => c.ink)
  assert.ok(red[0] > red[1] && red[0] > red[2] && amber[0] > amber[1] && amber[1] > amber[2])
  assert.ok(blue[2] > blue[0] && blue[2] > blue[1] && green[1] > green[0] && green[1] > green[2])
  for (const c of initial) assert.ok(ratio(c.ink, c.fill) >= 4.5, JSON.stringify(c))
  const bounds = () => inputs.evaluateAll(nodes => nodes.map(n => {
    const { x, y, width, height } = n.getBoundingClientRect()
    return [x, y, width, height]
  }))
  const original = await bounds()
  assert.ok(original.every(([, , w, h]) => w === h && w >= (touch ? 48 : 40)))
  for (const [i, input] of (await inputs.all()).entries()) {
    if (touch) await input.tap()
    else if (!i) await input.click()
    else await page.keyboard.press('ArrowRight')
    assert.ok(await input.isChecked())
    assert.equal(await group.locator(':checked').count(), 1)
    await settle(group)
    const active = await paint(faces.nth(i))
    assert.ok(ratio(active.ink, active.fill) >= 4.5 && ratio(active.fill, initial[i].fill) >= 3)
    assert.deepEqual(await bounds(), original)
    if (i) assert.deepEqual(await paint(faces.nth(i - 1)), initial[i - 1])
  }
  await page.keyboard.press('ArrowLeft')
  await page.keyboard.press('ArrowLeft')
  const frame = await group.evaluate(el => {
    const bounces = el.getAnimations({ subtree: true }).filter(a => a.animationName === 'elastic-bounce')
    return bounces.map(a => {
      a.pause()
      const mark = a.effect.target
      const samples = [.2, .58].map(t => {
        a.currentTime = t * a.effect.getTiming().duration
        return Number(getComputedStyle(mark).scale)
      })
      return [mark.closest('label').querySelector('input').checked, ...samples]
    })
  })
  assert.equal(frame.length, 1)
  assert.ok(frame[0][0] && frame[0][1] < 1 && frame[0][2] > 1)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.keyboard.press('ArrowRight')
  assert.ok(await inputs.nth(2).isChecked())
  const still = async () => assert.equal(await group.evaluate(el => el.getAnimations({ subtree: true }).length), 0)
  await still()
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await still()
  await page.emulateMedia({ forcedColors: 'active' })
  await page.keyboard.press('ArrowRight')
  assert.ok(await inputs.last().isChecked())
  assert.equal(await inputs.last().evaluate(n => getComputedStyle(n).borderStyle), 'solid')
  await still()
  for (const face of await faces.all()) {
    const c = await paint(face)
    assert.ok(ratio(c.ink, c.fill) >= 4.5, 'contrasto in colori forzati ' + JSON.stringify(c))
    assert.equal(await face.evaluate(n => getComputedStyle(n).boxShadow), 'none')
  }
  await page.emulateMedia({ forcedColors: 'none' })
  await still()
}

async function examples(page, blocks, deny) {
  const files = []
  try {
    for (const [i, block] of (await blocks.all()).entries()) {
      const hash = route + '/' + ids[i]
      await page.goto(base + hash)
      await page.waitForFunction(id => document.activeElement?.id === id, hash.slice(1))
      const toggle = codeToggle(block)
      await expectCode(toggle, false)
      await toggle.press('Enter')
      await expectCode(toggle, true)
      const code = await block.locator('pre code').innerText()
      assert.match(code, i === 4 ? /<Feedback / : /<IconCircle /)
      await block.getByRole('button', { name: /^Copia codice/ }).press('Enter')
      if (deny) await block.getByText('Copia manualmente il codice qui sotto.').waitFor()
      else assert.equal(await page.evaluate(() => window.copied), code)
      await toggle.press('Space')
      await expectCode(toggle, false)
      const file = 'src/icon-circle-' + randomUUID() + '.tsx'
      writeFileSync(file, code, { flag: 'wx' })
      files.push(file)
    }
    execFileSync(process.execPath, ['node_modules/typescript/bin/tsc', '--ignoreConfig', '--noEmit',
      '--strict', '--skipLibCheck', '--target', 'es2023', '--module', 'esnext', '--moduleResolution',
      'bundler', '--jsx', 'react-jsx', '--types', 'vite/client', ...files], { stdio: 'inherit' })
  } finally {
    for (const file of files) unlinkSync(file)
  }
}

async function check(width, height, theme) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, colorScheme: theme })
  page.setDefaultTimeout(6000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status()) })
  await page.addInitScript(deny => Object.defineProperty(navigator, 'clipboard', { value: {
    async writeText(text) {
      if (deny) throw Error('denied')
      window.copied = text
    },
  } }), theme === 'dark')
  await page.goto(base + '#componenti/feedback/in-linea')
  await page.locator('.feedback-inline').waitFor()
  await page.evaluate(() => document.fonts.ready)
  await settle(page.locator('article'))
  await ratings(page, touch)
  await page.goto(base + '#componenti')
  await page.locator('article a[href="' + route + '"]').click()
  const guide = page.locator('article.icon-circle-guide')
  await guide.waitFor()
  await settle(guide)
  assert.deepEqual(await guide.locator('h2').evaluateAll(nodes => nodes.map(n => '#' + n.id)), ids.map(id => route + '/' + id))
  const blocks = guide.locator('.component-example')
  const icons = i => blocks.nth(i).locator('.example-row .loruni-icon-circle')
  assert.deepEqual(await icons(0).evaluateAll(nodes => nodes.map(n => {
    const s = getComputedStyle(n)
    const { width, height } = n.getBoundingClientRect()
    const space = parseFloat(s.marginLeft) + parseFloat(s.marginRight)
    return [width, height, width + space, s.boxShadow !== 'none', n.checkVisibility({ opacityProperty: true })]
  })), [[16, 16, 32, true, true], [24, 24, 40, true, true], [32, 32, 48, true, true]])
  assert.equal(await icons(1).count(), 5)
  assert.equal(await blocks.nth(1).getByRole('img').count(), 5)
  for (const i of [0, 1, 2, 3]) for (const icon of await icons(i).all()) {
    const c = await paint(icon)
    assert.ok(ratio(c.ink, c.fill) >= 4.5, JSON.stringify(c))
    assert.ok(await icon.evaluate(n => n.tabIndex < 0 && getComputedStyle(n).stroke === getComputedStyle(n).color))
  }
  const state = blocks.nth(3).locator('.example-row')
  const change = state.getByRole('button')
  await change.press('Enter')
  assert.ok(await state.getByText('Esaurito').isVisible())
  assert.equal(await icons(3).evaluate(n => n.getAnimations().length), 1)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  assert.equal(await icons(3).evaluate(n => n.getAnimations().length), 0)
  await change.press('Space')
  assert.ok(await state.getByText('Disponibile').isVisible())
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  assert.equal(await icons(3).evaluate(n => n.getAnimations().length), 0)
  await ratings(page, touch)
  if (width === 1440) await examples(page, blocks, theme === 'dark')
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  assert.deepEqual(errors, [])
  await page.close()
  console.log(width, theme, 'Icon Circle e Feedback · geometria, contrasto, scelta, interruzione e focus OK')
}

try {
  for (const [w, h] of [[1440, 960], [390, 844], [320, 740]]) {
    for (const theme of ['light', 'dark']) await check(w, h, theme)
  }
} finally {
  await browser.close()
  await server?.close()
}
