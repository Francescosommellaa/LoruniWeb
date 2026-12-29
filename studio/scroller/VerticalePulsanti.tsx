import { Scroller } from '../../src/components/Scroller'

type Foto = { src: string, nome: string, nota: string }

export function Esempio({ foto, surface }: { foto: Foto[], surface: 'light' | 'dark' }) {
  return (
    <Scroller surface={surface} buttons aria-label="Guarnizioni" maxHeight="15rem">
      {foto.map(({ src, nota }) =>
        <div key={src} style={{ display: 'flex', alignItems: 'center', gap: 'var(--dimensions-spacing-12)' }}>
          <img src={src} alt="" width={80} height={80} style={{
            objectFit: 'cover', borderRadius: '50%', flex: 'none',
          }} />
          <span className="type-ui-label-l">{nota}</span>
        </div>)}
    </Scroller>
  )
}
