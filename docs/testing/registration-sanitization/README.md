# Registration sanitization

Customer and vendor registration now normalize Unicode to NFC, remove unwanted control/invisible formatting characters from display text, trim/collapse whitespace, and canonicalize emails, phone formatting, registration codes and bank identifiers. Client normalization runs on blur and before validation/submission, so typing spaces within names still works normally.

Server middleware applies typed field allowlists to customer registration/OTP sending, vendor registration, and business/pickup/bank onboarding. Markup and malformed field types return 400; unexpected properties are discarded. Nested MongoDB operator, dotted and prototype-related keys are removed. Bank account numbers stay strings to retain leading zeros; their last four digits are derived server-side. Authentication rate-limit identity normalization matches email NFC normalization.

Passwords and file objects/contents are preserved exactly. Names with apostrophes, accents and non-Latin letters remain supported. Plain-text fields are not HTML-encoded in storage; React provides display escaping, and registration markup is rejected rather than treated as rich HTML. Existing backend file-content validation remains in force. No production data or real environment settings were changed.

Verification: **21 API/local regression groups and 13 browser groups passed**, with customer and vendor production builds passing.

- [API results](api-results.json), [API command log](api-check.log)
- [Browser results](ui/results.json): API boundaries are mocked for UI checks; no real registration/provider success is claimed.
- [Build results](builds.json)

API tests use a new loopback MongoDB replica set and actual local SMTP capture with synthetic `.invalid` recipients. Run `npm run test:registration` from `backend`. Browser checks reuse `docs/testing/registration-validation/check.cjs` with `REGISTRATION_CHECK_OUTPUT=docs/testing/registration-sanitization/ui`, preserving the previous validation evidence. No external email, payment or cloud upload is performed. Original audit and Phase 15A reports are preserved.
