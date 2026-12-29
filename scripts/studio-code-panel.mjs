import assert from 'node:assert/strict'

export const codePanel = '.example-frame > .loruni-collapse[data-size="small"]:last-child'
export const codeToggle = scope => scope.getByRole('button', { name: 'Mostra codice', exact: true })

export async function expectCode(toggle, expanded) {
  const state = await toggle.evaluate(async button => {
    const row = button.closest('.loruni-collapse')
    const panel = document.getElementById(button.getAttribute('aria-controls'))
    // Wait only on Collapse. The hosted copy button has its own animations.
    const parts = [panel, panel.querySelector('.collapse-track'), button.querySelector('.floating-chevron')]
    await Promise.all(parts.flatMap(el => el.getAnimations().map(a => a.finished)))
    const code = panel.querySelector('.studio-code pre')
    return {
      size: row.dataset.size,
      single: row.childElementCount === 1,
      description: button.getAttribute('aria-describedby') === button.closest('.component-example').querySelector('h2').id,
      labelled: panel.getAttribute('aria-labelledby') === button.id,
      expanded: button.getAttribute('aria-expanded'),
      hidden: panel.getAttribute('aria-hidden'),
      inert: panel.inert,
      height: panel.offsetHeight,
      visible: code.checkVisibility({ opacityProperty: true, visibilityProperty: true }),
    }
  })
  const { height, ...attributes } = state
  assert.ok(expanded ? height > 0 : height === 0)
  assert.deepEqual(attributes, {
    size: 'small', single: true, description: true, labelled: true,
    expanded: String(expanded), hidden: String(!expanded), inert: !expanded,
    visible: expanded,
  })
}
