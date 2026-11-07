// GTM sandboxed custom tag template, NOT a browser script or Custom HTML tag.
// Fields and permissions: ../COOKIE-CONSENT.md. Install manually; no remote edits.
const updateConsentState = require('updateConsentState');
const createQueue = require('createQueue');
const push = createQueue('dataLayer');
const state = value => value === true ? 'granted' : 'denied';

updateConsentState({
  analytics_storage: state(data.analytics),
  ad_storage: state(data.marketing),
  ad_user_data: state(data.marketing),
  ad_personalization: state(data.marketing),
  functionality_storage: state(data.preferences),
  personalization_storage: state(data.preferences),
  security_storage: 'granted'
});

// updateConsentState takes precedence over queued dataLayer items after this
// event finishes. No measurement tag may run on cookie_consent_update itself.
if (data.reloadRequired === false) {
  push({
    event: 'cookie_consent_ready',
    consent_source: data.source,
    consent_revision: data.revision,
    consent_sequence: data.sequence,
    consent_preferences: data.preferences === true,
    consent_analytics: data.analytics === true,
    consent_marketing: data.marketing === true,
    consent_reload_required: false
  });
}
data.gtmOnSuccess();
