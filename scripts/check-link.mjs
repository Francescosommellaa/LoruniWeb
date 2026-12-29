import { simulate } from './demo-actions.mjs'
import { linkReference } from './link-reference.mjs'
import assert from 'node:assert/strict'
import { animationURL, closeProfile, colorsURL, earth, freshPage, localReferences, nativeVisit } from './link-browser.mjs'
import { preview } from 'vite'

const serve = (root, port) => preview({ root, preview: { host: '127.0.0.1', port, strictPort: true }, logLevel: 'error' })
const studio = await serve('studio', 4247)
const site = await serve('.', 4248)
const url = 'http://127.0.0.1:4247/'
const errors = []

async function audit(page) {
  const nested = 'a, button, input, select, textarea, summary, details, [role=button], [role=link], [tabindex], [contenteditable]'
  assert.deepEqual(await page.locator(':is(a, button, summary, [role=link], [role=button]) :is(' + nested +
    '), a:not([href], :is(.loruni-link,.navigation-link)[role=link][aria-disabled=true]), a[href][aria-disabled], ' +
    'a[aria-disabled]:is([tabindex],[target],[download],[aria-current]), a[disabled], a[href=""], a[href="#"], a[role=button], button[role=link], button[href], .loruni-button:not(button), .loruni-link:not(a)')
    .evaluateAll(nodes => nodes.map(n => n.outerHTML.slice(0, 100))), [])
}

async function componentNavigation(page, touch) {
  const follow = target => touch ? target.tap() : target.click()
  const main = page.getByRole('main')
  const sections = page.getByRole('navigation', { name: 'Design System' })
  await follow(sections.getByRole('link', { name: 'Panoramica' }))
  await page.waitForURL(url + '#panoramica')
  await follow(sections.getByRole('link', { name: 'Componenti' }))
  await page.waitForURL(url + '#componenti')
  for (const slug of ['button', 'link', 'input', 'brace', 'cursor']) {
    const href = '#componenti/' + slug
    const entry = main.locator('a[href="' + href + '"]')
    await follow(entry)
    await page.waitForURL(url + href)
    const guide = slug === 'button' || slug === 'link' || slug === 'input'
    const back = (guide ? sections : main).getByRole('link', { name: 'Componenti', exact: true })
    await back.waitFor()
    assert.equal(await back.getAttribute('href'), '#componenti')
    if (guide) {
      assert.equal(await main.locator('a[href="#componenti"]').count(), 0)
      assert.ok(await back.isVisible())
    } else {
      assert.equal(await back.locator('svg').count(), 1)
      assert.ok(await back.locator('svg.lucide-arrow-left').isVisible())
    }
    assert.equal(await back.evaluate(el => getComputedStyle(el, '::before').content), 'none', slug + ' senza doppia icona')
    assert.equal(await main.getByRole('button', { name: 'Componenti' }).count(), 0)
    await audit(page)
    if (slug === 'cursor' || slug === 'button') {
      const action = (slug === 'button' ? main.locator('.button-types') : main).getByRole('button', { name: slug === 'cursor' ? 'Cambia scena' : 'Continua · Principale', exact: true })
      await follow(action)
      assert.equal(page.url(), url + href)
      assert.equal(await action.getAttribute('href'), null)
    }
    await follow(back)
    await page.waitForURL(url + '#componenti')
    await entry.waitFor()
    assert.equal(await entry.evaluate(el => getComputedStyle(el, '::before').content), 'none')
    assert.equal(await entry.locator('svg').count(), 1)
  }
}

function frame(el) {
  const label = el.querySelector('.scia')
  const icon = el.querySelector('svg')
  const line = getComputedStyle(label, '::after')
  const box = el.getBoundingClientRect()
  const text = label.getBoundingClientRect()
  const style = getComputedStyle(el)
  return {
    center: text.y + text.height / 2 - box.y - box.height / 2,
    ink: style.color, border: style.borderColor, background: style.backgroundColor,
    underline: line.height, lineWidth: parseFloat(line.width), textWidth: text.width,
    position: line.backgroundPositionX, line: line.content, edge: getComputedStyle(el, '::after').content,
    filters: [el, label, icon].map(n => getComputedStyle(n).filter),
    decorations: [el, label, icon].map(n => getComputedStyle(n).textDecorationLine),
    gap: icon.getBoundingClientRect().left - text.right,
  }
}

async function motion(page, link) {
  const label = link.locator('.scia')
  const reference = await page.context().newPage()
  await reference.goto(url)
  await linkReference(reference)
  const sample = reference.locator('.link-states [data-sample=active]')
  await page.bringToFront()
  await link.evaluate(a => a.scrollIntoView({ block: 'center', behavior: 'instant' }))
  const rest = await link.evaluate(frame)
  const bounds = await label.boundingBox()
  await link.hover()
  await page.waitForTimeout(80)
  const mid = await link.evaluate(frame)
  await page.waitForTimeout(320)
  const end = await link.evaluate(frame)
  for (const item of [rest, mid, end]) {
    assert.equal(item.edge, 'none')
    assert.deepEqual(item.filters, ['none', 'none', 'none'])
    assert.deepEqual(item.decorations, ['none', 'none', 'none'])
    assert.notEqual(item.line, 'none')
    assert.ok(item.lineWidth > 0 && Math.abs(item.lineWidth - item.textWidth) < 1)
  }
  assert.notEqual(mid.position, rest.position)
  assert.notEqual(mid.position, end.position)
  assert.notEqual(end.ink, rest.ink)
  assert.ok(end.gap - rest.gap >= 3.9)
  assert.deepEqual(await label.boundingBox(), bounds)
  await page.mouse.move(0, 0)
  await page.waitForTimeout(380)
  assert.deepEqual(await link.evaluate(frame), rest)
  await link.hover()
  await page.waitForTimeout(60)
  await page.mouse.move(0, 0)
  await page.waitForTimeout(380)
  assert.deepEqual(await link.evaluate(frame), rest)
  for (const reducedMotion of ['no-preference', 'reduce']) {
    await link.hover()
    await page.waitForTimeout(60)
    await page.emulateMedia({ reducedMotion })
    if (reducedMotion === 'reduce') {
      assert.equal(await link.evaluate(el => el.getAnimations({ subtree: true }).length), 0)
      assert.notEqual((await link.evaluate(frame)).line, 'none')
    }
    await page.mouse.down()
    await page.waitForTimeout(550)
    const active = await link.evaluate(frame)
    const fixed = await sample.evaluate(frame)
    assert.ok(Math.abs(fixed.center) <= 0.5)
    assert.equal(await sample.evaluate(el => el.getAnimations({ subtree: true }).length), 0)
    for (const key of ['center', 'ink', 'border', 'background', 'underline']) assert.equal(active[key], fixed[key], key)
    assert.equal(active.underline, '2px')
    assert.equal(active.ink, end.ink)
    assert.equal(active.ink, 'rgb(179, 68, 31)')
    assert.deepEqual(await label.boundingBox(), bounds)
    await page.mouse.move(0, 0)
    await page.mouse.up()
    await page.waitForTimeout(380)
    assert.deepEqual(await link.evaluate(frame), rest)
    assert.equal(await link.getAttribute('data-visited'), null)
  }
  await reference.close()
  await page.emulateMedia({ reducedMotion: 'no-preference' })
}

try {
  for (const [width, height] of [[1440, 960], [390, 844], [320, 740]]) {
    const touch = width < 700
    const page = await freshPage({ viewport: { width, height }, hasTouch: touch })
    page.on('pageerror', e => errors.push(e.message))
    page.on('console', e => { if (e.type() === 'error') errors.push(e.text()) })
    await localReferences(page)
    await page.goto(url + '#componenti')
    await componentNavigation(page, touch)
    const entry = page.getByRole('link', { name: 'Link', exact: true })
    assert.ok(await entry.isVisible(), 'Link raggiungibile da Componenti')
    await entry.click()
    await page.waitForURL(url + '#componenti/link')
    await page.waitForSelector('h1:text-is("Link")')
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(500)
    await audit(page)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    const referenceURL = await linkReference(page)
    const states = page.locator('.link-states a')
    assert.deepEqual(await states.evaluateAll(nodes => nodes.map(n => n.dataset.sample)), ['default', 'hover', 'active', 'focus', 'visited'])
    for (const state of await states.all()) {
      assert.ok(await state.isVisible())
      assert.ok(await state.evaluate(el => el.offsetWidth <= el.parentElement.clientWidth))
    }
    if (!touch) {
      // Chrome opens a Ctrl+click outside popup interception. Keep this destination on loopback.
      const [opened] = await Promise.all([
        page.context().waitForEvent('page'),
        page.locator('.link-copy a').click({ modifiers: ['Control'] }),
      ])
      assert.notEqual(opened, page)
      assert.equal(page.context().pages().length, 2)
      await opened.waitForURL(referenceURL + '#fondamenti/tipografia')
      await opened.locator('h1:text-is("Tipografia")').waitFor()
      assert.equal(await opened.evaluate(() => window.opener === null), true)
      await opened.close()
      assert.equal(page.url(), referenceURL)
    }
    await page.goto(url + '#componenti/link')
    const links = page.locator('.link-preview a.loruni-link, .link-blank a.loruni-link')
    const link = links.nth(1)
    await link.waitFor()
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(500)
    assert.equal(await link.getAttribute('href'), 'https://example.invalid/ricetta')
    assert.equal(await links.last().getAttribute('target'), '_blank')
    assert.ok((await links.last().getAttribute('rel')).split(/\s+/).includes('noopener'))
    assert.ok(await page.getByRole('link', { name: /Catalogo.*nuova scheda/i }).isVisible())
    if (!touch) {
      await motion(page, link)
      await link.evaluate(el => el.addEventListener('contextmenu', event => {
        queueMicrotask(() => { el.dataset.menu = String(!event.defaultPrevented) })
      }))
      await link.click({ button: 'right' })
      assert.equal(await link.getAttribute('data-menu'), 'true')
      await page.keyboard.press('Escape')
      await page.mouse.move(0, 0)
      await page.locator('.component-example:has(.link-variants)').getByRole('button', { name: 'Mostra codice', exact: true }).focus()
      await page.keyboard.press('Shift+Tab')
      assert.ok(await page.locator('.link-variants a').nth(1).evaluate(el => el.matches(':focus-visible') && !el.querySelector('svg')))
      await links.first().focus()
      await page.keyboard.press('Tab')
      assert.ok(await link.evaluate(el => el.matches(':focus-visible') && el.getAnimations().some(a => a.id === 'impulso-soft')))
      await page.waitForTimeout(380)
      assert.equal(await link.evaluate(el => getComputedStyle(el).outlineWidth), '2px')
      assert.equal(await link.getAttribute('data-visited'), null)
    }
    const activate = a => touch ? a.tap() : a.press('Enter')
    await simulate(link, activate)
    await simulate(links.last(), a => touch ? a.tap() : a.click())
    await simulate(page.locator('.link-copy a'), activate)
    await linkReference(page)
    const native = page.locator('.link-preview a').first()
    assert.equal(await native.getAttribute('href'), colorsURL)
    await activate(native)
    await page.waitForURL(colorsURL)
    await page.goBack()
    await native.waitFor()
    await nativeVisit(native, earth)
    assert.equal(await native.evaluate(el => getComputedStyle(el, '::before').content), 'none')
    assert.equal(await native.getAttribute('data-visited'), null)
    assert.equal(await native.locator('svg').count(), 1)
    if (!touch) {
      const [opened] = await Promise.all([page.waitForEvent('popup'), links.last().click()])
      assert.notEqual(opened, page)
      assert.equal(page.context().pages().length, 2)
      await opened.waitForURL(animationURL)
      await opened.locator('h1:text-is("W3C")').waitFor()
      assert.equal(await opened.evaluate(() => window.opener === null), true)
      await opened.close()
      assert.equal(page.url(), referenceURL)
    }
    const inline = page.locator('.link-guide p a')
    if (touch) await inline.tap()
    else await inline.press('Enter')
    await page.waitForURL('https://www.w3.org/TR/css-text-3/')
    await page.locator('h1:text-is("W3C")').waitFor()
    await page.goBack()
    await page.waitForURL(referenceURL)
    await inline.waitFor()
    for (const route of ['button', 'input', 'brace', 'cursor']) {
      await page.goto(url + '#componenti/' + route)
      await page.locator('article h1').waitFor()
      await page.locator(route === 'button' || route === 'input' ? 'header' : 'article').getByRole('link', { name: 'Componenti', exact: true }).waitFor()
      await audit(page)
    }
    await page.goto('http://127.0.0.1:4248/')
    await page.getByRole('button', { name: 'Rifiuta tutti' }).click()
    await page.waitForTimeout(1400)
    await audit(page)
    for (const [item, hash] of [['contact', '#contatti'], ['cta', '#cocktail'], ['top', '#inizio']]) {
      const anchor = page.locator('a.navigation-link.control-surface.bar-' + item)
      assert.equal(await anchor.evaluate(el => el.classList.contains('loruni-link')), false)
      assert.equal(await anchor.getAttribute('href'), hash)
      assert.equal(await anchor.locator('canvas').count(), 1)
      if (!touch) {
        await anchor.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
        await page.waitForTimeout(500)
        const box = await anchor.boundingBox()
        await anchor.hover()
        await page.waitForTimeout(650)
        assert.deepEqual(await anchor.boundingBox(), box)
      }
    }
    await page.locator('.bar-cta').click()
    await page.waitForURL('**/#cocktail')
    assert.equal(await page.locator('.bar-cta[data-visited]').count(), 0)
    for (const route of ['privacy-policy', 'cookie-policy']) {
      await page.goto('http://127.0.0.1:4248/' + route)
      await page.waitForSelector('.legal-body')
      await audit(page)
    }
    assert.deepEqual(errors, [])
    console.log(width, 'Link, gesti nativi, stati e controlli compatibili OK')
    await page.close()
  }
} finally {
  await closeProfile()
  await studio.close()
  await site.close()
}
