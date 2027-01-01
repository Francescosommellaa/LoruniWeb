import assert from 'node:assert/strict'

export async function openFoundations(page) {
  const nav = page.getByRole('navigation', { name: 'Fondamenti', exact: true })
  const trigger = nav.getByRole('button')
  assert.equal(await trigger.getAttribute('aria-expanded'), 'false')
  await trigger.tap()
  await nav.getByRole('link').first().waitFor()
  assert.equal(await trigger.getAttribute('aria-expanded'), 'true')
}
