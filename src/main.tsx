import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionProvider } from './components/MotionProvider'
import './index.css'
import 'vanilla-cookieconsent/dist/cookieconsent.css'
import './styles/cookie-consent.css'
import { initializeCookieConsent } from './lib/cookie-consent'
import App from './App'

void initializeCookieConsent()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionProvider><App /></MotionProvider>
  </StrictMode>,
)
