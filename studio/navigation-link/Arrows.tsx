import { ArrowLeft, ArrowRight } from 'lucide-react'
import { NavigationLink } from '../../src/components/NavigationLink'

const sizes = ['small', 'medium', 'large'] as const

export function Esempio() {
  return (
    <>
      <div role="group" aria-label="Prefisso">
        {sizes.map(size => (
          <NavigationLink key={size} href="#alba" size={size} surface="ghost" icon={ArrowLeft} iconPosition="start">Alba</NavigationLink>
        ))}
      </div>
      <div role="group" aria-label="Suffisso">
        {sizes.map(size => (
          <NavigationLink key={size} href="#tramonto" size={size} surface="ghost" icon={ArrowRight}>Tramonto</NavigationLink>
        ))}
      </div>
    </>
  )
}
