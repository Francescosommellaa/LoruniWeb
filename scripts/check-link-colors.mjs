import { simulate } from './demo-actions.mjs'
import { linkReference } from './link-reference.mjs'
import { setTheme } from './studio-theme.mjs'
import assert from 'node:assert/strict'
import { preview } from 'vite'
import { paint, ratio } from './disabled-contrast.mjs'
import { closeProfile, earth, earthOnDark, freshPage, inkPixels, localReferences } from './link-browser.mjs'

const server = await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4417, strictPort: true }, logLevel: 'error',
})
const guide = 'http://127.0.0.1:4417/#componenti/link'
const themes = [
  { dark: false, rest: [29, 29, 33], action: [179, 68, 31], visited: earth, disabled: [189, 189, 190] },
  { dark: true, rest: [250, 250, 250], action: [235, 105, 73], visited: earthOnDark, disabled: [69, 69, 72] },
]

// Inspect the painted row separately. CSSOM hides native history, and a
// gradient can paint the unvisited colour even when the text is correct.
async function stroke(link, ink, visible) {
  const label = link.locator('.scia').first()
  await label.scrollIntoViewIfNeeded()
  const { x, y, width, height } = await label.boundingBox()
  const page = link.page()
  const png = await page.screenshot({ clip: {
    x: Math.ceil(x), y: Math.round(y + height) - 1, width: Math.floor(width) - 1, height: 1,
  } })
  const fraction = await page.evaluate(async ({ bytes, ink }) => {
    const img = await createImageBitmap(new Blob([new Uint8Array(bytes)]))
    const ctx = new OffscreenCanvas(img.width, 1).getContext('2d')
    ctx.drawImage(img, 0, 0)
    const { data } = ctx.getImageData(0, 0, img.width, 1)
    let count = 0
    for (let x = 0; x < img.width; x++) {
      if (ink.every((v, i) => Math.abs(data[4 * x + i] - v) <= 3)) count++
    }
    return count / img.width
  }, { bytes: [...png], ink })
  assert.equal(fraction, visible ? 1 : 0, 'Linea ' + await link.innerText() + ' · ' + ink + ' · ' + fraction)
}

async function check(width, height) {
  const page = await freshPage({ viewport: { width, height }, hasTouch: width < 700, reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  await localReferences(page)
  await page.goto(guide)
  await page.locator('.link-variants a').first().waitFor()
  for (const { dark, rest, disabled } of themes) {
    await setTheme(page, dark ? 'dark' : 'light')
    for (const item of await page.locator('.link-guide a').all()) {
      const expected = await item.isDisabled() ? disabled : rest
      assert.deepEqual((await paint(item)).ink, expected)
      for (const icon of await item.locator('svg').all()) assert.deepEqual((await paint(icon)).ink, expected)
    }
  }
  await setTheme(page, 'light')
  const url = await linkReference(page)
  const examples = page.locator('.link-preview a')
  const states = page.locator('.link-states a')
  await examples.first().waitFor()
  assert.deepEqual((await paint(examples.first())).ink, themes[0].rest)
  const lightVisit = await paint(states.last())
  assert.ok(ratio(lightVisit.ink, themes[0].rest) >= 3, 'Visita distinguibile dal testo normale su chiaro')
  assert.ok(ratio(lightVisit.ink, lightVisit.fill) >= 4.5)
  assert.deepEqual(lightVisit.ink, earth)
  for (const { dark, rest, action, disabled } of themes) {
    await setTheme(page, dark ? 'dark' : 'light')
    for (const start of [false, true]) {
      await page.getByLabel('Icona a sinistra').setChecked(start)
      for (const line of [false, true]) {
        await page.getByLabel('Sottolineatura a riposo').setChecked(line)
        for (const off of [false, true]) {
          await page.getByLabel('Disabilita i tre link').setChecked(off)
          await page.mouse.move(0, 0)
          const ink = off ? disabled : rest
          for (const [i, link] of (await examples.all()).entries()) {
            assert.deepEqual((await paint(link)).ink, ink)
            for (const icon of await link.locator('svg').all()) assert.deepEqual((await paint(icon)).ink, ink)
            await stroke(link, ink, line || i === 1)
            if (off) assert.equal(await link.evaluate(a => a.getAnimations({ subtree: true }).length), 0)
          }
        }
      }
    }
    await page.getByLabel('Disabilita i tre link').uncheck()
    const inline = page.locator('.link-copy a')
    assert.deepEqual((await paint(inline)).ink, rest)
    if (width === 1440) {
      await inline.hover()
      assert.deepEqual((await paint(inline)).ink, action)
      await page.mouse.move(0, 0)
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  }
  // Populate the test profile with every declared example before comparing.
  const urls = await page.locator('.link-states a, .link-preview a').evaluateAll(nodes => nodes.map(a => a.href))
  for (const href of new Set(urls)) {
    assert.equal(new URL(href).origin, 'https://www.w3.org')
    const sample = states.and(page.locator('[href="' + href + '"]'))
    await sample.click()
    await page.waitForURL(href)
    await page.goBack()
    await page.waitForURL(url)
    await sample.waitFor()
  }
  await page.goto(url)
  await states.first().waitFor()
  await page.evaluate(() => document.fonts.ready)
  for (const { dark, rest, action, visited } of themes) {
    await setTheme(page, dark ? 'dark' : 'light')
    await page.mouse.move(0, 0)
    for (const [i, ink] of [rest, action, action, rest, visited].entries()) {
      const link = states.nth(i)
      const colors = await paint(link)
      assert.deepEqual(colors.ink, ink)
      assert.ok(ratio(ink, colors.fill) >= 4.5)
      assert.ok(await inkPixels(link.locator('.scia'), ink) > 0)
      assert.deepEqual((await paint(link.locator('svg'))).ink, ink)
      await stroke(link, ink, i > 0 && i < 4)
    }
    const link = examples.first()
    await page.getByLabel('Sottolineatura a riposo').check()
    await page.mouse.move(0, 0)
    await link.evaluate(a => a.scrollIntoView({ block: 'center', behavior: 'instant' }))
    assert.ok(await inkPixels(link, visited) > 0)
    await stroke(link, visited, true)
    if (width === 1440) {
      await link.hover()
      await stroke(link, action, true)
      await page.mouse.down()
      await stroke(link, action, true)
      assert.equal(await inkPixels(link, visited), 0)
      await page.mouse.move(0, 0)
      await page.mouse.up()
      await stroke(link, visited, true)
    }
  }
  // The isolated page still uses real browser history for the two native variants.
  await setTheme(page, 'light')
  await page.mouse.move(0, 0)
  const native = page.locator('.native-variants a')
  assert.equal(await native.count(), 2)
  for (const [i, variant] of (await native.all()).entries()) {
    assert.ok(await inkPixels(variant, earth) > 0)
    await stroke(variant, earth, i === 1)
  }
  await page.goto(guide)
  const variants = page.locator('.link-variants a')
  await variants.first().waitFor()
  await page.evaluate(() => document.fonts.ready)
  assert.equal(await variants.count(), 2)
  for (const variant of await variants.all()) {
    await simulate(variant, a => width === 1440 ? a.click() : a.tap())
  }
  for (const { dark, visited } of themes) {
    await setTheme(page, dark ? 'dark' : 'light')
    await page.mouse.move(0, 0)
    for (const [i, variant] of (await variants.all()).entries()) {
      assert.ok(await inkPixels(variant, visited) > 0)
      await stroke(variant, visited, i === 1)
    }
  }
  await page.goto(guide + '/icone')
  assert.ok(await inkPixels(variants.first(), earthOnDark) > 0)
  await page.locator('header nav a[href="#componenti"]').click()
  await page.waitForURL('**/#componenti')
  await page.goBack()
  await variants.first().waitFor()
  assert.equal(await inkPixels(variants.first(), earthOnDark), 0)
  assert.deepEqual(errors, [])
  console.log(width, 'Link · colori, linee, icone, entrambi i fondi e cronologia OK')
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 740]]) await check(...size)
} finally {
  await closeProfile()
  await server.close()
}
