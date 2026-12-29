import { Input } from '../../src/components/Input'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <Input surface={surface} label="Nome del cocktail" placeholder="Luna" required
    helperText="Usa il nome che apparirà sulla carta." autoComplete="off" />
}
