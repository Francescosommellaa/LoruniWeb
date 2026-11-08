import { cookieInventory, legalAudit, legalConfig, legalDocuments, legalSources } from '../../lib/legal-config'
import { showCookiePreferences } from '../../lib/cookie-consent'
import { Confirmation, LegalLayout, type LegalSection } from './LegalLayout'

const sections: LegalSection[] = [
  {
    id: 'cosa-sono', title: 'Cookie e altri strumenti', content: <>
      <p>I cookie sono piccoli dati salvati dal browser e riletti nelle visite successive. Possono servire a ricordare una scelta o a seguire l’utilizzo di un sito. Tecniche come archiviazione locale e pixel possono avere funzioni analoghe: conta l’uso effettivo, non soltanto il nome dello strumento.</p>
      <p>Il cookie è proprietario se appartiene al dominio visitato; un servizio esterno può scrivere cookie proprietari o utilizzare domini terzi. “Proprietario” non significa automaticamente “necessario”.</p>
    </>,
  },
  {
    id: 'gestore', title: 'Chi gestisce il sito', content: <>
      <p>Il titolare è {legalConfig.controller.name}, persona fisica responsabile di loruni.it e del progetto LORUNI. Per identità completa, contatti e diritti consulta la <a href="/privacy-policy#titolare">Privacy Policy</a>.</p>
      <p>Le informazioni descrivono il sito esaminato l’8 novembre 2026. I servizi indicati come potenziali non sono presentati come già installati.</p>
    </>,
  },
  {
    id: 'categorie', title: 'Le categorie disponibili', content: <>
      <dl className="legal-definitions">
        <dt>Necessari · sempre attivi</dt><dd>Il cookie loruni_consent ricorda la scelta. Non svolge finalità statistiche o pubblicitarie e non si disattiva dal pannello.</dd>
        <dt>Preferenze · facoltative</dt><dd>Categoria predisposta per future funzioni. Attualmente non ha servizi collegati.</dd>
        <dt>Statistiche · facoltative</dt><dd>Autorizza Google Analytics 4 quando attivo tramite GTM, Vercel Web Analytics e Vercel Speed Insights quando abilitati. Anche per gli strumenti Vercel senza cookie questa implementazione richiede consenso.</dd>
        <dt>Marketing · facoltativo</dt><dd>Categoria predisposta per servizi futuri. Google Ads e Meta Pixel non risultano attivi: la presenza del selettore non dimostra l’uso di cookie pubblicitari.</dd>
      </dl>
      <p>Il consenso per gli strumenti non necessari deve essere una scelta positiva e modificabile, secondo le <a href={legalSources.cookies}>linee guida del Garante</a>. La disciplina dei cookie tecnici non sostituisce gli obblighi informativi e le basi GDPR degli altri trattamenti.</p>
    </>,
  },
  {
    id: 'inventario', title: 'Inventario e stato di verifica', content: <>
      <p>Il primo audit ha osservato solo il cookie tecnico. Dopo la pubblicazione GTM versione2 sono stati verificati anche i due cookie GA4 elencati, esclusivamente dopo consenso Statistiche. Gli strumenti Vercel sono ora distribuiti sul sito, sono distinti dai cookie e richiedono anch’essi Statistiche.</p>
      <p>Su schermi stretti puoi scorrere la tabella orizzontalmente per leggere tutte le colonne.</p>
      <div className="legal-table-scroll" role="region" aria-label="Inventario cookie, scorrimento orizzontale" tabIndex={0}>
        <table className="legal-table">
          <caption>Cookie verificati e potenziali · audit dell’8 novembre 2026</caption>
          <thead><tr>{['Nome e fornitore', 'Finalità e categoria', 'Durata', 'Provenienza e consenso', 'Verifica'].map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead>
          <tbody>{cookieInventory.map(cookie => <tr key={cookie.name}>
            <th scope="row"><code>{cookie.name}</code><span>{cookie.provider}</span></th>
            <td>{cookie.purpose}<strong>{cookie.category}</strong></td>
            <td>{cookie.duration}</td>
            <td>{cookie.origin}<span>{cookie.consent}</span></td>
            <td>{cookie.status}</td>
          </tr>)}</tbody>
        </table>
      </div>
      <Confirmation value={legalConfig.confirmations.analyticsCookieLifetime} missing="nome completo, scadenza e rinnovo effettivi dei cookie GA4 nella configurazione pubblicata e nei browser utilizzati" />
      <p>Le scadenze predefinite descritte da Google sono modificabili e soggette ai limiti dei browser: non vengono attribuite automaticamente a loruni.it. Consulta la <a href={legalSources.googleCookies}>documentazione ufficiale dei cookie GA4</a>.</p>
    </>,
  },
  {
    id: 'servizi', title: 'Servizi e richieste verso terzi', content: <>
      <p>CookieConsent è una libreria locale: conserva la scelta sul dispositivo senza inviarla a un servizio CMP commerciale. Non è presente un registro server dei consensi in questa implementazione.</p>
      <p>Vercel serve il sito; ciò comporta la ricezione dei dati tecnici della richiesta anche se rifiuti i cookie facoltativi. Font e marchi sono caricati dal sito.</p>
      <p>{legalAudit.hosting.value}</p>
      <p>{legalAudit.vercelStatistics.value}</p>
      <p>Documentazione: <a href={legalSources.vercelAnalytics}>Web Analytics</a> e <a href={legalSources.vercelSpeed}>Speed Insights</a>. Criteri di conservazione e limiti della verifica sono descritti nella <a href="/privacy-policy#conservazione">Privacy Policy</a>.</p>
      <p>Google Tag Manager si carica solo dopo consenso a Statistiche o Marketing. Prima del consenso il caricamento Google è bloccato. Le pagine informative rimangono accessibili senza scegliere categorie facoltative.</p>
      <p>{legalAudit.production.value}</p>
      <p>{legalAudit.google.value}</p>
      <p>Informazioni dei fornitori: <a href={legalSources.googlePrivacy}>Google</a>, <a href={legalSources.googlePartners}>servizi Google sui siti partner</a> e <a href={legalSources.vercelPrivacy}>Vercel</a>. Destinatari, conservazione e trasferimenti, con i relativi limiti verificati, sono descritti nella <a href="/privacy-policy">Privacy Policy</a>.</p>
    </>,
  },
  {
    id: 'scelta', title: 'Come esprimere e modificare la scelta', content: <>
      <p>“Rifiuta tutti” mantiene solo i necessari; “Accetta tutti” abilita tutte le categorie; “Personalizza” consente scelte separate. Nessuna categoria facoltativa è preselezionata. Leggere una pagina, seguire un link o scorrere non equivale ad accettare.</p>
      <p>Puoi aprire il pannello da ogni footer. Sulle informative il banner non si apre automaticamente, così puoi leggerle senza interruzioni: questa scelta di visualizzazione non concede alcun consenso.</p>
      <button type="button" className="legal-preferences" onClick={showCookiePreferences} aria-haspopup="dialog">Apri le preferenze cookie</button>
    </>,
  },
  {
    id: 'revoca-cookie', title: 'Revoca, pulizia e browser', content: <>
      <p>Disattiva la categoria e salva, oppure scegli “Rifiuta tutti”. Se un servizio è già stato avviato, la pagina si ricarica per interromperlo. La scelta si sincronizza tra schede della stessa origine; nei browser senza il canale di sincronizzazione viene ricontrollata al ritorno sulla scheda.</p>
      <p>Il sito rimuove i cookie facoltativi conosciuti che può gestire. Non può eliminare cookie di altri domini o dati già ricevuti dai fornitori. Le impostazioni del browser consentono ulteriori cancellazioni; eliminare il cookie tecnico fa perdere la scelta salvata.</p>
      <p>Il rifiuto delle statistiche non impedisce di leggere il sito. Bloccando anche i cookie tecnici, la preferenza potrebbe non essere ricordata.</p>
    </>,
  },
  {
    id: 'altre-memorie', title: 'Altre memorie e servizi futuri', content: <>
      <p>Nell’audit non sono stati rilevati localStorage, sessionStorage o contenuti incorporati di terzi usati dal sito per tracciare i visitatori. Il dataLayer mantiene in memoria della pagina i segnali delle categorie, senza inviarvi l’identificativo della scelta.</p>
      <p>L’eventuale introduzione di Google Ads, Meta Pixel, embed o nuove funzionalità richiederà di aggiornare inventario, finalità, fornitori e condizioni del consenso prima dell’attivazione.</p>
    </>,
  },
  {
    id: 'aggiornamenti-cookie', title: 'Aggiornamenti e riferimenti', content: <>
      <p>Questa versione è datata {legalConfig.displayDate}. La durata della scelta è 182 giorni; una nuova richiesta può essere necessaria quando cambiano servizi o finalità. Aggiungere i collegamenti alle informative, senza cambiare i trattamenti, non azzera la scelta salvata.</p>
      <p>Questa versione aggiunge i due strumenti statistici Vercel e porta la revisione del consenso a 2: le precedenti scelte non li autorizzano e viene richiesta una nuova scelta. Sulle informative la lettura resta libera e il pannello è disponibile dal footer.</p>
      <p>Per i tuoi diritti e le richieste al titolare consulta la <a href="/privacy-policy#diritti">Privacy Policy</a>. Per approfondire: <a href={legalSources.cookieFaq}>FAQ cookie del Garante</a>.</p>
    </>,
  },
]

export default function CookiePolicy() {
  return <LegalLayout document={legalDocuments[1]} sections={sections} />
}
