import '../src/motion/index.css'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { Studio } from './Studio'
import { Nebbia } from '../src/motion/Nebbia'
import { ImpulsoSoft } from '../src/motion/ImpulsoSoft'
import { ControlHints } from '../src/components/control-hints'
import { ControlTooltip } from '../src/components/Tooltip'
import './studio.css'
import '../src/motion/studio.css'

// Apply the saved surface before the entry module releases the first paint.
const root = createRoot(document.getElementById('root')!)
flushSync(() => root.render(<>
  <ControlHints value={props => <ControlTooltip key={props.trigger.key} {...props} />}><Studio /></ControlHints>
  <Nebbia inertPanels=".example-frame > .loruni-collapse:last-child > .collapse-item > .collapse-panel" />
  <ImpulsoSoft />
</>))
