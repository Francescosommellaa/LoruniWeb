import { fieldGuide, setTheme } from './studio-theme.mjs'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4273, strictPort: true }, logLevel: 'error',
})
const url = process.argv[3] || 'http://127.0.0.1:4273/'

async function check(width, height, surface) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch,
    reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.setDefaultTimeout(5000)
  await page.goto(url + '#componenti/combobox')
  await setTheme(page, surface)
  const demo = fieldGuide(page, surface)
  const field = name => demo.getByRole('combobox', { name, exact: true })
  const prodotto = field('Prodotto')
  await prodotto.waitFor()
  await page.evaluate(() => document.fonts.ready)
  await page.locator('article').evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
  const list = demo.getByRole('listbox')
  const option = name => list.getByRole('option', { name, exact: true })
  const suggestion = demo.locator('.combobox-suggestion:visible')
  const value = () => demo.locator('form').evaluate(form => new FormData(form).get('prodotto'))
  const click = locator => touch ? locator.tap() : locator.click()
  for (const [label, size, radius] of [['Prodotto',48,12],['Fornitore',32,8],['Vino',40,12],['Ingredienti',56,16]]) {
    assert.deepEqual(await field(label).evaluate(el => [el.offsetHeight, parseFloat(getComputedStyle(el).borderRadius)]), [size, radius])
  }
  assert.ok(await field('Guarnizione').isDisabled())
  assert.ok(await prodotto.isEditable())
  assert.equal(await prodotto.getAttribute('placeholder'), 'Cerca un prodotto')
  assert.equal(await field('Abbinamento').getAttribute('placeholder'), 'Cerca nell’elenco')
  for (const [label, icon] of [['Prodotto', 'search'], ['Vino', 'wine']]) {
    assert.ok(await field(label).evaluate((el, name) => {
      const icons = el.parentElement.querySelectorAll('.text-input-start svg')
      const svg = icons[0]
      return icons.length === 1 && svg.classList.contains('lucide-' + name) &&
        svg.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
        svg.getBoundingClientRect().width > 0 && svg.closest('[aria-hidden=true]') !== null
    }, icon))
  }
  const supplier = field('Fornitore')
  await click(supplier)
  assert.ok(await list.getByRole('option').count() >= 20)
  await supplier.fill('cuore')
  assert.deepEqual(await list.getByRole('option').allInnerTexts(), ['Cuore Verde'])
  await supplier.press('Escape')
  await click(demo.getByRole('button', { name: 'Verifica' }))
  assert.equal(await prodotto.getAttribute('aria-invalid'), 'true')
  assert.ok(await prodotto.evaluate(el => el === document.activeElement && el.getAttribute('aria-describedby')
    .split(' ').some(id => document.getElementById(id).innerText.includes('Scegli un prodotto.'))))
  await click(prodotto)
  await list.waitFor()
  assert.equal(await prodotto.getAttribute('aria-autocomplete'), 'both')
  assert.equal(await list.getByRole('group').count(), 2)
  assert.ok(await list.getByRole('option').count() >= 20)
  await prodotto.fill('am')
  await suggestion.waitFor()
  assert.equal(await suggestion.innerText(), 'ericano')
  assert.equal(await prodotto.inputValue(), 'am')
  assert.equal(await prodotto.getAttribute('aria-activedescendant'), null)
  assert.equal(await option('Americano').locator('strong').innerText(), 'Am')
  assert.equal(await value(), '')
  await prodotto.press('Enter')
  assert.equal(await value(), '')
  await prodotto.press('Shift+ArrowLeft')
  assert.equal(await suggestion.count(), 0)
  await prodotto.press('ArrowRight')
  assert.equal(await prodotto.inputValue(), 'am')
  await prodotto.press('ArrowLeft')
  await prodotto.press('ArrowRight')
  assert.equal(await prodotto.inputValue(), 'am')
  await prodotto.press('ArrowRight')
  assert.equal(await prodotto.inputValue(), 'Americano')
  assert.equal(await value(), '')
  assert.equal(await option('Americano').getAttribute('aria-selected'), 'false')
  assert.equal(await prodotto.getAttribute('aria-activedescendant'), await option('Americano').getAttribute('id'))
  assert.ok(await option('Americano').evaluate(el => parseFloat(getComputedStyle(el).outlineWidth) >= 2))
  await prodotto.press('Enter')
  assert.equal(await value(), 'americano')
  assert.equal(await prodotto.getAttribute('aria-expanded'), 'false')
  await prodotto.fill('spr')
  await prodotto.press('ArrowRight')
  assert.equal(await value(), 'americano')
  await prodotto.press('Backspace')
  assert.equal(await prodotto.getAttribute('aria-activedescendant'), null)
  await prodotto.press('Enter')
  assert.equal(await value(), 'americano')
  await prodotto.press('Escape')
  assert.equal(await prodotto.inputValue(), 'Americano')
  await click(demo.getByRole('button', { name: 'Ripristina' }))
  await prodotto.fill('am')
  await prodotto.press('ArrowRight')
  await prodotto.press('ArrowDown')
  assert.equal(await prodotto.getAttribute('aria-activedescendant'), await option('Americano').getAttribute('id'))
  await prodotto.press('Enter')
  assert.equal(await value(), 'americano')
  assert.equal(await prodotto.getAttribute('aria-expanded'), 'false')
  await click(prodotto)
  const selected = option('Americano')
  await selected.waitFor()
  await page.waitForTimeout(320)
  assert.equal(await selected.getAttribute('aria-selected'), 'true')
  const color = await selected.evaluate(el => getComputedStyle(el).color)
  assert.equal(color, surface === 'scuro' ? 'rgb(250, 250, 250)' : 'rgb(29, 29, 33)')
  assert.equal(color, await option('Spritz').evaluate(el => getComputedStyle(el).color))
  assert.equal(await selected.locator('svg.lucide-check').evaluate(el => getComputedStyle(el).stroke), color)
  assert.equal(await option('Spritz').locator('svg.lucide-check').count(), 0)
  if (!touch) {
    await selected.hover()
    await page.mouse.down()
    assert.ok(await selected.locator('svg.lucide-check').isVisible())
    assert.equal(await selected.evaluate(el => getComputedStyle(el).color), color)
    await option('Spritz').hover()
    await page.mouse.up()
    assert.equal(await selected.getAttribute('aria-selected'), 'true')
  }
  const disabled = option('Negroni')
  assert.ok(await disabled.isDisabled())
  const box = await disabled.boundingBox()
  const x = box.x + box.width / 2
  const y = box.y + box.height / 2
  assert.ok(await disabled.evaluate((el, [x, y]) => el.contains(document.elementFromPoint(x, y)), [x, y]))
  if (touch) await page.touchscreen.tap(x, y)
  else await page.mouse.click(x, y)
  assert.equal(await value(), 'americano')
  await prodotto.fill('ne')
  assert.equal(await suggestion.count(), 0)
  await prodotto.press('ArrowDown')
  assert.equal(await prodotto.getAttribute('aria-activedescendant'), await option('Spritz').getAttribute('id'))
  assert.equal(await value(), 'americano')
  await prodotto.fill('neg')
  assert.ok(await option('Negroni').isDisabled())
  assert.equal(await suggestion.count(), 0)
  await prodotto.press('ArrowDown')
  assert.equal(await prodotto.getAttribute('aria-activedescendant'), null)
  await prodotto.press('Enter')
  assert.equal(await value(), 'americano')
  await prodotto.fill('zzz')
  assert.ok(await list.getByText('Nessun prodotto trovato.').isVisible())
  await prodotto.press('Escape')
  assert.equal(await prodotto.inputValue(), 'Americano')
  await prodotto.fill('bollicine')
  assert.ok(await option('Spritz').isVisible())
  assert.equal(await suggestion.count(), 0)
  await prodotto.press('Tab')
  assert.equal(await prodotto.inputValue(), 'Americano')
  assert.equal(await prodotto.getAttribute('aria-expanded'), 'false')
  await prodotto.fill('spr')
  await click(demo.locator('h2').first())
  assert.equal(await prodotto.inputValue(), 'Americano')
  await click(demo.getByRole('button', { name: 'Cancella Prodotto' }))
  assert.equal(await value(), '')
  assert.ok(await prodotto.evaluate(el => el === document.activeElement))
  await prodotto.fill('spr')
  await click(option('Spritz'))
  assert.equal(await value(), 'spritz')
  await click(demo.getByRole('button', { name: 'Ripristina' }))
  assert.equal(await value(), '')
  assert.equal(await prodotto.inputValue(), '')
  const ingredients = field('Ingredienti')
  await ingredients.fill('CAFE')
  assert.equal(await list.getByRole('option').first().innerText(), 'Café')
  await ingredients.fill('ca')
  await ingredients.dispatchEvent('compositionstart')
  await ingredients.press('ArrowRight')
  assert.equal(await ingredients.inputValue(), 'ca')
  assert.equal(await suggestion.count(), 0)
  await ingredients.dispatchEvent('compositionend')
  await ingredients.press('Escape')
  await ingredients.evaluate(el => el.scrollIntoView({ block: 'end', behavior: 'instant' }))
  await click(ingredients)
  await list.waitFor()
  await page.waitForTimeout(320)
  assert.ok(await list.evaluate(el => el.classList.contains('brace') && el.scrollHeight > el.clientHeight &&
    el.closest('.select-menu').hasAttribute('data-above')))
  if (width === 320) assert.equal(await list.evaluate(el => getComputedStyle(el.closest('.select-menu')).transitionDuration), '0s')
  const scroll = await page.evaluate(() => scrollY)
  for (let i = 0; i < 24; i++) await ingredients.press('ArrowDown')
  assert.ok(await list.evaluate(el => {
    const rect = el.getBoundingClientRect()
    const active = el.querySelector('[data-current]').getBoundingClientRect()
    return el.scrollTop > 0 && active.bottom <= rect.bottom + 1 && active.top >= rect.top - 1 &&
      rect.left >= 0 && rect.right <= innerWidth && rect.top >= 0
  }))
  assert.equal(await page.evaluate(() => scrollY), scroll)
  await ingredients.press('Escape')
  await click(field('Abbinamento'))
  assert.ok(await list.getByText('Nessun abbinamento disponibile.').isVisible())
  const remote = field('Distillato')
  await remote.fill('g')
  await list.getByText('Caricamento in corso…').waitFor()
  await remote.fill('ru')
  await option('Rum').waitFor()
  await page.waitForTimeout(1000)
  assert.deepEqual(await list.getByRole('option').allInnerTexts(), ['Rum'])
  await click(option('Rum'))
  assert.equal(await remote.inputValue(), 'Rum')
  await remote.fill('gi')
  await option('Gin').waitFor()
  await remote.press('ArrowRight')
  assert.equal(await remote.getAttribute('aria-activedescendant'), await option('Gin').getAttribute('id'))
  await remote.press('Enter')
  assert.equal(await remote.getAttribute('aria-expanded'), 'false')
  assert.equal(await remote.inputValue(), 'Gin')
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  assert.deepEqual(errors, [])
  console.log('PASS', width, height, surface)
  await page.close()
}

// Sample the image on either side of pointerover, before the next paint.
async function checkCursor(page, demo, field) {
  await field.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await field.click()
  await page.waitForTimeout(320)
  const point = async target => {
    const box = await target.boundingBox()
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  }
  await point(field)
  await page.waitForTimeout(200)
  await page.evaluate(() => {
    const image = el => getComputedStyle(el).cursor.split('"')[1]
    window.changes = []
    function capture(event) {
      const before = image(event.relatedTarget)
      window.changes.push([before])
    }
    function bubble(event) {
      window.changes.at(-1).push(image(event.target))
    }
    window.addEventListener('pointerover', capture, true)
    window.addEventListener('pointerover', bubble)
    window.stopSampling = () => {
      window.removeEventListener('pointerover', capture, true)
      window.removeEventListener('pointerover', bubble)
      return window.changes
    }
  })
  for (const target of [demo.getByRole('option', { name: 'Americano' }),
    demo.getByRole('option', { name: 'Negroni' }), field]) {
    await point(target)
    await page.waitForTimeout(40)
  }
  const changes = await page.evaluate(() => window.stopSampling())
  assert.equal(changes.length, 3)
  for (const [before, after] of changes) assert.equal(after, before, 'Salto al cambio di gesto')
  assert.ok(changes.some(([url]) => url.startsWith('blob:')), 'Nessun fotogramma intermedio')
  await page.waitForTimeout(160)
  assert.match(await field.evaluate(el => getComputedStyle(el).cursor), /^url\("[^"]+\/cursor-text-[\w-]+\.svg"\) 12 12, text$/)
  await field.press('Escape')
}

// Chrome normally suppresses the native gutter in headless mode.
async function checkSurface() {
  const chrome = await chromium.launch({ channel: 'chrome', ignoreDefaultArgs: ['--hide-scrollbars'] })
  try {
    const page = await chrome.newPage({ viewport: { width: 1440, height: 940 } })
    await page.goto(url + '#componenti/combobox')
    await page.locator('.combobox-guide').first().waitFor()
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(320)
    for (const surface of ['light', 'dark']) {
      await setTheme(page, surface)
      const demo = page.locator('.combobox-guide')
      const field = demo.getByRole('combobox', { name: 'Prodotto' })
      await field.fill('am')
      const ghost = demo.locator('.combobox-suggestion')
      const [ink, hint, fill] = await field.evaluate(el => [
        getComputedStyle(el).color, getComputedStyle(el.parentElement.querySelector('.combobox-suggestion')).color,
        getComputedStyle(el).backgroundColor,
      ])
      assert.notEqual(ink, hint)
      const luminance = color => {
        const [r, g, b] = color.match(/\d+/g).slice(0, 3).map(n => n / 255)
          .map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
        return r * 0.2126 + g * 0.7152 + b * 0.0722
      }
      const [lo, hi] = [hint, fill].map(luminance).sort((a, b) => a - b)
      assert.ok((hi + 0.05) / (lo + 0.05) >= 4.5)
      assert.ok(await ghost.evaluate(el => {
        const box = el.getBoundingClientRect()
        const clip = el.parentElement.getBoundingClientRect()
        return box.width > 0 && box.left > clip.left && box.right <= clip.right && getComputedStyle(el).visibility === 'visible'
      }))
      await field.press('Backspace')
      assert.equal(await field.inputValue(), 'a')
      await field.press('Control+a')
      await page.keyboard.insertText('Spritz')
      assert.equal(await field.inputValue(), 'Spritz')
      assert.equal(await demo.locator('form').evaluate(form => form.checkValidity()), false)
      await field.press('Escape')
      const supplier = demo.getByRole('combobox', { name: 'Fornitore' })
      await supplier.fill('cu')
      assert.equal(await supplier.getAttribute('aria-autocomplete'), 'list')
      assert.equal(await ghost.count(), 0)
      await supplier.press('ArrowRight')
      assert.equal(await supplier.inputValue(), 'cu')
      await supplier.press('Escape')
      assert.equal(await supplier.inputValue(), 'Cuore Verde')
      const wine = demo.getByRole('combobox', { name: 'Vino' })
      await wine.fill('ernet')
      assert.equal(await demo.getByRole('option').count(), 0)
      await wine.fill('ca')
      await wine.press('ArrowUp')
      await wine.press('Enter')
      assert.equal(await wine.inputValue(), 'Cabernet')
      assert.equal(await wine.getAttribute('aria-invalid'), null)
      await checkCursor(page, demo, field)
    }
    const long = page.getByRole('combobox', { name: 'Ingredienti' }).first()
    const popup = page.locator('.combobox-menu:popover-open')
    const list = page.getByRole('listbox')
    await long.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await long.click()
    await page.waitForTimeout(320)
    const geometry = () => list.evaluate(el => {
      const row = el.querySelector('[role=option]').getBoundingClientRect()
      return [el.offsetWidth - el.clientWidth, row.left, row.width, el.offsetWidth, el.scrollHeight]
    })
    const [gutter, ...rest] = await geometry()
    assert.equal(gutter, 3)
    const box = await list.boundingBox()
    await page.mouse.move(box.x + box.width - 1, box.y + 48)
    await page.waitForTimeout(300)
    assert.deepEqual(await geometry(), [6, ...rest])
    await page.mouse.down()
    await page.mouse.move(box.x + box.width - 1, box.y + 160, { steps: 10 })
    await page.mouse.up()
    assert.ok(await list.evaluate(el => el.scrollTop > 0))
    assert.ok(await long.evaluate(el => el === document.activeElement))
    await long.press('Escape')
    await long.click()
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.ok(await popup.evaluate(el => !el.getAnimations({ subtree: true }).length && getComputedStyle(el).transform === 'none'))
    await long.press('Escape')
    assert.equal(await popup.count(), 0)
    console.log('PASS contrasto, modifica, filtro, Brace, inversione e movimento ridotto')
  } finally {
    await chrome.close()
  }
}

try {
  await checkSurface()
  for (const [width, height] of [[1440,940],[390,844],[320,740]]) {
    for (const surface of ['chiaro', 'scuro']) await check(width, height, surface)
  }
} finally {
  await browser.close()
  await server?.close()
}
