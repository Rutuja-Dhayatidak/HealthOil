# Phase 15A security regressions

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

## Method

Run `npm run test:security` in `backend`. Tests reuse `docs/testing/tools/node_modules` and cached MongoDB 7.0.14. A fresh loopback replica set, synthetic `.invalid` accounts and random test signing secret are created. The suite does not load the project `.env`. Outgoing provider HTTP is denied. A local SMTP server actually receives generated emails and rejects one test recipient for failure verification. No real customer inbox is used. Fixtures are discarded when the temporary database stops.

Provider contract tests explicitly replace only Google verifier / Cloudinary storage/download boundaries in the **test process**, restoring them afterward. They are not real provider passes and are not production fallback functions. An unmocked malformed-input Google verifier rejection is separately tested. Socket event delivery uses a synthetic payload to verify transport authorization; no payment/order operation is simulated as a real end-to-end success.

The 12 original failed IDs were retained with new secure preconditions (properly issued purpose-bound challenges replace direct plaintext OTP inserts). A single protected-routes case asserts anonymous rejection across all 124 baseline protected operations; it does not stand for 124 separately counted test cases. The original complete audit and provider transactions were not repeated.

| Test ID | Feature | Status | Verification mode | Actual |
| --- | --- | --- | --- | --- |
| AUTH-LOGIN | Customer/vendor/admin login remains functional | PASS | real local integration | {"roles": 5} |
| AUTH-REGISTER | Customer registration through real local SMTP delivery | PASS | real local integration | {"delivery": "actual loopback SMTP capture", "status": 201, "plaintextStored": false} |
| AUTH-VENDOR-OTP-SEND | Vendor OTP persists only verifier material and delivers truthfully | PASS | real local integration | {"deliveryState": "SENT", "plaintextStored": false, "productionResponseContainsCode": false} |
| STATIC-VENDOR-OTP | Vendor OTP generation and valid verification replace fixed-code behavior | PASS | real local integration | {"status": 200} |
| OTP-REUSE | Verified vendor challenge is single use | PASS | real local integration | {} |
| OTP-INCORRECT-ATTEMPTS | Incorrect codes consume attempts and cannot be used after exhaustion | PASS | real local integration | {"attempts": 5, "acceptedAfterExhaustion": false} |
| AUTH-EXPIRED-OTP | Expired customer challenge rejected before asynchronous TTL cleanup | PASS | real local integration | {} |
| OTP-COOLDOWN | Resending before cooldown returns 429 without replacing challenge | PASS | real local integration | {} |
| OTP-RESEND | Resend after cooldown invalidates previous challenge | PASS | real local integration | {"freshChallenge": true, "delivery": "actual local SMTP"} |
| OTP-PURPOSE | Registration challenge cannot reset password or cross platform | PASS | real local integration | {} |
| OTP-CONCURRENT | Concurrent verification accepts exactly one challenge consumer | PASS | real local integration | {"requests": 8, "successfulConsumers": 1} |
| OTP-DELIVERY-FAILURE | SMTP rejection returns truthful failure and revokes challenge | PASS | real local integration | {"httpStatus": 502, "revoked": true} |
| AUTH-RESET | Purpose-bound customer password reset through local delivery | PASS | real local integration | {} |
| AUTH-SUSPENDED-VENDOR | Suspended vendor login and existing protected session rejected | PASS | real local integration | {} |
| PUBLIC-SUSPENDED-SHOP | Suspended vendor excluded from shop listing and details | PASS | real local integration | {} |
| PUBLIC-SUSPENDED-PRODUCT | Suspended vendor products excluded before pagination/counting | PASS | real local integration | {} |
| PUBLIC-SUSPENDED-RELATED | Suspended vendor pincode, reviews and linked sidebar product are excluded | PASS | real local integration | {"historicalOrderPreserved": true} |
| VENDOR-REACTIVATE | Authorized admin reactivation restores vendor discovery and session access | PASS | real local integration | {} |
| VENDOR-ISOLATION | Cross-vendor product read and inventory access remain denied | PASS | real local integration | {} |
| ORDER-ISOLATION | Existing customer order ownership remains enforced | PASS | real local integration | {} |
| REVIEW-AUTHORIZED | Verified buyer creates review and owning vendor features/replies | PASS | real local integration | {} |
| PUBLIC-REVIEW-PRIVACY | Every public review serializer omits buyer contact, account and order metadata | PASS | real local integration | {} |
| SOCKET-AUTH | Anonymous socket connection rejected | PASS | real local integration | {} |
| SOCKET-INVALID | Malformed session rejected by normal verifier | PASS | real local integration | {} |
| SOCKET-EXPIRED | Normally issued expired session rejected | PASS | real local integration | {} |
| SOCKET-AUTHORIZED | Authorized vendor connects and cannot join another vendor room | PASS | real local integration | {} |
| SOCKET-EVENT | Authorized room event delivery works | PASS | real local integration | {"event": "new-order", "payload": "synthetic transport fixture; no payment/order operation"} |
| SOCKET-CUSTOMER | Customer connects to own role room and cannot join vendor room | PASS | real local integration | {} |
| SOCKET-ADMIN | Admin session accepted with role-specific room | PASS | real local integration | {} |
| SOCKET-RECONNECT | Reconnect authenticates again and restores server-authorized room | PASS | real local integration | {} |
| SOCKET-SUSPENDED | Admin suspension disconnects existing socket and blocks reconnect | PASS | real local integration | {} |
| STATIC-CORS | HTTP allowed/disallowed origins and native requests | PASS | real local integration | {} |
| CORS-PREFLIGHT | Allowed preflight supports Authorization and credentials | PASS | real local integration | {} |
| CORS-SOCKET | Websocket handshake also restricts disallowed origins | PASS | real local integration | {} |
| STATIC-SECRET | Missing, short and placeholder signing secrets fail configuration validation | PASS | real local integration | {} |
| STARTUP-SECRET | Actual backend process exits before connecting/listening without signing configuration | PASS | real local integration | {"exitCode": 1} |
| STATIC-OAUTH | Provider verification error fails closed without creating user/session | PASS | mocked provider contract + real local API/database | {} |
| GOOGLE-POSITIVE-CONTRACT | Verified provider payload preserves valid authentication flow | PASS | mocked provider contract + real local API/database | {} |
| GOOGLE-CLAIM-issuer | Reject invalid verified-payload issuer | PASS | mocked provider contract + real local API/database | {} |
| GOOGLE-CLAIM-audience | Reject invalid verified-payload audience | PASS | mocked provider contract + real local API/database | {} |
| GOOGLE-CLAIM-expiry | Reject invalid verified-payload expiry | PASS | mocked provider contract + real local API/database | {} |
| GOOGLE-CLAIM-email | Reject invalid verified-payload email | PASS | mocked provider contract + real local API/database | {} |
| GOOGLE-CLAIM-issued-at | Reject invalid verified-payload issued-at | PASS | mocked provider contract + real local API/database | {} |
| UPLOAD-TYPE-kyc | Unsupported kyc upload rejected | PASS | real local integration | {} |
| UPLOAD-CONTENT-kyc | Disguised kyc file rejected by content check | PASS | real local integration | {} |
| UPLOAD-SIZE-kyc | Oversized kyc file rejected before provider access | PASS | real local integration | {} |
| UPLOAD-TYPE-product | Unsupported product upload rejected | PASS | real local integration | {} |
| UPLOAD-CONTENT-product | Disguised product file rejected by content check | PASS | real local integration | {} |
| UPLOAD-SIZE-product | Oversized product file rejected before provider access | PASS | real local integration | {} |
| UPLOAD-TYPE-profile | Unsupported profile upload rejected | PASS | real local integration | {} |
| UPLOAD-CONTENT-profile | Disguised profile file rejected by content check | PASS | real local integration | {} |
| UPLOAD-SIZE-profile | Oversized profile file rejected before provider access | PASS | real local integration | {} |
| UPLOAD-COUNT | KYC file count limited to one | PASS | real local integration | {} |
| UPLOAD-OWNERSHIP | Foreign product rejected before parsing/upload | PASS | real local integration | {} |
| STATIC-UPLOAD | Valid upload boundary keeps KYC authenticated while preserving images | PASS | mocked Cloudinary storage boundary + real multipart/API/database | {"providerCalls": [{"folder": "HealthOil_KYC", "resource_type": "auto", "type": "authenticated"}, {"folder": "HelthOil_Products", "resource_type": "auto", "type": "upload"}, {"folder": "HelthOil", "resource_type": "auto", "type": "upload"}], "realCloudinary": false} |
| UPLOAD-KYC-ACCESS | Private KYC route requires owner/admin and public static path is denied | PASS | real local integration | {} |
| UPLOAD-LEGACY | Legacy public document is never redirected or proxied without migration | PASS | real local integration | {} |
| OTP-ACCOUNT-BINDING | Vendor challenge cannot be consumed for another account | PASS | real local integration | {} |
| OTP-LEGACY | Legacy plaintext challenge is never accepted | PASS | real local integration | {} |
| OTP-CONCURRENT-SEND | Concurrent resend issues only one locally delivered challenge | PASS | real local integration | {} |
| AUTH-RESET-EXPIRED | Expired password reset challenge rejected explicitly | PASS | real local integration | {} |
| UPLOAD-STRUCTURE | Malformed PNG container is rejected before Cloudinary | PASS | real local integration | {} |
| UPLOAD-MISSING | Image endpoints reject empty submissions | PASS | real local integration | {} |
| GOOGLE-OFFICIAL-REJECTION | Unmocked Google verifier rejects malformed input without session creation | PASS | real local integration | {} |
| PRIVATE-DOWNLOAD-CONTRACT | Owner/admin receive private bytes through authorized proxy | PASS | mocked Cloudinary download boundary + real local authorization | {"realCloudinary": false, "authorization": "actual owner/admin session checks"} |
| RATE-OTP-SEND | Bounded requests for /api/auth/send-otp | PASS | real local integration | {"attempts": 6, "status": 429} |
| RATE-VENDOR-OTP-VERIFY | Bounded requests for /api/vendors/otp/verify | PASS | real local integration | {"attempts": 21, "status": 429} |
| RATE-CUSTOMER-RECOVERY | Bounded requests for /api/auth/forgot-password-otp | PASS | real local integration | {"attempts": 6, "status": 429} |
| RATE-VENDOR-RECOVERY | Bounded requests for /api/vendors/forgot-password | PASS | real local integration | {"attempts": 6, "status": 429} |
| RATE-CUSTOMER-RESET | Bounded requests for /api/auth/reset-password | PASS | real local integration | {"attempts": 21, "status": 429} |
| RATE-VENDOR-RESET | Bounded requests for /api/vendors/reset-password | PASS | real local integration | {"attempts": 21, "status": 429} |
| RATE-CONCURRENT | Concurrent first-use limiter increments are atomic | PASS | real local integration | {"allowed": 20, "limited": 5} |
| PROTECTED-ROUTES | Previously protected endpoints remain protected | PASS | real local integration | {"endpoints": 124} |
| SECURITY-RATE-LIMIT | Customer login finite burst returns 429 with Retry-After | PASS | real local integration | {"requests": 21, "status": 429} |
| RATE-vendors | Rate limit on vendors login | PASS | real local integration | {} |
| RATE-admin | Rate limit on admin login | PASS | real local integration | {} |
| PROXY-SPOOF | Untrusted X-Forwarded-For cannot reset login quota | PASS | real local integration | {} |
| PROXY-TRUSTED | Explicit trusted proxy resolves a different client quota | PASS | real local integration | {} |
| PROXY-CONFIG | Blanket proxy trust is rejected while explicit subnets are supported | PASS | real local integration | {} |
| GOOGLE-REAL-PROVIDER | Real approved Google test identity | BLOCKED | real provider | "Approved Google identity/session not supplied; mocked contract tests do not establish provider login" |
| CLOUDINARY-REAL-PROVIDER | Real private KYC upload/download and legacy asset migration | BLOCKED | real provider | "No approved nonproduction Cloudinary project; no upload or deletion attempted; existing public assets require operator migration" |

## Production builds

| App/check | Exit | Seconds | Log |
| --- | --- | --- | --- |
| build-frontend | 0 | 7.64 | [log](evidence/build-frontend.log) |
| build-admin | 0 | 7.83 | [log](evidence/build-admin.log) |
| build-vendor | 0 | 7.86 | [log](evidence/build-vendor.log) |
| security-regression | 0 | 20.29 | [log](evidence/security-regression.log) |

Backend JavaScript parse checks: [syntax.json](evidence/syntax.json). No separate compiled backend build is defined. Real-provider blockers: approved Google identity unavailable; approved private Cloudinary project/legacy asset revocation unavailable. The existing Razorpay sandbox operation was not rerun.

## Run history

An intermediate expanded run caught three MIME status regressions (400 instead of 415). Production error handling was corrected; expectations were retained. [Historical evidence](evidence/history/run02/regressions.json) preserves that failed run. The final accepted run is [regressions.json](evidence/regressions.json), with [HTTP evidence](evidence/http-evidence.json) and [command log](evidence/security-regression.log). No whole-project pass rate is recalculated from this targeted phase.
