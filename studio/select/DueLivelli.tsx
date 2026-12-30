import { useState } from 'react'
import { NestedSelect } from '../../src/components/Select'

const bicchieri = ['Coppa', 'Tumbler', 'Calice'].map(label => ({ label, value: label }))
const guarnizioni = ['Menta', 'Lime', 'Arancia'].map(label => ({ label, value: label }))

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [bicchiere, scegli] = useState('')
  const [extra, aggiorna] = useState<string[]>([])

  return <NestedSelect label="Componi il servizio" surface={surface} groups={[
    { key: 'bicchiere', label: 'Bicchiere', options: bicchieri,
      value: bicchiere, onValueChange: scegli },
    { key: 'guarnizioni', label: 'Guarnizioni', options: guarnizioni,
      multiple: true, value: extra, onValueChange: aggiorna },
  ]} />
}
