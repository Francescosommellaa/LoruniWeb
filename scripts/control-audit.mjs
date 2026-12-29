import { posix } from 'node:path'
import { parseSync } from 'vite'
import { incompatible, validDestination } from '../src/components/control-contract.ts'

const controls = new Set(['Button', 'Link', 'NavigationLink', 'ButtonAnchor', 'a', 'button', 'summary', 'DatePicker', 'TimePicker',
  'input', 'textarea', 'select', 'TextInput', 'Textarea', 'Select', 'Combobox', 'MultiSelect', 'Checkbox',
  'RadioButton', 'RadioGroup', 'Switch', 'Slider', 'RangeSlider', 'FileUpload', 'details', 'label', 'iframe'])
const roles = /^(button|link|checkbox|radio|switch|textbox|searchbox|combobox|listbox|option|menuitem\w*|tab|slider|spinbutton|treeitem)$/
const children = node => Object.values(node).flat().filter(item => item?.type && typeof item.type === 'string')
const callable = node => ['FunctionDeclaration', 'FunctionExpression', 'ArrowFunctionExpression'].includes(node.type)
const nameOf = key => key?.name ?? key?.value

// Keep lexical bindings separate. Follow project imports, never execute a module or an event handler.
export function audit(files) {
  const modules = new Map()
  const scope = new WeakMap()
  const owner = new WeakMap()
  const issues = new Set()
  for (const [file, source] of Object.entries(files)) {
    const { program, errors } = parseSync(file, source)
    if (errors.length) throw Error(file + ': ' + errors[0].message)
    const global = Object.create(null)
    modules.set(file.replace(/\.tsx?$/, ''), global)
    function index(node, env, parent) {
      owner.set(node, parent)
      if (node.type === 'FunctionDeclaration' && node.id) env[node.id.name] = node
      if (callable(node) || node.type === 'BlockStatement') env = Object.create(env)
      if (node.type === 'VariableDeclarator' && node.id.type === 'Identifier') env[node.id.name] = node.init
      if (node.type === 'ImportDeclaration') for (const spec of node.specifiers) {
        const path = posix.join(posix.dirname(file), node.source.value).replace(/\.tsx?$/, '')
        const name = spec.imported?.name ?? spec.local.name
        env[spec.local.name] = { type: 'Import', name, path }
      }
      scope.set(node, env)
      for (const child of children(node)) index(child, env, node)
    }
    index(program, global)
    global.program = program
  }

  function binding(node) {
    const ref = scope.get(node)?.[node.name]
    if (ref?.type !== 'Import' || controls.has(ref.name)) return ref
    return modules.get(ref.path)?.[ref.name] ?? ref
  }

  function returns(node) {
    if (!node || callable(node)) return []
    if (node.type === 'ReturnStatement') return [node.argument]
    return children(node).flatMap(returns)
  }

  // Resolve only finite alternatives. Unknown values stay unknown until render.
  function values(node, seen = new Set()) {
    if (!node || seen.has(node)) return []
    const next = child => values(child, new Set(seen).add(node))
    switch (node.type) {
      case 'TSAsExpression': case 'TSSatisfiesExpression': case 'JSXExpressionContainer':
      case 'ParenthesizedExpression': case 'TSNonNullExpression': return next(node.expression)
      case 'ConditionalExpression': return [...next(node.consequent), ...next(node.alternate)]
      case 'LogicalExpression': return [...next(node.left), ...next(node.right)]
      case 'JSXIdentifier': case 'Identifier': {
        if (node.name === 'undefined') return [{ type: 'Literal', value: undefined }]
        if (controls.has(node.name)) break
        const ref = binding(node)
        if (ref) return next(ref)
        break
      }
      case 'MemberExpression': case 'JSXMemberExpression': {
        const key = nameOf(node.property)
        const found = next(node.object).flatMap(obj => obj.type === 'ObjectExpression'
          ? obj.properties.filter(p => nameOf(p.key) === key).flatMap(p => next(p.value)) : [])
        return found.length ? found : [node.property]
      }
      case 'CallExpression':
        return next(node.callee).filter(callable).flatMap(fn =>
          (fn.body.type === 'BlockStatement' ? returns(fn.body) : [fn.body]).flatMap(next))
      case 'TemplateLiteral':
        if (!node.expressions.length) return [{ type: 'Literal', value: node.quasis[0].value.cooked }]
        break
      case 'BinaryExpression':
        if (node.operator === '+') return next(node.left).flatMap(a => next(node.right)
          .filter(b => typeof a.value === 'string' && typeof b.value === 'string')
          .map(b => ({ type: 'Literal', value: a.value + b.value })))
    }
    return [node]
  }

  function propsOf(attributes, seen = new Set()) {
    return attributes.flatMap(attr => {
      if (seen.has(attr)) return []
      seen.add(attr)
      if (attr.argument) return values(attr.argument).flatMap(obj => propsOf(obj.properties ?? [], seen))
      const names = attr.computed ? values(attr.key).map(nameOf) : [nameOf(attr.name ?? attr.key)]
      return names.map(key => [key, attr.value])
    })
  }

  function menuContext(node) {
    for (let ancestor = owner.get(node); ancestor; ancestor = owner.get(ancestor)) {
      if (ancestor.type !== 'JSXElement') continue
      const { name, attributes } = ancestor.openingElement
      if (name.name === 'nav' || attributes.some(attr =>
        attr.name?.name === 'id' && attr.value?.value === 'destinations' ||
        attr.name?.name === 'className' && attr.value?.value === 'navigation-states')) return true
    }
    return false
  }

  // A local wrapper may forward its children into an interactive root.
  function rootControl(component, seen = new Set()) {
    if (!callable(component) || seen.has(component)) return
    seen.add(component)
    const body = component.body
    for (const result of body.type === 'BlockStatement' ? returns(body) : [body]) {
      for (const output of values(result)) {
        if (output.type !== 'JSXElement') continue
        for (const root of values(output.openingElement.name)) {
          const tag = root.id?.name ?? nameOf(root)
          if (['button', 'Button', 'Link', 'NavigationLink', 'a', 'summary'].includes(tag)) return tag
          const nested = rootControl(root, seen)
          if (nested) return nested
        }
      }
    }
  }

  function navigates(node, seen = new Set()) {
    if (!node || seen.has(node)) return false
    seen.add(node)
    if (node.type === 'Identifier') {
      if (node.name === 'navigate' && !binding(node)) return true
      return navigates(binding(node), seen)
    }
    const location = n => n?.name === 'location' || nameOf(n?.property) === 'location'
    if (node.type === 'AssignmentExpression' && (location(node.left) || location(node.left.object))) return true
    if (node.type === 'MemberExpression' && (
      ['pushState', 'replaceState'].includes(nameOf(node.property)) ||
      location(node.object) && ['assign', 'replace'].includes(nameOf(node.property)) ||
      ['window', 'globalThis'].includes(node.object.name) && nameOf(node.property) === 'open' ||
      ['router', 'history'].includes(node.object.name) && ['push', 'replace'].includes(nameOf(node.property))
    )) return true
    return children(node).some(child => navigates(child, seen))
  }

  for (const [file, source] of Object.entries(files)) {
    const root = modules.get(file.replace(/\.tsx?$/, '')).program
    function inspect(node, parent, seen = new Set()) {
      if (!node || seen.has(node)) return
      if (parent) seen.add(node)
      const descend = child => inspect(child, parent, seen)
      if (parent && ['Identifier', 'JSXIdentifier', 'CallExpression', 'MemberExpression'].includes(node.type)) {
        for (const value of values(node)) if (value !== node) descend(value)
        if (node.type !== 'CallExpression') return
        for (const arg of node.arguments) descend(arg)
        return
      }
      if (parent && callable(node)) {
        const output = node.body.type === 'BlockStatement' ? returns(node.body) : [node.body]
        for (const child of output) descend(child)
        return
      }
      if (node.type !== 'JSXElement') {
        for (const child of children(node)) descend(child)
        return
      }
      const { name, attributes, start } = node.openingElement
      const props = propsOf(attributes)
      const report = message => issues.add(file + ':' + source.slice(0, start).split('\n').length + ' ' + message)
      const tags = values(name)
      for (const component of tags) {
        const tag = rootControl(component) ?? component.id?.name ?? nameOf(component)
        const button = tag === 'button' || tag === 'Button'
        const anchor = ['a', 'Link', 'NavigationLink'].includes(tag)
        const kind = button ? 'Button' : tag === 'NavigationLink' ? tag : 'Link'
        const literal = key => props.filter(([k]) => k === key).flatMap(([, v]) => values(v).map(x => x.value))
        const role = literal('role').some(v => roles.test(v))
        const interactive = controls.has(tag) || role || props.some(([key]) =>
          ['tabIndex', 'contentEditable', 'controls', 'onClick', 'onKeyDown', 'onPointerDown'].includes(key))
        if (parent && interactive) report(parent + ' contiene ' + tag)
        if (tag === 'ButtonAnchor') report('ButtonAnchor ritirato')
        if (parent && !interactive && callable(component)) descend(component)
        if (!anchor && !button && tag !== 'summary' && (!role || literal('role').includes('listbox'))) continue
        if (!parent) seen = new Set()
        const unknownSpread = attributes.some(a => a.type === 'JSXSpreadAttribute' &&
          !values(a.argument).some(v => v.type === 'ObjectExpression'))
        if (anchor && !callable(component) && !props.some(([k]) => k === 'href') && !unknownSpread) report('href assente')
        if (tag === 'NavigationLink') {
          if (props.some(([k]) => k === 'matchLocation' || k === 'aria-current') && !menuContext(node)) report('Current fuori menu')
          if (props.some(([k]) => k === 'scia')) {
            const home = file === 'src/Home.tsx' && literal('className').some(c => c === 'bar-scroll' || c === 'bar-link')
            const example = file === 'studio/NavigationLinkPage.tsx' && node.children.length === 1 && (
              literal('scia').includes('plain') && node.children[0].value === 'Scorri' ||
              literal('scia').includes('underlined') && node.children[0].value === 'Scegli il tuo gusto')
            const underlined = literal('scia').includes('underlined')
            const reference = underlined && (file === 'src/components/SiteFooter.tsx' ||
              file === 'src/components/Banner.tsx' ||
              file === 'studio/ButtonPage.tsx' && literal('href').includes('#fondamenti/dimensioni'))
            const cursor = file === 'studio/CursorPreviews.tsx' && (underlined && literal('href').includes('#componenti/link') ||
              literal('scia').includes('plain') && literal('href').includes('#componenti/button'))
            if (!home && !example && !reference && !cursor) report('Scia fuori deroga')
          }
        }
        for (const [key, value] of props) {
          if (!key) continue
          const constants = values(value).filter(n => n.type === 'Literal').map(n => n.value)
          if (tag === 'a' && key === 'disabled') report('disabled non valido su a')
          if (anchor && key === 'href' && (!value || constants.some(v => !validDestination(v)))) report('href non valido')
          if (button && /^on/.test(key) && navigates(value)) report('navigazione simulata')
          // Native roots implement the public contract and own their computed DOM states.
          if (tag === 'button' && file === 'src/components/Button.tsx' &&
            ['aria-busy', 'data-confirmed', 'data-wave'].includes(key)) continue
          if (tag === 'a' && ['src/components/Link.tsx', 'src/components/NavigationLink.tsx'].includes(file) &&
            (key === 'role' && value?.value === 'link' || key === 'aria-disabled' && value?.value === true ||
              key === 'onMouseDownCapture' && value?.name === 'preventAutoscroll') &&
            !attributes.some(a => a.name?.name === key)) continue
          if (tag === 'a' && file === 'src/components/NavigationLink.tsx' && key === 'aria-current') continue
          if (tag === 'button' && file === 'src/components/Select.tsx' && ['role', 'aria-busy'].includes(key) &&
              literal('role').includes('combobox') && literal('className').includes('select-trigger')) continue
          if (tag === 'a' && key === 'onClick' && (
            file === 'src/Home.tsx' && literal('href').includes('#inizio') ||
            file === 'studio/Studio.tsx' && literal('href').includes('#contenuto'))) continue
          if ((anchor || button) && (constants.length ? constants : [undefined]).some(v =>
            (v !== undefined || !['data-sample', 'aria-current'].includes(key)) && incompatible(kind, key, v))) {
            report(tag + ' non ammette ' + key)
          }
        }
        parent = tag
      }
      for (const [key, value] of props) {
        if (!parent || !/^on[A-Z]/.test(key)) descend(value)
      }
      for (const child of node.children) descend(child)
    }
    inspect(root)
  }
  return [...issues]
}
