import { useId, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Check, CloudUpload, FileImage, FileText, Paperclip, Plus } from 'lucide-react'
import { ActionButton } from '../src/components/ActionButton'
import { Button } from '../src/components/Button'
import { Error } from '../src/components/Error'
import { Field } from '../src/components/Field'
import { IconCircle } from '../src/components/IconCircle'
import { Shaker } from '../src/components/Shaker'
import { rebound } from '../src/components/elastic-choice'
import type { SelectProps } from '../src/components/Select'
import { inspectHeader, localPolicy, selectionError, simulatedApproval, type Metadata, type Restrictions } from './upload-policy'
import '../src/components/Select.css'
import '../src/components/Brace.css'
import './file-upload.css'

// Fixed artwork, never a URL, a user-supplied thumbnail or a local File.
const samples = {
  tramonto: { name: 'Tramonto.jpg', type: 'image/jpeg', size: 1_240_000 },
  sole: { name: 'Sole.png', type: 'image/png', size: 820_000 },
  aurora: { name: 'Aurora.png', type: 'image/png', size: 970_000 },
  alba: { name: 'Alba.webp', type: 'image/webp', size: 640_000 },
  menu: { name: 'Menu.pdf', type: 'application/pdf', size: 320_000 },
}
type Stage = 'Selezionato' | 'Caricamento' | 'Verifica' | 'Approvato' | 'Rifiutato' | 'Errore' | 'Annullato'
type Sample = { sample: keyof typeof samples, stage: Stage, retried?: boolean }
type Local = Metadata & { id: string }
export type UploadItem = Sample | Local
type Notify = (item: UploadItem) => void
export type FileUploadProps = Restrictions & Pick<SelectProps, 'label' | 'surface' | 'description' |
  'size' | 'fullWidth' | 'required' | 'disabled' | 'invalid' | 'errorMessage' | 'name' | 'id'> & {
  mode?: 'superficie' | 'deposito' | 'raccolta'
  showPreview?: boolean
  showFileSize?: boolean
  showProgress?: boolean
  value?: UploadItem[]
  defaultValue?: UploadItem[]
  onValueChange?: (items: UploadItem[]) => void
  uploadMode?: 'manual' | 'auto'
  onUpload?: Notify
  onRemove?: Notify
  onCancel?: Notify
  onRetry?: Notify
}

const metadata = (item: UploadItem) => 'sample' in item ? samples[item.sample] : item
const fileSize = (bytes: number) => bytes < 1000 ? bytes + ' B' :
  (bytes < 1e6 ? Math.ceil(bytes / 1000) + ' kB' : (bytes / 1e6).toLocaleString('it-IT', { maximumFractionDigits: 2 }) + ' MB')

function verdict(profile: Restrictions['profile'], sample: Sample): Stage {
  const file = samples[sample.sample]
  return simulatedApproval(profile, file, {
    authenticated: true, authorized: true, quarantined: true, clean: true,
    validStructure: true, signature: true, effectiveMime: file.type,
    pixels: 960_000, reencoded: true, pages: 2, cdr: false,
  }) ? 'Approvato' : 'Rifiutato'
}

export function FileUpload(props: FileUploadProps) {
  const {
    surface = 'light', label, id, name, size = 'touch', fullWidth = true, description,
    disabled, required, invalid, errorMessage, mode = 'superficie', multiple,
    showFileSize = true, showProgress = true, showPreview = mode === 'raccolta',
    value, defaultValue, onValueChange, onUpload, uploadMode = 'manual', profile,
  } = props
  const [local, setLocal] = useState<UploadItem[]>(defaultValue ?? [])
  const items = value ?? local
  const [message, setMessage] = useState('')
  const [drag, setDrag] = useState(false)
  const [reading, setReading] = useState<number>()
  const input = useRef<HTMLInputElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const glyph = useRef<HTMLSpanElement>(null)
  const sequence = useRef(0)
  const revision = useRef(0)
  const rules = localPolicy(props)
  const accept = rules.formats.map(f => f.extension).join(',')
  const total = items.reduce((sum, item) => sum + metadata(item).size, 0)
  const limit = items.length >= rules.count || total >= rules.total
  const unavailable = !!disabled || !accept || !rules.count || !rules.bytes || !rules.total
  const checking = !unavailable && reading !== undefined
  const blocked = unavailable || limit || reading !== undefined
  const restricted = !!selectionError(rules, items.map(metadata))
  const resultsId = useId()
  const hasRejection = restricted && items.length > 0
  const error = invalid ? errorMessage || 'Selezione non valida.' : message
  const missing = required && !items.length
  const compact = mode !== 'deposito'

  useLayoutEffect(() => {
    const field = input.current!
    field.setCustomValidity(error || (missing ? 'Scegli un file.' : ''))
  }, [error, missing])

  useLayoutEffect(() => {
    // Drop stale header reads on reset, replacement, policy change or unmount.
    const form = input.current?.form
    function invalidate() { revision.current++ }
    function reset() {
      invalidate()
      setReading(undefined)
      setMessage('')
      setDrag(false)
      setLocal(defaultValue ?? [])
    }
    form?.addEventListener('reset', reset)
    return () => {
      invalidate()
      form?.removeEventListener('reset', reset)
    }
  }, [items, defaultValue, disabled, profile, accept, rules.bytes, rules.count, rules.total])

  function update(next: UploadItem[]) {
    revision.current++
    setMessage('')
    setReading(undefined)
    if (value === undefined) setLocal(next)
    onValueChange?.(next)
  }

  async function select(files: FileList) {
    if (blocked || !files.length) return
    if (files.length > rules.count - items.length) return setMessage('Troppi file. Massimo ' + rules.count + '.')
    const batch = Array.from(files)
    const issue = selectionError(rules, batch, items.map(metadata))
    if (issue) return setMessage(issue)
    const request = ++revision.current
    setReading(request)
    const headers = await Promise.all(batch.map(inspectHeader))
    setReading(active => active === request ? undefined : active)
    if (revision.current !== request) return
    if (!headers.every(Boolean)) return setMessage('Firma non valida o file illeggibile.')
    // Release all file handles. Only inert metadata enters the component state.
    update([...items, ...batch.map(({ name, type, size }) => ({
      id: 'local-' + ++sequence.current, name, type, size,
    }))])
    rebound(glyph.current!)
  }

  function change(item: UploadItem, stage?: Stage) {
    if (disabled) return
    if (!stage) {
      trigger.current?.focus()
      update(items.filter(i => i !== item))
      props.onRemove?.(item)
    } else if ('sample' in item && !restricted) {
      const retry = item.stage === 'Errore'
      const next = { ...item, stage, retried: retry || item.retried }
      update(items.map(i => i === item ? next : i))
      if (stage === 'Annullato') props.onCancel?.(item)
      if (retry) props.onRetry?.(item)
      if (stage === 'Caricamento') onUpload?.(item)
    }
  }

  useLayoutEffect(() => {
    if (uploadMode !== 'auto' || disabled || restricted) return
    const ready = items.filter(item => 'sample' in item && item.stage === 'Selezionato')
    if (!ready.length) return
    let cancelled = false
    queueMicrotask(() => {
      if (cancelled) return
      const next = items.map(item => 'sample' in item && item.stage === 'Selezionato'
        ? { ...item, stage: 'Caricamento' as const } : item)
      if (value === undefined) setLocal(next)
      onValueChange?.(next)
      ready.forEach(item => onUpload?.(item))
    })
    return () => { cancelled = true }
  }, [uploadMode, items, disabled, restricted, value, onUpload, onValueChange])

  const action = limit && !unavailable ? 'Limite raggiunto' : reading ? 'Controllo firma…' :
    drag && !blocked ? 'Rilascia qui' : compact ? (multiple ? 'Aggiungi file' : 'Scegli file') : 'Trascina qui le immagini'
  const Icon = mode === 'raccolta' ? Plus : Paperclip
  return <div data-upload={mode} data-full={fullWidth || undefined}>
    <Field label={label} id={id} surface={surface} required={required} disabled={disabled}
      aria-describedby={hasRejection ? resultsId : undefined}
      helperText={description} validation={error ? { state: 'error', message: error } : { state: 'neutral' }}>
      {control => <>
        <div className="loruni-select upload-control" data-full data-control-height={size}
          aria-busy={checking || undefined}>
          <input type="file" ref={input} hidden disabled={unavailable} multiple={multiple} accept={accept}
            aria-label={label} required={missing} onInvalid={event => {
              event.preventDefault()
              setMessage(error || 'Scegli un file.')
              trigger.current?.focus()
            }} onChange={event => {
              const picker = event.currentTarget
              if (picker.files) void select(picker.files)
              picker.value = ''
            }} />
          <button type="button" ref={trigger} id={control.id} name={name}
            aria-description={required ? 'Campo obbligatorio' : undefined}
            aria-describedby={control['aria-describedby']} aria-invalid={control['aria-invalid'] || hasRejection || undefined}
            className="select-trigger upload-trigger" disabled={unavailable} aria-disabled={blocked || undefined}
            data-drag={drag && !blocked || undefined}
            onClick={() => { if (!blocked) input.current?.click() }}
            onDragOver={event => {
              event.preventDefault()
              if (!blocked && !drag && event.dataTransfer.types.includes('Files')) flushSync(() => setDrag(true))
            }}
            onDragLeave={() => { if (drag) flushSync(() => setDrag(false)) }}
            onDrop={event => {
              event.preventDefault()
              setDrag(false)
              void select(event.dataTransfer.files)
            }}>
            <span className="elastic-choice" data-size={size} aria-hidden="true">
              <span className="elastic-indicator" ref={glyph}>
                {checking ? <Shaker decorative /> : compact ? <Icon /> : <IconCircle icon={CloudUpload} />}
              </span>
            </span>
            <span>{action}</span>
            {!compact && (!blocked || unavailable) && !drag && <span className="upload-alternative">oppure scegli dal dispositivo</span>}
            {multiple && accept && <span className="upload-count">{items.length} / {rules.count}</span>}
          </button>
        </div>
        <div className="upload-results" id={resultsId} aria-live="polite">
          {!!items.length && <ul className="brace" data-surface={surface} aria-label={label}>
            {items.map(item => {
              const file = metadata(item)
              const sample = 'sample' in item ? item : undefined
              const stage = restricted ? 'Rifiutato' : sample?.stage === 'Approvato'
                ? verdict(profile, sample) : sample?.stage ?? 'Selezionato'
              const pending = stage === 'Caricamento' || stage === 'Verifica'
              const preview = showPreview && sample && stage === 'Approvato'
              const Mark = file.type === 'application/pdf' ? FileText : FileImage
              const command = stage === 'Caricamento' ? 'Concludi trasferimento' : stage === 'Verifica' ? 'Verifica' :
                stage === 'Selezionato' && sample ? 'Avvia' : stage === 'Errore' && !sample?.retried ? 'Riprova' : ''
              return <li key={'sample' in item ? item.sample : item.id} data-stage={stage}>
                {preview ? <div className="upload-preview" role="img" aria-label={'Esempio ' + file.name}
                  data-art={sample.sample} /> : mode === 'raccolta' ? (
                    <div className="upload-placeholder">
                      <IconCircle icon={Mark} variant={stage === 'Errore' || stage === 'Rifiutato' ? 'error' : 'neutral'} />
                    </div>
                  ) : <Mark aria-hidden="true" />}
                <div className="upload-info">
                  <strong>{file.name}</strong>
                  <span>{sample ? 'Campione' : 'Solo locale'}{showFileSize && ' · ' + fileSize(file.size)}</span>
                  {stage === 'Rifiutato' ? (
                    <Error size="small" label="Rifiutato">
                      {file.type === 'application/pdf' ? 'La sanificazione dei PDF non è disponibile.' : 'Il file non ha superato la verifica.'}
                    </Error>
                  ) : stage === 'Errore' ? (
                    <Error size="small" label={false}>Caricamento non riuscito.</Error>
                  ) : (
                    <span className="upload-stage">
                      {showProgress && stage === 'Caricamento' && <>
                        <Shaker decorative size="small" />
                        <progress aria-label={'Trasferimento simulato ' + file.name} />
                      </>}
                      {stage === 'Approvato' && <Check aria-hidden="true" />}
                      {stage}
                    </span>
                  )}
                </div>
                <div className="upload-actions">
                  {command && <Button size="small" disabled={disabled} aria-label={command + ' ' + file.name}
                    onClick={event => {
                      if (stage === 'Verifica' && sample) {
                        const remove = event.currentTarget.nextElementSibling
                        if (remove instanceof HTMLButtonElement) remove.focus()
                        change(item, verdict(profile, sample))
                      } else change(item, stage === 'Caricamento' ? 'Verifica' : 'Caricamento')
                    }}>
                    {stage === 'Caricamento' ? 'Concludi' : command}
                  </Button>}
                  <ActionButton action="remove" size="small" disabled={disabled} variant="secondary"
                    aria-label={(pending ? 'Annulla ' : 'Rimuovi ') + file.name}
                    onCancel={pending ? () => change(item, 'Annullato') : undefined}
                    onRemove={() => change(item, undefined)} />
                </div>
              </li>
            })}
          </ul>}
        </div>
      </>}
    </Field>
  </div>
}
