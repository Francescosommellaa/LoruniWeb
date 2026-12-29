import { Scroller } from '../../src/components/Scroller'

type Foto = { src: string, nome: string, nota: string }

export function Esempio({ foto, surface }: { foto: Foto[], surface: 'light' | 'dark' }) {
  return (
    <Scroller surface={surface} direction="horizontal" buttons aria-label="Cocktail">
      {foto.map(({ src, nome }) =>
        <figure key={src} style={{ width: '13rem', maxWidth: '85%', margin: 0 }}>
          <img src={src} alt="" style={{
            display: 'block', width: '100%', aspectRatio: '1', objectFit: 'cover',
            borderRadius: 'var(--dimensions-radius-m)',
          }} />
          <figcaption className="type-brand-editorial-s" style={{ marginTop: 'var(--dimensions-spacing-8)' }}>
            {nome}
          </figcaption>
        </figure>)}
    </Scroller>
  )
}
