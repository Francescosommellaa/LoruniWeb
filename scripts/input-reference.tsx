// Native URL support and competing decorations stay outside the Studio examples.
import { createRoot } from 'react-dom/client'
import { Globe, User } from 'lucide-react'
import { Cursor } from '../src/components/cursor/Cursor'
import { Input } from '../src/components/Input'

const surface = document.documentElement.dataset.surface === 'dark' ? 'dark' : 'light'
createRoot(document.getElementById('root')!).render(<Cursor enabled>
  <Input surface={surface} type="url" size="medium" label="Link completo" endIcon={<Globe />}
    placeholder="https://example.org" autoComplete="url" />
  <Input surface={surface} label="Affissi" prefix="@" suffix="%" startIcon={<User />} endIcon={<Globe />} />
  <Input surface={surface} label="Azione" clearable defaultValue="Luna" endIcon={<Globe />} />
</Cursor>)
