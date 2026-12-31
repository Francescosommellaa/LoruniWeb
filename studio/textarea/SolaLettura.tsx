import { Textarea } from '../../src/components/Textarea'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <Textarea surface={surface} label="In sola lettura" readOnly minRows={2} maxRows={3}
    defaultValue={'Raffredda il bicchiere.\nAggiungi il ghiaccio.\nVersa il succo di pompelmo.\nCompleta con la soda.\nGuarnisci con il timo.'} />
}
