import { SplitButton } from '../../src/components/SplitButton'

export function Esempio({ run }: { run: (label: string) => void }) {
  const items = ['Salva una copia', 'Salva come modello'].map(label => ({
    label, onSelect: () => run(label),
  }))

  return (['primary', 'secondary'] as const).map(variant =>
    <SplitButton key={variant} variant={variant} disabled
      label="Salva" onSelect={() => run('Salva')}
      menuButtonLabel="Altre opzioni di salvataggio" items={items} />
  )
}
