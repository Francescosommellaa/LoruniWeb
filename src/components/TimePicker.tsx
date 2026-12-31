import { useEffect, useMemo, useState, type KeyboardEvent } from 'react'
import { Clock } from 'lucide-react'
import { PickerField, type PickerPanelProps, type PickerProps } from './PickerField'
import { usePickerMenu } from './usePickerMenu'
import { editTime, parseTime, timeAllowed, timeOptions, twoDigits, type TimeLimits } from './clock-time'
import './TimePicker.css'

export type TimePickerProps = PickerProps & TimeLimits & { showNow?: boolean }

const display = (value: string) => value
const steps = ['Ore', 'Gruppi', 'Minuti'] as const
type Step = typeof steps[number]

function localTime() {
  const now = new Date()
  return twoDigits(now.getHours()) + ':' + twoDigits(now.getMinutes())
}

function Now({ limits, choose, open }: { limits: TimeLimits, choose: (value: string) => void, open: boolean }) {
  const [time, setTime] = useState(localTime)
  useEffect(() => {
    if (!open) return
    let timer: number
    function update() {
      setTime(localTime())
      const minute = 60_000
      timer = window.setTimeout(update, minute - Date.now() % minute)
    }
    update()
    return () => clearTimeout(timer)
  }, [open])
  return <button type="button" disabled={!timeAllowed(time, limits)} onClick={() => choose(localTime())}>Adesso</button>
}

export function TimeGrid(props: PickerPanelProps & TimeLimits & { showNow: boolean }) {
  const { open, text, selected, minTime, maxTime, minuteStep, allowOvernight, isTimeDisabled, preview, choose } = props
  const { dialog, requestGridFocus } = usePickerMenu(props)
  const [view, setView] = useState<Step>('Ore')
  const [cursor, setCursor] = useState('')
  const [wasOpen, setWasOpen] = useState(false)
  const [visited, setVisited] = useState(false)
  if (wasOpen !== open) {
    setWasOpen(open)
    if (open) {
      setVisited(true)
      setView('Ore')
      setCursor(text.slice(0, 2))
    }
  }

  const options = useMemo(() => visited
    ? timeOptions({ minTime, maxTime, minuteStep, allowOvernight, isTimeDisabled }) : [],
  [visited, minTime, maxTime, minuteStep, allowOvernight, isTimeDisabled])
  if (!visited) return null

  const hour = text.slice(0, 2)
  const group = text.slice(3, 4)
  const available = /^\d{2}$/.test(hour) ? options[Number(hour)] ?? [] : []
  const hasGroup = (digit: string) => available.some(m => twoDigits(m).startsWith(digit))
  const hours = view === 'Ore'
  const groups = view === 'Gruppi'
  const columns = hours ? 4 : 2
  const title = hours ? 'Scegli l’ora' : groups ? 'Gruppi di minuti delle ' + hour
    : 'Minuti da ' + hour + ':' + group + '0 a ' + hour + ':' + group + '9'
  const cells = Array.from({ length: hours ? 24 : groups ? 6 : 10 }, (_, i) => {
    const digits = groups ? String(i) : group + i
    const key = hours ? twoDigits(i) : hour + ':' + digits
    const label = groups ? i + '0–' + i + '9' : key
    const disabled = hours ? !options[i].length : groups ? !hasGroup(digits) : !available.includes(Number(digits))
    return { key, label, disabled }
  })
  const enabled = cells.filter(cell => !cell.disabled)
  const active = enabled.find(cell => cell.key === cursor) ?? enabled[0]

  function move(next: Step, key: string) {
    requestGridFocus()
    setView(next)
    setCursor(key)
  }

  function select(key: string) {
    if (hours) {
      preview(key + ':')
      move('Gruppi', selected.startsWith(key + ':') ? selected.slice(0, 4) : '')
    } else if (groups) {
      preview(key)
      move('Minuti', selected)
    } else choose(key)
  }

  function navigate(event: KeyboardEvent, index: number) {
    const delta: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns }
    const step = delta[event.key]
    if (step) {
      event.preventDefault()
      for (let i = index + step; cells[i]; i += step) {
        if (!cells[i].disabled) return move(view, cells[i].key)
      }
    } else if (['Home', 'End', 'PageUp', 'PageDown'].includes(event.key)) {
      event.preventDefault()
      const start = index - index % columns
      const range = event.key.startsWith('Page') ? enabled : cells.slice(start, start + columns).filter(c => !c.disabled)
      const target = range.at(event.key === 'Home' || event.key === 'PageUp' ? 0 : -1)
      if (target) move(view, target.key)
    }
  }

  return <div {...dialog} className="select-menu floating-menu brace picker-menu time-menu"
    aria-label={'Orologio ' + props.label}>
    <div className="select-items floating-caption">
      <div className="time-nav">
        {steps.map(step => <button key={step} type="button" aria-pressed={step === view}
          data-picker-fallback={step === 'Ore' || undefined} id={props.id + '-' + step}
          disabled={step === 'Gruppi' ? !available.length : step === 'Minuti' && (!group || !hasGroup(group))}
          onClick={() => move(step, step === 'Ore' ? hour : step === 'Gruppi' ? text.slice(0, 4) : text)}>
          {step}
        </button>)}
      </div>
      <span className="select-info" role="status" aria-atomic="true">{title}</span>
      <div role="grid" key={view} aria-label={title} className="picker-grid" data-view={view}>
        {Array.from({ length: cells.length / columns }, (_, row) =>
          <div role="row" key={row}>
            {cells.slice(row * columns, (row + 1) * columns).map((cell, col) => {
              const { key, label, disabled } = cell
              const index = row * columns + col
              return <div key={key} role="gridcell" aria-selected={!!parseTime(selected) && selected.startsWith(key) || undefined}>
                <button type="button" id={props.id + '-' + index} data-time={key}
                  aria-label={hours ? 'Ore ' + key : groups ? 'Minuti ' + label : key}
                  tabIndex={active === cell ? 0 : -1} disabled={disabled}
                  onKeyDown={event => navigate(event, index)} onClick={() => select(key)}>
                  {label}
                </button>
              </div>
            })}
          </div>)}
      </div>
      {(props.showNow || props.clearable) && <div className="picker-actions">
        {props.showNow && <Now limits={props} choose={choose} open={open} />}
        {props.clearable && <button type="button" disabled={props.empty} onClick={() => choose('')}>Cancella</button>}
      </div>}
    </div>
  </div>
}

export function TimePicker(props: TimePickerProps) {
  const { placeholder = 'HH:mm', showNow = true, minTime, maxTime, minuteStep, allowOvernight, isTimeDisabled } = props
  return <PickerField {...props} placeholder={placeholder} popupName="orologio" icon={Clock}
    separator=":" display={display} parse={parseTime} edit={editTime} allowed={time => timeAllowed(time, props)}
    messages={{
      malformed: 'Inserisci un orario valido in HH:mm.', unavailable: 'Questo orario non è disponibile.',
      required: 'Inserisci un orario.', invalid: 'Verifica l’orario.', confirm: 'Conferma l’orario con Invio.',
    }}>
    {panel => <TimeGrid {...panel} {...{ showNow, minTime, maxTime, minuteStep, allowOvernight, isTimeDisabled }} />}
  </PickerField>
}
