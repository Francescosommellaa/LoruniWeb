import { Button } from '../../src/components/Button'
import { Modal } from '../../src/components/Modal'

const note = [
  ['Luna', 'Il pompelmo rosa apre il sorso. Il profumo del rosmarino resta a lungo dopo la prima nota amara.'],
  ['Alba', 'Il mandarino addolcisce la punta acida del lime. La soda alleggerisce il finale.'],
  ['Bosco', 'Il ginepro lascia spazio alla salvia. Nel bicchiere vuoto rimane una traccia affumicata.'],
  ['Riva', 'Il cetriolo porta freschezza. Un pizzico di sale fa risaltare la parte dolce del melone.'],
  ['Luce', 'Il limone accompagna i fiori di sambuco. Le bollicine portano il profumo fino al bordo del calice.'],
  ['Vento', 'La menta arriva per prima. Lo zenzero fresco scalda il palato sul finale.'],
  ['Ombra', 'Il caffè freddo lascia emergere il cacao. La scorza di arancia aggiunge una nota secca.'],
  ['Tramonto', 'La pesca matura incontra il tè nero. Il bergamotto lascia un ricordo di agrumi.'],
]

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return (
    <Modal surface={surface} trigger="Leggi le note" title="Note di degustazione"
      actions={chiudi => <Button onClick={chiudi}>Fine</Button>}>
      {note.map(([nome, testo]) => (
        <p key={nome}><span className="type-ui-label-l">{nome}</span><br />{testo}</p>
      ))}
    </Modal>
  )
}
