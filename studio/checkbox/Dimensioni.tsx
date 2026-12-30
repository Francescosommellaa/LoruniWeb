import { Checkbox } from '../../src/components/Checkbox'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <div>
    {(['compact', 'default', 'touch', 'large'] as const).map(size =>
      <Checkbox key={size} size={size} surface={surface} label={size[0].toUpperCase() + size.slice(1)}
        defaultChecked={size === 'compact' || size === 'touch'} />)}
  </div>
}
