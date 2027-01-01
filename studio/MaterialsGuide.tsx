import { Button } from '../src/components/Button'
import { Tooltip } from '../src/components/Tooltip'
import { Cursor } from '../src/components/cursor/Cursor'
import type { FoundationGuide } from './FoundationDocumentation'
import { cssBlock, pixels } from './token-values'
import '../src/styles/materials.css'
import './materials-guide.css'

const families = [
  {
    id: 'superficie', title: 'Superficie',
    description: 'Per le schede nella pagina, confronta il solo bordo di Base con le ombre dei tre livelli successivi.',
    levels: [
      ['base', 'Base', 'Un bordo senza ombra delimita il contenuto.', 'm'],
      ['small', 'Piccola', 'Un’ombra leggera separa le voci di un elenco.', 'm'],
      ['medium', 'Media', 'Una scheda si distingue dal fondo della pagina.', 'l'],
      ['large', 'Grande', 'Una scheda in evidenza emerge tra le altre.', 'xl'],
    ],
  },
  {
    id: 'fluttuante', title: 'Fluttuante',
    description: 'Questi elementi si aprono sopra la pagina. Osserva come cambia l’ombra dal suggerimento al pannello a tutto schermo.',
    levels: [
      ['tooltip', 'Tooltip', 'Un suggerimento vicino al comando.', 'm'],
      ['menu', 'Menu', 'Un elenco di opzioni sopra il contenuto.', 'xl'],
      ['modal', 'Modale', 'Una finestra di dialogo in primo piano.', 'xl'],
      ['fullscreen', 'Schermo intero', 'Un pannello che copre l’intera pagina.', '2xl'],
    ],
  },
]

function variables(radii: string[], shadow: 'low' | 'high') {
  return cssBlock([
    '--dimensions-border-default',
    ...Array.from(new Set(radii), radius => '--dimensions-radius-' + radius),
    '--effect-shadow-' + shadow,
  ])
}

export const materialsGuide: FoundationGuide = {
  description: 'Un materiale combina fondo, bordo, raggio e ombra. Scegli il rilievo più leggero che distingue il contenuto dallo sfondo.',
  sections: [
    {
      id: 'scheda', title: 'Scheda e suggerimento',
      description: 'Passa il puntatore su «Ingredienti», usa Tab o tocca il pulsante. Il suggerimento si apre sopra la scheda senza spostarla.',
      sample: (
        <div className="material-study">
          <div className="material-medium example-row">
            <div>
              <div className="type-brand-heading-m">Luna <em className="type-brand-editorial-m">rosa</em></div>
              <small>Fresco e agrumato</small>
            </div>
            <Cursor enabled buttonStates>
              <Tooltip trigger={<Button variant="outline">Ingredienti</Button>}>
                Gin, pompelmo rosa, rosmarino e soda.
              </Tooltip>
            </Cursor>
          </div>
        </div>
      ),
      css: variables(['m', 'l'], 'low'),
    },
    ...families.map(({ id, title, description, levels }) => ({
      id, title, description,
      sample: (
        <div className="material-grid">
          {levels.map(([key, name, use, radius]) => (
            <figure key={key}>
              <div className="material-stage"><span className={'material-' + key}>{name}</span></div>
              <figcaption>
                <code>material-{key}</code>
                <small>Raggio {pixels('--dimensions-radius-' + radius)}</small>
                <p>{use}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      ),
      css: variables(levels.map(([, , , radius]) => radius), id === 'superficie' ? 'low' : 'high'),
    })),
  ],
  practices: [
    { label: 'Separazione', text: 'Parti da Base. Se il bordo basta a distinguere due contenuti, lascia la superficie senza ombra.' },
    { label: 'Posizione', text: 'Posiziona il suggerimento vicino al comando. Verifica che il pulsante resti visibile anche su uno schermo stretto.' },
    { label: 'Classe', text: <>Usa una sola classe per superficie. Qui trovi <code>material-medium</code> sulla scheda e <code>material-tooltip</code> sul suggerimento.</> },
    { label: 'Tema', text: 'Sul fondo chiaro Media usa l’ombra Low e Menu usa High. Passa al tema scuro per vedere come le stesse classi adattano il contrasto.' },
  ],
}
