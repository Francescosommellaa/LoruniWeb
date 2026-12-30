import { FileUpload } from '../FileUpload'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <>
    <FileUpload label="Non disponibile" surface={surface} profile="images" multiple disabled size="default" />
    <div data-example="disabled"><Campione surface={surface} /></div>
  </>
}

export function Campione({ surface = 'light', disabled = true }: { surface?: 'light' | 'dark', disabled?: boolean }) {
  return <>
    <FileUpload surface={surface} disabled={disabled} label="Immagini" profile="images" multiple />
    <FileUpload surface={surface} disabled={disabled} label="Foto" mode="deposito" profile="images" multiple />
    <FileUpload surface={surface} disabled={disabled} label="Galleria" mode="raccolta" profile="images" multiple />
  </>
}
