# Icone ufficiali Loruni

140 SVG originali forniti dal titolare il 29 dicembre 2026. Scegli una variante nel catalogo e importa il relativo file con `?no-inline` per servirlo come immagine locale anche quando è piccolo. La pagina carica solo le icone che usa.

## Uso in React

Esempio da un modulo in `src/`. Crea ogni componente una sola volta fuori dal render.

```tsx
import { Button } from './components/Button'
import { NavigationLink } from './components/NavigationLink'
import { createLoruniIcon } from './icons'
import home from './icons/contact/home-outline-mono.svg?no-inline'
import search from './icons/actions/search-outline-mono.svg?no-inline'

const HomeIcon = createLoruniIcon(home)
const SearchIcon = createLoruniIcon(search)

export function Azioni({ onSearch }: { onSearch: () => void }) {
  return (
    <>
      <NavigationLink href="/" icon={HomeIcon}>Home</NavigationLink>
      <Button variant="ghost" icon={<SearchIcon />} iconPosition="only"
        aria-label="Cerca" onClick={onSearch} />
    </>
  )
}
```

- `Button` e i campi ricevono un elemento come `<SearchIcon />`. `Link` e `NavigationLink` ricevono il componente come `icon={HomeIcon}`. Le dimensioni seguono il controllo.
- Per impostazione iniziale l’icona è decorativa e misura 24 × 24. Per un’immagine autonoma significativa usa ad esempio `<HomeIcon size="var(--dimensions-icon-l)" aria-label="Home" />`.
- Importa solo file locali. Ogni SVG conserva gradienti, ritagli e colori propri. Anche `mono` ha colori fissi. Verifica il contrasto nei temi e negli stati del controllo. Quando serve un segno che segua `currentColor`, conserva l’icona funzionale esistente.
- Per il marchio usa [Brand](../components/Brand.tsx).

## Catalogo

Il percorso è `cartella/nome-variante.svg`. La prima colonna indica il nome e le successive indicano la variante. Ogni anteprima rimanda al file originale.

### Azioni · `actions/`

| Nome | outline-mono | outline-color | filled-mono | filled-color | circle-mono | circle-color |
| --- |  :---: | :---: | :---: | :---: | :---: | :---: |
| `bookmark` | ![bookmark outline-mono](actions/bookmark-outline-mono.svg) | ![bookmark outline-color](actions/bookmark-outline-color.svg) | ![bookmark filled-mono](actions/bookmark-filled-mono.svg) | ![bookmark filled-color](actions/bookmark-filled-color.svg) | ![bookmark circle-mono](actions/bookmark-circle-mono.svg) | ![bookmark circle-color](actions/bookmark-circle-color.svg) |
| `heart` | ![heart outline-mono](actions/heart-outline-mono.svg) | ![heart outline-color](actions/heart-outline-color.svg) | ![heart filled-mono](actions/heart-filled-mono.svg) | ![heart filled-color](actions/heart-filled-color.svg) | ![heart circle-mono](actions/heart-circle-mono.svg) | ![heart circle-color](actions/heart-circle-color.svg) |
| `message-circle` | ![message-circle outline-mono](actions/message-circle-outline-mono.svg) | ![message-circle outline-color](actions/message-circle-outline-color.svg) | ![message-circle filled-mono](actions/message-circle-filled-mono.svg) | ![message-circle filled-color](actions/message-circle-filled-color.svg) | ![message-circle circle-mono](actions/message-circle-circle-mono.svg) | ![message-circle circle-color](actions/message-circle-circle-color.svg) |
| `plus-square` | ![plus-square outline-mono](actions/plus-square-outline-mono.svg) | ![plus-square outline-color](actions/plus-square-outline-color.svg) | ![plus-square filled-mono](actions/plus-square-filled-mono.svg) | ![plus-square filled-color](actions/plus-square-filled-color.svg) | ![plus-square circle-mono](actions/plus-square-circle-mono.svg) | ![plus-square circle-color](actions/plus-square-circle-color.svg) |
| `search` | ![search outline-mono](actions/search-outline-mono.svg) | ![search outline-color](actions/search-outline-color.svg) | ![search filled-mono](actions/search-filled-mono.svg) | ![search filled-color](actions/search-filled-color.svg) | ![search circle-mono](actions/search-circle-mono.svg) | ![search circle-color](actions/search-circle-color.svg) |
| `send` | ![send outline-mono](actions/send-outline-mono.svg) | ![send outline-color](actions/send-outline-color.svg) | ![send filled-mono](actions/send-filled-mono.svg) | ![send filled-color](actions/send-filled-color.svg) | ![send circle-mono](actions/send-circle-mono.svg) | ![send circle-color](actions/send-circle-color.svg) |
| `thumbs-up` | ![thumbs-up outline-mono](actions/thumbs-up-outline-mono.svg) | ![thumbs-up outline-color](actions/thumbs-up-outline-color.svg) | ![thumbs-up filled-mono](actions/thumbs-up-filled-mono.svg) | ![thumbs-up filled-color](actions/thumbs-up-filled-color.svg) | ![thumbs-up circle-mono](actions/thumbs-up-circle-mono.svg) | ![thumbs-up circle-color](actions/thumbs-up-circle-color.svg) |

### Contatti · `contact/`

| Nome | outline-mono | outline-color | filled-mono | filled-color | circle-mono | circle-color |
| --- |  :---: | :---: | :---: | :---: | :---: | :---: |
| `cursor` | ![cursor outline-mono](contact/cursor-outline-mono.svg) | ![cursor outline-color](contact/cursor-outline-color.svg) | ![cursor filled-mono](contact/cursor-filled-mono.svg) | ![cursor filled-color](contact/cursor-filled-color.svg) | ![cursor circle-mono](contact/cursor-circle-mono.svg) | ![cursor circle-color](contact/cursor-circle-color.svg) |
| `globe` | ![globe outline-mono](contact/globe-outline-mono.svg) | ![globe outline-color](contact/globe-outline-color.svg) | ![globe filled-mono](contact/globe-filled-mono.svg) | ![globe filled-color](contact/globe-filled-color.svg) | ![globe circle-mono](contact/globe-circle-mono.svg) | ![globe circle-color](contact/globe-circle-color.svg) |
| `home` | ![home outline-mono](contact/home-outline-mono.svg) | ![home outline-color](contact/home-outline-color.svg) | ![home filled-mono](contact/home-filled-mono.svg) | ![home filled-color](contact/home-filled-color.svg) | ![home circle-mono](contact/home-circle-mono.svg) | ![home circle-color](contact/home-circle-color.svg) |
| `mail` | ![mail outline-mono](contact/mail-outline-mono.svg) | ![mail outline-color](contact/mail-outline-color.svg) | ![mail filled-mono](contact/mail-filled-mono.svg) | ![mail filled-color](contact/mail-filled-color.svg) | ![mail circle-mono](contact/mail-circle-mono.svg) | ![mail circle-color](contact/mail-circle-color.svg) |
| `map-pin` | ![map-pin outline-mono](contact/map-pin-outline-mono.svg) | ![map-pin outline-color](contact/map-pin-outline-color.svg) | ![map-pin filled-mono](contact/map-pin-filled-mono.svg) | ![map-pin filled-color](contact/map-pin-filled-color.svg) | ![map-pin circle-mono](contact/map-pin-circle-mono.svg) | ![map-pin circle-color](contact/map-pin-circle-color.svg) |
| `smartphone` | ![smartphone outline-mono](contact/smartphone-outline-mono.svg) | ![smartphone outline-color](contact/smartphone-outline-color.svg) | ![smartphone filled-mono](contact/smartphone-filled-mono.svg) | ![smartphone filled-color](contact/smartphone-filled-color.svg) | ![smartphone circle-mono](contact/smartphone-circle-mono.svg) | ![smartphone circle-color](contact/smartphone-circle-color.svg) |
| `user` | ![user outline-mono](contact/user-outline-mono.svg) | ![user outline-color](contact/user-outline-color.svg) | ![user filled-mono](contact/user-filled-mono.svg) | ![user filled-color](contact/user-filled-color.svg) | ![user circle-mono](contact/user-circle-mono.svg) | ![user circle-color](contact/user-circle-color.svg) |

### Social · `social/`

| Nome | plain-mono | plain-color | circle-mono | circle-color |
| --- |  :---: | :---: | :---: | :---: |
| `discord` | ![discord plain-mono](social/discord-plain-mono.svg) | ![discord plain-color](social/discord-plain-color.svg) | ![discord circle-mono](social/discord-circle-mono.svg) | ![discord circle-color](social/discord-circle-color.svg) |
| `facebook` | ![facebook plain-mono](social/facebook-plain-mono.svg) | ![facebook plain-color](social/facebook-plain-color.svg) | ![facebook circle-mono](social/facebook-circle-mono.svg) | ![facebook circle-color](social/facebook-circle-color.svg) |
| `instagram` | ![instagram plain-mono](social/instagram-plain-mono.svg) | ![instagram plain-color](social/instagram-plain-color.svg) | ![instagram circle-mono](social/instagram-circle-mono.svg) | ![instagram circle-color](social/instagram-circle-color.svg) |
| `linkedin` | ![linkedin plain-mono](social/linkedin-plain-mono.svg) | ![linkedin plain-color](social/linkedin-plain-color.svg) | ![linkedin circle-mono](social/linkedin-circle-mono.svg) | ![linkedin circle-color](social/linkedin-circle-color.svg) |
| `messenger` | ![messenger plain-mono](social/messenger-plain-mono.svg) | ![messenger plain-color](social/messenger-plain-color.svg) | ![messenger circle-mono](social/messenger-circle-mono.svg) | ![messenger circle-color](social/messenger-circle-color.svg) |
| `pinterest` | ![pinterest plain-mono](social/pinterest-plain-mono.svg) | ![pinterest plain-color](social/pinterest-plain-color.svg) | ![pinterest circle-mono](social/pinterest-circle-mono.svg) | ![pinterest circle-color](social/pinterest-circle-color.svg) |
| `snapchat` | ![snapchat plain-mono](social/snapchat-plain-mono.svg) | ![snapchat plain-color](social/snapchat-plain-color.svg) | ![snapchat circle-mono](social/snapchat-circle-mono.svg) | ![snapchat circle-color](social/snapchat-circle-color.svg) |
| `telegram` | ![telegram plain-mono](social/telegram-plain-mono.svg) | ![telegram plain-color](social/telegram-plain-color.svg) | ![telegram circle-mono](social/telegram-circle-mono.svg) | ![telegram circle-color](social/telegram-circle-color.svg) |
| `threads` | ![threads plain-mono](social/threads-plain-mono.svg) | ![threads plain-color](social/threads-plain-color.svg) | ![threads circle-mono](social/threads-circle-mono.svg) | ![threads circle-color](social/threads-circle-color.svg) |
| `tiktok` | ![tiktok plain-mono](social/tiktok-plain-mono.svg) | ![tiktok plain-color](social/tiktok-plain-color.svg) | ![tiktok circle-mono](social/tiktok-circle-mono.svg) | ![tiktok circle-color](social/tiktok-circle-color.svg) |
| `twitch` | ![twitch plain-mono](social/twitch-plain-mono.svg) | ![twitch plain-color](social/twitch-plain-color.svg) | ![twitch circle-mono](social/twitch-circle-mono.svg) | ![twitch circle-color](social/twitch-circle-color.svg) |
| `whatsapp` | ![whatsapp plain-mono](social/whatsapp-plain-mono.svg) | ![whatsapp plain-color](social/whatsapp-plain-color.svg) | ![whatsapp circle-mono](social/whatsapp-circle-mono.svg) | ![whatsapp circle-color](social/whatsapp-circle-color.svg) |
| `x` | ![x plain-mono](social/x-plain-mono.svg) | ![x plain-color](social/x-plain-color.svg) | ![x circle-mono](social/x-circle-mono.svg) | ![x circle-color](social/x-circle-color.svg) |
| `youtube` | ![youtube plain-mono](social/youtube-plain-mono.svg) | ![youtube plain-color](social/youtube-plain-color.svg) | ![youtube circle-mono](social/youtube-circle-mono.svg) | ![youtube circle-color](social/youtube-circle-color.svg) |

## Verifica

`node scripts/check-icons.mjs` controlla nomi, percorsi e contenuto dell’intera raccolta. `node scripts/check-icon-render.mjs <percorso-playwright>` confronta in Chrome tre icone con gli originali e verifica caricamento selettivo, nomi accessibili e dimensioni nei controlli a 1440 e 390 px.
