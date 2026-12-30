import { useState } from 'react'
import { Input } from '../../src/components/Input'
import { domainError, phonePrefix, webDomain, webExtension } from '../../src/components/input-segments'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [nome, scrivi] = useState('')
  const [estensione, scegli] = useState(webExtension.defaultValue)
  const [verificato, verifica] = useState(false)
  const errore = verificato && domainError(nome, estensione)
  return <>
    <Input surface={surface} type="tel" size="medium" label="Telefono" segment={phonePrefix}
      placeholder="333 123 4567" autoComplete="tel-national" inputMode="tel" minLength={5} maxLength={20} />
    <Input surface={surface} size="medium" label="Sito web" placeholder="esempio" {...webDomain(estensione)}
      value={nome} onChange={event => { scrivi(event.currentTarget.value); verifica(false) }}
      onBlur={() => verifica(true)}
      segment={{ ...webExtension, onValueChange: valore => { scegli(valore); verifica(true) } }}
      validation={errore ? { state: 'error', message: errore } : { state: 'neutral' }} />
  </>
}
