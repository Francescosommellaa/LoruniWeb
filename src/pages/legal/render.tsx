// Build-only entry: React's existing server renderer emits static legal content.
// This module is not imported by the client entry.
import { createElement, StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { MotionProvider } from '../../components/MotionProvider'
import PrivacyPolicy from './PrivacyPolicy'
import CookiePolicy from './CookiePolicy'
import type { LegalDocument } from '../../lib/legal-config'

export function renderLegalDocument(id: LegalDocument['id']) {
  return renderToString(createElement(StrictMode, null,
    createElement(MotionProvider, null, createElement(id === 'privacy' ? PrivacyPolicy : CookiePolicy)),
  ))
}
