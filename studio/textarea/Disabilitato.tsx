import { Textarea } from '../../src/components/Textarea'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <>
    <Textarea surface={surface} label="Disabilitato" disabled minRows={2} defaultValue="Ricetta in preparazione" />
    <div data-example="disabled"><Campione surface={surface} /></div>
  </>
}

export function Campione({ surface = 'light', disabled = true }: { surface?: 'light' | 'dark', disabled?: boolean }) {
  return <Textarea surface={surface} disabled={disabled} label="Preparazione" minRows={2} defaultValue="Mescola con ghiaccio." showCount maxLength={120} />
}
