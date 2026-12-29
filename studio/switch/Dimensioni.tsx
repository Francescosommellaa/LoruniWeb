import { Switch } from '../../src/components/Switch'

export function Esempio({ surface }: { surface: 'light' | 'dark' }) {
  return (
    <div className="switch-sizes">
      {(['Off', 'On'] as const).map(initial =>
        <div key={initial} role="group" aria-label={'Stato iniziale ' + initial}>
          {(['compact', 'default', 'touch', 'large'] as const).map(size => {
            const name = size[0].toUpperCase() + size.slice(1)
            return <Switch key={size} size={size} surface={surface} labelPosition="start"
              label={initial === 'Off' ? name : name + ', inizialmente On'} defaultChecked={initial === 'On'} />
          })}
        </div>)}
    </div>
  )
}
