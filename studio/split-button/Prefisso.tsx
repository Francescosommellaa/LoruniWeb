import { Save } from 'lucide-react'
import { SplitButton } from '../../src/components/SplitButton'

export function Esempio({ run }: { run: (label: string) => void }) {
  const sizes = { small: 'piccolo', medium: 'medio', large: 'grande' }
  const items = ['Salva una copia', 'Salva come modello'].map(label => ({
    label, onSelect: () => run(label),
  }))

  return (['primary', 'secondary'] as const).map(variant =>
    (['small', 'medium', 'large'] as const).map(size =>
      <SplitButton key={variant + size} size={size} variant={variant}
        label="Salva" icon={<Save />} onSelect={() => run('Salva')}
        menuButtonLabel={`Altre opzioni di salvataggio · ${variant === 'primary' ? 'principale' : 'secondario'} ${sizes[size]}`}
        items={items} />
    )
  )
}
