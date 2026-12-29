import { Shaker } from '../../src/components/Shaker'

export function Esempio() {
  const row = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 'var(--dimensions-spacing-8)',
    padding: 'var(--dimensions-spacing-16)',
  }
  return (
    <>
      <span role="status" style={{
        ...row,
        color: 'var(--colori-semantici-ui-text-primary)',
        background: 'var(--colori-semantici-ui-background-canvas)',
      }}>
        <Shaker decorative /> Cerco il cocktail…
      </span>
      <span role="status" style={{
        ...row,
        color: 'var(--colori-semantici-ui-text-inverse)',
        background: 'var(--colori-semantici-brand-dominant)',
      }}>
        <Shaker decorative /> Apro la ricetta…
      </span>
    </>
  )
}
