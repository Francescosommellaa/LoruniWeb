import { Clock } from 'lucide-react'
import { ActionButton } from '../../src/components/ActionButton'
import { TimeGrid } from '../../src/components/TimePicker'
import { useExamplePicker } from './useExamplePicker'

export function Esempio() {
  const { bar, trigger, panel } = useExamplePicker('della serata', '19:30')

  return <div {...bar} className="action-bar">
    <output className="sr-only">{panel.selected}</output>
    <ActionButton action="dialog" variant="outline" icon={<Clock />}
      aria-label="Scegli l’orario" {...trigger} />
    <TimeGrid {...panel} showNow />
  </div>
}
