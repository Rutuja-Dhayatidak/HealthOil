# Security audit

Audit date: 31 December 2026 (Asia/Kolkata). Scope: local isolated test environment; no deployment or application business-logic changes.

Authorized local checks covered missing authorization on protected endpoints, valid customer sessions on vendor/admin endpoints, cross-vendor product/inventory access, cross-customer orders, suspended accounts, malformed input types, finite login throttling, public review privacy and anonymous Socket.io access. No external targets were attacked.

Cryptographic bypass, token-forgery or manipulation testing was not performed. Standard authentication/authorization behavior and secure integration code were reviewed. No protected signature or cryptographic primitive was attacked. OAuth fallback findings are defensive source review, not exploit execution. CSRF, XSS execution, full NoSQL payload corpus and malicious binary uploads were not comprehensively tested.

| Test ID | Application | Feature / assertion | Status | Evidence |
| --- | --- | --- | --- | --- |
| AUTH-SUSPENDED-CUSTOMER | backend | Suspended customer denied existing session | PASS | [record](evidence/test-cases.json) |
| AUTH-SUSPENDED-VENDOR | backend | Suspended vendor login and existing session restriction | FAIL | [record](evidence/test-cases.json) |
| AUTH-EXPIRED-OTP | backend | Customer registration rejects aged OTP before TTL cleanup | FAIL | [record](evidence/test-cases.json) |
| PUBLIC-REVIEW-PRIVACY | backend | Public reviews do not expose customer email and phone | FAIL | [record](evidence/test-cases.json) |
| PUBLIC-SUSPENDED-SHOP | backend | Suspended approved vendor hidden from storefront | FAIL | [record](evidence/test-cases.json) |
| SOCKET-AUTH | backend | Socket connection requires authentication | FAIL | [record](evidence/test-cases.json) |
| SECURITY-RATE-LIMIT | backend | Invalid credential requests are throttled | FAIL | [record](evidence/test-cases.json) |
| SECURITY-INPUT-TYPES | backend | Object email input rejected as invalid | PASS | [record](evidence/test-cases.json) |
| STATIC-OAUTH | backend | Google verification failure falls back to decoded claims | FAIL | [record](evidence/test-cases.json) |
| STATIC-VENDOR-OTP | backend | Vendor OTP has a fixed code and no persisted challenge | FAIL | [record](evidence/test-cases.json) |
| STATIC-SECRET | backend | Authentication configuration silently falls back to a fixed signing secret | FAIL | [record](evidence/test-cases.json) |
| STATIC-UPLOAD | backend | Vendor and product cloud uploads lack request file-size limits | FAIL | [record](evidence/test-cases.json) |
| STATIC-CORS | backend | HTTP and socket origins allow every site | FAIL | [record](evidence/test-cases.json) |

## Dependency audits

| App | Critical | High | Moderate | Low | Total | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| backend | 3 | 12 | 4 | 0 | 19 | [raw audit](evidence/backend-audit.log) |
| frontend | 2 | 9 | 5 | 0 | 16 | [raw audit](evidence/frontend-audit.log) |
| admin | 1 | 7 | 1 | 0 | 9 | [raw audit](evidence/admin-audit.log) |
| vendor | 1 | 9 | 1 | 0 | 11 | [raw audit](evidence/vendor-audit.log) |

Counts are npm-reported dependency findings per project tree; shared packages/advisories are not deduplicated across apps and counts do not establish exploitability in this application. No `npm audit fix` or dependency upgrade was performed. Advisory URLs, affected versions, dependency paths and fix availability remain in each raw JSON log.
