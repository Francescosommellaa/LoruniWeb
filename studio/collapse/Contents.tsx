import { Collapse, CollapseItem } from '../../src/components/Collapse'
import { Brand } from '../../src/components/Brand'
import { Input } from '../../src/components/Input'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return (
    <Collapse defaultValue="scheda">
      <CollapseItem value="scheda" title="Scheda della bevanda">
        <div className="recipe-card">
          <Brand variant="icon" tone={surface === 'dark' ? 'paper' : 'ink'} />
          <form onSubmit={event => event.preventDefault()}>
            <Input label="Guarnizione" surface={surface} defaultValue="Menta" placeholder="Es. Menta" />
          </form>
          <Collapse size="small">
            <CollapseItem value="ricetta" title="Quantità per bicchiere">
              <table>
                <thead><tr><th>Ingrediente</th><th>Dose</th></tr></thead>
                <tbody>
                  <tr><td>Tè verde</td><td>12 cl</td></tr>
                  <tr><td>Lime</td><td>2 cl</td></tr>
                </tbody>
              </table>
            </CollapseItem>
          </Collapse>
        </div>
      </CollapseItem>
    </Collapse>
  )
}
