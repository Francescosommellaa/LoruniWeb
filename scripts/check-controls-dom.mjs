// Exercise production bundles with the system Chrome. Only the local preview serves the probe.
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { promisify } from 'node:util'
import { preview } from 'vite'

const chrome = process.env.CHROME_BIN || ({
  win32: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
})[process.platform] || 'google-chrome'

async function inspect() {
  const parent = 'a,button,summary,[role=button],[role=link]'
  const child = parent + ',input,select,textarea,details,label,iframe,[controls],[tabindex],[contenteditable],[role=switch],[role=checkbox],[role=menuitem]'
  const disabled = 'a:is(.loruni-link,.navigation-link)[role=link][aria-disabled=true]' +
    ':not([href],[disabled],[tabindex],[accesskey],[autofocus],[contenteditable],[draggable],[target],[rel],[ping],[download],[aria-current],[data-sample],[data-wave])'
  const selectPage = ['#componenti/banner', '#componenti/breadcrumbs'].includes(location.hash)
  const selectTrigger = 'button.select-trigger[role=combobox][aria-haspopup=listbox][aria-controls]'
  const invalid = [
    ':is(' + parent + ') :is(' + child + ')', 'button[href]', selectPage ? 'button[role]:not(' + selectTrigger + ')' : 'button[role]',
    'a:not([href],' + disabled + ')', 'a:is([role],[aria-disabled]):not(' + disabled + ')',
    '.loruni-button:not(button)', '.loruni-button[aria-current]', '.loruni-link:not(a)',
    '.loruni-link[aria-current]', '.navigation-link:not(a)', '.navigation-link.loruni-link',
    'a:is([disabled],[aria-busy],[aria-pressed],[data-confirmed],[data-visited])',
    '.navigation-link[data-sample=visited]', '.navigation-link:not(.bar-scroll,#bar .bar-link,.footer-links a,.banner-actions a,.preview-scene a) .scia',
    '.navigation-link[aria-current]:not(#bar-nav a,.legal-toc a,header nav a,.reader nav a,#destinations a,.navigation-preview nav a,.navigation-horizontal nav a)',
  ].join(',')
  const sample = document.createElement('button')
  sample.innerHTML = '<span><input></span>'
  const require = (ok, message) => { if (!ok) throw Error(message) }
  const count = (selector, n) => require(document.querySelectorAll(selector).length === n, selector)
  const code = '.component-example .example-frame > .loruni-collapse[data-size=small]:last-child'
  const closedCode = code + ' > .collapse-item:only-child > button.collapse-trigger[aria-expanded=false] + .collapse-panel[inert][aria-hidden=true]'
  try {
    require(sample.querySelector(invalid), 'sonda negativa annidamento')
    for (const extra of ['href="/x"', 'tabindex="0"', 'target="_blank"', 'aria-current="page"', 'disabled']) {
      const probe = document.createElement('div')
      probe.innerHTML = '<a class="loruni-link" role="link" aria-disabled="true" ' + extra + '>Prova</a>'
      require(probe.querySelector(invalid), 'sonda Disabled ' + extra)
    }
    if (selectPage) {
      count(selectTrigger, 2)
      for (const trigger of document.querySelectorAll(selectTrigger)) {
        const list = document.getElementById(trigger.getAttribute('aria-controls'))
        require(list?.matches('[role=listbox]') && trigger.popoverTargetElement === list, 'Select senza lista associata')
      }
    }
    const violation = document.querySelector(invalid)
    require(!violation, violation?.outerHTML.slice(0, 100))
    require(document.querySelector('main a[href]'), 'pagina vuota')
    for (const a of document.links) {
      const href = a.getAttribute('href').trim()
      require(href && href !== '#' && ['http:', 'https:', 'mailto:', 'tel:'].includes(a.protocol), 'href')
      if (a.matches('.loruni-link') && a.origin === location.origin) {
        require(a.matches('p .loruni-link[data-inline]'), 'Link interno fuori testo')
      }
      if (a.querySelector('.lucide-arrow-up-right')) require(a.target === '_blank', 'Freccia diagonale senza nuova scheda')
      if (a.target === '_blank') require(a.relList.contains('noopener') && !a.relList.contains('opener'), 'rel')
    }
    if (document.querySelector('.site-footer')) count('.footer-links a.navigation-link .scia[data-underlined]', 2)

    if (location.hash === '#componenti/button') {
      count('article :is(.button-size-reference, .components-link, a[href="#componenti"], a[href^="#fondamenti"])', 0)
      count('header nav a.navigation-link[href="#componenti"][aria-current=page]', 1)
      count('.component-pages a.navigation-link[rel=next][href="#componenti/link"]', 1)
      count('article :is(.button-lab, .button-settings, select, [role=combobox])', 0)
      count('article .radio-group .loruni-radio input[type=radio]', 0)
      count('article ' + closedCode + ' .studio-code pre code[data-language=tsx]', 8)
      count('article .component-example pre code[data-language=css]', 0)
      count('.button-disabled-sizes, .button-disabled [data-example=disabled] > span, .button-disabled svg, .button-disabled .button-glyph', 0)
      count('.button-states', 0)
      count('.button-disabled [data-example=disabled] button:disabled', 4)
      count('.button-types button:enabled', 4)
      count('.button-sizes button:enabled', 3)
      count('.button-types h3, .button-types div > span, .button-sizes div > span, .button-sizes > span', 0)
      count('.button-prefix-suffix button', 6)
      count('.button-load, .button-load-icon, .button-sizes button:disabled, .button-types button:disabled', 0)
      count('.button-loading button', 6)
      count('.button-loading :is(h2,h3,h4,[role=heading])', 0)
      require(!/Con testo|Solo icona/.test(document.querySelector('.button-loading').innerText), 'didascalie Caricamento')
      for (const variant of ['primary', 'secondary', 'outline', 'ghost']) {
        count('.button-types [data-variant=' + variant + '][data-size=medium]', 1)
        count('.button-disabled [data-variant=' + variant + ']:disabled', 1)
      }
      for (const size of ['small', 'medium', 'large']) {
        count('.button-loading-icon [data-variant=primary][data-size=' + size + '][data-icon-only] .button-shaker', 1)
        count('.button-loading-text [data-variant=primary][data-size=' + size + '] .button-shaker', 1)
      }
      count('.button-loading-text button[aria-busy=true][aria-disabled=true]', 3)
    }
    if (location.hash === '#componenti/cursor') {
      count('.preview-scene a[data-card][href="#aurora"]:not([target]) .lucide-arrow-right', 1)
      count('.preview-scene a.navigation-link .scia[data-underlined]', 1)
      count('.preview-scene a.navigation-link[data-card] .scia:not([data-underlined])', 1)
    }
    for (const menu of document.querySelectorAll('nav')) require(menu.querySelectorAll('[aria-current]').length <= 1, 'Current duplicato')
    if (location.hash === '#cocktail' || location.hash === '#inizio') {
      count('#bar-nav a[href="#contatti"]:not([target]) .lucide-arrow-down', 1)
      count('a.bar-link[href^="mailto:"]:not([target]) .lucide-mail', 1)
      count('.bar-scroll.navigation-link[href="#bar"] .scia:not([data-underlined])', 1)
      count('#bar .bar-link.navigation-link[href="#cocktail"] .scia[data-underlined]', 1)
      for (const link of document.querySelectorAll('.bar-scroll, #bar .bar-link')) {
        require(getComputedStyle(link).touchAction === 'auto', 'touch-action Scia')
      }
      count('.bar-cta.navigation-link[href="#cocktail"] canvas', 1)
      count('#bar-nav [aria-current=page]', location.hash === '#cocktail' ? 1 : 0)
      count('.bar-toggle[aria-expanded=false]', 1)
      document.querySelector('.bar-toggle').click()
      queueMicrotask(() => {
        if (!document.querySelector('.bar-toggle[aria-expanded=true]')) document.body.dataset.controls = 'menu non aperto'
      })
    } else if (location.pathname.includes('policy')) {
      const missing = location.pathname === '/cookie-policy' && location.hash === '#titolare'
      count('.legal-toc a[aria-current=page]', missing ? 0 : 1)
      if (!missing) count('.legal-toc a[aria-current=page][href="' + location.hash + '"]', 1)
      count('.legal-body button.legal-preferences', 1)
    } else {
      count('header nav a[aria-current=page]', 1)
      count('header [role=radiogroup][aria-label="Tema"]', 1)
      count('header [role=radiogroup] input[type=radio]', 3)
      count('header [role=radiogroup] input[type=radio]:checked', 1)
      count('main article h1', 1)
      if (['#componenti/link', '#componenti/navigation-link', '#componenti/button'].includes(location.hash)) {
        const article = document.querySelector('article').innerText
        const keyboard = location.hash === '#componenti/button'
          ? article.includes('Tab salta il pulsante') && article.includes('Verifica il focus con Tab')
          : article.includes('Tab salta') && article.includes('Invio')
        require(keyboard && !article.includes('Solo qui puoi mostrare Disabled'), 'guida Disabled')
        const visible = h => h.offsetHeight > 0 && h.checkVisibility({ opacityProperty: true, visibilityProperty: true })
        const heading = [...document.querySelectorAll('article section > h2')].find(h =>
          h.innerText === 'Buone pratiche' && visible(h))
        require(heading, 'Buone pratiche assente')
        require(!/Quale controllo usare|Varianti e stati|Scambia/.test(article), 'esempi ridondanti')
        require(heading.parentElement.querySelector('dl').offsetHeight > 0, 'regole assenti')
      }
      if (location.hash === '#componenti/navigation-link') {
        count('.navigation-preview nav [aria-current=page]', 1)
        count('.navigation-horizontal nav a[aria-current=page][href="#orari"]', 1)
        count('.navigation-link-guide ' + closedCode, 9)
        count('.navigation-link-guide :is([data-sample], .components-link, .scia, .disabled-pair)', 0)
        count('.navigation-directions a.navigation-link[data-variant=ghost]', 2)
      }
      if (location.hash === '#componenti/link') {
        count('.link-guide ' + closedCode, 5)
        count('.link-guide :is([data-sample], .components-link, [href^="#fondamenti"], input)', 0)
      }
      for (const [slug, n] of [['link', 2], ['navigation-link', 3], ['banner', 2]]) {
        if (location.hash !== '#componenti/' + slug) continue
        if (slug === 'banner') {
          // The available link belongs to the interactive preview above Disabled.
          document.querySelectorAll('.banner-fields .select-trigger')[1].click()
          await new Promise(resolve => setTimeout(resolve, 0))
          const action = [...document.querySelectorAll('.banner-fields [role=option]')]
            .find(option => option.textContent.trim() === 'NavigationLink')
          require(action, 'Azione NavigationLink assente')
          action.click()
          await new Promise(resolve => setTimeout(resolve, 0))
        }
        const surfaces = document.documentElement.dataset.surface === 'dark' ? ['dark', 'light'] : ['light', 'dark']
        for (const surface of surfaces) {
          const toggle = document.querySelector('header input[type=radio][value=' + surface + ']')
          // Pinning the current system color changes the radio immediately, without a palette transition.
          const changing = document.documentElement.dataset.surface !== surface
          if (!toggle.checked) toggle.click()
          if (changing) await new Promise(resolve => setTimeout(resolve, 750))
          require(toggle.checked && document.documentElement.dataset.surface === surface, surface)
          if (slug === 'banner') {
            const stroke = ' .scia[data-underlined]'
            count('.banner-actions a.navigation-link' + stroke, n)
            count('.banner-preview .banner-actions a.navigation-link[href="#programma"]' + stroke, 1)
            const example = '.disabled-pair[data-surface=' + surface + ']'
            count(example + ' [data-example=available]', 0)
            count(example + ' .banner-actions a.navigation-link[aria-disabled=true]:not([href])' + stroke, 1)
            continue
          }
          if (slug === 'link') {
            count('.link-disabled ' + disabled, n)
            count('.link-disabled :is(svg, [data-inline])', 0)
            count('.link-disabled .scia[data-underlined]', 1)
            count('.link-guide .component-example a.loruni-link[href]', 6)
            continue
          }
          count('.navigation-disabled ' + disabled, n)
          count('.navigation-disabled svg, .navigation-surfaces svg', 0)
          for (const variant of ['primary', 'secondary', 'ghost']) {
            count('.navigation-disabled ' + disabled + '[data-variant=' + variant + ']', 1)
            count('.navigation-surfaces a[href][data-variant=' + variant + ']', 1)
          }
        }
      }
      if (location.hash === '#componenti/button') count('.button-loading-icon button[aria-busy=true][aria-disabled=true]', 3)
    }
    document.body.dataset.controls = 'ok'
  } catch (error) {
    document.body.dataset.controls = error.message
  }
}

async function verify(root, routes) {
  const dir = root === '.' ? 'dist' : 'dist-studio'
  const server = await preview({
    root, logLevel: 'error', preview: { host: '127.0.0.1', port: 4293, strictPort: true },
    plugins: [{
      name: 'local-control-probe',
      configurePreviewServer(server) {
        server.middlewares.use((req, res, next) => {
          if (req.url === '/probe.js') {
            res.writeHead(200, { 'Content-Type': 'text/javascript' }).end('setTimeout(' + inspect.toString() + ', 1000)')
            return
          }
          if (!['/', '/privacy-policy', '/cookie-policy'].includes(req.url)) return next()
          const page = req.url === '/' ? '/index' : req.url
          const html = readFileSync(dir + page + '.html', 'utf8')
          res.writeHead(200, { 'Content-Type': 'text/html' }).end(html.replace('</body>', '<script type="module" src="/probe.js"></script></body>'))
        })
      },
    }],
  })
  try {
    for (const route of routes) {
      const { stdout } = await promisify(execFile)(chrome, ['--headless', '--disable-background-networking',
        '--window-size=390,844', '--virtual-time-budget=2000', '--dump-dom', 'http://127.0.0.1:4293/' + route],
      { timeout: 30000, maxBuffer: 8 * 1024 * 1024, windowsHide: true })
      const result = /<body[^>]* data-controls="([^"]*)"/.exec(stdout)?.[1]
      assert.equal(result, 'ok', route + ' ' + (result || 'sonda DOM non eseguita'))
      console.log('DOM', route, 'OK')
    }
  } finally {
    await server.close()
  }
}

await verify('.', ['#cocktail', '#inizio', 'privacy-policy#titolare', 'cookie-policy#titolare', 'cookie-policy#gestore'])
await verify('studio', ['#componenti/button', '#componenti/link', '#componenti/navigation-link', '#fondamenti/movimento', '#componenti/cursor', '#componenti/breadcrumbs', '#componenti/banner'])
