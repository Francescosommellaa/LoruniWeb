import { useMemo, useState, type KeyboardEvent } from 'react'
import { ActionButton } from './ActionButton'
import {
  allowed, availablePeriod, monthGrid, pad, shiftDay, shiftMonth, valid, yearLabel, type DateLimits,
} from './calendar-date'
import { usePickerMenu } from './usePickerMenu'
import type { PickerPanelProps } from './PickerField'

type View = 'days' | 'months' | 'years'
type CalendarProps = DateLimits & PickerPanelProps & {
  surface?: 'light' | 'dark'
  initial: string
  today: string
  locale: string
  showOutsideDays: boolean
  showToday: boolean
}

function labels(locale: string) {
  // Only reference dates for names. Calendar values never become timestamps.
  const names = (options: Intl.DateTimeFormatOptions, count: number, months = false) => {
    const format = new Intl.DateTimeFormat(locale, { ...options, calendar: 'gregory' })
    return Array.from({ length: count }, (_, i) => format.format(new Date(2024, months ? i : 0, months ? 1 : i + 1)))
  }
  return {
    months: names({ month: 'long' }, 12, true),
    short: names({ month: 'short' }, 12, true),
    weekdays: names({ weekday: 'short' }, 7),
    full: names({ weekday: 'long' }, 7),
  }
}

function pageStep(view: View) {
  return view === 'days' ? 1 : view === 'months' ? 12 : 120
}

export function DateCalendar(props: CalendarProps) {
  const { open, initial, selected, today, locale, choose, minDate, maxDate } = props
  const { menu, requestGridFocus, dialog } = usePickerMenu(props)
  const [view, setView] = useState<View>('days')
  const [cursor, setCursor] = useState('')
  const [wasOpen, setWasOpen] = useState(false)
  const names = useMemo(() => labels(locale), [locale])
  if (wasOpen !== open) {
    setWasOpen(open)
    if (open) {
      setCursor(initial)
      setView('days')
    }
  }

  // Defer all grid nodes until first open. Keep them during the reverse fold.
  if (!cursor) return null
  const [year, month] = cursor.split('-').map(Number)
  const decade = Math.floor(year / 10) * 10
  const days = view === 'days'
  const years = view === 'years'
  const prefixLength = years ? 4 : days ? 10 : 7
  const columns = days ? 7 : 3
  const title = years ? yearLabel(Math.max(1, decade - 1)) + ' – ' + yearLabel(Math.min(9999, decade + 10))
    : days ? names.months[month - 1] + ' ' + yearLabel(year) : yearLabel(year)
  const cells = days ? monthGrid(cursor) : Array.from({ length: 12 }, (_, i) => {
    const y = decade + i - 1
    return years ? (y > 0 && y <= 9999 ? yearLabel(y) : '') : yearLabel(year) + '-' + pad(i + 1)
  })
  const enabled = (key: string) => days ? allowed(key, props) : availablePeriod(key, props)
  const options = cells.map(key => {
    const outside = days && key.slice(0, 7) !== cursor.slice(0, 7)
    const hidden = !key || (outside && !props.showOutsideDays)
    return { key, outside, hidden, disabled: hidden || !enabled(key) }
  })
  const active = options.find(item => !item.disabled && item.key === cursor.slice(0, prefixLength))
    ?? options.find(item => !item.disabled && !item.outside) ?? options.find(item => !item.disabled)

  function move(next: string, nextView = view, focus = true) {
    if (!next) return
    requestGridFocus(focus)
    setView(nextView)
    setCursor(next)
  }

  function page(direction: number, from = cursor) {
    const next = shiftMonth(from, direction * pageStep(view))
    if (!next) return ''
    const prefix = days ? next.slice(0, 7) : next.slice(0, 4)
    if (years) {
      const start = Math.floor(Number(prefix) / 10) * 10
      if (minDate && start + 10 < Number(minDate.slice(0, 4))) return ''
      if (maxDate && start - 1 > Number(maxDate.slice(0, 4))) return ''
    } else if ((minDate && prefix < minDate.slice(0, prefix.length))
      || (maxDate && prefix > maxDate.slice(0, prefix.length))) return ''
    return next
  }

  function turn(direction: number) {
    // At a limit the arrow becomes disabled. Transfer focus before the
    // browser can send blur to the document and dismiss the dialog.
    const next = page(direction)
    if (!page(direction, next)) {
      menu.current!.querySelector<HTMLButtonElement>('.date-month')!.focus({ preventScroll: true })
    }
    move(next, view, false)
  }

  function navigate(event: KeyboardEvent, key: string, index: number) {
    const step: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns }
    const delta = step[event.key]
    const base = days ? key : key + cursor.slice(key.length)
    const anchor = valid(base) ? base : key + (years ? '-01-01' : '-01')
    if (event.key === 'PageDown' || event.key === 'PageUp') {
      event.preventDefault()
      const direction = event.key === 'PageDown' ? 1 : -1
      move(days && event.shiftKey ? shiftMonth(anchor, direction * 12) : page(direction))
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault()
      const start = index - index % columns
      const row = options.slice(start, start + columns).filter(item => !item.disabled)
      const target = row.at(event.key === 'Home' ? 0 : -1)
      if (target) move(days ? target.key : shiftMonth(anchor, (options.indexOf(target) - index) * (years ? 12 : 1)))
    } else if (delta) {
      event.preventDefault()
      let next = anchor
      for (let i = 0; i < cells.length; i++) {
        next = days ? shiftDay(next, delta) : shiftMonth(next, delta * (years ? 12 : 1))
        if (!next) break
        if (enabled(next.slice(0, prefixLength))) {
          move(next)
          break
        }
      }
    }
  }

  const unit = years ? 'Decennio' : days ? 'Mese' : 'Anno'
  return <div {...dialog} aria-label={'Calendario ' + props.label} data-surface={props.surface}
    className="select-menu floating-menu brace picker-menu date-calendar">
    <div className="select-items floating-caption">
      <div className="date-nav">
        <ActionButton action="left" embedded aria-label={unit + ' precedente'} disabled={!page(-1)}
          aria-controls={props.id + '-grid'} onStep={turn} />
        <button type="button" className="date-month" data-picker-fallback id={props.id + '-month'} aria-label="Scegli mese"
          aria-description={names.months[month - 1]} aria-pressed={view === 'months'}
          onClick={() => move(cursor, view === 'months' ? 'days' : 'months')}>
          {names.months[month - 1]}
        </button>
        <button type="button" aria-label="Scegli anno" aria-description={yearLabel(year)} aria-pressed={years}
          onClick={() => move(cursor, years ? 'days' : 'years')}>{yearLabel(year)}</button>
        <ActionButton action="right" embedded aria-label={unit + ' successivo'} disabled={!page(1)}
          aria-controls={props.id + '-grid'} onStep={turn} />
      </div>
      <span className="select-info" role="status" aria-atomic="true">{title}</span>
      <div role="grid" id={props.id + '-grid'} aria-label={title} className="picker-grid" data-view={view}>
        {days && <div role="row" className="date-week">
          {names.weekdays.map((name, i) => <span key={i} role="columnheader" aria-label={names.full[i]}>{name}</span>)}
        </div>}
        {Array.from({ length: cells.length / columns }, (_, row) =>
          <div role="row" key={row}>
            {options.slice(row * columns, (row + 1) * columns).map((cell, col) => {
              const { key, disabled, hidden, outside } = cell
              const index = row * columns + col
              const chosen = !!key && key === selected.slice(0, prefixLength)
              const current = key === today.slice(0, prefixLength)
              const [y, m, d] = key.split('-')
              return <div role="gridcell" key={col} aria-selected={chosen || undefined}
                aria-current={current && !hidden ? (days ? 'date' : 'true') : undefined}>
                {!hidden && <button type="button" id={props.id + '-' + index} data-date={key}
                  data-outside={outside || undefined} disabled={disabled} tabIndex={active === cell ? 0 : -1}
                  aria-label={years ? y : [days && names.full[col], days && Number(d), names.months[Number(m) - 1], y].filter(Boolean).join(' ')}
                  onKeyDown={event => navigate(event, key, index)}
                  onClick={() => days ? choose(key) : move(shiftMonth(cursor, years
                    ? (Number(y) - year) * 12 : Number(m) - month), 'days')}>
                  {days ? Number(d) : years ? key : names.short[index]}
                </button>}
              </div>
            })}
          </div>)}
      </div>
      {(props.showToday || props.clearable) && <div className="picker-actions">
        {props.showToday && <button type="button" disabled={!allowed(today, props)} onClick={() => choose(today)}>Oggi</button>}
        {props.clearable && <button type="button" disabled={props.empty} onClick={() => choose('')}>Cancella</button>}
      </div>}
    </div>
  </div>
}
