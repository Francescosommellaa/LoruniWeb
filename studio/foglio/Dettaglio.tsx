import { Foglio } from '../../src/components/Foglio'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return (
    <Foglio surface={surface} trigger="Scopri Luna" title="Luna">
      <p className="type-brand-editorial-m">Agrumato, fresco, con un finale amaro.</p>
      <p>Il pompelmo rosa apre il sorso. Il rosmarino aggiunge una nota balsamica che resta sul palato.</p>
      <p><span className="type-ui-label-m">Ingredienti</span><br />Gin, pompelmo rosa, rosmarino e soda.</p>
    </Foglio>
  )
}
