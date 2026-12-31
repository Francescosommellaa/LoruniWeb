import { useState } from 'react'
import { SectionNav } from './SectionNav'
import { Esempio as Vertical } from './Vertical'

export function Menu({ sections }: { sections?: string[] }) {
  const [current, setCurrent] = useState('Orari')
  return (
    <div onClick={event => {
      const link = event.target instanceof Element && event.target.closest('a[href]')
      if (link && link.textContent) setCurrent(link.textContent)
    }}>
      {sections
        ? <SectionNav sections={sections} section={current} label="Menu orizzontale" />
        : <Vertical current={current} />}
    </div>
  )
}
