# Registration validation

Updated customer and vendor registration forms without changing their layouts or backend business rules.

- Customer: field-level validation on blur/submit, accessible error messages and first-error focus; normalized name/email/phone payload; six-digit OTP checks and paste support; duplicate submission guards.
- Vendor: password confirmation, required city, correctly placed licence checks, optional pincode/location/bank format checks, PDF/JPEG/PNG upload validation with a 5 MiB cap, declaration guard, and full revalidation before the first registration API call. Optional licences, documents and bank details remain optional.
- Password minimum remains six characters, matching existing API behavior; whitespace-only passwords are rejected.

Changed source files:

- `frontend/src/pages/Register.jsx`
- `frontend/src/lib/registrationValidation.js`
- `vendor/src/vendor/pages/Register.jsx`
- `vendor/src/lib/schemas/registrationValidation.js`

Verification: **13 browser checks passed**, with customer and vendor production builds both passing. [Browser results](results.json), [build results](builds.json), [customer error screenshot](customer-errors.png).

`node docs/testing/registration-validation/check.cjs` runs the UI checks using isolated browser contexts and ports 5183/5185. API responses are intercepted explicitly for UI testing: no real customer/vendor accounts, emails, OTP deliveries or cloud uploads are created. These checks verify client validation and request formation, not provider integration. Server-side validation remains authoritative. Original audit and Phase 15A evidence are unchanged.
