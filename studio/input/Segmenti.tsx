import { Input } from '../../src/components/Input'
import { phonePrefix, webExtension } from '../../src/components/input-segments'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <>
    <Input surface={surface} type="tel" size="medium" label="Telefono" segment={phonePrefix}
      placeholder="333 123 4567" autoComplete="tel-national" inputMode="tel" minLength={5} maxLength={20} />
    <Input surface={surface} size="medium" label="Sito web" prefix="https://" segment={webExtension}
      placeholder="esempio" autoCapitalize="none" inputMode="url" autoComplete="off" spellCheck={false} />
  </>
}
