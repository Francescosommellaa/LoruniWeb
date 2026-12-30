import { useState } from 'react'
import { Button } from '../../src/components/Button'
import { FileUpload, type UploadItem } from '../FileUpload'

const gallery: UploadItem[] = [
  { sample: 'tramonto', stage: 'Approvato' },
  { sample: 'sole', stage: 'Approvato' },
  { sample: 'aurora', stage: 'Selezionato' },
  { sample: 'alba', stage: 'Errore' },
]

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [version, setVersion] = useState(0)
  return <div className="select-example">
    <FileUpload key={version} label="Raccolta" mode="raccolta" profile="images" multiple
      surface={surface} defaultValue={gallery} description="Avvia Aurora o riprova Alba. Le immagini che aggiungi restano solo selezionate." />
    <Button variant="secondary" size="small" onClick={() => setVersion(version + 1)}>Ripristina campioni</Button>
  </div>
}
