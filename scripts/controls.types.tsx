import { Button } from '../src/components/Button'
import { Link } from '../src/components/Link'
import { NavigationLink } from '../src/components/NavigationLink'
import { RadioButton, RadioGroup } from '../src/components/RadioButton'
import { Switch } from '../src/components/Switch'
import { Slider } from '../src/components/Slider'
import { RangeSlider } from '../src/components/RangeSlider'

const wrong = { href: '/note', children: 'Note', role: 'button' }
const state = { href: '/note', children: 'Note', loading: true }
;<>
  <Button onClick={() => history.back()}>Indietro</Button>
  <Button rounded prefixIcon={<svg />} suffixIcon={<svg />} loading showLabelWhileLoading>Prova</Button>
  <Button rounded icon={<svg />} iconPosition="only" aria-label="Prova" />
  {/* @ts-expect-error a single icon cannot be combined with two slots */}
  <Button icon={<svg />} prefixIcon={<svg />}>Prova</Button>
  {/* @ts-expect-error an icon alone has no loading label */}
  <Button iconPosition="only" aria-label="Prova" icon={<svg />} showLabelWhileLoading />
  {/* @ts-expect-error decorative icons require text */}
  <Button suffixIcon={<svg />} />
  {/* @ts-expect-error Rounded belongs to Button */}
  <Link href="/note" rounded>Note</Link>
  {/* @ts-expect-error Button slots do not alter navigation */}
  <NavigationLink href="/note" prefixIcon={<svg />}>Note</NavigationLink>
  <Link disabled href="/note">Note</Link>
  <NavigationLink disabled href="/note" surface="ghost">Note</NavigationLink>
  {/* @ts-expect-error the disabled state owns the ARIA attribute */}
  <Link href="/note" aria-disabled="true">Note</Link>
  {/* @ts-expect-error the disabled state owns the ARIA attribute */}
  <NavigationLink href="/note" aria-disabled>Note</NavigationLink>
  {/* @ts-expect-error disabled still requires a destination */}
  <Link disabled>Note</Link>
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
  <Slider label="Temperatura" min={-10} max={10} step={0.1} defaultValue={-2.5}
    marks={[-10, 0, 10]} onValueCommit={n => n.toFixed(1)} form="preferenze" />
  {/* @ts-expect-error a single numeric value */}
  <Slider label="Volume" value={[1, 2]} />
  {/* @ts-expect-error no mixed state */}
  <Slider label="Volume" indeterminate />
  {/* @ts-expect-error no loading state */}
  <Slider label="Volume" loading />
  <RangeSlider label="Prezzo" name="prezzo" value={[2, 8]} onValueChange={([a, b]) => a + b}
    onValueCommit={pair => pair[1].toFixed(2)} step={0.5} formatValue={v => v + ' €'} />
  {/* @ts-expect-error both endpoints are required */}
  <RangeSlider label="Prezzo" value={5} />
  {/* @ts-expect-error no third endpoint */}
  <RangeSlider label="Prezzo" value={[0, 5, 10]} />
  {/* @ts-expect-error no loading state */}
  <RangeSlider label="Prezzo" loading />
</>
