import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { MotionProvider } from './components/MotionProvider'
import { SiteNebbia } from './components/SiteNebbia'
import { VisitedLinks } from './components/VisitedLinks'
import { ImpulsoSoft } from './components/ImpulsoSoft'
import './index.css'
import './components/Brace.css'
import 'vanilla-cookieconsent/dist/cookieconsent.css'
import './styles/cookie-consent.css'
import { initializeCookieConsent } from './lib/cookie-consent'
import Home from './Home'
import PrivacyPolicy from './pages/legal/PrivacyPolicy'
import CookiePolicy from './pages/legal/CookiePolicy'
import { getLegalDocument } from './lib/legal-config'
import { applyLegalMetadata } from './lib/legal-metadata'

const legalDocument = getLegalDocument(window.location.pathname)
if (legalDocument) applyLegalMetadata(legalDocument)
void initializeCookieConsent()

const application = (
  <StrictMode>
    <MotionProvider>
      <SiteNebbia />
      <VisitedLinks />
      <ImpulsoSoft />
      {legalDocument?.id === 'privacy' ? <PrivacyPolicy /> : legalDocument?.id === 'cookies' ? <CookiePolicy /> : <Home />}
    </MotionProvider>
  </StrictMode>
)

const root = document.getElementById('root')!
if (legalDocument && root.hasChildNodes()) hydrateRoot(root, application)
else createRoot(root).render(application)
