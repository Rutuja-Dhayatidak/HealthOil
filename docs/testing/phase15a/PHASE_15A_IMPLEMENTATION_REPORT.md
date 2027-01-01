# Phase 15A implementation report

Date: 31 December 2026 (Asia/Kolkata). Approved scope: Phase 15A security/authentication only. No deployment or production data access. Original audit artifacts are preserved.

| Metric | Result |
| --- | --- |
| scoped_defects | 12 |
| fixed_verified | 11 |
| still_failing | 0 |
| blocked | 1 |
| regression_tests_executed | 79 |
| regression_tests_passed | 79 |
| regression_tests_failed | 0 |
| provider_test_cases_blocked | 2 |
| builds | {"frontend": "PASS", "admin": "PASS", "vendor": "PASS"} |
| baseline_defects | 37 |
| remaining_registered_defects | 26 |
| remaining_defects_by_severity | {"Critical": 5, "High": 16, "Medium": 5} |
| changed_application_files | 36 |
| baseline_preserved | True |
| verdict | NOT READY FOR PRODUCTION |
| phase15b_started | False |

## Scope and preservation

The original audit was read before editing. The existing MongoDB Memory Server/Supertest tooling and loopback egress guard were reused in a separate permanent suite. [preservation.json](evidence/preservation.json) verifies original audit files, real environment files and unrelated order/inventory/payment/coupon/settlement implementation files. No dependency upgrades, destructive Git operations, live provider transactions, external email or deployment occurred. No UI layout was redesigned. Vendor socket credential wiring and admin authenticated KYC downloads were updated to match backend security.

## BUG-026 — FIXED

| Field | Evidence / implementation |
| --- | --- |
| original_problem | Google verification failure falls back to decoded claims |
| verified_root_cause | Verified source behavior: Verification catch path accepts decoded claims after an audience comparison |
| implementation | Remove decode-only fallback; require official verification and validate issuer/audience/expiry/issued-at/verified email before database writes or session issuance. |
| changed_files | ["backend/controllers/authController.js"] |
| test_ids | ["STATIC-OAUTH", "GOOGLE-POSITIVE-CONTRACT", "GOOGLE-OFFICIAL-REJECTION", "GOOGLE-CLAIM-issuer", "GOOGLE-CLAIM-audience", "GOOGLE-CLAIM-expiry", "GOOGLE-CLAIM-email", "GOOGLE-CLAIM-issued-at"] |
| expected | All listed local regression assertions pass; external verification is stated separately |
| actual | {"passed": 8, "failed": [], "modes": {"mocked provider contract + real local API/database": 7, "real local integration": 1}} |
| evidence | ["evidence/regressions.json", "evidence/http-evidence.json", "evidence/security-regression.log", "evidence/implementation.diff"] |
| status | FIXED |
| remaining_limitations | Real Google identity login remains BLOCKED; positive provider result is a labeled mocked contract test. |
| severity | Critical |

## BUG-027 — FIXED

| Field | Evidence / implementation |
| --- | --- |
| original_problem | Vendor OTP has a fixed code and no persisted challenge |
| verified_root_cause | Verified source behavior: Source compares against a fixed literal; sender returns a mock success |
| implementation | Replace fixed vendor OTP with crypto.randomInt challenges, keyed digests and atomic consumption bound to vendor account, normalized email, platform and purpose. |
| changed_files | ["backend/controllers/vendorAuthController.js", "backend/models/Otp.js", "backend/services/otpService.js"] |
| test_ids | ["STATIC-VENDOR-OTP", "OTP-REUSE", "OTP-INCORRECT-ATTEMPTS", "OTP-PURPOSE", "OTP-ACCOUNT-BINDING", "OTP-CONCURRENT", "OTP-CONCURRENT-SEND", "OTP-LEGACY"] |
| expected | All listed local regression assertions pass; external verification is stated separately |
| actual | {"passed": 8, "failed": [], "modes": {"real local integration": 8}} |
| evidence | ["evidence/regressions.json", "evidence/http-evidence.json", "evidence/security-regression.log", "evidence/implementation.diff"] |
| status | FIXED |
| remaining_limitations | Contact OTP is now real email verification. Existing password-login/onboarding policy remains unchanged; INACTIVE onboarding accounts may log in. |
| severity | Critical |

## BUG-001 — FIXED

| Field | Evidence / implementation |
| --- | --- |
| original_problem | Suspended vendor login and existing session restriction |
| verified_root_cause | Login issues a session without checking vendorStatus; protectVendor verifies the role without loading current vendor account status. |
| implementation | Load vendor account on every protected request and reject SUSPENDED; reject suspended login; disconnect current vendor sockets on admin suspension. |
| changed_files | ["backend/controllers/vendorAuthController.js", "backend/middleware/vendorAuth.js", "backend/controllers/adminController.js"] |
| test_ids | ["AUTH-SUSPENDED-VENDOR", "VENDOR-REACTIVATE", "VENDOR-ISOLATION"] |
| expected | All listed local regression assertions pass; external verification is stated separately |
| actual | {"passed": 3, "failed": [], "modes": {"real local integration": 3}} |
| evidence | ["evidence/regressions.json", "evidence/http-evidence.json", "evidence/security-regression.log", "evidence/implementation.diff"] |
| status | FIXED |
| remaining_limitations | Previously issued sessions are checked against current database status. Historical records remain intact. |
| severity | High |

## BUG-002 — FIXED

| Field | Evidence / implementation |
| --- | --- |
| original_problem | Vendor OTP delivery contract |
| verified_root_cause | OTP sender unconditionally returns a success response and does not persist a challenge. |
| implementation | Persist delivery state; only activate challenge after SMTP acceptance; revoke failed challenges and return 502; never return or log a code. Authentication email callers request truthful failure handling. |
| changed_files | ["backend/controllers/vendorAuthController.js", "backend/services/otpService.js", "backend/utils/email.js"] |
| test_ids | ["AUTH-VENDOR-OTP-SEND", "OTP-DELIVERY-FAILURE", "OTP-COOLDOWN", "OTP-RESEND", "AUTH-REGISTER", "AUTH-RESET"] |
| expected | All listed local regression assertions pass; external verification is stated separately |
| actual | {"passed": 6, "failed": [], "modes": {"real local integration": 6}} |
| evidence | ["evidence/regressions.json", "evidence/http-evidence.json", "evidence/security-regression.log", "evidence/implementation.diff"] |
| status | FIXED |
| remaining_limitations | Real loopback SMTP capture/rejection tested. No external customer emails sent. SMTP acceptance does not guarantee final inbox placement. Other non-auth email callers retain baseline behavior. |
| severity | High |

## BUG-003 — FIXED

| Field | Evidence / implementation |
| --- | --- |
| original_problem | Customer registration rejects aged OTP before TTL cleanup |
| verified_root_cause | Registration queries email and OTP without a createdAt expiry condition; TTL cleanup is asynchronous. |
| implementation | Require explicit expiresAt > now and positive attempts before atomic challenge consumption; legacy plaintext records are never accepted. |
| changed_files | ["backend/controllers/authController.js", "backend/services/otpService.js", "backend/models/Otp.js"] |
| test_ids | ["AUTH-EXPIRED-OTP", "AUTH-RESET-EXPIRED", "OTP-CONCURRENT", "OTP-LEGACY"] |
| expected | All listed local regression assertions pass; external verification is stated separately |
| actual | {"passed": 4, "failed": [], "modes": {"real local integration": 4}} |
| evidence | ["evidence/regressions.json", "evidence/http-evidence.json", "evidence/security-regression.log", "evidence/implementation.diff"] |
| status | FIXED |
| remaining_limitations | Existing createdAt TTL index requires the documented index migration, especially before extending configured OTP lifetime. |
| severity | High |

## BUG-010 — FIXED

| Field | Evidence / implementation |
| --- | --- |
| original_problem | Public reviews do not expose customer email and phone |
| verified_root_cause | The unprotected vendor-review route populates name, email and phone. |
| implementation | Whitelist public review fields and populate only customer name without customer ID; omit order/account/contact metadata; retain authorized review actions and admin user access. |
| changed_files | ["backend/routes/reviewRoutes.js", "backend/controllers/publicShopController.js"] |
| test_ids | ["PUBLIC-REVIEW-PRIVACY", "REVIEW-AUTHORIZED"] |
| expected | All listed local regression assertions pass; external verification is stated separately |
| actual | {"passed": 2, "failed": [], "modes": {"real local integration": 2}} |
| evidence | ["evidence/regressions.json", "evidence/http-evidence.json", "evidence/security-regression.log", "evidence/implementation.diff"] |
| status | FIXED |
| remaining_limitations | No wider redesign or administrative role-policy change. |
| severity | High |

## BUG-011 — FIXED

| Field | Evidence / implementation |
| --- | --- |
| original_problem | Suspended approved vendor hidden from storefront |
| verified_root_cause | Public shop filter accepts onboarding APPROVED OR vendor ACTIVE, allowing an approved but suspended seller. |
| implementation | Exclude suspended vendor shops/details/products before counting/pagination; deny suspended store pincode/review discovery and filter sidebar items linked to ineligible products. |
| changed_files | ["backend/controllers/publicShopController.js", "backend/controllers/rightSidebarNewsController.js", "backend/routes/reviewRoutes.js"] |
| test_ids | ["PUBLIC-SUSPENDED-SHOP", "PUBLIC-SUSPENDED-PRODUCT", "PUBLIC-SUSPENDED-RELATED", "VENDOR-REACTIVATE"] |
| expected | All listed local regression assertions pass; external verification is stated separately |
| actual | {"passed": 4, "failed": [], "modes": {"real local integration": 4}} |
| evidence | ["evidence/regressions.json", "evidence/http-evidence.json", "evidence/security-regression.log", "evidence/implementation.diff"] |
| status | FIXED |
| remaining_limitations | Checkout/payment implementation is outside this phase and remains unchanged. No historical order, vendor, product or review is deleted. |
| severity | High |

## BUG-013 — FIXED

| Field | Evidence / implementation |
| --- | --- |
| original_problem | Socket connection requires authentication |
| verified_root_cause | No Socket.io authentication middleware is installed; joinVendorRoom trusts the provided vendor ID. |
| implementation | Authenticate handshake using existing session verification and current account state; derive rooms on server; deny foreign room requests; enforce expiry and recheck status; send auth from existing vendor clients. |
| changed_files | ["backend/server.js", "backend/services/socketServer.js", "backend/services/sessionIdentity.js", "vendor/src/vendor/components/VendorNavbar.jsx", "vendor/src/vendor/pages/Orders.jsx"] |
| test_ids | ["SOCKET-AUTH", "SOCKET-INVALID", "SOCKET-EXPIRED", "SOCKET-AUTHORIZED", "SOCKET-CUSTOMER", "SOCKET-ADMIN", "SOCKET-EVENT", "SOCKET-RECONNECT", "SOCKET-SUSPENDED"] |
| expected | All listed local regression assertions pass; external verification is stated separately |
| actual | {"passed": 9, "failed": [], "modes": {"real local integration": 9}} |
| evidence | ["evidence/regressions.json", "evidence/http-evidence.json", "evidence/security-regression.log", "evidence/implementation.diff"] |
| status | FIXED |
| remaining_limitations | Transport event test uses a synthetic new-order payload, not a paid order. Admin suspension disconnects immediately; out-of-band database status changes are detected within configured polling interval (15 seconds default). |
| severity | High |

## BUG-014 — FIXED

| Field | Evidence / implementation |
| --- | --- |
| original_problem | Invalid credential requests are throttled |
| verified_root_cause | No authentication throttling middleware was found; all 30 invalid login attempts returned 401 without throttling. |
| implementation | Atomic MongoDB fixed-window counters across workers; network and network/account limits; meaningful 429 and Retry-After; fail closed with 503 if persistence fails; explicit proxy trust. |
| changed_files | ["backend/models/AuthRateLimit.js", "backend/middleware/authRateLimit.js", "backend/routes/authRoutes.js", "backend/routes/vendorRoutes.js", "backend/routes/adminRoutes.js", "backend/app.js"] |
| test_ids | ["SECURITY-RATE-LIMIT", "RATE-vendors", "RATE-admin", "RATE-OTP-SEND", "RATE-VENDOR-OTP-VERIFY", "RATE-CUSTOMER-RECOVERY", "RATE-VENDOR-RECOVERY", "RATE-CUSTOMER-RESET", "RATE-VENDOR-RESET", "RATE-CONCURRENT", "PROXY-SPOOF", "PROXY-TRUSTED", "PROXY-CONFIG"] |
| expected | All listed local regression assertions pass; external verification is stated separately |
| actual | {"passed": 13, "failed": [], "modes": {"real local integration": 13}} |
| evidence | ["evidence/regressions.json", "evidence/http-evidence.json", "evidence/security-regression.log", "evidence/implementation.diff"] |
| status | FIXED |
| remaining_limitations | No permanent global account lockout. Distributed abuse across networks still warrants deployment-level monitoring/WAF policy. Fixed windows permit boundary bursts. |
| severity | High |

## BUG-028 — FIXED

| Field | Evidence / implementation |
| --- | --- |
| original_problem | Authentication configuration silently falls back to a fixed signing secret |
| verified_root_cause | Verified source behavior: Missing configuration selects a source-defined value |
| implementation | Remove every fixed JWT_SECRET fallback; validate at least 32 bytes of non-placeholder configured material; use established JWT verification with HS256; validate configuration before application initialization. |
| changed_files | ["backend/config/security.js", "backend/app.js", "backend/controllers/authController.js", "backend/controllers/vendorAuthController.js", "backend/controllers/adminController.js", "backend/controllers/contactController.js", "backend/middleware/authMiddleware.js", "backend/middleware/adminAuth.js", "backend/middleware/vendorAuth.js"] |
| test_ids | ["STATIC-SECRET", "STARTUP-SECRET", "AUTH-LOGIN"] |
| expected | All listed local regression assertions pass; external verification is stated separately |
| actual | {"passed": 3, "failed": [], "modes": {"real local integration": 3}} |
| evidence | ["evidence/regressions.json", "evidence/http-evidence.json", "evidence/security-regression.log", "evidence/implementation.diff"] |
| status | FIXED |
| remaining_limitations | Operators must provision a securely generated secret. Rotating it invalidates existing sessions and OTP verifiers. No real environment secret was changed or printed. |
| severity | High |

## BUG-029 — BLOCKED

| Field | Evidence / implementation |
| --- | --- |
| original_problem | Vendor and product cloud uploads lack request file-size limits |
| verified_root_cause | Verified source behavior: Vendor upload has no limits; product Cloudinary upload also has no limits; news and CSV uploads do have limits |
| implementation | Bound multipart bytes/files/fields and validate extension/MIME/content structure before storage. Check product ownership first. Store new KYC assets as Cloudinary authenticated; retrieve through owner/admin endpoint with no-store attachment response; fail closed for legacy public files. |
| changed_files | ["backend/middleware/secureUpload.js", "backend/routes/vendorRoutes.js", "backend/routes/vendorProductRoutes.js", "backend/controllers/vendorOnboardingController.js", "backend/controllers/privateDocumentController.js", "backend/models/Vendor.js", "backend/app.js", "admin/src/ApiServices/privateDocumentService.js", "admin/src/admin/Shops.jsx", "admin/src/admin/VendorVerification.jsx"] |
| test_ids | ["STATIC-UPLOAD", "UPLOAD-TYPE-kyc", "UPLOAD-TYPE-product", "UPLOAD-TYPE-profile", "UPLOAD-CONTENT-kyc", "UPLOAD-CONTENT-product", "UPLOAD-CONTENT-profile", "UPLOAD-SIZE-kyc", "UPLOAD-SIZE-product", "UPLOAD-SIZE-profile", "UPLOAD-COUNT", "UPLOAD-STRUCTURE", "UPLOAD-MISSING", "UPLOAD-OWNERSHIP", "UPLOAD-KYC-ACCESS", "UPLOAD-LEGACY", "PRIVATE-DOWNLOAD-CONTRACT"] |
| expected | All listed local regression assertions pass; external verification is stated separately |
| actual | {"passed": 17, "failed": [], "modes": {"mocked Cloudinary storage boundary + real multipart/API/database": 1, "real local integration": 15, "mocked Cloudinary download boundary + real local authorization": 1}} |
| evidence | ["evidence/regressions.json", "evidence/http-evidence.json", "evidence/security-regression.log", "evidence/implementation.diff"] |
| status | BLOCKED |
| remaining_limitations | BLOCKED for complete remediation: real private Cloudinary upload/download and existing public KYC asset revocation/migration are not verified. Header/container inspection is not a full decoder, antivirus or PDF sanitization. Multi-file remote partial-failure cleanup is not established. |
| severity | High |

## BUG-037 — FIXED

| Field | Evidence / implementation |
| --- | --- |
| original_problem | HTTP and socket origins allow every site |
| verified_root_cause | Verified source behavior: HTTP cors() and server socket origin * are unrestricted; vendor client enables credentials |
| implementation | Explicit environment allowlist with credential support; validate origins; restrict HTTP and Socket.IO engine handshakes; allow originless native/server clients while retaining authentication. |
| changed_files | ["backend/config/security.js", "backend/app.js", "backend/services/socketServer.js"] |
| test_ids | ["STATIC-CORS", "CORS-PREFLIGHT", "CORS-SOCKET", "STATIC-SECRET"] |
| expected | All listed local regression assertions pass; external verification is stated separately |
| actual | {"passed": 4, "failed": [], "modes": {"real local integration": 4}} |
| evidence | ["evidence/regressions.json", "evidence/http-evidence.json", "evidence/security-regression.log", "evidence/implementation.diff"] |
| status | FIXED |
| remaining_limitations | Production origins must be configured explicitly. No guessed production URLs are introduced. CORS is not an authentication control. |
| severity | Medium |

## Required deployment preparation

Read [configuration and migration requirements](PHASE_15A_CONFIGURATION_REQUIREMENTS.md). New configuration is deliberately fail-closed. Existing secrets were not rotated and production origins were not guessed. KYC legacy migration is not performed automatically; no existing vendor/customer/order records were deleted.

## Remaining project blockers

Concurrent cancellation refunds/restocks, inventory lost updates, vendor rejection refunds, negative product edits, coupon counters/pricing, payment reporting, financial reconciliation/idempotency, sample settlements, dependency advisories and original full-workflow/UI/recovery coverage remain outside this phase. The production verdict remains NOT READY. Stop here: Phase 15B has not started.
