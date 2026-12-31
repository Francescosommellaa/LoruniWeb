import type { InputSegment } from './Input'

// A local example list. Countries sharing a code share one selectable value.
const countries = [
  ['Italia', '39'], ['Francia', '33'], ['Regno Unito', '44', 'UK', 'Inghilterra'],
  ['Germania', '49'], ['Spagna', '34'], ['Svizzera', '41'], ['Stati Uniti e Canada', '1', 'USA'],
  ['Albania', '355'], ['Algeria', '213'], ['Argentina', '54'], ['Australia', '61'],
  ['Austria', '43'], ['Belgio', '32'], ['Brasile', '55'], ['Bulgaria', '359'],
  ['Cechia', '420', 'Repubblica Ceca'], ['Cile', '56'], ['Cina', '86'], ['Cipro', '357'],
  ['Colombia', '57'], ['Corea del Sud', '82'], ['Croazia', '385'], ['Danimarca', '45'],
  ['Egitto', '20'], ['Emirati Arabi Uniti', '971'], ['Estonia', '372'], ['Finlandia', '358'],
  ['Giappone', '81'], ['Grecia', '30'], ['India', '91'], ['Indonesia', '62'],
  ['Irlanda', '353'], ['Islanda', '354'], ['Israele', '972'], ['Lettonia', '371'],
  ['Lituania', '370'], ['Lussemburgo', '352'], ['Malta', '356'], ['Marocco', '212'],
  ['Messico', '52'], ['Moldavia', '373'], ['Monaco', '377'], ['Norvegia', '47'],
  ['Nuova Zelanda', '64'], ['Paesi Bassi', '31', 'Olanda'], ['Perù', '51'], ['Polonia', '48'],
  ['Portogallo', '351'], ['Romania', '40'], ['San Marino', '378'], ['Serbia', '381'],
  ['Singapore', '65'], ['Slovacchia', '421'], ['Slovenia', '386'], ['Sudafrica', '27'],
  ['Svezia', '46'], ['Thailandia', '66'], ['Tunisia', '216'], ['Turchia', '90'],
  ['Ucraina', '380'], ['Ungheria', '36'], ['Vietnam', '84'],
]

export const phonePrefix: InputSegment = {
  side: 'start', label: 'Prefisso internazionale', defaultValue: '+39', placeholder: 'Cerca',
  options: countries.map(([country, code, ...keywords]) => ({
    label: country + ' +' + code, value: '+' + code, keywords: [...keywords, '00' + code],
  })),
}

// ASCII host names, without the protocol or a trailing root dot (RFC 1035, RFC 9911).
const domainLimit = 253
const label = String.raw`[a-zA-Z0-9](?:[a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?`
const namePattern = `${label}(?:\\.${label})*`
const validName = new RegExp('^' + namePattern + '$')

export const webExtension = {
  side: 'end', label: 'Estensione', defaultValue: '.es', placeholder: '.es',
  noResultsMessage: 'Usa da 2 a 63 lettere per la parte finale, ad esempio .studio.',
  options: ['.it', '.com', '.org', '.net', '.eu', '.io', '.co', '.co.uk', '.fr', '.de', '.es']
    .map(value => ({ label: value, value })),
  normalize(text) {
    const suffix = text.trim().replace(/^\./, '')
    // Reserve at least one character for the host and one for the separating dot.
    if (suffix.length <= domainLimit - 2 && validName.test(suffix) &&
      /(?:^|\.)[a-zA-Z]{2,63}$/.test(suffix)) return '.' + suffix.toLowerCase()
  },
} satisfies InputSegment

export function webDomain(extension = webExtension.defaultValue) {
  const maxLength = domainLimit - extension.length
  return {
    prefix: 'https://', inputMode: 'url' as const, autoComplete: 'off', autoCapitalize: 'none', spellCheck: false,
    maxLength, pattern: `(?=.{1,${maxLength}}$)${namePattern}`,
  }
}

export function domainError(name: string, extension: string) {
  if (name.length + extension.length > domainLimit) return 'Il dominio può contenere al massimo 253 caratteri, punti inclusi.'
  if (name && !validName.test(name)) return 'Usa da 1 a 63 lettere o cifre per parte. I trattini sono ammessi solo all’interno.'
}
