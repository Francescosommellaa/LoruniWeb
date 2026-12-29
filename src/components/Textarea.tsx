import { useImperativeHandle, useLayoutEffect, useRef, type ComponentPropsWithRef } from 'react'
import { Field, type FieldProps } from './Field'
import './Brace.css'
import './Textarea.css'

type NativeProps = Omit<ComponentPropsWithRef<'textarea'>,
  keyof FieldProps | 'aria-invalid' | 'dangerouslySetInnerHTML'>

export type TextareaProps = NativeProps & Omit<FieldProps, 'children'> & {
  minRows?: number
  maxRows?: number
  showCount?: boolean
}

function rowCount(rows: number, fallback: number) {
  return Number.isFinite(rows) ? Math.max(1, Math.floor(rows)) : fallback
}

// Chromium keeps the original row count during autofill. Measure that case
// and engines without intrinsic sizing, leaving ordinary editing to CSS.
function fit(field: HTMLTextAreaElement) {
  if (CSS.supports('field-sizing: content') && !field.matches(':autofill')) {
    field.style.removeProperty('--textarea-height')
    return
  }
  const top = field.scrollTop
  field.style.removeProperty('--textarea-height')
  if (field.scrollHeight > field.clientHeight) {
    const border = field.offsetHeight - field.clientHeight
    field.style.setProperty('--textarea-height', field.scrollHeight + border + 'px')
  }
  field.scrollTop = top
}

function observeWidth(field: HTMLTextAreaElement) {
  let width = -1
  const observer = new ResizeObserver(([entry]) => {
    if (width === entry.contentRect.width) return
    width = entry.contentRect.width
    fit(field)
  })
  observer.observe(field, { box: 'border-box' })
  return observer
}

export function Textarea({
  id, label, surface = 'light', required, disabled, helperText, validation, 'aria-describedby': describedBy,
  rows, minRows = rows ?? 3, maxRows = 8, showCount, maxLength, className, style, onInput, ref, ...native
}: TextareaProps) {
  const input = useRef<HTMLTextAreaElement>(null)
  const count = useRef<HTMLSpanElement>(null)
  useImperativeHandle(ref, () => input.current!, [])
  const min = rowCount(minRows, 3)
  const max = Math.max(min, rowCount(maxRows, 8))

  function sync() {
    const field = input.current
    if (!field) return
    if (count.current) count.current.textContent = String(field.value.length)
    fit(field)
  }

  // Read the browser's actual value after controlled updates and form resets.
  useLayoutEffect(sync)
  useLayoutEffect(() => {
    const field = input.current!
    const form = field.form
    const reset = () => queueMicrotask(sync)
    form?.addEventListener('reset', reset)
    const observer = observeWidth(field)
    document.fonts.addEventListener('loadingdone', sync)
    return () => {
      form?.removeEventListener('reset', reset)
      observer.disconnect()
      document.fonts.removeEventListener('loadingdone', sync)
    }
  }, [native.form])

  return <Field {...{ id, label, surface, required, disabled, helperText, validation }}
    aria-describedby={describedBy}>
    {control => {
      const counter = showCount && control.id + '-count'
      return <>
        <textarea {...native} {...control} ref={input} rows={min} maxLength={maxLength}
          className={['loruni-textarea', 'brace', className].filter(Boolean).join(' ')} data-surface={surface}
          style={{ ...style, minHeight: `calc(${min}lh + var(--textarea-frame))`, maxHeight: `calc(${max}lh + var(--textarea-frame))` }}
          aria-describedby={[control['aria-describedby'], counter].filter(Boolean).join(' ') || undefined}
          onInput={event => { sync(); onInput?.(event) }} />
        {counter && <span className="textarea-count" id={counter}>
          <span ref={count} />{maxLength != null && ' / ' + maxLength}
        </span>}
      </>
    }}
  </Field>
}
