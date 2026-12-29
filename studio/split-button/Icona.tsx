import { Copy } from 'lucide-react'
import { SplitButton } from '../../src/components/SplitButton'

export function Esempio({ run }: { run: (label: string) => void }) {
  return (
    <SplitButton label="Copia pagina" icon={<Copy />} iconOnly
      onSelect={() => run('Copia pagina')}
      menuButtonLabel="Altre opzioni di copia"
      items={[
        { label: 'Copia testo', onSelect: () => run('Copia testo') },
        { label: 'Copia indirizzo', onSelect: () => run('Copia indirizzo') },
      ]} />
  )
}
