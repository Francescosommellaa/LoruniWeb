import { Banner } from '../../src/components/Banner'

export function Esempio() {
  return <Banner title="Musica dal vivo" description="Ogni venerdì dalle 21."
    action={{ label: 'Vedi programma', href: '#programma' }} />
}
