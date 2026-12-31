import { useEffect, useState } from 'react'
import { Button } from '../../src/components/Button'
import { FileUpload, type UploadItem } from '../FileUpload'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const title = 'upload-' + surface
  const [images, setImages] = useState<UploadItem[]>([])
  // Impedisci al browser di aprire un file rilasciato fuori dal bersaglio.
  useEffect(() => {
    function preventOpen(event: DragEvent) {
      if (event.dataTransfer?.types.includes('Files')) event.preventDefault()
    }
    window.addEventListener('dragover', preventOpen)
    window.addEventListener('drop', preventOpen)
    return () => {
      window.removeEventListener('dragover', preventOpen)
      window.removeEventListener('drop', preventOpen)
    }
  }, [])
  return <>
    <div className="upload-caption">Simulazione · Nessun invio</div>
    <form className="select-example" onSubmit={event => event.preventDefault()} onReset={() => setImages([])}>
      <FileUpload surface={surface} label="Superficie" id={title + '-foto'} profile="images" multiple
        name="foto" required size="default" maxFiles={2} value={images} onValueChange={setImages}
        description="Fino a 2 immagini. JPEG, PNG o WebP da 10 MB al massimo ciascuna." />
      <div className="select-actions">
        <Button size="small" type="submit">Controlla</Button>
        <Button size="small" variant="outline" type="reset">Ripristina</Button>
      </div>
    </form>
  </>
}
