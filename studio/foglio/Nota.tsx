import { Foglio } from '../../src/components/Foglio'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return (
    <Foglio surface={surface} trigger="Cosa significa affumicato?" title="Affumicato" side="bottom" variant="edge">
      <p>Un profumo che ricorda il legno sulla brace. Puoi ritrovarlo in un distillato o nella guarnizione del bicchiere.</p>
    </Foglio>
  )
}
