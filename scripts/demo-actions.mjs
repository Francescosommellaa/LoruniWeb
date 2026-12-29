import assert from 'node:assert/strict'

// Observe the real event after React has handled it, including SVG and hit-area clicks.
export async function simulate(link, activate) {
  const page = link.page()
  const url = page.url()
  const pages = page.context().pages().length
  const length = await link.evaluate(a => {
    window.demoClick = null
    function observe(event) {
      if (!event.composedPath().includes(a)) return
      window.demoClick = { prevented: event.defaultPrevented, trusted: event.isTrusted }
      window.removeEventListener('click', observe)
      window.removeEventListener('auxclick', observe)
    }
    window.addEventListener('click', observe)
    window.addEventListener('auxclick', observe)
    return history.length
  })
  await activate(link)
  assert.equal(page.url(), url, 'La demo ha cambiato pagina')
  assert.deepEqual(await page.evaluate(() => [window.demoClick, history.length]),
    [{ prevented: true, trusted: true }, length], 'Attivazione locale senza cronologia')
  assert.equal(page.context().pages().length, pages)
}
