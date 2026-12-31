// Runs only inside the local Chrome probe, with the same contrast math as the focused tests.
export async function inspectCatalog(ratio, disabledInk, inspectInteractions, fixedInk, fixedContrast) {
  const forced = matchMedia('(forced-colors: active)').matches
  const report = { size: innerWidth + 'x' + innerHeight, forced, rows: [], actions: [], errors: [] }
  report.interactions = []
  const save = () => { parent.document.body.dataset.catalog = encodeURIComponent(JSON.stringify(report)) }
  const fail = message => {
    report.errors.push([report.at || location.hash, message].join(' · '))
    save()
  }
  window.addEventListener('error', event => fail(event.message || event.target.src || event.target.href), true)
  window.addEventListener('unhandledrejection', event => fail(String(event.reason)))
  const log = console.error
  console.error = (...args) => { log(...args); fail(args.join(' ')) }
  function ensure(ok, message) {
    if (!ok) throw Error(message)
  }
  async function wait(selector) {
    for (let i = 0; i < 200; i++) {
      const node = document.querySelector(selector)
      if (node) return node
      await new Promise(resolve => setTimeout(resolve, 10))
    }
    throw Error('Elemento assente · ' + selector)
  }

  const visible = node => node.getClientRects().length && node.checkVisibility({ opacityProperty: true, visibilityProperty: true })
  const all = (root, selector) => [...root.querySelectorAll(selector)].filter(visible)
  const name = el => el.getAttribute('aria-label') || el.innerText?.trim().slice(0, 60) || el.classList[0] || el.localName
  const css = el => getComputedStyle(el)
  const surface = el => {
    const local = el.closest('[data-surface],[data-dark=true]')
    return local?.dataset.dark === 'true' ? 'dark' : local?.dataset.surface
  }
  const pixel = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  function rgb(...layers) {
    pixel.clearRect(0, 0, 1, 1)
    for (const layer of layers) {
      pixel.fillStyle = layer
      pixel.fillRect(0, 0, 1, 1)
    }
    return [...pixel.getImageData(0, 0, 1, 1).data].slice(0, 3)
  }
  function fill(el) {
    const layers = []
    for (let box = el; box; box = box.parentElement) layers.unshift(css(box).backgroundColor)
    return rgb('white', ...layers)
  }
  const gray = document.createElement('span')
  gray.style.color = 'GrayText'
  function muted(el) {
    const expected = forced ? css(gray).color : 'rgb(' + disabledInk(surface(el)).join(', ') + ')'
    ensure(css(el).color === expected, name(el) + ' · ' + css(el).color + ' anziché ' + expected)
  }

  // Only fully disabled fields qualify here. Check blocked steps separately.
  const mutedInput = el => el.matches(':is(.input-control > input, .text-input.loruni-select > input, .select-trigger[role="combobox"], .upload-trigger, .loruni-textarea):disabled')
  // Isolate the available CSS reference. Never enable the demo or join a live radio group.
  function compare(root, labels, control) {
    if (forced) return
    const box = document.createElement('div')
    box.inert = true
    box.style.cssText = 'position:fixed;left:-200vw;top:0;visibility:hidden'
    box.dataset.surface = surface(root)
    const copy = root.cloneNode(true)
    const originals = [root, ...root.querySelectorAll('*')]
    const copies = [copy, ...copy.querySelectorAll('*')]
    for (const node of copies) {
      for (const attr of ['id', 'name', 'form', 'disabled', 'aria-disabled', 'autofocus']) node.removeAttribute(attr)
      if (node.matches('a[role=link]')) node.setAttribute('href', '#')
    }
    box.append(copy)
    document.body.append(box)
    try {
      for (const part of labels) {
        const active = rgb(css(copies[originals.indexOf(part)]).color)
        ensure(ratio(active, rgb(css(part).color)) >= 3, name(part) + ' · distinzione inferiore a 3:1')
        ensure(ratio(active, fill(part)) >= 4.5, name(part) + ' · testo attivo sotto 4,5:1')
      }
      if (control) {
        const on = copies[originals.indexOf(control)]
        if (mutedInput(control)) {
          const canvas = surface(control) === 'dark' ? [29, 29, 33] : [250, 250, 250]
          ensure(ratio(fill(control), canvas) < ratio(fill(on), canvas), 'Fondo Input troppo marcato')
          ensure(ratio(rgb(css(on).color), rgb(css(control).color)) >= 3, 'Valore Input poco distinto')
        } else ensure(ratio(fill(on), fill(control)) >= 1.25, name(control) + ' · fondi sotto 1,25:1')
        ensure(ratio(rgb(css(on).color), fill(on)) >= 4.5, name(control) + ' · valore attivo sotto 4,5:1')
      }
    } finally { box.remove() }
  }

  const blocked = ':disabled,[aria-disabled=true]:not([aria-busy=true],[data-confirmed],label)'
  const interactive = 'input,textarea,select,button,a[href],summary,[contenteditable=true],[role=link],[role=button],' +
    '[role=radio],[role=checkbox],[role=switch],[role=combobox],[role=slider],[role=option],[tabindex]:not([tabindex="-1"])'
  const code = '.example-frame > .loruni-collapse[data-size=small]:last-child'
  function checkDemo(demo, route) {
    const controls = all(demo, interactive).filter(el => !el.closest(code))
    ensure(controls.some(el => el.matches(blocked)), 'Demo senza controllo bloccato visibile')
    ensure(!demo.querySelector('[data-example=available]'), 'Copia disponibile nella demo')
    for (const el of controls) {
      if (el.matches(blocked)) continue
      // Only the two remaining choices of the partially locked three-way Switch are usable.
      const group = el.closest('.choice-switch')
      if (route === '#componenti/switch' && el.matches('input[type=radio]') && group &&
        all(group, 'input[type=radio]:disabled').length === 1 && all(group, 'input[type=radio]:enabled').length === 2) continue
      throw Error('Controllo attivo nella demo · ' + name(el))
    }
  }

  function checkAction(el) {
    const style = css(el)
    const ink = rgb(style.color)
    const variant = el.dataset.variant || 'ghost'
    const solid = ['primary', 'secondary'].includes(variant)
    if (!solid || forced) muted(el)
    for (const icon of all(el, 'svg,.button-label')) {
      ensure(css(icon).color === style.color, 'Tinta interna · ' + name(el))
    }
    if (forced) return
    ensure(style.boxShadow === 'none', 'Ombra · ' + name(el))
    if (el.matches('.control-surface')) {
      report.actions.push({ colors: { ink, fill: fill(el) }, variant, surface: surface(el), at: report.at })
      if (!solid) {
        ensure(style.backgroundColor === 'rgba(0, 0, 0, 0)', 'Fondo · ' + name(el))
        ensure(style.borderTopColor === (variant === 'outline' ? style.color : style.backgroundColor), 'Bordo · ' + name(el))
      }
    }
    compare(el.closest('.banner-face,.loruni-fieldset') || el, solid ? [] : [el], solid ? el : null)
  }

  function checkField(el) {
    const field = el.closest('.loruni-field')
    const labels = new Set(el.labels || [])
    if (field) {
      for (const label of all(field, '.field-label,.field-hint,.slider-value,.slider-scale,.textarea-count')) {
        if (label.closest('.loruni-field') === field) labels.add(label)
      }
    }
    for (const label of labels) {
      if (!visible(label)) continue
      muted(label)
      for (const part of all(label, 'label,span')) {
        if ([...part.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) muted(part)
      }
    }
    const internal = el.matches('textarea,.select-trigger,.text-input input,select')
    if (mutedInput(el)) {
      muted(el)
      for (const part of all(el, '.select-value, .upload-count, .upload-alternative, svg')) muted(part)
    }
    if (internal && !forced) {
      const ink = getComputedStyle(el, el.matches(':placeholder-shown') ? '::placeholder' : null).color
      if (mutedInput(el)) {
        const color = surface(el)
        const paper = color === 'dark' ? [37, 37, 41] : [246, 246, 246]
        ensure(rgb(ink).join() === disabledInk(color).join(), 'Tinta Input · ' + name(el))
        ensure(fill(el).join() === paper.join(), 'Fondo Input · ' + name(el))
      } else ensure(ratio(rgb(ink), fill(el)) >= 4.5, name(el) + ' · valore interno sotto 4,5:1')
    }
    if (field) compare(field, [...labels].filter(visible), internal ? el : null)
    if (!forced && el.matches('.checkbox-square input:is(:checked,:indeterminate),.radio-circle input:checked')) {
      const radio = el.type === 'radio'
      const marks = all(el.parentElement, radio ? '.radio-core' : 'svg')
      ensure(marks.length === 1 && marks[0].getBoundingClientRect().width > 0, 'Segno selezionato assente')
      const ink = radio ? fill(marks[0]) : rgb(css(marks[0]).color)
      ensure(ratio(ink, fill(el)) >= 4.5, 'Segno sotto 4,5:1 · ' + name(el))
    }
    if (forced && el.matches('.slider-axis input[type=range]')) {
      const track = el.closest('.slider-axis').querySelector('.slider-track')
      const rim = css(track)
      ensure(visible(track) && rim.outlineStyle === 'solid' && parseFloat(rim.outlineWidth) >= 1 &&
        rim.outlineColor === css(gray).color, 'Profilo della traccia in colori forzati · ' + name(el))
    }
    if (!forced && el.matches('.slider-axis input[type=range]')) {
      const axis = el.closest('.slider-axis')
      const track = axis.querySelector('.slider-track')
      const expected = surface(el) === 'dark' ? [37, 37, 41] : [246, 246, 246]
      ensure(String(fill(track)) === String(expected), 'Traccia · ' + name(el))
      const thumbs = all(track, '.slider-thumb')
      ensure(thumbs.length === axis.querySelectorAll('input[type=range]').length &&
        thumbs.every(thumb => String(fill(thumb)) === String(expected)), 'Disco Slider · ' + name(el))
      ensure(String(fill(track.querySelector('.slider-fill'))) === String(disabledInk(surface(el))),
        'Riempimento Slider · ' + name(el))
    }
    if (!forced && el.matches('.loruni-switch input')) {
      const expected = surface(el) === 'dark' ? [87, 87, 90] : [169, 169, 171]
      ensure(String(fill(el)) === String(expected), 'Traccia · ' + name(el))
      const thumbs = all(el.parentElement, '.switch-thumb')
      ensure(thumbs.length > 0 && thumbs.every(thumb => ratio(fill(thumb), fill(el)) >= 4.5),
        'Cursore sotto 4,5:1 · ' + name(el))
    }
  }

  // Exercise the DOM activation path as well as native focus. Real pointer sequences
  // and interrupted gestures remain covered separately by check-disabled-pointer.
  async function checkActivation(root) {
    const controls = all(root, blocked).filter(el => el.matches(interactive))
    if (!controls.length) return
    const state = () => JSON.stringify([location.href, document.querySelectorAll('dialog[open],:popover-open').length,
      controls.map(el => [el.isConnected, el.matches(blocked), el.value, el.checked, el.indeterminate, el.innerText,
        el.ariaChecked, el.ariaExpanded, el.ariaPressed, el.ariaSelected])])
    const before = state()
    const changed = event => fail('Evento ' + event.type + ' · ' + name(event.target))
    const events = ['input', 'change', 'submit']
    for (const type of events) root.addEventListener(type, changed, true)
    try {
      for (const el of controls) {
        if (el.matches('[aria-disabled=true]:not(:disabled)')) {
          for (const key of ['Enter', ' ']) {
            for (const type of ['keydown', 'keyup']) {
              el.dispatchEvent(new KeyboardEvent(type, { key, bubbles: true, cancelable: true }))
            }
            ensure(state() === before, 'Risposta alla tastiera · ' + name(el))
          }
        }
        el.click()
        ensure(state() === before, 'Risposta al clic · ' + name(el))
      }
      await new Promise(resolve => setTimeout(resolve, 0))
      ensure(state() === before, 'Stato cambiato dopo il gesto')
    } finally {
      for (const type of events) root.removeEventListener(type, changed, true)
    }
  }

  // Discover fixed text even if a future component uses a different class. A completion
  // can be accepted by the user. Buttons, icons and editable values own their state.
  function checkFixedText(root) {
    for (const input of all(root, '.text-input > input')) {
      const editor = input.parentElement
      for (const part of [editor, ...all(editor, '*')]) {
        if (editor.contains(part.closest('button,a,svg,.combobox-completion,[popover]')) ||
          ![...part.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue
        const label = name(part)
        const style = css(part)
        if (part.matches('.select-info[role=status]')) {
          ensure(style.clipPath === 'inset(50%)' && style.pointerEvents === 'none' &&
            input.ariaDescribedByElements.includes(part) && !part.closest('[aria-hidden=true]'),
            'Annuncio accessibile della selezione · ' + label)
          continue
        }
        ensure(!part.isContentEditable && part.tabIndex < 0 && style.pointerEvents === 'auto' &&
          style.cursor.endsWith('not-allowed') && style.opacity === '1', 'Testo fisso interattivo · ' + label)
        if (forced || (input.matches(':disabled') && mutedInput(input))) {
          muted(part)
        } else if (input.matches(':disabled')) {
          ensure(style.color === css(input).color, 'Testo fisso in Disabled · ' + label)
        } else {
          const ink = rgb(style.color)
          ensure(String(ink) === String(fixedInk(surface(input))), 'Tinta testo fisso · ' + label + ' · ' + ink)
          const minimum = fixedContrast(surface(input))
          ensure(ratio(ink, fill(input)) >= minimum, 'Testo fisso sotto ' + minimum + ':1 · ' + label)
          ensure(String(rgb(css(input).color)) !== String(ink), 'Valore indistinguibile · ' + label)
        }
      }
    }
  }

  function checkPlaceholders(root) {
    for (const field of all(root, 'input:placeholder-shown, textarea:placeholder-shown, .select-trigger')) {
      const select = field.matches('.select-trigger')
      const value = select ? field.querySelector('.select-value') : field
      if (!value || (!select && !field.placeholder.trim())) continue
      const hint = !select || (value.hasAttribute('data-placeholder') && !field.matches('[aria-busy=true]'))
      const available = !field.matches(':disabled,[aria-disabled=true]')
      const style = select ? css(value) : getComputedStyle(field, '::placeholder')
      const example = hint && available
      ensure(style.fontStyle === (example ? 'italic' : 'normal'), 'Grafia del campo · ' + name(field))
      if (!example || forced) continue
      const ink = rgb(style.color)
      const expected = surface(field) === 'dark' ? [189, 189, 190] : [105, 105, 107]
      ensure(String(ink) === String(expected) && style.opacity === '1', 'Tinta segnaposto · ' + name(field))
      ensure(ratio(ink, fill(field)) >= 4.5, 'Segnaposto sotto 4,5:1 · ' + name(field))
    }
  }

  function inspect(root) {
    checkPlaceholders(root)
    checkFixedText(root)
    const controls = all(root, blocked)
    for (const el of controls) {
      for (let part = el; part && part !== root; part = part.parentElement) {
        ensure(css(part).opacity === '1' && css(part).filter === 'none', 'Opacità o filtro · ' + name(el))
      }
      ensure(!el.matches('a[href],a[tabindex],a[accesskey]'), 'Link ancora azionabile · ' + name(el))
      if (el.matches(':disabled:not(fieldset),a')) {
        el.focus({ preventScroll: true })
        ensure(!el.matches(':focus'), 'Focus · ' + name(el))
      }
      if (el.matches('.control-surface,.loruni-link,.navigation-link,.collapse-trigger')) checkAction(el)
      else if (el.matches('.number-step:disabled') && el.closest('.number-row')?.querySelector('input:enabled')) {
        const row = el.closest('.number-row')
        const other = row.querySelector('.number-step:enabled')
        const input = row.querySelector('input')
        if (other) ensure(input.matches(':read-write') && visible(other), 'Direzione disponibile · ' + name(el))
        else {
          ensure(all(row, '.number-step:disabled').length === 2, 'Passi bloccati · ' + name(el))
          compare(el.closest('.loruni-field'), [el, el.querySelector('svg')])
        }
        muted(el)
        muted(el.querySelector('svg'))
        if (!forced) {
          if (other) {
            const ink = rgb(css(other.querySelector('svg')).color)
            ensure(ratio(ink, rgb(css(el).color)) >= 3, 'Distinzione del passo · ' + name(el))
            ensure(ratio(ink, fill(input)) >= 4.5, 'Passo disponibile · ' + name(other))
          } else ensure(ratio(rgb(css(input).color), fill(input)) >= 4.5, 'Valore del campo · ' + name(input))
          const indicator = el.querySelector('.elastic-indicator')
          if (el.parentElement === row) {
            const paper = surface(el) === 'dark' ? [37, 37, 41] : [246, 246, 246]
            ensure(String(fill(indicator)) === String(paper), 'Fondo del passo · ' + name(el))
          } else ensure([el, indicator].every(part => css(part).backgroundColor === 'rgba(0, 0, 0, 0)'),
            'Passo interno trasparente · ' + name(el))
        }
      } else if (el.matches('fieldset')) {
        const labels = all(el, ':scope > legend,.fieldset-description,.fieldset-note')
        labels.forEach(muted)
        compare(el, labels)
      } else if (el.matches('.choice-switch input')) {
        const icon = el.parentElement.querySelector('svg')
        ensure(visible(icon), 'Icona Switch assente')
        muted(icon)
      } else if (el.matches('input,textarea,select,.select-trigger')) checkField(el)
      else if (el.matches('.action-button') && el.closest('.loruni-field')) {
        if (!forced) {
          const field = el.closest('.text-input')?.querySelector(':scope > input:disabled')
            ?? el.closest('.number-row')?.querySelector('.number-editor > input:disabled')
          if (field && mutedInput(field)) {
            muted(el)
            all(el, 'svg').forEach(muted)
          } else ensure(ratio(rgb(css(el).color), fill(el)) >= 4.5, 'Comando interno · ' + name(el))
        }
      } else {
        // A new transparent action still has to meet the global palette.
        muted(el)
        compare(el, [el])
      }
    }
    for (const row of all(root, '.video-controls:has(input:disabled)')) {
      const time = row.querySelector('.video-time')
      ensure(visible(time) && surface(row) === document.documentElement.dataset.surface &&
        surface(row.querySelector('input:disabled')) === surface(row), 'Video · superficie o tempo')
      muted(time)
      compare(row, [time])
    }
    const current = all(root, '.breadcrumbs [aria-current=page]')
    for (const crumb of current) {
      ensure(crumb.tabIndex < 0 && !crumb.closest('a,button'), 'Breadcrumbs · voce corrente azionabile')
      muted(crumb)
      all(crumb, 'svg,span').forEach(muted)
      const active = crumb.closest('.breadcrumbs').querySelector('a[href]')
      if (active && !forced) {
        const ink = rgb(css(active).color)
        ensure(ratio(ink, rgb(css(crumb).color)) >= 3 && ratio(ink, fill(active)) >= 4.5, 'Breadcrumbs · contrasto')
      }
    }
    return controls.length + current.length
  }

  const catalog = 'article .index-group'
  function entries(index) {
    return all(index, '.index-group a[href^="#componenti/"]').map(a => [a.hash, a.innerText.trim()])
  }
  function sections(article) {
    return [...article.querySelectorAll('.component-example,.disabled-comparison')].filter(section => {
      const h2 = section.querySelector('h2')
      return section.matches('.disabled-comparison') || h2.id.endsWith('/disabled') || /\b(disabilitat[oaie]|disabled)\b/i.test(h2.textContent)
    })
  }
  async function visit(route, title, theme) {
    report.at = route + ' · ' + theme
    location.hash = route
    const heading = await wait('article:not(:has(.index-group)) h1')
    const article = heading.closest('article')
    await document.fonts.ready
    ensure(visible(heading) && heading.innerText.trim() === title && location.hash === route, 'Scheda errata · ' + title)
    ensure(document.documentElement.dataset.surface === theme, 'Tema errato')
    const demos = sections(article)
    let controls = inspect(article)
    await checkActivation(article)
    for (const demo of demos) {
      ensure(visible(demo), 'Demo Disabled nascosta')
      if (demo.getAttribute('aria-labelledby') === 'componenti/modal/disabilitate') {
        const open = all(demo, interactive).filter(el => !el.closest(code))
        ensure(open.length === 1 && open[0].matches('button[aria-haspopup=dialog]'), 'Apertura Modal')
        open[0].click()
        const dialog = await wait('dialog[open]')
        ensure(dialog.id === open[0].getAttribute('aria-controls') && all(dialog, '.modal-actions button:disabled').length === 1,
          'Azione bloccata nella Modal assente')
        controls += inspect(dialog)
        await checkActivation(dialog)
        dialog.close()
      } else checkDemo(demo, route)
    }
    ensure(document.documentElement.scrollWidth <= innerWidth, 'Overflow orizzontale')
    report.rows.push({ route, theme, demos: demos.length, controls })
    report.interactions.push(await inspectInteractions(article, route, theme, {
      all, blocked, checkActivation, css, ensure, fill, forced, inspect, muted, name, ratio, rgb, visible,
    }))
    location.hash = '#componenti'
    await wait(catalog)
  }

  // A new route must be discovered and fail for each regression independently.
  function proveDiscovery() {
    const sample = document.createElement('div')
    sample.innerHTML = '<div class="index-group"><a href="#componenti/sonda-futura">Futura</a></div>' +
      '<section class="component-example"><h2>Disabilitato</h2><div class="example-frame">' +
      '<label>Voce<input disabled></label></div></section>'
    document.body.append(sample)
    try {
      const [[route]] = entries(sample)
      ensure(route === '#componenti/sonda-futura', 'Nuova scheda non rilevata')
      const [demo] = sections(sample)
      const input = demo.querySelector('input')
      const reject = (run, reason) => {
        try { run() } catch (error) {
          if (error.message.includes(reason)) return
          throw error
        }
        throw Error('Sonda negativa non rilevata · ' + reason)
      }
      checkDemo(demo, route)
      input.disabled = false
      reject(() => checkDemo(demo, route), 'senza controllo bloccato')
      input.disabled = true
      demo.append(document.createElement('button'))
      reject(() => checkDemo(demo, route), 'Controllo attivo')
      input.parentElement.style.cssText = 'forced-color-adjust:none;color:red'
      reject(() => inspect(demo), 'anziché')
    } finally { sample.remove() }
  }

  try {
    await wait(catalog)
    document.body.append(gray)
    proveDiscovery()
    for (const theme of ['light', 'dark']) {
      const radio = document.querySelector('header input[type=radio][value=' + theme + ']')
      if (!radio.checked) radio.click()
      await wait('html[data-surface=' + theme + ']')
      ensure(radio.checked, 'Scelta del tema · ' + theme)
      for (const [route, title] of entries(document.querySelector('article'))) await visit(route, title, theme)
    }
    report.complete = true
    save()
  } catch (error) { fail(error.stack || String(error)) }
}
