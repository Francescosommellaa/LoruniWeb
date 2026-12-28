import { Button } from '../src/components/Button'
import { Link } from '../src/components/Link'
import { NavigationLink } from '../src/components/NavigationLink'
import { RadioButton, RadioGroup } from '../src/components/RadioButton'
import { Switch } from '../src/components/Switch'

const wrong = { href: '/note', children: 'Note', role: 'button' }
const state = { href: '/note', children: 'Note', loading: true }
;<>
  <Button onClick={() => history.back()}>Indietro</Button>
  <Link href="/note" inline>Note</Link>
  <NavigationLink href="/note" matchLocation>Note</NavigationLink>
  {/* @ts-expect-error a spread cannot silently replace the role */}
  <Link {...wrong} />
  {/* @ts-expect-error no anchor props on commands */}
  <Button {...state} />
  {/* @ts-expect-error no loading on anchors */}
  <NavigationLink {...state} />
  {/* @ts-expect-error no synthetic navigation */}
  <Button variant="link">Vai</Button>
  {/* @ts-expect-error current belongs to menu entries */}
  <Link href="/" aria-current="page">Home</Link>
  {/* @ts-expect-error current is not pressed */}
  <Button aria-current="page">Home</Button>
  {/* @ts-expect-error no activation overrides */}
  <Link href="/" onKeyDown={() => {}}>Home</Link>
  {/* @ts-expect-error no visited preview on navigation */}
  <NavigationLink href="/" data-sample="visited">Home</NavigationLink>
  {/* @ts-expect-error required destination */}
  <NavigationLink>Home</NavigationLink>
  <RadioGroup label="Formato" name="size" defaultValue="s" orientation="horizontal">
    <RadioButton label="Corto" value="s" />
    {/* @ts-expect-error selection belongs to RadioGroup */}
    <RadioButton label="Lungo" value="l" checked />
    {/* @ts-expect-error no mixed state */}
    <RadioButton label="Medio" value="m" indeterminate />
  </RadioGroup>
  {/* @ts-expect-error no loading state */}
  <RadioGroup label="Bicchiere" loading />
  <Switch label="Avvisi" labelPosition="start" defaultChecked form="preferenze" />
  {/* @ts-expect-error a switch has two values */}
  <Switch label="Avvisi" indeterminate />
  {/* @ts-expect-error no separate validation state */}
  <Switch label="Avvisi" invalid />
  {/* @ts-expect-error no loading state */}
  <Switch label="Avvisi" loading />
</>
