import { Scroller } from '../../src/components/Scroller'

type Foto = { src: string, nome: string, nota: string }

export function Esempio({ foto, surface }: { foto: Foto[], surface: 'light' | 'dark' }) {
  return (
    <Scroller surface={surface} direction="horizontal" aria-label="Galleria dei cocktail">
      {foto.map(({ src, nome, nota }) =>
        <img key={src} src={src} alt={nome + ' · ' + nota} width={224} height={224}
          style={{ objectFit: 'cover', borderRadius: 'var(--dimensions-radius-m)' }} />)}
    </Scroller>
  )
}
