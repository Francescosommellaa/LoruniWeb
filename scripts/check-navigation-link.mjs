import { linkReference } from './link-reference.mjs'
// After pnpm studio:deploy. Supply the path of the existing Playwright installation.
import assert from 'node:assert/strict'
import { closeProfile, colorsURL, earth, earthOnDark, freshPage, inkPixels, localReferences, nativeVisit } from './link-browser.mjs'
import { preview } from 'vite'

const serve = (root, port) => preview({ root, preview: { host: '127.0.0.1', port, strictPort: true }, logLevel: 'error' })
const studio = await serve('studio', 4255)
const site = await serve('.', 4256)
const url = 'http://127.0.0.1:4255/'
const ring = el => {
  const style = getComputedStyle(el)
  return [style.borderRadius, style.outlineWidth, style.outlineOffset, style.outlineColor]
}

async function navigation(page, selector) {
  const { count, invalid, fits } = await page.evaluate(selector => {
    const nodes = [...document.querySelectorAll(selector)]
    const invalid = nodes.filter(el =>
      !el.matches('a.navigation-link[href]') || el.matches('[data-visited], [aria-description], [role=button]') ||
      el.querySelector('button, a, .scia, input, [tabindex]') || getComputedStyle(el, '::before').content !== 'none'
    ).map(el => el.getAttribute('href'))
    return { count: nodes.length, invalid, fits: document.documentElement.scrollWidth <= innerWidth }
  }, selector)
  assert.ok(count, selector)
  assert.deepEqual(invalid, [], selector)
  assert.ok(fits)
}

try {
  const probe = await freshPage()
  await probe.setContent('<a class="navigation-link" href="/prova" data-visited>Prova</a>')
  await assert.rejects(navigation(probe, 'a'), e => e instanceof assert.AssertionError && e.actual?.[0] === '/prova')
  await probe.close()

  for (const [width, height] of [[1440, 960], [390, 844], [320, 740]]) {
    const touch = width < 700
    const page = await freshPage({ viewport: { width, height }, hasTouch: touch })
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    page.on('response', r => { if (r.status() >= 400) errors.push([r.status(), new URL(r.url()).pathname]) })
    const follow = link => touch ? link.tap() : link.click()
    await localReferences(page)
    await page.goto(url + '#componenti/button')
    const focusSample = page.locator('.button-types [data-variant=secondary][data-size=medium]')
    await focusSample.focus()
    await page.keyboard.press('Tab')
    await page.keyboard.press('Shift+Tab')
    assert.ok(await focusSample.evaluate(el => el.matches(':focus-visible')))
    const expected = await focusSample.evaluate(ring)
    assert.equal(expected[0], '12px')
    const linkRing = ['8px', ...expected.slice(1)]
    await page.goto(url + '#componenti/link')
    await linkReference(page)
    const sample = page.locator('.link-states [data-sample=focus]')
    assert.deepEqual(await sample.evaluate(ring), linkRing, 'Radius M e stesso Impulso Soft di Button')
    const fixed = await sample.evaluate(ring)
    await page.goto(url + '#componenti/link')
    const content = page.locator('.link-preview a').last()
    await page.locator('.link-variants a').last().focus()
    await page.keyboard.press('Shift+Tab')
    assert.ok(await page.locator('.link-variants a').first().evaluate(el => el.matches(':focus-visible') && !el.querySelector('svg')))
    await page.locator('.link-preview a').first().focus()
    await page.keyboard.press('Tab')
    assert.deepEqual(await content.evaluate(ring), linkRing)
    assert.deepEqual(await content.evaluate(ring), fixed)
    for (const item of [page.locator('.link-preview a').first(), content]) {
      assert.ok(await item.evaluate(el => {
        const label = el.querySelector('.scia').getBoundingClientRect()
        const icon = el.querySelector('svg').getBoundingClientRect()
        return el.getBoundingClientRect().height <= Math.max(label.height, icon.height) + 4
      }), 'contorno aderente al contenuto')
    }
    // Navigation stays neutral even when the browser recognises the destination.
    const menu = page.locator('header nav')
    await follow(menu.locator('[href="#fondamenti"]'))
    const topics = page.locator('.reader nav')
    await follow(topics.locator('[href="#fondamenti/colori"]'))
    await follow(topics.locator('[href="#fondamenti/materiali"]'))
    await page.waitForURL(url + '#fondamenti/materiali')
    await page.waitForSelector('h1:text-is("Materiali")')
    await navigation(page, '.reader nav a, header nav a, .next')
    assert.equal(await topics.locator('[aria-current=page]').innerText(), 'Materiali')
    assert.equal(await inkPixels(topics.locator('[href="#fondamenti/colori"]'), earth), 0)
    await follow(menu.locator('[href="#componenti"]'))
    await follow(page.locator('main a[href="#componenti/link"]'))
    await content.waitFor()
    assert.equal(await content.getAttribute('data-visited'), null)
    await follow(content)
    await page.waitForURL(colorsURL)
    await page.goBack()
    await content.waitFor()
    await follow(menu.locator('[href="#fondamenti"]'))
    await follow(topics.locator('[href="#fondamenti/materiali"]'))
    await page.waitForURL(url + '#fondamenti/materiali')
    await page.waitForSelector('h1:text-is("Materiali")')
    await navigation(page, '.reader nav a')
    await page.goBack()
    await page.goBack()
    await content.waitFor()
    await nativeVisit(content, earth)
    assert.equal(await page.locator('.components-link').count(), 0)
    await navigation(page, '.component-pages a')
    await follow(page.locator('.component-pages a[rel=next]'))
    await page.waitForURL(url + '#componenti/navigation-link')
    await page.locator('.navigation-link-guide').waitFor()
    assert.equal(await page.locator('article .components-link').count(), 0)
    await navigation(page, '.component-pages a')
    await follow(page.locator('.component-pages a[rel=next]'))
    await page.waitForURL(url + '#componenti/breadcrumbs')
    await navigation(page, '.components-link')
    await navigation(page, '.component-pages a')
    const back = page.locator('.components-link')
    assert.equal(await back.getAttribute('data-variant'), 'ghost')
    assert.equal((await back.evaluate(ring))[0], expected[0])
    assert.equal(await back.locator('canvas').count(), 1)
    assert.equal(await back.evaluate(el => getComputedStyle(el).paddingInlineStart), '16px')
    await back.scrollIntoViewIfNeeded()
    await page.waitForTimeout(380)
    if (!touch) {
      const bounds = await back.boundingBox()
      await back.hover()
      await page.waitForTimeout(110)
      assert.ok(await back.evaluate(el => el.getAnimations({ subtree: true }).length > 0))
      await page.mouse.move(0, 0)
      await back.hover()
      await page.waitForTimeout(720)
      assert.deepEqual(await back.boundingBox(), bounds)
      assert.notEqual(await back.evaluate(el => getComputedStyle(el).backgroundColor), 'rgba(0, 0, 0, 0)')
      await page.mouse.move(0, 0)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      assert.equal(await back.evaluate(el => el.getAnimations({ subtree: true }).length), 0)
    }
    await follow(back)
    await page.waitForURL(url + '#componenti')
    await page.waitForSelector('h1:text-is("Componenti")')
    await navigation(page, 'main .next')
    await follow(page.locator('main a[href="#componenti/navigation-link"]'))
    await page.waitForSelector('h1:text-is("NavigationLink")')
    await navigation(page, '.navigation-preview a')
    await follow(page.locator('.navigation-preview a[href="#componenti/button"]').first())
    await page.waitForURL(url + '#componenti/button')
    await page.waitForSelector('h1:text-is("Button")')
    assert.equal(await page.locator('article .components-link, article a[href="#componenti"], article a[href^="#fondamenti"]').count(), 0)
    await navigation(page, 'header nav a[href="#componenti"]')
    await navigation(page, '.component-pages a[rel=next]')
    await page.goto('http://127.0.0.1:4256/')
    await page.getByRole('button', { name: 'Rifiuta tutti' }).click()
    await page.waitForTimeout(1400)
    if (touch) await page.locator('.bar-toggle').tap()
    await navigation(page, '#bar-nav a, .bar-cta, .bar-top')
    await follow(page.locator('#bar-nav a[href="#bar"]'))
    await page.waitForURL('**/#bar')
    await navigation(page, '#bar-nav a')
    const footer = page.locator('.footer-links a[href="/privacy-policy"]')
    assert.equal(await footer.evaluate(el => getComputedStyle(el).borderRadius), '8px')
    await follow(footer)
    await page.waitForSelector('.legal-body')
    await navigation(page, '.legal-home, .legal-toc a')
    assert.equal(await page.locator('.legal-home').getAttribute('href'), '/')
    await page.goBack()
    await footer.waitFor()
    await page.mouse.move(0, 0)
    assert.ok(await footer.evaluate(a => a.matches('a.navigation-link[href]')))
    assert.equal(await footer.locator('.scia[data-underlined]').count(), 1)
    assert.equal(await inkPixels(footer, earthOnDark), 0)
    assert.ok(await inkPixels(footer, [250, 250, 250]) > 0)
    assert.equal(await footer.evaluate(el => getComputedStyle(el, '::before').content), 'none')
    assert.equal(await footer.getAttribute('data-visited'), null)
    assert.equal(await footer.locator('svg').count(), 0)
    await navigation(page, '#bar-nav a')
    assert.deepEqual(errors, [])
    console.log(width, 'Raggio, ritorni Ghost, navigazione corrente e visite native OK')
    await page.close()
  }
} finally {
  await closeProfile()
  await studio.close()
  await site.close()
}
