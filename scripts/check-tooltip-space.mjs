import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4496, strictPort: true }, logLevel: 'error',
})

async function check(width, height, theme) {
  const hasTouch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch, reducedMotion: 'no-preference' })
  page.setDefaultTimeout(4000)
  await page.goto('http://127.0.0.1:4496/#componenti/tooltip')
  await setTheme(page, theme)
  await page.evaluate(() => document.fonts.ready)
  const buttons = page.locator('.example-row button')
  const panel = page.locator('[role="tooltip"]:popover-open')
  const activate = async button => {
    await button.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    if (hasTouch) await button.tap()
    else await button.hover()
    await panel.waitFor()
    await panel.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
    const collisions = await panel.evaluate(el => {
      const t = el.getBoundingClientRect()
      return [...document.querySelectorAll('button, [role=button]')].filter(node => {
        const b = node.getBoundingClientRect()
        return node.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
          b.width && b.height && b.left < t.right && b.right > t.left && b.top < t.bottom && b.bottom > t.top
      }).map(node => node.innerText || node.ariaLabel)
    })
    assert.deepEqual(collisions, [], width + ' ' + await button.innerText() + ' copre ' + collisions.join(', '))
  }
  await page.evaluate(() => {
    window.motion = []
    document.addEventListener('transitionrun', e => {
      if (e.target.matches('.loruni-tooltip')) window.motion.push([e.target.matches(':popover-open'), e.propertyName])
    })
  })
  for (const button of await buttons.all()) {
    await activate(button)
    await page.keyboard.press('Escape')
    await panel.waitFor({ state: 'detached' })
  }
  await page.waitForTimeout(210)
  const motion = await page.evaluate(() => window.motion)
  for (const opening of [true, false]) {
    for (const property of ['opacity', 'transform']) {
      assert.ok(motion.some(([state, key]) => state === opening && property === key))
    }
  }
  if (width === 1440) {
    // Constrain the same real control on all four sides.
    const right = buttons.nth(3)
    await right.evaluate(el => {
      el.scrollIntoView({ block: 'center', behavior: 'instant' })
      const b = el.getBoundingClientRect()
      for (const [x, y] of [[b.right + 14, b.top], [b.left - 54, b.top],
        [b.left, b.top - 54], [b.left, b.bottom + 14]]) {
        const obstacle = document.createElement('button')
        obstacle.textContent = 'Test'
        Object.assign(obstacle.style, { position: 'fixed', left: x + 'px', top: y + 'px', width: '40px', height: '40px' })
        document.body.append(obstacle)
      }
    })
    await activate(right)
    assert.equal(await panel.getAttribute('data-side'), 'top')
    assert.ok((await panel.boundingBox()).y < (await right.boundingBox()).y - 54)
    for (const [index, side] of [[0, 'right'], [3, 'bottom'], [2, 'top']]) {
      await page.locator('body > button').nth(index).evaluate(el => { el.hidden = true })
      await page.evaluate(() => window.dispatchEvent(new Event('resize')))
      assert.equal(await panel.getAttribute('data-side'), side)
    }
  }
  await page.close()
  console.log(width, theme, 'pulsanti liberi e movimento bidirezionale OK')
}

try {
  for (const size of [[320, 740], [390, 844], [768, 940], [1440, 960]]) {
    for (const theme of ['light', 'dark']) await check(...size, theme)
  }
} finally {
  await browser.close()
  await server.close()
}
