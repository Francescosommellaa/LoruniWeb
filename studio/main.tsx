import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { Studio } from './Studio'
import { Nebbia } from '../src/components/Nebbia'
import { ImpulsoSoft } from '../src/components/ImpulsoSoft'
import './studio.css'

// Apply the saved surface before the entry module releases the first paint.
const root = createRoot(document.getElementById('root')!)
flushSync(() => root.render(<>
  <Studio />
  <Nebbia inertPanels=".example-frame > .loruni-collapse:last-child > .collapse-item > .collapse-panel" />
  <ImpulsoSoft />
</>))
