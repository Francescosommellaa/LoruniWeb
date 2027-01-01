import { Scroller } from '../../src/components/Scroller'
import { SmokePhoto } from '../../src/components/cursor/SmokeEffect'

type Foto = { src: string, nome: string, nota: string }

export function Esempio({ foto, surface }: { foto: Foto[], surface: 'light' | 'dark' }) {
  return (
    <Scroller surface={surface} direction="horizontal" buttons aria-label="Cocktail">
      {foto.map(({ src, nome, nota }) =>
        <figure key={src} style={{ width: '13rem', maxWidth: '85%', margin: 0 }}>
          <SmokePhoto src={src} alt={nota} style={{ width: '100%', aspectRatio: '1' }} />
          <figcaption className="type-brand-editorial-s" style={{ marginTop: 'var(--dimensions-spacing-8)' }}>
            {nome}
          </figcaption>
        </figure>)}
    </Scroller>
  )
}
