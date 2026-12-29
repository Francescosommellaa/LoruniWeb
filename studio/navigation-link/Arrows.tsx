import { ArrowLeft, ArrowRight } from 'lucide-react'
import { NavigationLink } from '../../src/components/NavigationLink'

const sizes = ['small', 'medium', 'large'] as const

export function Esempio() {
  return (
    <>
      <div role="group" aria-label="Prefisso">
        {sizes.map(size => (
          <NavigationLink key={size} href="#componenti/link" size={size} surface="ghost" icon={ArrowLeft} iconPosition="start">Link</NavigationLink>
        ))}
      </div>
      <div role="group" aria-label="Suffisso">
        {sizes.map(size => (
          <NavigationLink key={size} href="#componenti/brace" size={size} surface="ghost" icon={ArrowRight}>Brace</NavigationLink>
        ))}
      </div>
    </>
  )
}
