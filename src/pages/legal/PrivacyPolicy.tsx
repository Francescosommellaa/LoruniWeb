import { legalAudit, legalConfig, legalDocuments, legalSources } from '../../lib/legal-config'
import { showCookiePreferences } from '../../lib/cookie-consent'
import { Confirmation, LegalLayout, type LegalSection } from './LegalLayout'

const { controller, confirmations } = legalConfig

const sections: LegalSection[] = [
  {
    id: 'titolare', title: 'Titolare e contatti', content: <>
      <p>Il titolare del trattamento è <strong>{controller.name}</strong>, {controller.capacity}. LORUNI è il nome del progetto commerciale e non identifica, attualmente, una società costituita.</p>
      <address>
        <p>{controller.address}</p>
        <p>Richieste privacy: <a href={`mailto:${controller.privacyEmail}`}>{controller.privacyEmail}</a></p>
        <p>Email del titolare: <a href={`mailto:${controller.personalEmail}`}>{controller.personalEmail}</a></p>
        <p>Telefono: <a href={`tel:${controller.phone}`}>{controller.phone}</a> · {controller.phoneNote}.</p>
      </address>
    </>,
  },
  {
    id: 'ambito', title: 'A chi si rivolge questa informativa', content: <>
      <p>Questa informativa riguarda la landing page del cocktail bar LORUNI e le richieste inviate ai recapiti indicati. Il sito non gestisce pagamenti, account o prenotazioni online. Non si estende automaticamente ad altri trattamenti del locale o ai siti raggiunti tramite collegamenti esterni.</p>
      <p>Il riferimento è il <a href={legalSources.gdpr}>Regolamento (UE) 2016/679</a>, insieme al <a href={legalSources.code}>Codice Privacy italiano</a>. Per cookie e preferenze consulta anche la <a href="/cookie-policy">Cookie Policy</a>.</p>
    </>,
  },
  {
    id: 'dati', title: 'Quali dati sono coinvolti', content: <>
      <ul>
        <li>Dati della connessione: indirizzo IP, risorsa richiesta, data e ora, informazioni del browser e risposta del servizio di hosting.</li>
        <li>Scelta sui cookie: categorie accettate o rifiutate, revisione, identificativo della scelta e relativi orari, conservati sul dispositivo.</li>
        <li>Con Statistiche accettate e Analytics attivo: dati di visita e sessione, pagine consultate, informazioni tecniche del browser e identificativi statistici.</li>
        <li>Se ci contatti: recapiti e contenuto che scegli di comunicare tramite email o telefono.</li>
      </ul>
    </>,
  },
  {
    id: 'navigazione', title: 'Navigazione, funzionamento e sicurezza', content: <>
      <p>Vercel distribuisce le pagine e le risorse del sito. I dati della connessione sono necessari a ricevere e soddisfare la richiesta del browser; la piattaforma può trattare informazioni tecniche anche per protezione e diagnosi del servizio.</p>
      <p>Il cookie tecnico ricorda la tua scelta sui consensi. Il font Manrope e i loghi sono serviti dal sito.</p>
      <p>{legalAudit.hosting.value}</p>
      <Confirmation value={confirmations.technicalLegalBasis} missing="base giuridica GDPR dei trattamenti tecnici e di sicurezza e, se invocato, lo specifico interesse legittimo" />
    </>,
  },
  {
    id: 'contatti', title: 'Informazioni che scegli di inviarci', content: <>
      <p>Il sito attuale non contiene moduli, account, newsletter, prenotazioni o acquisti. L’uso dei recapiti è facoltativo: un’email o una telefonata comportano la comunicazione dei dati necessari a gestire la richiesta.</p>
      <p>Non inviare informazioni sensibili o documenti non necessari. I collegamenti email e telefono aprono gli strumenti del tuo dispositivo; non inviano messaggi automaticamente.</p>
      <p>{legalAudit.email.value}</p>
      <Confirmation value={confirmations.emailProviders} missing="servizi che ricevono e conservano le comunicazioni, incluso l’instradamento della casella ciao@loruni.it" />
      <p>Informative dei servizi: <a href={legalSources.googlePrivacy}>posta Google</a> e <a href={legalSources.arubaPrivacy}>Aruba</a>. Puoi chiedere al titolare chiarimenti sulla gestione concreta dei recapiti.</p>
    </>,
  },
  {
    id: 'finalita', title: 'Finalità, basi giuridiche e libertà di scelta', content: <>
      <dl className="legal-definitions">
        <dt>Fornire le pagine, ricordare la scelta e proteggere il servizio</dt>
        <dd>{confirmations.technicalLegalBasis} Il cookie strettamente necessario non richiede il consenso previsto per i tracciatori facoltativi.</dd>
        <dt>Analizzare visite e prestazioni con Google Analytics 4 e gli strumenti Vercel</dt>
        <dd>Solo previa scelta della categoria Statistiche: consenso, articolo 6, paragrafo 1, lettera a), GDPR. Non è necessario per leggere le pagine.</dd>
        <dt>Gestire le richieste inviate ai recapiti</dt>
        <dd><Confirmation value={confirmations.contactLegalBasis} missing="base giuridica appropriata alle richieste effettivamente gestite" /></dd>
      </dl>
      <p>I dati tecnici di connessione servono alla consegna delle risorse richieste. Contatti e statistiche sono facoltativi: non fornirli non impedisce di visitare il sito o leggere le informative.</p>
    </>,
  },
  {
    id: 'statistiche', title: 'Statistiche e Google Tag Manager', content: <>
      <p>Il sito utilizza Google Tag Manager (GTM-TDJ3BSZL) per gestire Google Analytics 4 (G-M783ZW5QCD) con Consent Mode v2. Il contenitore viene caricato solo dopo consenso a Statistiche o Marketing; la sola categoria Marketing non autorizza Analytics.</p>
      <p>{legalAudit.google.value}</p>
      <p>{legalAudit.production.value}</p>
      <p>{legalAudit.vercelStatistics.value}</p>
      <p>Approfondimenti: <a href={legalSources.vercelAnalytics}>dati Web Analytics</a> e <a href={legalSources.vercelSpeed}>dati Speed Insights</a>. I dati statistici descrivono il solo pubblico che acconsente; le prestazioni possono essere misurate dal momento del consenso.</p>
      <p>Google Ads e Meta Pixel non risultano attivi. Le categorie Preferenze e Marketing non hanno, oggi, servizi facoltativi collegati dal sito. Non sono previsti processi decisionali automatizzati con effetti giuridici o analogamente significativi.</p>
    </>,
  },
  {
    id: 'destinatari', title: 'Fornitori e destinatari', content: <>
      <ul>
        <li>Vercel, per hosting e distribuzione delle risorse sul piano Hobby; dopo il consenso anche per Web Analytics e Speed Insights.</li>
        <li>Google, per Tag Manager dopo il consenso pertinente e per Analytics quando è autorizzato e attivo.</li>
        <li>I fornitori di posta e telefonia coinvolti se utilizzi i recapiti di contatto.</li>
      </ul>
      <Confirmation value={confirmations.providerRoles} missing="entità contrattuali, ruoli privacy, accordi applicabili, soggetti autorizzati all’accesso ed eventuali ulteriori destinatari" />
      <p>Puoi consultare direttamente <a href={legalSources.vercelPrivacy}>privacy Vercel</a>, <a href={legalSources.vercelAnalytics}>privacy Web Analytics</a>, <a href={legalSources.vercelSpeed}>privacy Speed Insights</a>, <a href={legalSources.googlePrivacy}>privacy Google</a>, <a href={legalSources.googlePartners}>servizi Google sui siti partner</a> e <a href={legalSources.arubaPrivacy}>privacy Aruba</a>.</p>
      <p>Il piano Hobby e i suoi limiti non costituiscono un’esenzione dagli obblighi privacy. Il <a href={legalSources.vercelDpa}>DPA pubblico Vercel</a> dichiara applicazione ai piani Pro ed Enterprise: non viene presentato come accordo applicabile al nostro piano Hobby. I riferimenti dei fornitori integrano questa informativa e non sostituiscono le responsabilità del titolare.</p>
    </>,
  },
  {
    id: 'trasferimenti', title: 'Trattamenti e trasferimenti internazionali', content: <>
      <p>L’utilizzo di fornitori internazionali richiede di verificare dove sono trattati i dati e quali condizioni si applicano all’account del titolare. Non si presume che i dati restino solo nell’Unione europea.</p>
      <Confirmation value={confirmations.internationalTransfers} missing="paesi, destinatari, eventuali decisioni di adeguatezza o altre garanzie effettivamente applicabili e modalità per ottenerne copia" />
      <p>Riferimenti diretti: <a href={legalSources.vercelPrivacy}>Vercel, trasferimenti e diritti</a> e <a href={legalSources.googlePrivacy}>Google, trattamento e trasferimenti</a>. La loro documentazione pubblica non dimostra da sola quali accordi siano stati sottoscritti per questo sito.</p>
    </>,
  },
  {
    id: 'conservazione', title: 'Per quanto tempo', content: <>
      <p>Il cookie di consenso rimane sul dispositivo per 182 giorni dalla scelta o dall’ultima modifica, salvo cancellazione anticipata. La durata dei cookie è distinta dalla conservazione dei dati presso i fornitori.</p>
      <Confirmation value={confirmations.hostingRetention} missing="periodi o criteri di conservazione dei dati di navigazione e dei log, comprese eventuali copie o esportazioni" />
      <Confirmation value={confirmations.analyticsRetention} missing="conservazione dei dati Analytics impostata nella proprietà e delle eventuali esportazioni" />
      <p>La <a href={legalSources.googleRetention}>conservazione GA4</a> è distinta dalla scadenza dei cookie. Per Vercel, la finestra documentata di un’ora dei Runtime Logs su Hobby riguarda la consultazione di quei log: non rappresenta la conservazione complessiva di dati tecnici, backup o altri registri.</p>
      <Confirmation value={confirmations.vercelStatisticsRetention} missing="conservazione effettiva di Web Analytics e Speed Insights, dati aggregati ed eventuali esportazioni nel piano e negli accordi applicabili" />
      <Confirmation value={confirmations.contactRetention} missing="periodi o criteri per email, telefonate e richieste privacy" />
    </>,
  },
  {
    id: 'diritti', title: 'I tuoi diritti', content: <>
      <p>Nei casi previsti puoi conoscere e ottenere i tuoi dati, correggerli, chiederne la cancellazione o limitarne l’utilizzo. Puoi opporti quando ne ricorrono i presupposti; la portabilità si applica alle condizioni previste dal GDPR.</p>
      <p>Questi diritti non sono assoluti: eventuali limiti devono essere motivati. Consulta le <a href={legalSources.rights}>indicazioni del Garante per esercitarli</a>.</p>
    </>,
  },
  {
    id: 'revoca', title: 'Revocare o modificare il consenso', content: <>
      <p>Puoi cambiare scelta da “Preferenze cookie”, senza perdere l’accesso alle informative. La revoca opera per il futuro e non rende illeciti i trattamenti già svolti sulla base del consenso precedente.</p>
      <p>Quando occorre interrompere servizi già caricati, la pagina si ricarica. La revoca rimuove i cookie conosciuti gestiti dal sito; non elimina retroattivamente dati già ricevuti dai fornitori.</p>
      <button type="button" className="legal-preferences" onClick={showCookiePreferences} aria-haspopup="dialog">Apri le preferenze cookie</button>
    </>,
  },
  {
    id: 'richieste', title: 'Come inviare una richiesta privacy', content: <>
      <p>Scrivi a <a href={`mailto:${controller.privacyEmail}`}>{controller.privacyEmail}</a>, indicando la richiesta e i dati utili a identificarne l’oggetto. Se ci sono ragionevoli dubbi sull’identità, potranno servire informazioni aggiuntive proporzionate.</p>
      <p>Il riscontro segue i termini dell’articolo 12 GDPR: normalmente entro un mese; un’eventuale estensione deve essere comunicata e motivata nei termini previsti.</p>
    </>,
  },
  {
    id: 'reclamo', title: 'Reclamo al Garante', content: <>
      <p>Se ritieni che i tuoi dati siano trattati in violazione delle regole, puoi presentare reclamo al Garante per la protezione dei dati personali, senza rinunciare agli altri rimedi disponibili.</p>
      <p>Trovi modalità e riferimenti sul <a href={legalSources.rights}>sito ufficiale del Garante</a>.</p>
    </>,
  },
  {
    id: 'aggiornamenti', title: 'Aggiornamenti dell’informativa', content: <>
      <p>La data in apertura identifica questa versione. Prima di introdurre nuovi trattamenti saranno aggiornate le informazioni pertinenti; nuove finalità o nuovi servizi facoltativi possono richiedere una nuova scelta del consenso.</p>
      <p>I soli collegamenti a queste pagine non modificano le finalità e non azzerano le scelte già salvate.</p>
    </>,
  },
]

export default function PrivacyPolicy() {
  return <LegalLayout document={legalDocuments[0]} sections={sections} />
}
