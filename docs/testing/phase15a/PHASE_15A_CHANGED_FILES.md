# Phase 15A changed files

Date: 31 December 2026 (Asia/Kolkata). Approved scope: Phase 15A security/authentication only. No deployment or production data access. Original audit artifacts are preserved.

36 application/test/config files changed or added.

| File | Change | Scope |
| --- | --- | --- |
| admin/src/ApiServices/privateDocumentService.js | Added | Security/authentication, protected upload wiring, session client wiring or permanent test |
| admin/src/admin/Shops.jsx | Modified | Security/authentication, protected upload wiring, session client wiring or permanent test |
| admin/src/admin/VendorVerification.jsx | Modified | Security/authentication, protected upload wiring, session client wiring or permanent test |
| backend/app.js | Modified | Security/authentication, protected upload wiring, session client wiring or permanent test |
| backend/config/security.js | Added | Security/authentication, protected upload wiring, session client wiring or permanent test |
| backend/controllers/adminController.js | Modified | Security/authentication, protected upload wiring, session client wiring or permanent test |
| backend/controllers/authController.js | Modified | Security/authentication, protected upload wiring, session client wiring or permanent test |
| backend/controllers/contactController.js | Modified | Security/authentication, protected upload wiring, session client wiring or permanent test |
| backend/controllers/privateDocumentController.js | Added | Security/authentication, protected upload wiring, session client wiring or permanent test |
| backend/controllers/publicShopController.js | Modified | Security/authentication, protected upload wiring, session client wiring or permanent test |
| backend/controllers/rightSidebarNewsController.js | Modified | Security/authentication, protected upload wiring, session client wiring or permanent test |
| backend/controllers/vendorAuthController.js | Modified | Security/authentication, protected upload wiring, session client wiring or permanent test |
| backend/controllers/vendorOnboardingController.js | Modified | Security/authentication, protected upload wiring, session client wiring or permanent test |
| backend/middleware/adminAuth.js | Modified | Security/authentication, protected upload wiring, session client wiring or permanent test |
| backend/middleware/authMiddleware.js | Modified | Security/authentication, protected upload wiring, session client wiring or permanent test |
| backend/middleware/authRateLimit.js | Added | Security/authentication, protected upload wiring, session client wiring or permanent test |
| backend/middleware/secureUpload.js | Added | Security/authentication, protected upload wiring, session client wiring or permanent test |
| backend/middleware/vendorAuth.js | Modified | Security/authentication, protected upload wiring, session client wiring or permanent test |
| backend/models/AuthRateLimit.js | Added | Security/authentication, protected upload wiring, session client wiring or permanent test |
| backend/models/Otp.js | Modified | Security/authentication, protected upload wiring, session client wiring or permanent test |
| backend/models/Vendor.js | Modified | Security/authentication, protected upload wiring, session client wiring or permanent test |
| backend/package.json | Modified | Security/authentication, protected upload wiring, session client wiring or permanent test |
| backend/routes/adminRoutes.js | Modified | Security/authentication, protected upload wiring, session client wiring or permanent test |
| backend/routes/authRoutes.js | Modified | Security/authentication, protected upload wiring, session client wiring or permanent test |
| backend/routes/reviewRoutes.js | Modified | Security/authentication, protected upload wiring, session client wiring or permanent test |
| backend/routes/vendorProductRoutes.js | Modified | Security/authentication, protected upload wiring, session client wiring or permanent test |
| backend/routes/vendorRoutes.js | Modified | Security/authentication, protected upload wiring, session client wiring or permanent test |
| backend/security.env.example | Added | Security/authentication, protected upload wiring, session client wiring or permanent test |
| backend/server.js | Modified | Security/authentication, protected upload wiring, session client wiring or permanent test |
| backend/services/otpService.js | Added | Security/authentication, protected upload wiring, session client wiring or permanent test |
| backend/services/sessionIdentity.js | Added | Security/authentication, protected upload wiring, session client wiring or permanent test |
| backend/services/socketServer.js | Added | Security/authentication, protected upload wiring, session client wiring or permanent test |
| backend/tests/security-phase15a.cjs | Added | Security/authentication, protected upload wiring, session client wiring or permanent test |
| backend/utils/email.js | Modified | Security/authentication, protected upload wiring, session client wiring or permanent test |
| vendor/src/vendor/components/VendorNavbar.jsx | Modified | Security/authentication, protected upload wiring, session client wiring or permanent test |
| vendor/src/vendor/pages/Orders.jsx | Modified | Security/authentication, protected upload wiring, session client wiring or permanent test |

## Review evidence

[Full diff](evidence/implementation.diff), [before/after hashes](evidence/changed-files.json), [preservation checks](evidence/preservation.json). Original text sources are retained under `source-before/`; environment files were hashed but never copied. Backend package script `test:security` was added; Phase 15A did not change dependency versions or application lockfiles. Concurrent/unattributed changes to `OilFrontend/package.json` and `OilFrontend/package-lock.json` were detected and left intact. They are excluded from this patch and listed in [external-changes.json](evidence/external-changes.json).

## Phase artifacts

Five requested reports, `evidence/` JSON/logs/build outputs/history, source backups, `apply_auth.py` (historical one-time edit helper; do not rerun), `run_checks.py` (scoped builds/regressions), and `write_reports.py` (report generation/preservation checks). All phase artifacts live here; the original `docs/testing` reports/evidence remain unchanged.

Every phase-created artifact, source backup and build output is enumerated in [phase-artifact-manifest.json](evidence/phase-artifact-manifest.json). `verify_reports.py` checks report links, case totals, preservation and secret-value redaction.
