import { Scroller } from '../../src/components/Scroller'

type Foto = { src: string, nome: string, nota: string }

export function Esempio({ foto, surface }: { foto: Foto[], surface: 'light' | 'dark' }) {
  return (
    <Scroller surface={surface} aria-label="Cocktail e guarnizioni">
      {foto.map(({ src, nome, nota }) =>
        <div key={src} style={{ display: 'flex', alignItems: 'center', gap: 'var(--dimensions-spacing-16)' }}>
          <img src={src} alt="" width={64} height={64} style={{
            objectFit: 'cover', borderRadius: 'var(--dimensions-radius-m)',
          }} />
          <div>
            <div className="type-ui-label-l">{nome}</div>
            <div className="type-ui-body-s">{nota}</div>
          </div>
        </div>)}
    </Scroller>
  )
}
