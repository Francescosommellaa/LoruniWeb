// Runs in the built Studio. Discover popups by their triggers, even on newly registered pages.
export async function inspectInteractions(article, route, theme, {
  all, blocked, checkActivation, css, ensure, fill, forced, inspect, muted, name, ratio, rgb, visible,
}) {
  const page = route.split('/').at(-1)
  const result = { route, theme, opened: 0, states: 0 }
  const seen = new Set()
  const tick = () => new Promise(resolve => setTimeout(resolve, 10))
  async function until(read, reason) {
    for (let i = 0; i < 100; i++) {
      const value = read()
      if (value) return value
      await tick()
    }
    throw Error('Stato non raggiunto · ' + reason)
  }
  async function click(el) {
    ensure(el && visible(el) && !el.matches(blocked), 'Comando non disponibile · ' + (el && name(el)))
    el.click()
    await tick()
  }
  async function type(input, value) {
    const view = input.ownerDocument.defaultView
    const prototype = input.localName === 'textarea' ? view.HTMLTextAreaElement.prototype : view.HTMLInputElement.prototype
    Object.getOwnPropertyDescriptor(prototype, 'value').set.call(input, value)
    input.dispatchEvent(new view.Event('input', { bubbles: true }))
    await tick()
    ensure(input.value === value, 'Valore non acquisito · ' + name(input))
  }
  async function locked(root, control, label) {
    ensure(control && visible(control) && control.matches(blocked), 'Disabled assente · ' + label)
    ensure(inspect(root) > 0, 'Nessun controllo verificato · ' + label)
    await checkActivation(root)
    ensure(control.isConnected && control.matches(blocked), 'Controllo riattivato · ' + label)
    result.states++
    seen.add(label)
  }

  // Floating menus have a separate contrast contract, including on dark pages.
  async function options(panel) {
    const off = all(panel, '[role=option][aria-disabled=true],.picker-menu button:disabled')
    if (!off.length) return
    const on = all(panel, '[role=option]:not([aria-disabled=true],[aria-selected=true]),' +
      '.picker-grid [role=gridcell]:not([aria-selected=true]) button:enabled:not([data-outside])')[0]
    ensure(on, 'Voce disponibile di confronto assente · ' + name(panel))
    const selection = () => all(panel, '[aria-selected=true],[aria-pressed=true]').map(name).join('|')
    const before = selection()
    for (const el of off) {
      const label = el.dataset.date || el.dataset.time || name(el)
      const style = css(el)
      ensure(!el.matches('[data-current],:focus') && (el.matches(':disabled') || el.tabIndex < 0) && style.cursor.endsWith('not-allowed'),
        'Voce attiva · ' + label)
      const selected = el.matches('[role=option][aria-selected=true]')
      const multiple = el.closest('[aria-multiselectable=true]')
      if (multiple) {
        const sign = el.querySelector('svg.multiselect-sign')
        ensure(sign && visible(sign) && sign.getBoundingClientRect().width >= 16 && !el.querySelector('.multiselect-lock'),
          'Segno della voce bloccata · ' + label)
        ensure(css(sign).rotate === (selected ? '45deg' : '0deg') && css(sign).stroke === style.color &&
          !sign.getAnimations().length, 'Segno inattivo o tinta · ' + label)
        ensure(getComputedStyle(el, '::before').backgroundColor === css(panel).backgroundColor, 'Fondo del blocco · ' + label)
      }
      const background = selected && !multiple && !forced
        ? (theme === 'dark' ? 'rgb(250, 250, 250)' : 'rgb(29, 29, 33)')
        : css(on).backgroundColor
      ensure(style.opacity === '1' && style.filter === 'none' && style.backgroundColor === background,
        'Fondo o filtro · ' + label)
      if (forced) {
        muted(el)
        if (selected) {
          const swatch = document.createElement('span')
          swatch.style.color = 'Highlight'
          document.body.append(swatch)
          const highlight = css(swatch).color
          swatch.remove()
          ensure(style.outlineStyle === 'solid' && style.outlineWidth === '2px' && style.outlineColor === highlight,
            'Contorno della scelta bloccata · ' + label)
        }
      } else {
        const ink = rgb(style.color)
        const expected = theme === 'dark' ? [119, 119, 121] : [133, 133, 135]
        ensure(String(ink) === String(expected), 'Tinta opzione · ' + label + ' · ' + ink)
        ensure(ratio(ink, fill(el)) >= 3.5 && ratio(ink, rgb(css(on).color)) >= 4 &&
          ratio(rgb(css(on).color), fill(on)) >= 4.5, 'Contrasto opzione · ' + label)
      }
      for (const part of all(el, 'svg,.select-label')) ensure(css(part).color === style.color, 'Icona o testo · ' + label)
      seen.add(label)
    }
    await checkActivation(panel)
    ensure(panel.matches(':popover-open') && selection() === before, 'Scelta modificata da una voce bloccata')
    result.states++
  }

  async function picker(panel) {
    const calendar = panel.matches('.date-calendar')
    const stages = calendar ? ['days', 'months', 'years'] : ['Ore', 'Gruppi', 'Minuti']
    for (const stage of stages) {
      const grid = await until(() => panel.querySelector('.picker-grid[data-view="' + stage + '"]'), stage)
      await options(panel)
      if (stage === 'years' || stage === 'Minuti') break
      if (calendar) {
        const unit = stage === 'days' ? 'mese' : 'anno'
        await click(panel.querySelector('[aria-label="Scegli ' + unit + '"]'))
      } else {
        const quarter = grid.querySelector('[data-time="00:4"]:enabled')
        await click(quarter || grid.querySelector('button:enabled'))
      }
    }
  }

  const popup = 'dialog[open],:popover-open:not(.loruni-tooltip,[role=tooltip])'
  const trigger = 'button:is([aria-haspopup],[popovertarget],.loruni-select .action-chevron[aria-controls])' +
    ':enabled:not([aria-disabled=true])'
  async function open(button) {
    const doc = button.ownerDocument
    const before = all(doc, popup)
    const target = doc.getElementById(button.getAttribute('aria-controls'))
    if (target?.matches(':popover-open')) return target
    button.scrollIntoView({ block: 'center', behavior: 'instant' })
    const label = name(button)
    await click(button)
    const panel = await until(() => all(doc, popup).find(el => !before.includes(el) && !el.inert), label)
    result.opened++
    return panel
  }
  async function choose(button, label) {
    const list = await open(button)
    await options(list)
    const items = all(list, '[role=option]:not([aria-disabled=true])')
    await click(label ? items.find(el => name(el) === label) : items[0])
    await until(() => !list.matches(':popover-open'), 'Scelta · ' + name(button))
  }

  async function feedback(form) {
    const submit = form.querySelector('button[type=submit]')
    const text = form.querySelector('textarea')
    const topic = form.querySelector('.select-trigger')
    await locked(form, submit, 'Feedback vuoto')
    await type(text, 'Luna')
    if (topic) {
      await locked(form, submit, 'Argomento mancante')
      await choose(topic)
    }
    ensure(!submit.matches(blocked), 'Invio ancora bloccato dopo la compilazione')
    await type(text, '')
    await locked(form, submit, 'Feedback svuotato')
  }

  async function confirmation(form, pending) {
    const field = form.querySelector('.destructive-confirmation-input input')
    const phrase = /«(.+)»/.exec(field.labels[0].innerText)[1]
    const submit = form.querySelector('button[type=submit]')
    await locked(form, submit, 'Conferma ' + phrase)
    await type(field, phrase)
    ensure(!submit.matches(blocked), 'Conferma valida bloccata · ' + phrase)
    await type(field, phrase + '!')
    await locked(form, submit, 'Conferma modificata')
    if (!pending) return
    // Only the Studio's local waiting example simulates confirmation.
    await type(field, phrase)
    await click(submit)
    const cancel = form.querySelector('.destructive-actions button[type=button]')
    ensure(submit.matches('[aria-busy=true]') && field.readOnly && !field.disabled, 'Stato di attesa')
    await locked(form, cancel, 'Annulla durante l’attesa')
    const dialog = form.closest('dialog')
    const output = article.querySelector('[aria-labelledby="componenti/destructive-action-modal/caricamento"] output')
    await new Promise(resolve => setTimeout(resolve, 1000))
    ensure(dialog.open && cancel.disabled && submit.matches('[aria-busy=true]') && !output.textContent,
      'Annulla deve restare bloccato dopo un secondo')
    // Caricamento.tsx completes its local simulation after 2400 ms.
    await new Promise(resolve => setTimeout(resolve, 1400))
    await until(() => !dialog.open && output.textContent === 'Categoria eliminata.', 'Completamento attesa')
  }

  async function explore(root) {
    // Include content revealed by Collapse, Show More and the Action Button disclosures.
    for (const button of all(root, 'button[aria-expanded=false][aria-controls]:enabled:not([aria-disabled=true])')) {
      const panel = document.getElementById(button.getAttribute('aria-controls'))
      if (!panel?.matches('.collapse-panel[inert]') || button.closest('[inert]') ||
        button.closest('.example-frame > .loruni-collapse[data-size=small]:last-child')) continue
      await click(button)
      await until(() => !panel.inert && visible(panel) && button.ariaExpanded === 'true', name(button))
      result.opened++
      const off = all(panel, blocked)[0]
      if (off) await locked(panel, off, name(button))
      await explore(panel)
      await click(button)
      ensure(panel.inert && button.ariaExpanded === 'false', 'Pannello non richiuso · ' + name(button))
    }
    for (const button of all(root, trigger)) {
      const example = button.closest('.component-example')?.getAttribute('aria-labelledby')
      const panel = await open(button)
      if (panel.matches('.picker-menu')) await picker(panel)
      else if (panel.matches('.feedback-panel')) await feedback(panel.querySelector('form'))
      else if (panel.matches('.destructive-action-modal')) {
        await confirmation(panel.querySelector('form'), example === 'componenti/destructive-action-modal/caricamento')
      } else if (panel.matches('dialog')) {
        const submit = panel.querySelector('.modal-actions button:last-child')
        const off = all(panel, blocked)[0]
        if (off) await locked(panel, off, example || name(button))
        if (example === 'componenti/modal/disabilitate') {
          const box = panel.querySelector('input[type=checkbox]')
          await click(box)
          ensure(!submit.matches(blocked), 'Aggiungi ancora bloccato')
          await click(box)
          await locked(panel, submit, 'Aggiungi deselezionato')
        }
        for (const input of all(panel, '.modal-body input[type=text]:not([role=combobox])')) {
          if (!submit || !input.value || input.readOnly || input.disabled) continue
          const saved = input.value
          await type(input, '')
          await locked(panel, submit, 'Campo vuoto · ' + name(input.labels[0]))
          await type(input, saved)
          ensure(!submit.matches(blocked), 'Salva ancora bloccato')
        }
        await explore(panel)
      } else {
        await options(panel)
        const buttonOff = all(panel, 'button:disabled,.control-surface[aria-disabled=true]:not([aria-busy])')[0]
        if (buttonOff) await locked(panel, buttonOff, name(button))
      }
      if (panel.matches(':popover-open')) panel.hidePopover()
      if (panel.matches('dialog[open]')) {
        if (panel.matches('.destructive-action-modal')) await click(panel.querySelector('.destructive-actions button[type=button]'))
        else panel.close()
      }
      await until(() => !panel.matches(popup), 'Chiusura · ' + name(button))
      await tick()
    }
  }

  // A terminal command must reject another activation, while its inverse must still work.
  async function limits(root, back, next, read, minimum, maximum) {
    for (const [stop, reverse, edge] of [[next, back, maximum], [back, next, minimum]]) {
      for (let n = 0; read() !== edge && n < 20; n++) await click(stop)
      const label = name(stop)
      ensure(read() === edge && !reverse.matches(blocked), 'Limite non raggiunto · ' + label)
      await locked(root, stop, label)
      ensure(read() === edge, 'Valore oltre il limite · ' + label)
      await click(reverse)
      ensure(read() !== edge && !stop.matches(blocked), 'Limite non reversibile · ' + label)
    }
  }

  async function scroll(forward) {
    const group = forward.parentElement
    const back = group.querySelector('.action-left')
    const area = document.getElementById(forward.getAttribute('aria-controls'))
    const vertical = area.closest('[data-direction=vertical]') !== null
    const read = () => vertical ? area.scrollTop : area.scrollLeft
    const end = vertical ? area.scrollHeight - area.clientHeight : area.scrollWidth - area.clientWidth
    ensure(end > 0, 'Area senza scorrimento · ' + name(forward))
    async function move(button) {
      await click(button)
      // Headless virtual time can defer native scroll events past the DOM snapshot.
      // Notify the component only after Chrome itself has moved the real viewport.
      area.dispatchEvent(new Event('scroll'))
      await tick()
    }
    for (const [button, reverse, edge] of [[forward, back, end], [back, forward, 0]]) {
      for (let i = 0; i <= area.children.length && Math.abs(read() - edge) > 1; i++) await move(button)
      ensure(Math.abs(read() - edge) <= 1, 'Estremo non raggiunto · ' + name(button))
      const position = read()
      await locked(group, button, name(button))
      ensure(read() === position && !reverse.matches(blocked), 'Scorrimento oltre il limite')
      await move(reverse)
      ensure(read() !== position && !button.matches(blocked), 'Scorrimento inverso bloccato')
    }
  }

  async function configure() {
    const box = label => all(article, '.link-options label').find(el => el.innerText.trim() === label).control
    if (page === 'breadcrumbs') {
      for (const [label, target] of [['Icona iniziale', box('Solo icona')],
        ['Comprimi il percorso', article.querySelector('.breadcrumb-fields [role=spinbutton]')]]) {
        const input = box(label)
        await click(input)
        await locked(target.closest('.loruni-field'), target, label)
        await click(input)
        ensure(!target.matches(blocked), 'Opzione ancora bloccata · ' + label)
      }
    }
    if (page === 'banner') {
      const disabled = article.querySelector('[aria-labelledby="componenti/banner/disabled"]')
      for (const tag of ['button', 'a']) {
        const command = disabled.querySelector('.banner-actions ' + tag)
        const note = command.closest('.loruni-banner')
        ensure(note.ariaDisabled === 'true', 'Banner interamente bloccato')
        await locked(note, command, 'Banner · ' + tag)
      }
      const frame = document.createElement('iframe')
      frame.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0'
      frame.src = '/disabled-reference/' + theme + '#banner'
      document.body.append(frame)
      try {
        const area = await until(() => frame.contentDocument?.querySelector('.banner-preview'), 'Banner isolato')
        const reference = area.ownerDocument
        ensure(reference.documentElement.dataset.surface === theme &&
          frame.contentWindow.matchMedia('(forced-colors: active)').matches === forced, 'Ambiente Banner')
        const toggle = all(reference, 'label').find(el => name(el) === 'Disabled').control
        const menus = all(reference, '.select-trigger')
        ensure(menus.length === 2 && menus.every(el => el.matches('button[role=combobox][aria-haspopup=listbox]') &&
          el.popoverTargetElement === reference.getElementById(el.getAttribute('aria-controls')) &&
          el.popoverTargetElement.matches('[role=listbox]')), 'Select Banner senza lista associata')
        await explore(reference)
        const select = menus[1]
        for (const [kind, selector] of [['Button', 'button'], ['NavigationLink', 'a']]) {
          if (kind === 'NavigationLink') await choose(select, kind)
          await click(toggle)
          await locked(area, area.querySelector('.banner-actions ' + selector), kind)
          ensure(area.querySelector('.action-close:enabled'), 'Chiusura indipendente · ' + kind)
          await click(toggle)
          ensure(area.querySelector('.banner-actions ' + selector).matches('button:enabled,a[href]'), 'Ripristino · ' + kind)
        }
        await choose(select, 'Nessuna')
        await locked(toggle.closest('.loruni-field'), toggle, 'Nessuna azione')
        await choose(select, 'Button')
        ensure(!toggle.disabled, 'Banner non riattivato')
      } finally { frame.remove() }
    }
  }

  async function upload() {
    const button = article.querySelector('.upload-trigger[name=foto]')
    const root = button.closest('[data-upload]')
    const picker = root.querySelector('input[type=file]')
    const transfer = new DataTransfer()
    for (const file of ['Luna.png', 'Alba.png']) {
      const header = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])
      transfer.items.add(new File([header], file, { type: 'image/png' }))
    }
    const before = fill(button)
    picker.files = transfer.files
    picker.dispatchEvent(new Event('change', { bubbles: true }))
    // Let Chrome deliver the asynchronous file reads between virtual timer ticks.
    // Keep the same 100 checks at 10 ms and report a rejected signature immediately.
    const area = root.querySelector('.upload-control')
    let ready = false
    for (let i = 0; i < 100; i++) {
      await window.scheduler.yield()
      const error = root.querySelector('.field-status')?.innerText.trim()
      ensure(!error, 'Errore lettura File Upload · ' + error)
      ready = area.ariaBusy !== 'true' && all(root, 'li').length === 2
      if (ready) break
      await tick()
    }
    ensure(ready, 'Stato non raggiunto · Limite di due file')
    ensure(button.ariaDisabled === 'true' && button.innerText.includes('Limite raggiunto'), 'Limite File Upload')
    if (!forced) ensure(ratio(before, fill(button)) >= 1.25 && ratio(rgb(css(button).color), fill(button)) >= 4.5,
      'Contrasto File Upload al limite')
    let reopened = false
    picker.addEventListener('click', event => { event.preventDefault(); reopened = true }, { once: true })
    await checkActivation(root)
    ensure(!reopened && all(root, 'li').length === 2, 'Selettore riaperto al limite')
    await click(root.querySelector('[aria-label="Rimuovi Luna.png"]'))
    ensure(!button.matches(blocked) && all(root, 'li').length === 1, 'Caricamento non riattivato')
    result.states++
  }

  // The public feedback demos resolve immediately. Exercise the same component
  // with the existing pending promise from embedded-reference, in a local document.
  async function pendingFeedback() {
    const frame = document.createElement('iframe')
    frame.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0'
    frame.src = '/disabled-reference/' + theme
    document.body.append(frame)
    try {
      const doc = await until(() => frame.contentDocument?.querySelector('.feedback-form') && frame.contentDocument,
        'Feedback isolato')
      ensure(doc.documentElement.dataset.surface === theme &&
        frame.contentWindow.matchMedia('(forced-colors: active)').matches === forced, 'Ambiente Feedback')
      const form = doc.querySelector('.feedback-form')
      const prompt = form.querySelector('.feedback-question > span')
      const ratings = all(form, '.feedback-ratings input')
      const comment = form.querySelector('textarea')
      const active = css(prompt).color
      await type(comment, 'Luna')
      await click(ratings[0])
      await click(form.querySelector('button[type=submit]'))
      const pending = () => comment.readOnly && !comment.disabled && form.querySelector('[aria-busy=true]') &&
        ratings.length === 4 && ratings.every(r => r.disabled) && ratings[0].checked
      ensure(pending(), 'Invio Feedback non sospeso')
      muted(prompt)
      if (!forced) ensure(ratio(rgb(active), fill(prompt)) >= 4.5 && ratio(rgb(active), rgb(css(prompt).color)) >= 3,
        'Distinzione domanda Feedback')
      for (const choice of ratings) {
        const mark = choice.nextElementSibling
        if (forced || !choice.checked) muted(mark)
        else {
          ensure(css(mark).color === 'rgb(189, 189, 190)', 'Tinta giudizio selezionato')
          ensure(ratio(rgb(css(mark).color), fill(choice)) >= 4.5, 'Giudizio selezionato')
        }
      }
      await checkActivation(form)
      ensure(pending(), 'Giudizio cambiato durante l’invio')
      frame.contentWindow.dispatchEvent(new frame.contentWindow.Event('reject-feedback'))
      await until(() => form.innerText.includes('Invio non riuscito'), 'Errore Feedback')
      ensure(comment.value === 'Luna' && !comment.readOnly && ratings[0].checked &&
        ratings.every(r => !r.disabled) && css(prompt).color === active, 'Ripristino Feedback')
      await click(ratings[1])
      ensure(ratings[1].checked, 'Giudizio non modificabile dopo l’errore')
      result.states++

      const group = doc.querySelector('[role=radiogroup][aria-label=Tema]')
      const inputs = all(group, 'input')
      const toggle = all(doc, 'button').find(el => name(el) === 'Cambia disponibilità')
      await click(toggle)
      await click(inputs[2])
      ensure(inputs[2].checked, 'Switch non riattivato')
      await click(toggle)
      ensure(inputs.length === 3 && inputs.every(el => el.disabled), 'Switch non bloccato dal Fieldset')
      await checkActivation(group)
      ensure(inputs[2].checked, 'Scelta persa nel Fieldset')
      result.states++
    } finally { frame.remove() }
  }

  await explore(article)
  if (page === 'feedback') await pendingFeedback()
  for (const form of all(article, '.feedback-inline form')) await feedback(form)
  for (const form of all(article, 'form:has(.destructive-confirmation-input input:enabled:not([readonly]))')) {
    if (form.querySelector('button[type=submit]')) await confirmation(form, false)
  }
  for (const el of all(article, '.scroller-actions .action-right,.action-bar .action-right[aria-controls]')) await scroll(el)
  for (const row of all(article, '.number-row:has(input:enabled:not([readonly]))')) {
    const input = row.querySelector('[role=spinbutton]')
    if (input.ariaValueMin === '0' && input.ariaValueMax === '5') {
      await limits(row, row.querySelector('.action-decrement'), row.querySelector('.action-increment'),
        () => Number(input.ariaValueNow), 0, 5)
    }
  }
  if (page === 'action-button') {
    const root = article.querySelector('.action-bar:has(.action-increment)')
    await limits(root, root.querySelector('.action-decrement'), root.querySelector('.action-increment'),
      () => parseInt(root.querySelector('output').value, 10), 1, 8)
  }
  if (page === 'progress-bar') {
    const root = article.querySelector('[aria-labelledby="componenti/progress-bar/soglie"]')
    const [back, next] = all(root, 'button[aria-controls]:not(.collapse-trigger)')
    await limits(root, back, next, () => Number(document.getElementById(next.getAttribute('aria-controls')).ariaValueNow), 0, 100)
  }
  if (page === 'fieldset') {
    const actions = article.querySelector('[aria-labelledby="componenti/fieldset/avviso"] .fieldset-actions')
    const [cancel, restore] = all(actions, 'button')
    await click(restore)
    await locked(actions, restore, 'Ripristina')
    await click(cancel)
    await locked(actions, cancel, 'Annulla')
  }
  await configure()
  if (page === 'file-upload') await upload()

  // These are coverage requirements, not a list of the routes to visit.
  const required = {
    banner: ['Button', 'NavigationLink', 'Nessuna azione', 'Banner · button', 'Banner · a'],
    select: ['Responsabile'], combobox: ['Negroni'], multiselect: ['Negroni', 'Coppa'],
    'date-picker': ['2024-02-14', '2024-04', '2025'], 'time-picker': ['12', '00:1', '00:44'],
    'destructive-action-modal': ['Conferma Luna', 'Conferma Alba', 'Conferma Tramonto', 'Annulla durante l’attesa'],
    'destructive-confirmation-input': ['Conferma Luna-07'],
    modal: ['Aggiungi deselezionato', 'componenti/modal/combobox', 'Campo vuoto · Nome della lista',
      'Campo vuoto · Cocktail', 'Campo vuoto · Guarnizione'],
    feedback: ['Argomento mancante', 'Feedback svuotato'],
    'number-input': ['Aumenta Bicchieri', 'Diminuisci Bicchieri'],
    'action-button': ['Scorri a destra', 'Scorri a sinistra'],
  }
  for (const key of required[page] || []) ensure(seen.has(key), 'Percorso Disabled assente · ' + key)
  if (page === 'scroller') ensure(result.states >= 4, 'Scorrimento verticale e orizzontale')
  return result
}
