import { readFileSync } from 'node:fs'
import { build } from 'vite'
import assert from 'node:assert/strict'
import { paint, ratio } from './disabled-contrast.mjs'

let bundle
export async function disabledReference(page, theme, errors) {
  bundle ??= build({
    configFile: false, publicDir: false, logLevel: 'error',
    define: { 'process.env.NODE_ENV': JSON.stringify('production') },
    build: { write: false, rollupOptions: { input: 'scripts/disabled-reference.tsx', output: { format: 'iife' } } },
  })
  const { output } = await bundle
  const lab = await page.context().browser().newPage({
    viewport: page.viewportSize(), hasTouch: await page.evaluate(() => navigator.maxTouchPoints > 0),
  })
  lab.setDefaultTimeout(5000)
  lab.on('pageerror', e => errors.push(e.message))
  lab.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  lab.on('response', r => { if (r.status() >= 400) errors.push(r.status()) })
  const html = readFileSync('dist-studio/index.html', 'utf8')
    .replace('<html ', '<html data-surface="' + theme + '" ')
    .replace(/<script [^>]+><\/script>/, '')
  // Always use the local build for the isolated document, including during live checks.
  await lab.route('http://127.0.0.1/disabled-reference', route => route.fulfill({ contentType: 'text/html', body: html }))
  await lab.route(/^http:\/\/127\.0\.0\.1\/(assets|fonts)\/|^http:\/\/127\.0\.0\.1\/design-system\.css$/, route =>
    route.fulfill({ path: 'dist-studio' + new URL(route.request().url()).pathname }))
  await lab.route(/^http:\/\/127\.0\.0\.1\/favicon(?:-dark)?\.ico(?:\?.*)?$/, route =>
    route.fulfill({ path: 'dist-studio' + new URL(route.request().url()).pathname }))
  await lab.goto('http://127.0.0.1/disabled-reference')
  await lab.addScriptTag({ content: output.find(chunk => chunk.type === 'chunk').code })
  await lab.locator('.loruni-choicebox').first().waitFor()
  await lab.evaluate(() => document.fonts.ready)
  return lab
}

export const disabledInk = theme => theme === 'light' || theme === 'chiaro' ? [189, 189, 190] : [69, 69, 72]

// Fixed text in an available field, measured against the native editor's fill.
export const fixedInk = theme => theme === 'light' || theme === 'chiaro' ? [149, 149, 151] : [154, 154, 156]
export const fixedContrast = theme => theme === 'light' || theme === 'chiaro' ? 2.55 : 4.5

export async function checkInputAffix(part, theme) {
  const field = part.locator('..').locator('input')
  const { ink } = await paint(part)
  const label = await part.innerText()
  if (await field.isDisabled()) {
    assert.deepEqual(ink, disabledInk(theme), 'Disabled · ' + label)
  } else {
    assert.deepEqual(ink, fixedInk(theme), 'Testo fisso · ' + label)
    assert.ok(ratio(ink, (await paint(field)).fill) >= fixedContrast(theme), 'Contrasto · ' + label)
  }
}

export async function checkDisabledText(off, on, theme) {
  const muted = await paint(off)
  const active = await paint(on)
  const describe = el => el instanceof SVGElement ? el.localName : el.innerText
  const label = await off.evaluate(describe)
  assert.deepEqual(muted.ink, disabledInk(theme), 'Disabled · ' + label)
  assert.ok(ratio(active.ink, active.fill) >= 4.5, 'Disponibile · ' + await on.evaluate(describe))
  assert.ok(ratio(active.ink, muted.ink) >= 3, 'Differenza · ' + label)
}

export async function checkGrayText(labels) {
  assert.ok(await labels.evaluateAll(nodes => {
    const probe = document.createElement('span')
    probe.style.color = 'GrayText'
    document.body.append(probe)
    const gray = getComputedStyle(probe).color
    probe.remove()
    return nodes.length > 0 && nodes.every(label => getComputedStyle(label).color === gray)
  }))
}
