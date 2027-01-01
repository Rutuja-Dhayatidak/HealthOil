# Phase 15A bug status

Date: 31 December 2026 (Asia/Kolkata). Approved scope: Phase 15A security/authentication only. No deployment or production data access. Original audit artifacts are preserved.

| Bug | Status | Original issue | Test IDs | Remaining limit |
| --- | --- | --- | --- | --- |
| BUG-026 | FIXED | Google verification failure falls back to decoded claims | STATIC-OAUTH, GOOGLE-POSITIVE-CONTRACT, GOOGLE-OFFICIAL-REJECTION, GOOGLE-CLAIM-issuer, GOOGLE-CLAIM-audience, GOOGLE-CLAIM-expiry, GOOGLE-CLAIM-email, GOOGLE-CLAIM-issued-at | Real Google identity login remains BLOCKED; positive provider result is a labeled mocked contract test. |
| BUG-027 | FIXED | Vendor OTP has a fixed code and no persisted challenge | STATIC-VENDOR-OTP, OTP-REUSE, OTP-INCORRECT-ATTEMPTS, OTP-PURPOSE, OTP-ACCOUNT-BINDING, OTP-CONCURRENT, OTP-CONCURRENT-SEND, OTP-LEGACY | Contact OTP is now real email verification. Existing password-login/onboarding policy remains unchanged; INACTIVE onboarding accounts may log in. |
| BUG-001 | FIXED | Suspended vendor login and existing session restriction | AUTH-SUSPENDED-VENDOR, VENDOR-REACTIVATE, VENDOR-ISOLATION | Previously issued sessions are checked against current database status. Historical records remain intact. |
| BUG-002 | FIXED | Vendor OTP delivery contract | AUTH-VENDOR-OTP-SEND, OTP-DELIVERY-FAILURE, OTP-COOLDOWN, OTP-RESEND, AUTH-REGISTER, AUTH-RESET | Real loopback SMTP capture/rejection tested. No external customer emails sent. SMTP acceptance does not guarantee final inbox placement. Other non-auth email callers retain baseline behavior. |
| BUG-003 | FIXED | Customer registration rejects aged OTP before TTL cleanup | AUTH-EXPIRED-OTP, AUTH-RESET-EXPIRED, OTP-CONCURRENT, OTP-LEGACY | Existing createdAt TTL index requires the documented index migration, especially before extending configured OTP lifetime. |
| BUG-010 | FIXED | Public reviews do not expose customer email and phone | PUBLIC-REVIEW-PRIVACY, REVIEW-AUTHORIZED | No wider redesign or administrative role-policy change. |
| BUG-011 | FIXED | Suspended approved vendor hidden from storefront | PUBLIC-SUSPENDED-SHOP, PUBLIC-SUSPENDED-PRODUCT, PUBLIC-SUSPENDED-RELATED, VENDOR-REACTIVATE | Checkout/payment implementation is outside this phase and remains unchanged. No historical order, vendor, product or review is deleted. |
| BUG-013 | FIXED | Socket connection requires authentication | SOCKET-AUTH, SOCKET-INVALID, SOCKET-EXPIRED, SOCKET-AUTHORIZED, SOCKET-CUSTOMER, SOCKET-ADMIN, SOCKET-EVENT, SOCKET-RECONNECT, SOCKET-SUSPENDED | Transport event test uses a synthetic new-order payload, not a paid order. Admin suspension disconnects immediately; out-of-band database status changes are detected within configured polling interval (15 seconds default). |
| BUG-014 | FIXED | Invalid credential requests are throttled | SECURITY-RATE-LIMIT, RATE-vendors, RATE-admin, RATE-OTP-SEND, RATE-VENDOR-OTP-VERIFY, RATE-CUSTOMER-RECOVERY, RATE-VENDOR-RECOVERY, RATE-CUSTOMER-RESET, RATE-VENDOR-RESET, RATE-CONCURRENT, PROXY-SPOOF, PROXY-TRUSTED, PROXY-CONFIG | No permanent global account lockout. Distributed abuse across networks still warrants deployment-level monitoring/WAF policy. Fixed windows permit boundary bursts. |
| BUG-028 | FIXED | Authentication configuration silently falls back to a fixed signing secret | STATIC-SECRET, STARTUP-SECRET, AUTH-LOGIN | Operators must provision a securely generated secret. Rotating it invalidates existing sessions and OTP verifiers. No real environment secret was changed or printed. |
| BUG-029 | BLOCKED | Vendor and product cloud uploads lack request file-size limits | STATIC-UPLOAD, UPLOAD-TYPE-kyc, UPLOAD-TYPE-product, UPLOAD-TYPE-profile, UPLOAD-CONTENT-kyc, UPLOAD-CONTENT-product, UPLOAD-CONTENT-profile, UPLOAD-SIZE-kyc, UPLOAD-SIZE-product, UPLOAD-SIZE-profile, UPLOAD-COUNT, UPLOAD-STRUCTURE, UPLOAD-MISSING, UPLOAD-OWNERSHIP, UPLOAD-KYC-ACCESS, UPLOAD-LEGACY, PRIVATE-DOWNLOAD-CONTRACT | BLOCKED for complete remediation: real private Cloudinary upload/download and existing public KYC asset revocation/migration are not verified. Header/container inspection is not a full decoder, antivirus or PDF sanitization. Multi-file remote partial-failure cleanup is not established. |
| BUG-037 | FIXED | HTTP and socket origins allow every site | STATIC-CORS, CORS-PREFLIGHT, CORS-SOCKET, STATIC-SECRET | Production origins must be configured explicitly. No guessed production URLs are introduced. CORS is not an authentication control. |

## Updated registered defects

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

Only the 12 approved defects were re-evaluated. The 25 unscoped baseline findings remain open without retesting or assumed fixes; the KYC/cloud migration finding remains BLOCKED. No original case status or bug record was overwritten. Full per-defect detail is in [implementation report](PHASE_15A_IMPLEMENTATION_REPORT.md) and [bug-status.json](evidence/bug-status.json).
