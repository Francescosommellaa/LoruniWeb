import { Scroller } from '../../src/components/Scroller'

type Foto = { src: string, nome: string, nota: string }

export function Esempio({ foto, surface }: { foto: Foto[], surface: 'light' | 'dark' }) {
  return (
    <Scroller surface={surface} direction="free" aria-label="Dettagli dei cocktail" maxHeight="16rem">
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(3, 20rem)', gap: 'var(--dimensions-spacing-8)',
      }}>
        {foto.map(({ src, nome, nota }) =>
          <img key={src} src={src} alt={nome + ' · ' + nota} style={{
            width: '100%', height: '12rem', objectFit: 'cover', borderRadius: 'var(--dimensions-radius-m)',
          }} />)}
      </div>
    </Scroller>
  )
}
