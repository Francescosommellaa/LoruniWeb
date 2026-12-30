import { FileUpload, type UploadItem } from '../FileUpload'

const rejected: UploadItem[] = [{ sample: 'menu', stage: 'Rifiutato' }]

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <FileUpload label="Documento di esempio" surface={surface} profile="documents" size="compact"
    defaultValue={rejected} invalid errorMessage="PDF rifiutato. Sanificazione non disponibile." />
}
