import { TextInput } from '../../src/components/TextInput'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return (
    <>
      <TextInput surface={surface} label="Guarnizione" defaultValue="Rosmarino" />
      <TextInput surface={surface} label="Guarnizione" defaultValue="Rosmarino" disabled />
    </>
  )
}
