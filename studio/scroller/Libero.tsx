import { Scroller } from '../../src/components/Scroller'
import { SmokePhoto } from '../../src/components/cursor/SmokeEffect'

type Foto = { src: string, nome: string, nota: string }

export function Esempio({ foto, surface }: { foto: Foto[], surface: 'light' | 'dark' }) {
  return (
    <Scroller surface={surface} direction="free" aria-label="Dettagli dei cocktail" maxHeight="16rem">
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(3, 20rem)', gap: 'var(--dimensions-spacing-8)',
      }}>
        {foto.map(({ src, nome, nota }) =>
          <SmokePhoto key={src} src={src} alt={nome + ' · ' + nota} style={{ width: '100%', height: '12rem' }} />)}
      </div>
    </Scroller>
  )
}
