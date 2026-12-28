import { createRoot } from 'react-dom/client'
import { Studio } from './Studio'
import { Nebbia } from '../src/components/Nebbia'
import './studio.css'

createRoot(document.getElementById('root')!).render(<><Studio /><Nebbia /></>)
