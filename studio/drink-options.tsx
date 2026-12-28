import { Citrus, Grape, Leaf, Martini, Wine } from 'lucide-react'

export const cocktails = [
  { label: 'Aperitivi', options: [
    { value: 'americano', label: 'Americano', icon: <Citrus /> },
    { value: 'negroni', label: 'Negroni', disabled: true, icon: <Martini /> },
    { value: 'spritz', label: 'Spritz', keywords: ['bollicine'], icon: <Wine /> },
  ] },
  { label: 'Analcolici', options: [
    { value: 'menta', label: 'Menta e lime', icon: <Leaf /> },
    { value: 'uva', label: 'Uva e sambuco', icon: <Grape /> },
  ] },
]
export function choices(...labels: string[]) {
  return labels.map(label => ({ label, value: label }))
}
export const glasses = choices('Coppa', 'Calice', 'Tumbler')
export const ice = choices('Senza', 'Cubetti', 'Tritato')
export function ingredientChoices(...extra: string[]) {
  return choices(
    'Ananas', 'Arancia rossa con infuso di rosmarino e scorza di limone',
    'Basilico', 'Bergamotto', ...extra, 'Cannella', 'Cetriolo', 'Chinotto', 'Fragola', 'Ginepro',
    'Lampone', 'Lime', 'Mandarino', 'Menta', 'Pompelmo rosa', 'Ribes', 'Salvia', 'Sambuco', 'Zenzero',
  )
}
