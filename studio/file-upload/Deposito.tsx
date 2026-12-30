import { FileUpload } from '../FileUpload'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <FileUpload label="Deposito" mode="deposito" surface={surface} profile="attachments" multiple size="large"
    description="Fino a 10 immagini e 50 MB in totale. I PDF richiedono la sanificazione e qui sono bloccati." />
}
