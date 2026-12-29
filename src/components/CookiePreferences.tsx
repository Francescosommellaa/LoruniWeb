import { showCookiePreferences } from '../lib/cookie-consent'
import { Button } from './Button'

export function CookiePreferences({ footer = false }: { footer?: boolean }) {
  return (
    <Button className={footer ? 'cookie-preferences' : 'legal-preferences'}
      variant={footer ? 'ghost' : 'primary'} onClick={showCookiePreferences} aria-haspopup="dialog">
      {footer ? 'Preferenze cookie' : 'Apri le preferenze cookie'}
    </Button>
  )
}
