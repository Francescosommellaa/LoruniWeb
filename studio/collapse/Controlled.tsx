import { useState } from 'react'
import { Collapse, CollapseItem } from '../../src/components/Collapse'
import { Button } from '../../src/components/Button'
import { Checkbox } from '../../src/components/Checkbox'

const sezioni = [
  { titolo: 'Banco', attività: ['Riempire il portaghiaccio', 'Preparare le guarnizioni'] },
  { titolo: 'Sala', attività: ['Apparecchiare i tavoli', 'Disporre i menu'] },
  { titolo: 'Terrazza', attività: ['Sistemare le sedie', 'Accendere le luci'] },
]

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [aperte, aggiorna] = useState<readonly string[]>([])
  const tutte = aperte.length === sezioni.length
  return (
    <>
      <div className="checklist-actions">
        <output className="sr-only">{aperte.length} di {sezioni.length} aperte</output>
        <Button variant="outline" onClick={() => aggiorna(tutte ? [] : sezioni.map(s => s.titolo))}>
          {tutte ? 'Chiudi tutto' : 'Apri tutto'}
        </Button>
      </div>
      <Collapse mode="multiple" value={aperte} onValueChange={aggiorna}>
        {sezioni.map(({ titolo, attività }) => (
          <CollapseItem key={titolo} value={titolo} title={titolo}>
            {attività.map(voce => <Checkbox key={voce} label={voce} surface={surface} />)}
          </CollapseItem>
        ))}
      </Collapse>
    </>
  )
}
