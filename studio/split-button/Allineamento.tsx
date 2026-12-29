import { SplitButton } from '../../src/components/SplitButton'

export function Esempio({ run }: { run: (label: string) => void }) {
  const items = ['Esporta in PDF', 'Esporta come immagine'].map(label => ({
    label, onSelect: () => run(label),
  }))

  return <>
    <SplitButton label="Esporta" onSelect={() => run('Esporta')}
      menuButtonLabel="Opzioni di esportazione a sinistra" items={items} />
    <SplitButton label="Esporta" onSelect={() => run('Esporta')}
      menuAlignment="bottom-end" variant="secondary"
      menuButtonLabel="Opzioni di esportazione a destra" items={items} />
  </>
}
