import { createRoot } from 'react-dom/client'
import { Button } from '../src/components/Button'
import { Link } from '../src/components/Link'
import { NavigationLink } from '../src/components/NavigationLink'
import { createLoruniIcon } from '../src/icons'
import heart from '../src/icons/actions/heart-filled-color.svg?no-inline'
import home from '../src/icons/contact/home-outline-mono.svg?no-inline'
import instagram from '../src/icons/social/instagram-plain-color.svg?no-inline'

const Heart = createLoruniIcon(heart)
const Home = createLoruniIcon(home)
const Instagram = createLoruniIcon(instagram)

createRoot(document.querySelector('main')!).render(<>
  <section><Heart /><Home /><Instagram aria-label="Instagram" /></section>
  <section>{[heart, home, instagram].map(src => <img key={src} src={src} alt="" />)}</section>
  <Button icon={<Heart />} iconPosition="only" aria-label="Salva" size="small" />
  <NavigationLink icon={Home} href="/" size="medium">Home</NavigationLink>
  <Link icon={Instagram} href="https://www.instagram.com/">Instagram</Link>
</>)
