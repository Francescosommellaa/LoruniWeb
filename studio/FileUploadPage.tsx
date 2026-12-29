import { useSurface } from './theme'
import { useEffect, useState } from 'react'
import { Button } from '../src/components/Button'
import { Cursor } from '../src/components/cursor/Cursor'
import { DisabledExample, type ExampleProps } from './DisabledExample'
import { ComponentsLink } from './ComponentsLink'
import { FileUpload, type UploadItem } from './FileUpload'
import './text-input-page.css'
import './select-page.css'

const gallery: UploadItem[] = [
  { sample: 'tramonto', stage: 'Approvato' },
  { sample: 'sole', stage: 'Approvato' },
  { sample: 'aurora', stage: 'Selezionato' },
  { sample: 'alba', stage: 'Errore' },
]
const rejected: UploadItem[] = [{ sample: 'menu', stage: 'Rifiutato' }]

function Examples({ surface }: { surface: 'light' | 'dark' }) {
  const title = 'upload-' + surface
  const [images, setImages] = useState<UploadItem[]>([])
  const [version, setVersion] = useState(0)
  return <section className="input-examples" data-surface={surface} aria-labelledby={title}>
    <h2 id={title}>{surface === 'dark' ? 'Fondo scuro' : 'Fondo chiaro'}</h2>
    <div className="upload-caption">Simulazione · Nessun invio</div>
    <form className="select-example" onSubmit={event => event.preventDefault()} onReset={() => setImages([])}>
      <FileUpload surface={surface} label="Superficie" id={title + '-foto'} profile="images" multiple
        name="foto" required size="default" maxFiles={2} value={images} onValueChange={setImages}
        description="Fino a 2 immagini. JPEG, PNG o WebP da 10 MB al massimo ciascuna." />
      <div className="select-actions">
        <Button size="small" type="submit">Controlla</Button>
        <Button size="small" variant="secondary" type="reset">Ripristina</Button>
      </div>
    </form>
    <FileUpload label="Non disponibile" surface={surface} profile="images" multiple disabled size="default" />
    <FileUpload label="Deposito" mode="deposito" surface={surface} profile="attachments" multiple size="large"
      description="Fino a 10 immagini e 50 MB in totale. I PDF richiedono la sanificazione e qui sono bloccati." />
    <div className="select-example">
      <FileUpload key={version} label="Raccolta" mode="raccolta" profile="images" multiple
        surface={surface} defaultValue={gallery} description="Simulazione con quattro campioni. Avvia Aurora o riprova Alba. Le immagini che aggiungi restano solo selezionate." />
      <Button variant="secondary" size="small" onClick={() => setVersion(version + 1)}>Ripristina campioni</Button>
    </div>
    <FileUpload label="Documento di esempio" surface={surface} profile="documents" size="compact"
      defaultValue={rejected} invalid errorMessage="PDF rifiutato. Sanificazione non disponibile." />
  </section>
}

export function FileUploadSample(props: ExampleProps) {
  return <>
    <FileUpload {...props} label="Immagini" profile="images" multiple />
    <FileUpload {...props} label="Foto" mode="deposito" profile="images" multiple />
    <FileUpload {...props} label="Galleria" mode="raccolta" profile="images" multiple />
  </>
}

export function FileUploadPage() {
  const surface = useSurface()
  // A missed drop must not navigate away or open the file in the browser.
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
  return <article className="components input-page">
    <ComponentsLink />
    <h1 id="titolo">File Upload</h1>
    <p className="lead">Prova la selezione di immagini dal dispositivo. Solo i campioni simulano il caricamento e la verifica. Nessun file viene inviato o salvato.</p>
    <Cursor enabled className="input-study">
      <Examples surface={surface} />
    </Cursor>
    <DisabledExample sample={FileUploadSample} />
    <h2>Dal trasferimento alla verifica</h2>
    <p>In Raccolta scegli Avvia, poi Concludi. Il trasferimento termina, ma Aurora resta in Verifica. Scegli Verifica per vedere il campione approvato. Le anteprime riproducono i gradienti del Design System.</p>
    <p>Alba simula un errore temporaneo. Puoi riprovare una volta e annullare anche durante la verifica. Un rifiuto richiede invece una nuova selezione.</p>
    <h2>Proprietà</h2>
    <dl className="input-reference">
      <dt>Presentazione</dt>
      <dd>mode sceglie Superficie, Deposito o Raccolta. label identifica il campo e description lo descrive. surface imposta il fondo, size la taglia e fullWidth la larghezza.</dd>
      <dt>Allegati</dt>
      <dd>showPreview mostra i campioni approvati, showFileSize la dimensione e showProgress l’attività di trasferimento. Senza una misura non compare alcuna percentuale.</dd>
      <dt>Interazione</dt>
      <dd>value e onValueChange controllano la lista. Usa defaultValue per la lista iniziale. multiple consente più scelte, required ne richiede almeno una e disabled blocca tutto. invalid ed errorMessage indicano l’errore. id e name identificano il comando.</dd>
      <dt>Limiti</dt>
      <dd>profile è obbligatorio. images ammette immagini, documents richiede PDF sanificati e attachments combina i due profili. accept, maxFiles, maxFileSize e maxTotalSize possono solo restringere la scelta.</dd>
      <dt>Simulazione</dt>
      <dd>uploadMode avvia i campioni manualmente o in automatico. onUpload, onCancel e onRetry seguono i passaggi simulati. onRemove segnala la rimozione.</dd>
    </dl>
  </article>
}
