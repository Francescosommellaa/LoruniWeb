import { useEffect, useState } from 'react'
import { Shaker } from '../../src/components/Shaker'
import { Switch } from '../../src/components/Switch'

export function Esempio({ surface }: { surface: 'light' | 'dark' }) {
  const [stato, impostaStato] = useState<'chiusa' | 'attesa' | 'pronta'>('chiusa')

  useEffect(() => {
    if (stato !== 'attesa') return
    // Simula il caricamento e annullalo se l’anteprima viene chiusa.
    const timer = window.setTimeout(() => impostaStato('pronta'), 1800)
    return () => window.clearTimeout(timer)
  }, [stato])

  return (
    <>
      <Switch surface={surface} label="Anteprima della carta" labelPosition="start"
        description="Mostra il nome della carta e il numero di cocktail."
        checked={stato !== 'chiusa'} onCheckedChange={aperta => impostaStato(aperta ? 'attesa' : 'chiusa')} />
      <output>
        {stato === 'attesa' && <><Shaker decorative size="small" /> Carico la carta…</>}
        {stato === 'pronta' && 'Carta della sera · 12 cocktail'}
      </output>
    </>
  )
}
