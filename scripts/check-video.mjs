import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { unlinkSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { preview } from 'vite'
import { codeToggle, expectCode } from './studio-code-panel.mjs'
import { setTheme } from './studio-theme.mjs'

const require = createRequire(import.meta.url)
const { chromium } = require(process.argv[2] || 'playwright')
const server = await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4739, strictPort: true }, logLevel: 'error',
})
const base = 'http://127.0.0.1:4739/'
const browser = await chromium.launch({ channel: 'chrome' })

function compile(code) {
  const file = 'src/video-' + randomUUID() + '.tsx'
  writeFileSync(file, code, { flag: 'wx' })
  try {
    execFileSync(process.execPath, [resolve(require.resolve('typescript/package.json'), '../bin/tsc'),
      '--ignoreConfig', '--noEmit', '--strict', '--skipLibCheck', '--target', 'es2023',
      '--module', 'esnext', '--moduleResolution', 'bundler', '--jsx', 'react-jsx',
      '--types', 'vite/client', file], { stdio: 'inherit' })
  } finally {
    unlinkSync(file)
  }
}

async function check(width, height) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch })
  page.setDefaultTimeout(6000)
  const errors = []
  const media = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('request', r => {
    if (new URL(r.url()).origin !== new URL(base).origin) errors.push(r.url())
    if (r.resourceType() === 'media') media.push(r.url())
  })
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: {
    async writeText(text) {
      if (window.deny) throw Error('Copia negata')
      window.copied = text
    },
  } }))
  await page.goto(base + '#componenti')
  const routes = await page.locator('article a').evaluateAll(nodes => nodes.map(a => a.hash))
  const pos = routes.indexOf('#componenti/avatar')
  assert.deepEqual(routes.slice(pos, pos + 3), ['#componenti/avatar', '#componenti/video', '#componenti/brace'])
  await page.locator('article a[href="#componenti/video"]').click()
  const blocks = page.locator('.video-guide .component-example')
  await blocks.first().waitFor()
  assert.deepEqual(await blocks.locator('h2').evaluateAll(nodes => nodes.map(h => h.id)),
    ['base', 'senza-ripetizione', 'senza-controlli'].map(id => 'componenti/video/' + id))
  const clips = page.locator('.video-guide video')
  assert.equal(await clips.count(), 3)
  assert.ok(await clips.evaluateAll(nodes => nodes.every(v => v.preload === 'none' && v.muted && v.playsInline &&
    v.paused && !v.autoplay && !v.controls && new URL(v.poster).origin === location.origin)))
  assert.deepEqual(media, [], 'MP4 richiesto prima di Riproduci')
  const start = block => block.getByRole('button', { name: /^(Riproduci|Riprendi|Rivedi)/ }).first()
  const pause = block => block.getByRole('button', { name: /^Pausa/ }).first()
  const activate = el => touch ? el.tap() : el.press('Enter')
  const state = (i, key) => page.waitForFunction(([i, key]) => {
    const v = document.querySelectorAll('article video')[i]
    return key === 'playing' ? !v.paused && v.currentTime > .05 && v.readyState >= 2 : v[key]
  }, [i, key])

  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    for (const [i, block] of (await blocks.all()).entries()) {
      const clip = clips.nth(i)
      await clip.scrollIntoViewIfNeeded()
      assert.ok(await clip.evaluate(v => {
        const r = v.getBoundingClientRect()
        return v.checkVisibility({ opacityProperty: true }) && r.width > 0 && Math.abs(r.width / r.height - 16 / 9) < .02 &&
          r.x >= 0 && r.right <= innerWidth && document.documentElement.scrollWidth <= innerWidth
      }))
      assert.equal(await clip.evaluate(v => v.loop), i !== 1)
      assert.equal(await block.getByRole('slider').count(), i === 2 ? 0 : 1)
      await activate(start(block))
      await state(i, 'playing')
      assert.deepEqual(await clip.evaluate(v => [v.videoWidth, v.videoHeight, v.duration]), [1600, 900, 12])
      await activate(pause(block))
      await state(i, 'paused')
      if (!touch) assert.ok(await start(block).evaluate(n => n === document.activeElement))
      if (i !== 2) {
        const slider = block.getByRole('slider')
        await slider.press('Home')
        await slider.press('ArrowRight')
        assert.ok(await clip.evaluate(v => v.currentTime > 0 && v.currentTime < 2 && v.paused))
        await clip.evaluate(v => { v.currentTime = v.duration - .35 })
        await activate(start(block))
        if (i === 1) {
          await state(i, 'ended')
          await block.getByRole('button', { name: /^Rivedi/ }).waitFor()
        } else {
          await page.waitForFunction(() => {
            const v = document.querySelector('article video')
            return !v.paused && v.currentTime < 1
          })
          await page.emulateMedia({ reducedMotion: 'reduce' })
          await state(i, 'paused')
          assert.ok(await clips.evaluateAll(nodes => nodes.every(v => !v.loop)))
          await page.emulateMedia({ reducedMotion: 'no-preference' })
          assert.ok(await clip.evaluate(v => v.paused))
        }
      }
      const trigger = codeToggle(block)
      await expectCode(trigger, false)
      await trigger.press('Enter')
      await expectCode(trigger, true)
      const code = await block.locator('pre code').innerText()
      assert.match(code, /<Video\b/)
      await block.getByRole('button', { name: /^Copia codice/ }).press('Enter')
      assert.equal(await page.evaluate(() => window.copied), code)
      if (!touch && theme === 'light') compile(code)
      await trigger.press('Space')
      await expectCode(trigger, false)
    }
  }
  assert.ok(media.length && media.every(url => /\/assets\/vermilion-[\w-]+\.mp4$/.test(url)))
  await page.evaluate(() => { window.deny = true })
  await codeToggle(blocks.first()).press('Enter')
  await blocks.first().getByRole('button', { name: /^Copia codice/ }).press('Enter')
  await blocks.first().getByText('Copia manualmente il codice qui sotto.').waitFor()
  assert.deepEqual(errors, [])
  await page.route('**/*.mp4', r => r.fulfill({ contentType: 'video/mp4', body: 'invalid' }))
  await page.reload()
  await activate(start(blocks.first()))
  await blocks.first().getByText('Video non disponibile.').waitFor()
  assert.ok(await clips.first().evaluate(v => v.paused))
  await page.close()
  console.log(width, 'px · riproduzione, pausa, fine, loop, movimento, errore, temi e codice OK')
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 740]]) await check(...size)
} finally {
  await browser.close()
  await server.close()
}
