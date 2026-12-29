// Composition for the browser check only. No application route or Studio overrides.
import { createRoot } from 'react-dom/client'
import { Pencil } from 'lucide-react'
import { ActionButton } from '../src/components/ActionButton'
import { Avatar } from '../src/components/Avatar'
import { Badge } from '../src/components/Badge'
import { Banner } from '../src/components/Banner'
import { Button } from '../src/components/Button'
import { Choicebox } from '../src/components/Choicebox'
import { Griglia, Cella } from '../src/components/Griglia'
import { Misura } from '../src/components/Misura'
import { ProgressBar } from '../src/components/ProgressBar'
import { SplitButton } from '../src/components/SplitButton'

const surface = document.documentElement.dataset.surface === 'dark' ? 'dark' : 'light'
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 } as const
const sample = () => {}

createRoot(document.getElementById('root')!).render(
  <main style={{ display: 'grid', maxWidth: 840, margin: 'auto', padding: 20, gap: 24 }}>
    <div style={row}>
      <h1 style={{ font: 'var(--font-brand-heading-l)', marginRight: 'auto' }}>Carta dei cocktail</h1>
      <Badge>Bozza</Badge>
      <ActionButton action="command" aria-label="Modifica titolo" icon={<Pencil />} onAction={sample} />
    </div>
    <Banner title="Anteprima" description="Solo le proposte selezionate compariranno nella carta." />
    <ProgressBar label="Ricette complete" value={6} max={8} surface={surface} />
    <Choicebox multiple label="Profili da includere" surface={surface} defaultValue={['a', 'b']}
      options={[
        { value: 'a', label: 'Agrumato', description: 'Limone e bergamotto' },
        { value: 'b', label: 'Erbaceo', description: 'Salvia e rosmarino' },
        { value: 'c', label: 'Speziato', description: 'Zenzero e pepe' },
      ]} />
    <Griglia cross columns={[1, 2, 2]} rows={[2, 1, 1]} surface={surface}>
      {['Ricette', 'Fotografie'].map((part, i) =>
        <Cella key={part}>
          <div style={row}>
            <Avatar name={part} decorative />
            <span id={'group-' + i}>{part}</span>
            <Misura size={32} indeterminate aria-labelledby={'group-' + i} surface={surface} />
          </div>
        </Cella>
      )}
    </Griglia>
    <div style={row}>
      <SplitButton label="Esporta" onSelect={sample} menuButtonLabel="Altri formati"
        items={[{ label: 'Esporta come PDF', onSelect: sample }]} />
      <Button>Anteprima</Button>
      <Button variant="primary">Pubblica carta</Button>
    </div>
  </main>,
)
