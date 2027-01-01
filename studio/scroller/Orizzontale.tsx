import { Scroller } from '../../src/components/Scroller'
import { SmokePhoto } from '../../src/components/cursor/SmokeEffect'

type Foto = { src: string, nome: string, nota: string }

export function Esempio({ foto, surface }: { foto: Foto[], surface: 'light' | 'dark' }) {
  return (
    <Scroller surface={surface} direction="horizontal" aria-label="Galleria dei cocktail">
      {foto.map(({ src, nome, nota }) =>
        <SmokePhoto key={src} src={src} alt={nome + ' · ' + nota} style={{ width: 224, height: 224 }} />)}
    </Scroller>
  )
}
