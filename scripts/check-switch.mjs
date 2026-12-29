import { setTheme } from './studio-theme.mjs'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import { build, preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4393, strictPort: true }, logLevel: 'error',
})

// The form exercises the native contract in a separate document, never in the published guide.
const { output } = await build({
  configFile: false, publicDir: false, logLevel: 'error',
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: { write: false, rollupOptions: { input: 'scripts/switch-reference.tsx', output: { format: 'iife' } } },
})
const formHtml = readFileSync('dist-studio/index.html', 'utf8')
  .replace(/src="\/assets\/index-[^"]+\.js"/, 'src="/switch-reference.js"')

async function check(width, height, surface) {
  const touch = width < 700
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: touch,
    reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
  const errors = []
  const page = await context.newPage()
  const form = await context.newPage()
  for (const target of [page, form]) {
    target.on('pageerror', e => errors.push(e.message))
    target.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
    target.on('request', r => { if (r.method() !== 'GET' || r.isNavigationRequest() && !r.url().endsWith('/')) errors.push(r.method()) })
    target.setDefaultTimeout(5000)
  }
  const origin = 'http://127.0.0.1:4393/'
  await form.route(origin, route => route.fulfill({
    contentType: 'text/html',
    body: formHtml.replace('<html ', '<html data-surface="' + (surface === 'scuro' ? 'dark' : 'light') + '" '),
  }))
  await form.route(origin + 'switch-reference.js', route => route.fulfill({
    contentType: 'text/javascript', body: output.find(chunk => chunk.type === 'chunk').code,
  }))
  await form.goto(origin)
  await form.locator('form').waitFor()
  await form.evaluate(() => document.fonts.ready)
  await page.bringToFront()
  await page.goto('http://127.0.0.1:4393/#componenti/switch')
  await setTheme(page, surface)
  const demo = form.getByRole('region', { name: 'Fondo ' + surface })
  const live = page.getByRole('region', { name: 'Disabilitato', exact: true })
  const sizes = page.getByRole('region', { name: 'Dimensioni', exact: true })
  const control = name => sizes.getByRole('switch', { name, exact: true })
  const label = node => node.locator('xpath=ancestor::label')
  const click = node => touch ? node.tap() : node.click()
  const finish = node => node.evaluate(el => Promise.all(el.getAnimations({ subtree: true })
    .map(a => a.finished.catch(() => {}))).then(() => {}))
  const values = () => demo.locator('form').evaluate(el => [...new FormData(el)])
  const first = control('Compact')
  const normal = control('Default')
  await normal.waitFor()
  await page.evaluate(() => document.fonts.ready)
  await finish(page.locator('article'))
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
  for (const area of [sizes, demo, live]) {
    assert.equal(await area.locator('[aria-busy], [aria-checked=mixed], [aria-invalid=true]').count(), 0)
  }
  const appearance = node => node.evaluate(el => {
    const thumb = el.nextElementSibling
    const box = el.getBoundingClientRect()
    const disk = thumb.getBoundingClientRect()
    const line = thumb.firstElementChild.getBoundingClientRect()
    return [Math.round(disk.left - box.left), Math.round(box.right - disk.right),
      Math.round(disk.top - box.top), Math.round(line.width), Math.round(line.height),
      getComputedStyle(thumb.firstElementChild).backgroundColor !== getComputedStyle(thumb).backgroundColor]
  })
  for (const [name, w, h, d, area] of [
    ['Compact', 36, 20, 14, 32], ['Default', 44, 24, 18, 40],
    ['Touch', 48, 28, 22, 48], ['Large', 56, 32, 24, 56],
  ]) {
    const node = control(name)
    assert.deepEqual(await node.evaluate(el => [el.type, el.offsetWidth, el.offsetHeight,
      el.nextElementSibling.offsetWidth, el.nextElementSibling.offsetHeight, el.labels[0].offsetHeight,
      parseFloat(getComputedStyle(el).borderRadius) >= el.offsetHeight / 2,
      getComputedStyle(el.nextElementSibling).boxShadow !== 'none', el.indeterminate]),
    ['checkbox', w, h, d, d, touch ? Math.max(area, 48) : area, true, true, false])
    const inset = (h - d) / 2
    const off = [inset, w - d - inset, inset, 8, 2, true]
    const on = [w - d - inset, inset, inset, 2, 8, true]
    const selected = await node.isChecked()
    assert.deepEqual(await appearance(node), selected ? on : off)
    await click(label(node))
    await finish(label(node))
    assert.deepEqual(await appearance(node), selected ? off : on)
    await click(node)
    await finish(label(node))
    assert.deepEqual(await appearance(node), selected ? on : off)
    if (width !== 320) {
      const peaks = await node.evaluate(el => {
        const thumb = el.nextElementSibling
        const box = el.getBoundingClientRect()
        return [true, false].map(() => {
          el.click()
          const motions = el.parentElement.getAnimations({ subtree: true })
          for (const a of motions) {
            a.pause()
            a.currentTime = 197.2
          }
          const disk = thumb.getBoundingClientRect()
          const gap = el.checked ? box.right - disk.right : disk.left - box.left
          const scale = getComputedStyle(thumb).scale
          for (const a of motions) a.finish()
          return { gap, scale, border: parseFloat(getComputedStyle(el).borderWidth) }
        })
      })
      for (const { gap, scale, border } of peaks) {
        assert.equal(scale, '1.11')
        assert.ok(Math.round(gap * 1000) / 1000 >= border, name + ' · spazio al picco ' + gap)
        assert.ok(gap < inset - d * .11 / 2, name + ' · rientro elastico')
      }
      assert.equal(await node.isChecked(), selected)
    }
  }
  assert.ok(!await normal.isChecked())
  const blocked = []
  for (const area of [demo, live]) {
    const fields = area.getByRole('switch', { disabled: true })
    assert.deepEqual(await fields.evaluateAll(nodes => nodes.map(n => n.checked).sort()), [false, true])
    blocked.push(...await fields.all())
  }
  for (const node of blocked) {
    const state = await appearance(node)
    await label(node).scrollIntoViewIfNeeded()
    const { x, y, width: w, height: h } = await label(node).boundingBox()
    if (touch) await node.page().touchscreen.tap(x + w / 2, y + h / 2)
    else await node.page().mouse.click(x + w / 2, y + h / 2)
    assert.deepEqual(await appearance(node), state)
    assert.ok(!await node.evaluate(el => el.matches(':focus')))
  }
  await form.bringToFront()
  for (const [name, count] of [['Due bloccate', 2], ['Blocco completo', 3]]) {
    const group = demo.getByRole('radiogroup', { name })
    assert.equal(await group.getByRole('radio', { disabled: true }).count(), count)
    const middle = group.getByRole('radio', { name: 'Centro' })
    if (count === 2) {
      await middle.press('ArrowRight')
      await middle.press('ArrowLeft')
    }
    for (const radio of await group.getByRole('radio', { disabled: true }).all()) {
      await radio.scrollIntoViewIfNeeded()
      const box = await radio.boundingBox()
      const x = box.x + box.width / 2
      const y = box.y + box.height / 2
      if (touch) await form.touchscreen.tap(x, y)
      else await form.mouse.click(x, y)
      assert.ok(await middle.isChecked())
      assert.ok(!await radio.evaluate(el => el.matches(':focus')))
      assert.equal(await group.evaluate(el => el.getAnimations({ subtree: true }).length), 0)
    }
  }
  const options = demo.locator('form input:enabled')
  const managed = options.first()
  const free = options.last()
  assert.deepEqual(await values(), [['suoni', 'si']])
  assert.ok(await managed.evaluate(el => el.id && document.getElementById(el.getAttribute('aria-describedby'))?.innerText))
  assert.ok(await managed.evaluate(el => el.labels[0].lastElementChild.getBoundingClientRect().right < el.getBoundingClientRect().left))
  await click(label(managed))
  await click(free)
  assert.deepEqual(await values(), [['avvisi', 'si']])
  await click(demo.getByRole('button', { name: 'Verifica' }))
  assert.ok((await demo.locator('output').innerText()).includes('Avvisi'))
  await click(demo.getByRole('button', { name: 'Ripristina' }))
  await finish(demo.locator('form'))
  assert.deepEqual(await values(), [['suoni', 'si']])
  assert.deepEqual(await appearance(managed), [3, 23, 3, 8, 2, true])
  await page.bringToFront()
  if (!touch) await page.mouse.move(1, 1)
  await first.focus()
  await page.keyboard.press('Tab')
  assert.deepEqual(await normal.evaluate(el => {
    const css = getComputedStyle(el)
    return [el.matches(':focus-visible'), css.outlineColor, css.outlineWidth, css.outlineOffset,
      el.getAnimations().find(a => a.id === 'impulso-soft')?.effect.getTiming().duration ?? 0]
  }), [true, surface === 'scuro' ? 'rgb(250, 250, 250)' : 'rgb(29, 29, 33)', '2px', '2px', width === 320 ? 0 : 220])
  await page.keyboard.press('Space')
  assert.ok(await normal.isChecked())
  await finish(label(normal))
  const color = () => normal.evaluate(el => getComputedStyle(el).backgroundColor)
  if (!touch) assert.equal(await label(normal).evaluate(el => el.matches(':hover')), false)
  const active = await color()
  const pose = node => node.evaluate(el => {
    const disk = el.nextElementSibling
    const mark = disk.firstElementChild
    const box = el.getBoundingClientRect()
    const diskBox = disk.getBoundingClientRect()
    const line = mark.getBoundingClientRect()
    const center = part => {
      const rect = part.getBoundingClientRect()
      return rect.left + rect.width / 2
    }
    return {
      width: box.width, height: box.height,
      x: center(disk) - box.left, offset: center(mark) - center(disk),
      y: diskBox.top + diskBox.height / 2 - box.top,
      offsetY: line.top + line.height / 2 - (diskBox.top + diskBox.height / 2),
      translate: getComputedStyle(mark).translate,
      scale: getComputedStyle(disk).scale === 'none' ? '1' : getComputedStyle(disk).scale,
      angle: getComputedStyle(mark).rotate,
    }
  })
  const checkHover = (hover, rest, angle) => {
    // Rotated bounding boxes can have subpixel rounding at either edge.
    const { offset, offsetY } = hover
    assert.ok(Math.abs(offset) < .001 && Math.abs(offsetY) < .001, 'centro del tratto ' + [offset, offsetY])
    assert.deepEqual(hover, { ...rest, offset, offsetY, translate: 'none', angle })
  }
  if (touch) {
    const cdp = await page.context().newCDPSession(page)
    await normal.scrollIntoViewIfNeeded()
    const { x, y } = await normal.boundingBox()
    const rest = await pose(normal)
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x + 22, y: y + 12 }] })
    await finish(label(normal))
    assert.deepEqual(await pose(normal), { ...rest, scale: width === 320 ? '1' : '0.91' })
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] })
    await finish(label(normal))
    assert.deepEqual(await pose(normal), rest)
    assert.ok(await normal.isChecked())
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x + 22, y: y + 12 }] })
    await finish(label(normal))
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    assert.ok(!await normal.isChecked())
    assert.equal(await normal.evaluate(el => el.nextElementSibling.getAnimations()
      .some(a => a.animationName === 'elastic-bounce')), width !== 320)
    await finish(label(normal))
    await click(normal)
    await finish(label(normal))
    assert.ok(await normal.isChecked())
    await cdp.detach()
  }
  if (!touch) {
    const rest = await pose(normal)
    assert.deepEqual(rest, { width: 44, height: 24, x: 32, y: 12, offset: 0, offsetY: 0,
      translate: 'none', scale: '1', angle: '90deg' })
    await label(normal).hover()
    await finish(label(normal))
    assert.ok(await label(normal).evaluate(el => el.matches(':hover')))
    assert.notEqual(await color(), active)
    const hover = await pose(normal)
    await page.mouse.down()
    await finish(label(normal))
    assert.deepEqual(await pose(normal), { ...rest, scale: '0.91' })
    checkHover(hover, rest, '72deg')
    await page.mouse.up()
    const { frames, scales, duration: bounceDuration } = await normal.evaluate(el => {
      const thumb = el.nextElementSibling
      const mark = thumb.firstElementChild
      const text = el.labels[0].lastElementChild
      const motion = () => el.parentElement.getAnimations({ subtree: true }).find(a => a.animationName === 'switch-snap')
      const bounce = thumb.getAnimations().find(a => a.animationName === 'elastic-bounce')
      bounce.pause()
      const scales = [68, 197.2, 340].map(t => {
        bounce.currentTime = t
        return [getComputedStyle(thumb).scale, el.getBoundingClientRect().width, el.getBoundingClientRect().height]
      })
      const sample = t => {
        const a = motion()
        a.pause()
        a.currentTime = t
        const rect = text.getBoundingClientRect()
        return [parseFloat(getComputedStyle(thumb).translate), parseFloat(getComputedStyle(mark).rotate),
          rect.x, rect.y, a.effect.getTiming().duration]
      }
      const initial = sample(0)
      const mid = sample(90)
      const peak = sample(197.2)
      const before = sample(120)
      el.click()
      const after = sample(0)
      const reverse = sample(197.2)
      return { frames: [initial, mid, peak, before, after, reverse], scales, duration: bounce.effect.getTiming().duration }
    })
    assert.deepEqual(scales, [['0.76', 44, 24], ['1.11', 44, 24], ['1', 44, 24]])
    assert.equal(bounceDuration, 340)
    for (const [x, angle, left, top, duration] of frames) {
      assert.ok(Math.abs(x / 20 - angle / 90) < .001)
      assert.deepEqual([left, top, duration], [...frames[0].slice(2, 4), 340])
    }
    assert.equal(frames[0][0], 20)
    assert.ok(frames[1][0] > 0 && frames[1][0] < 20)
    assert.ok(frames[2][0] < 0 && frames[2][0] > -3)
    assert.ok(Math.abs(frames[3][0] - frames[4][0]) < .01)
    assert.ok(frames[5][0] > 20 && frames[5][0] < 23)
    await normal.evaluate(el => { el.click(); el.click(); el.click() })
    await page.emulateMedia({ reducedMotion: 'reduce' })
  } else {
    await normal.press('Space')
  }
  if (width !== 390) {
    await page.waitForFunction(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
    assert.deepEqual(await appearance(normal), [3, 23, 3, 8, 2, true])
    await normal.press('Space')
    assert.deepEqual(await appearance(normal), [23, 3, 3, 2, 8, true])
    assert.equal(await label(normal).evaluate(el => el.getAnimations({ subtree: true }).length), 0)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    assert.equal(await label(normal).evaluate(el => el.getAnimations({ subtree: true }).length), 0)
    await normal.press('Space')
  }
  await finish(label(normal))
  assert.ok(!await normal.isChecked())
  assert.notEqual(await color(), active)
  if (!touch) {
    await page.mouse.move(1, 1)
    await finish(label(normal))
    const rest = await pose(normal)
    assert.deepEqual(rest, { width: 44, height: 24, x: 12, y: 12, offset: 0, offsetY: 0,
      translate: 'none', scale: '1', angle: '0deg' })
    await normal.hover()
    const turn = await normal.evaluate(el => {
      const mark = el.nextElementSibling.firstElementChild
      const animation = mark.getAnimations().find(a => a instanceof CSSTransition)
      animation.pause()
      animation.currentTime = 70
      const { duration, easing } = animation.effect.getTiming()
      return [duration, easing]
    })
    assert.deepEqual(turn, [140, 'ease-in-out'])
    checkHover(await pose(normal), rest, '9deg')
    await normal.evaluate(el => el.nextElementSibling.firstElementChild.getAnimations()[0].play())
    await finish(label(normal))
    checkHover(await pose(normal), rest, '18deg')
    await page.mouse.move(1, 1)
    await finish(label(normal))
    assert.deepEqual(await pose(normal), rest)
    await normal.hover()
    await finish(label(normal))
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.deepEqual(await pose(normal), rest)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await finish(label(normal))
    assert.deepEqual(await pose(normal), rest)
    for (const node of blocked) {
      const before = await pose(node)
      await label(node).hover()
      await finish(label(node))
      assert.deepEqual(await pose(node), before)
    }
  }
  await page.emulateMedia({ forcedColors: 'active' })
  await finish(label(normal))
  assert.deepEqual(await appearance(normal), [3, 23, 3, 8, 2, true])
  await normal.press('Space')
  await finish(label(normal))
  assert.deepEqual(await appearance(normal), [23, 3, 3, 2, 8, true])
  assert.deepEqual(errors, [])
  console.log('Switch', width, surface, 'OK')
  await context.close()
}

try {
  for (const [w, h] of [[1440, 960], [390, 844], [320, 740]]) {
    for (const surface of ['chiaro', 'scuro']) await check(w, h, surface)
  }
} finally {
  await server.close()
  await browser.close()
}
