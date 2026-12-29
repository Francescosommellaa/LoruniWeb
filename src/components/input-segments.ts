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

export const webExtension: InputSegment = {
  side: 'end', label: 'Estensione', defaultValue: '.it', placeholder: '.it',
  options: ['.it', '.com', '.org', '.net', '.eu', '.io', '.co', '.co.uk', '.fr', '.de', '.es']
    .map(value => ({ label: value, value })),
  normalize(text) {
    const suffix = text.trim().toLowerCase().replace(/^\./, '')
    if (suffix.length <= 63 && /^(?:[a-z0-9-]+\.)*[a-z]{2,}$/.test(suffix)) return '.' + suffix
  },
}
