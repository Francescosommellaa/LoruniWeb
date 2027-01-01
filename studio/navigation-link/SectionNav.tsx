import { useState } from 'react'
import { useSectionLine } from '../../src/motion/useSectionLine'
import { NavigationLink } from '../../src/components/NavigationLink'

type Props = {
  section: string
  sections: string[]
  label: string
  prepare?: (id: string) => { onFocus: () => void, onMouseEnter: () => void }
}

export function SectionNav({ section, sections, label, prepare }: Props) {
  const column = sections.indexOf(section) + 1
  const [hovered, setHovered] = useState(0)
  const previewing = hovered !== 0 && hovered !== column
  const indicator = useSectionLine(column)
  const preview = useSectionLine(hovered || column, previewing)

  return (
    <nav className="section-nav" aria-label={label}>
      {sections.map((item, index) => (
        <NavigationLink key={item} href={'#' + item.toLowerCase()} {...prepare?.(item.toLowerCase())}
          aria-current={section === item ? 'page' : undefined}
          onPointerEnter={event => {
            if (event.pointerType !== 'touch') setHovered(index + 1)
          }}
          onPointerLeave={() => setHovered(0)}>
          {item}
        </NavigationLink>
      ))}
      <span className="section-line section-hover" aria-hidden="true" hidden={!column}
        data-hover={previewing || undefined} ref={preview} />
      <span className="section-line indicator" aria-hidden="true" hidden={!column} ref={indicator} />
    </nav>
  )
}
