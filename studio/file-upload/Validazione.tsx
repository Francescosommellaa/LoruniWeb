import { useRef, useState } from 'react'
import { Button } from '../../src/components/Button'
import { FileUpload, type UploadItem } from '../FileUpload'

const rejected: UploadItem[] = [{ sample: 'menu', stage: 'Rifiutato' }]

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [files, setFiles] = useState(rejected)
  const restore = useRef<HTMLButtonElement>(null)
  return <div className="select-example">
    <FileUpload label="Documento di esempio" surface={surface} profile="documents" size="compact"
      value={files} onValueChange={setFiles} onRemove={() => restore.current?.focus()} />
    <Button ref={restore} size="small" aria-disabled={files.length > 0} onClick={() => setFiles(rejected)}>
      Ripristina campione
    </Button>
  </div>
}
