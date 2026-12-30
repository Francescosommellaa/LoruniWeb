import { Brace } from '../../src/components/Brace'
import { Brand } from '../../src/components/Brand'
import { markVariants, variants } from '../marks'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const title = surface === 'dark' ? 'Fondo scuro' : 'Fondo chiaro'
  const tone = surface === 'dark' ? 'paper' : 'ink'
  return (
    <div className="brace-frame" data-surface={surface}>
      <Brace surface={surface} label={'Varianti del marchio · ' + title} style={{ maxHeight: '18rem' }}>
        <ul>
          {markVariants.map(variant => (
            <li key={variant}>
              <Brand tone={tone} variant={variant} />
              <span>{variants[variant]}</span>
            </li>
          ))}
        </ul>
      </Brace>
    </div>
  )
}
