# Prioritized bug register

Audit date: 31 December 2026 (Asia/Kolkata). Scope: local isolated test environment; no deployment or application business-logic changes.

37 findings: Critical 7, High 24, Medium 6. Static findings are identified explicitly; npm critical findings do not imply a demonstrated exploit. Test fixture failures are excluded.

| Priority | Bug | Severity | Description | Evidence test |
| --- | --- | --- | --- | --- |
| 1 | BUG-008 | Critical | Concurrent duplicate cancellations | ORDER-CANCEL-RACE |
| 2 | BUG-020 | Critical | audit | CHECK-backend-audit |
| 3 | BUG-021 | Critical | audit | CHECK-frontend-audit |
| 4 | BUG-022 | Critical | audit | CHECK-admin-audit |
| 5 | BUG-023 | Critical | audit | CHECK-vendor-audit |
| 6 | BUG-026 | Critical | Google verification failure falls back to decoded claims | STATIC-OAUTH |
| 7 | BUG-027 | Critical | Vendor OTP has a fixed code and no persisted challenge | STATIC-VENDOR-OTP |
| 8 | BUG-001 | High | Suspended vendor login and existing session restriction | AUTH-SUSPENDED-VENDOR |
| 9 | BUG-002 | High | Vendor OTP delivery contract | AUTH-VENDOR-OTP-SEND |
| 10 | BUG-003 | High | Customer registration rejects aged OTP before TTL cleanup | AUTH-EXPIRED-OTP |
| 11 | BUG-004 | High | Cart rejects negative quantities | CART-NEGATIVE |
| 12 | BUG-005 | High | Concurrent additive stock adjustments | VENDOR-CONCURRENT-STOCK |
| 13 | BUG-006 | High | Empty product variants validation | VENDOR-EMPTY-VARIANTS |
| 14 | BUG-007 | High | Vendor rejection restores stock and wallet | ORDER-VENDOR-REJECT |
| 15 | BUG-009 | High | Admin cannot reopen cancelled order | ORDER-TERMINAL |
| 16 | BUG-010 | High | Public reviews do not expose customer email and phone | PUBLIC-REVIEW-PRIVACY |
| 17 | BUG-011 | High | Suspended approved vendor hidden from storefront | PUBLIC-SUSPENDED-SHOP |
| 18 | BUG-012 | High | Model rejects negative inventory | DB-NEGATIVE-STOCK |
| 19 | BUG-013 | High | Socket connection requires authentication | SOCKET-AUTH |
| 20 | BUG-014 | High | Invalid credential requests are throttled | SECURITY-RATE-LIMIT |
| 21 | BUG-016 | High | Product editing rejects negative prices and stock | SUP-NEGATIVE-PRODUCT-EDIT |
| 22 | BUG-017 | High | CSV export uses persisted product name and SKU | SUP-INVENTORY-CSV |
| 23 | BUG-018 | High | Offer usage limit enforced | SUP-COUPON-LIMIT |
| 24 | BUG-019 | High | Payment view reflects successful paid orders | SUP-PAYMENT-STATUS |
| 25 | BUG-028 | High | Authentication configuration silently falls back to a fixed signing secret | STATIC-SECRET |
| 26 | BUG-029 | High | Vendor and product cloud uploads lack request file-size limits | STATIC-UPLOAD |
| 27 | BUG-030 | High | CSV inventory imports bypass InventoryLedger | STATIC-CSV-LEDGER |
| 28 | BUG-031 | High | Payment creation lacks a database-enforced payment claim | STATIC-PAYMENT-IDEMPOTENCY |
| 29 | BUG-032 | High | Checkout pricing ignores dynamic vendor offers | STATIC-COUPON-PRICING |
| 30 | BUG-033 | High | Mobile accounts have no wallet or coin persistence fields | STATIC-MOBILE-WALLET |
| 31 | BUG-034 | High | Vendor settlements display fixed sample financial figures | STATIC-SETTLEMENTS |
| 32 | BUG-015 | Medium | Route render and local resources /admin | UI-ROUTE-chromium-admin-_admin |
| 33 | BUG-024 | Medium | lint | CHECK-frontend-lint |
| 34 | BUG-025 | Medium | lint | CHECK-admin-lint |
| 35 | BUG-035 | Medium | Importing news controller creates promotional records automatically | STATIC-NEWS-SEED |
| 36 | BUG-036 | Medium | Email delivery errors are swallowed | STATIC-SMTP |
| 37 | BUG-037 | Medium | HTTP and socket origins allow every site | STATIC-CORS |

## BUG-008 — Concurrent duplicate cancellations

| Field | Value |
| --- | --- |
| Severity | Critical |
| Affected files | backend/controllers/orderController.js:950 |
| Reproduction | [{"method": "POST", "url": "/api/orders/6b35dbbe5f6c41429380ccab/cancel", "body": {}, "authenticated": true}, {"method": "POST", "url": "/api/orders/6b35dbbe5f6c41429380ccab/cancel", "body": {}, "authenticated": true}, {"method": "POST", "url": "/api/orders/6b35dbbe5f6c41429380ccab/cancel", "body": {}, "authenticated": true}, {"method": "POST", "url": "/api/orders/6b35dbbe5f6c41429380ccab/cancel", "body": {}, "authenticated": true}, {"method": "POST", "url": "/api/orders/6b35dbbe5f6c41429380ccab/cancel", "body": {}, "authenticated": true}] |
| Expected | Exactly one refund, one stock restoration and one ledger entry |
| Actual | {"ok": false, "statuses": [200, 500, 200, 500, 500], "walletDelta": 400, "restockLedgerEntries": 5} |
| Root cause | Cancellation checks status, restores stock, credits wallet and saves order in separate non-atomic operations. |
| Business impact | Concurrent requests produced duplicate refunds and five restock ledger entries for one order. |
| Recommended fix | Claim cancellation atomically and transact order, wallet and inventory writes; enforce one refund/ledger operation per order and test failure recovery. |
| Evidence | ORDER-CANCEL-RACE in evidence/test-cases.json; raw request/DB evidence attached |

## BUG-020 — audit

| Field | Value |
| --- | --- |
| Severity | Critical |
| Affected files | backend/package.json:15 |
| Reproduction | ["npm audit --json"] |
| Expected | Command exits 0 |
| Actual | {"application": "backend", "action": "audit", "exit_code": 1, "seconds": 7.857, "evidence": "evidence/backend-audit.log"} |
| Root cause | npm audit reported critical/high advisories in the installed dependency tree; exploitability was not assessed. |
| Business impact | Backend dependency vulnerabilities remain unresolved. |
| Recommended fix | Review advisory paths in backend-audit.log, upgrade supported direct dependencies and verify compatibility, builds and behavioral regressions. |
| Evidence | CHECK-backend-audit in evidence/test-cases.json; raw request/DB evidence attached |

## BUG-021 — audit

| Field | Value |
| --- | --- |
| Severity | Critical |
| Affected files | frontend/package.json:12 |
| Reproduction | ["npm audit --json"] |
| Expected | Command exits 0 |
| Actual | {"application": "frontend", "action": "audit", "exit_code": 1, "seconds": 6.111, "evidence": "evidence/frontend-audit.log"} |
| Root cause | npm audit reported critical/high advisories in the installed dependency tree; exploitability was not assessed. |
| Business impact | Storefront dependency vulnerabilities remain unresolved. |
| Recommended fix | Review advisory paths in frontend-audit.log and upgrade affected dependencies with compatibility and regression checks. |
| Evidence | CHECK-frontend-audit in evidence/test-cases.json; raw request/DB evidence attached |

## BUG-022 — audit

| Field | Value |
| --- | --- |
| Severity | Critical |
| Affected files | admin/package.json:12 |
| Reproduction | ["npm audit --json"] |
| Expected | Command exits 0 |
| Actual | {"application": "admin", "action": "audit", "exit_code": 1, "seconds": 5.325, "evidence": "evidence/admin-audit.log"} |
| Root cause | npm audit reported critical/high advisories in the installed dependency tree; exploitability was not assessed. |
| Business impact | Admin dependency vulnerabilities remain unresolved. |
| Recommended fix | Review advisory paths in admin-audit.log and upgrade affected dependencies with compatibility and regression checks. |
| Evidence | CHECK-admin-audit in evidence/test-cases.json; raw request/DB evidence attached |

## BUG-023 — audit

| Field | Value |
| --- | --- |
| Severity | Critical |
| Affected files | vendor/package.json:12 |
| Reproduction | ["npm audit --json"] |
| Expected | Command exits 0 |
| Actual | {"application": "vendor", "action": "audit", "exit_code": 1, "seconds": 8.032, "evidence": "evidence/vendor-audit.log"} |
| Root cause | npm audit reported critical/high advisories in the installed dependency tree; exploitability was not assessed. |
| Business impact | Vendor dependency vulnerabilities remain unresolved. |
| Recommended fix | Review advisory paths in vendor-audit.log and upgrade affected dependencies with compatibility and regression checks. |
| Evidence | CHECK-vendor-audit in evidence/test-cases.json; raw request/DB evidence attached |

## BUG-026 — Google verification failure falls back to decoded claims

| Field | Value |
| --- | --- |
| Severity | Critical |
| Affected files | backend/controllers/authController.js:345 |
| Reproduction | ["Inspect backend/controllers/authController.js:345"] |
| Expected | Only successfully verified identity tokens may authenticate |
| Actual | Verification catch path accepts decoded claims after an audience comparison |
| Root cause | Verified source behavior: Verification catch path accepts decoded claims after an audience comparison |
| Business impact | Identity authenticity is not guaranteed in the fallback path; exploit not executed |
| Recommended fix | Remove decode-only fallback; fail closed and use the official verifier with bounded clock handling |
| Evidence | STATIC-OAUTH in evidence/test-cases.json; raw request/DB evidence attached |

## BUG-027 — Vendor OTP has a fixed code and no persisted challenge

| Field | Value |
| --- | --- |
| Severity | Critical |
| Affected files | backend/controllers/vendorAuthController.js:60 |
| Reproduction | ["Inspect backend/controllers/vendorAuthController.js:60"] |
| Expected | Unique expiring challenge tied to recipient, purpose, attempts and session |
| Actual | Source compares against a fixed literal; sender returns a mock success |
| Root cause | Verified source behavior: Source compares against a fixed literal; sender returns a mock success |
| Business impact | Vendor contact verification cannot establish ownership |
| Recommended fix | Replace mock implementation with a verified challenge lifecycle and approved test delivery |
| Evidence | STATIC-VENDOR-OTP in evidence/test-cases.json; raw request/DB evidence attached |

## BUG-001 — Suspended vendor login and existing session restriction

| Field | Value |
| --- | --- |
| Severity | High |
| Affected files | backend/controllers/vendorAuthController.js:85 |
| Reproduction | [{"method": "POST", "url": "/api/vendors/login", "body": {"email": "vendor2@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, {"method": "GET", "url": "/api/v1/vendor/products", "authenticated": true}] |
| Expected | Login and protected reads denied with 403 |
| Actual | {"ok": false, "login": 200, "existingSession": 200} |
| Root cause | Login issues a session without checking vendorStatus; protectVendor verifies the role without loading current vendor account status. |
| Business impact | Suspended sellers retain access to products, orders and onboarding. |
| Recommended fix | Reject suspended/inactive accounts according to policy at login and on each protected request; invalidate existing sessions as needed. |
| Evidence | AUTH-SUSPENDED-VENDOR in evidence/test-cases.json; raw request/DB evidence attached |

## BUG-002 — Vendor OTP delivery contract

| Field | Value |
| --- | --- |
| Severity | High |
| Affected files | backend/controllers/vendorAuthController.js:51 |
| Reproduction | [{"method": "POST", "url": "/api/vendors/otp/send", "body": {}, "authenticated": false}] |
| Expected | Generation persists a challenge; no false delivery confirmation |
| Actual | {"ok": false, "actualStatus": 200, "otpRecordsBefore": 0, "otpRecordsAfter": 0} |
| Root cause | OTP sender unconditionally returns a success response and does not persist a challenge. |
| Business impact | Contact verification success is misleading. |
| Recommended fix | Implement a real challenge lifecycle and approved delivery channel; propagate delivery failures. |
| Evidence | AUTH-VENDOR-OTP-SEND in evidence/test-cases.json; raw request/DB evidence attached |

## BUG-003 — Customer registration rejects aged OTP before TTL cleanup

| Field | Value |
| --- | --- |
| Severity | High |
| Affected files | backend/controllers/authController.js:84 |
| Reproduction | [{"method": "POST", "url": "/api/auth/register", "body": {"name": "Expired Audit", "email": "expired@audit.invalid", "phone": "9000000006", "password": "[REDACTED]", "otp": "[REDACTED]"}, "authenticated": false}] |
| Expected | 400 for six minute old OTP |
| Actual | {"ok": false, "status": 201} |
| Root cause | Registration queries email and OTP without a createdAt expiry condition; TTL cleanup is asynchronous. |
| Business impact | Expired verification challenges can still create accounts before TTL cleanup. |
| Recommended fix | Apply explicit expiry and purpose checks during registration and password reset; add boundary and reuse tests. |
| Evidence | AUTH-EXPIRED-OTP in evidence/test-cases.json; raw request/DB evidence attached |

## BUG-004 — Cart rejects negative quantities

| Field | Value |
| --- | --- |
| Severity | High |
| Affected files | backend/controllers/cartController.js:24 |
| Reproduction | [{"method": "POST", "url": "/api/cart/add", "body": {"id": "audit-negative", "name": "Audit Invalid", "brand": "Audit", "variant": "1 Litre", "price": 200, "qty": -2}, "authenticated": true}] |
| Expected | 400 for negative quantity |
| Actual | {"ok": false, "status": 200, "persistedQuantity": -2} |
| Root cause | Cart writes trust client item quantity and the schema has no positive quantity constraint. |
| Business impact | Persisted carts can contain invalid quantities and prices. |
| Recommended fix | Validate whole positive quantities and server product identity; add schema validation and safe quantity limits. |
| Evidence | CART-NEGATIVE in evidence/test-cases.json; raw request/DB evidence attached |

## BUG-005 — Concurrent additive stock adjustments

| Field | Value |
| --- | --- |
| Severity | High |
| Affected files | backend/controllers/vendorProductController.js:445 |
| Reproduction | [{"method": "PATCH", "url": "/api/v1/vendor/inventory/6b35dbae5f6c41429380cc97/adjust", "body": {"mode": "ADD", "quantity": 1, "reason": "Audit concurrency"}, "authenticated": true}, {"method": "PATCH", "url": "/api/v1/vendor/inventory/6b35dbae5f6c41429380cc97/adjust", "body": {"mode": "ADD", "quantity": 1, "reason": "Audit concurrency"}, "authenticated": true}, {"method": "PATCH", "url": "/api/v1/vendor/inventory/6b35dbae5f6c41429380cc97/adjust", "body": {"mode": "ADD", "quantity": 1, "reason": "Audit concurrency"}, "authenticated": true}, {"method": "PATCH", "url": "/api/v1/vendor/inventory/6b35dbae5f6c41429380cc97/adjust", "body": {"mode": "ADD", "quantity": 1, "reason": "Audit concurrency"}, "authenticated": true}, {"method": "PATCH", "url": "/api/v1/vendor/inventory/6b35dbae5f6c41429380cc97/adjust", "body": {"mode": "ADD", "quantity": 1, "reason": "Audit concurrency"}, "authenticated": true}, {"method": "PATCH", "url": "/api/v1/vendor/inventory/6b35dbae5f6c41429380cc97/adjust", "body": {"mode": "ADD", "quantity": 1, "reason": "Audit concurrency"}, "authenticated": true}, {"method": "PATCH", "url": "/api/v1/vendor/inventory/6b35dbae5f6c41429380cc97/adjust", "body": {"mode": "ADD", "quantity": 1, "reason": "Audit concurrency"}, "authenticated": true}, {"method": "PATCH", "url": "/api/v1/vendor/inventory/6b35dbae5f6c41429380cc97/adjust", "body": {"mode": "ADD", "quantity": 1, "reason": "Audit concurrency"}, "authenticated": true}, {"method": "PATCH", "url": "/api/v1/vendor/ … (full evidence linked) |
| Expected | 10 successful +1 requests add exactly 10 units with consistent ledger |
| Actual | {"ok": false, "before": 12, "after": 15, "statuses": [200, 200, 200, 200, 200, 200, 200, 200, 200, 200], "expected": 22} |
| Root cause | Stock adjustment loads a document, modifies a number and saves; concurrent requests overwrite each other's snapshots. |
| Business impact | Stock and ledger diverge under normal concurrent operator actions. |
| Recommended fix | Apply conditional atomic increments and write the matching ledger in one transaction; reconcile before/after values from the committed operation. |
| Evidence | VENDOR-CONCURRENT-STOCK in evidence/test-cases.json; raw request/DB evidence attached |

## BUG-006 — Empty product variants validation

| Field | Value |
| --- | --- |
| Severity | High |
| Affected files | backend/controllers/vendorProductController.js:88 |
| Reproduction | [{"method": "POST", "url": "/api/v1/vendor/products", "body": {"name": "Audit Empty Variants", "variants": []}, "authenticated": true}] |
| Expected | 400; sellable products require a priced variant |
| Actual | {"ok": false, "status": 201, "variant": {"size": "1", "unit": "Litre", "sku": "SKU-1798691774383-1", "price": 0, "mrp": 0, "initialStock": 0, "currentStock": 0, "lowStockThreshold": 0, "_id": "6b35dbbe6ffe8747c29152f6"}} |
| Root cause | Empty variants fall back to a zero-price, zero-stock variant instead of validation failure. |
| Business impact | Unusable products enter the moderation pipeline. |
| Recommended fix | Require at least one validated priced variant before creating a submitted product; explicitly define draft exceptions. |
| Evidence | VENDOR-EMPTY-VARIANTS in evidence/test-cases.json; raw request/DB evidence attached |

## BUG-007 — Vendor rejection restores stock and wallet

| Field | Value |
| --- | --- |
| Severity | High |
| Affected files | backend/controllers/vendorOrderController.js:149 |
| Reproduction | [{"method": "PUT", "url": "/api/vendors/orders/AUDIT-1798691774584-215/status", "body": {"status": "Cancelled"}, "authenticated": true}] |
| Expected | Cancelled order; +1 stock and 200 wallet credit |
| Actual | {"ok": false, "status": 200, "stockDelta": 0, "walletDelta": 0} |
| Root cause | Vendor rejection saves Cancelled status and a notification without refund or inventory restoration. |
| Business impact | Customers can lose paid value while seller inventory remains reserved. |
| Recommended fix | Use a shared transactional cancellation/refund operation with an atomic order-state claim and idempotent ledger writes. |
| Evidence | ORDER-VENDOR-REJECT in evidence/test-cases.json; raw request/DB evidence attached |

## BUG-009 — Admin cannot reopen cancelled order

| Field | Value |
| --- | --- |
| Severity | High |
| Affected files | backend/controllers/adminController.js:1111 |
| Reproduction | [{"method": "PUT", "url": "/api/admin/orders/6b35dbbf5f6c41429380ccb4/status", "body": {"status": "Accepted"}, "authenticated": true}] |
| Expected | 4xx; remains Cancelled |
| Actual | {"ok": false, "status": 200, "dbStatus": "Accepted"} |
| Root cause | The cancelled-state guard only blocks fulfillment statuses; Accepted is not in that guard. |
| Business impact | A refunded/cancelled order can be reopened for fulfillment. |
| Recommended fix | Enforce an explicit allowed transition graph including immutable terminal states and refunded orders. |
| Evidence | ORDER-TERMINAL in evidence/test-cases.json; raw request/DB evidence attached |

## BUG-010 — Public reviews do not expose customer email and phone

| Field | Value |
| --- | --- |
| Severity | High |
| Affected files | backend/routes/reviewRoutes.js:61 |
| Reproduction | [{"method": "GET", "url": "/api/reviews/vendor/6b35dbae5f6c41429380cc94", "authenticated": false}] |
| Expected | Public review output excludes private contact details |
| Actual | {"ok": false, "status": 200, "customerEmailExposed": true} |
| Root cause | The unprotected vendor-review route populates name, email and phone. |
| Business impact | Anonymous visitors can retrieve buyer contact information. |
| Recommended fix | Protect the vendor-management endpoint and return a separate public review DTO with only approved public fields. |
| Evidence | PUBLIC-REVIEW-PRIVACY in evidence/test-cases.json; raw request/DB evidence attached |

## BUG-011 — Suspended approved vendor hidden from storefront

| Field | Value |
| --- | --- |
| Severity | High |
| Affected files | backend/controllers/publicShopController.js:23 |
| Reproduction | [{"method": "GET", "url": "/api/public/shops", "authenticated": false}] |
| Expected | Suspended vendor absent |
| Actual | {"ok": false, "listed": true} |
| Root cause | Public shop filter accepts onboarding APPROVED OR vendor ACTIVE, allowing an approved but suspended seller. |
| Business impact | Suspended shops remain discoverable and can appear open. |
| Recommended fix | Define and enforce current vendor eligibility consistently in public shops, products and checkout. |
| Evidence | PUBLIC-SUSPENDED-SHOP in evidence/test-cases.json; raw request/DB evidence attached |

## BUG-012 — Model rejects negative inventory

| Field | Value |
| --- | --- |
| Severity | High |
| Affected files | backend/models/VendorProduct.js:10 |
| Reproduction | [] |
| Expected | Validation fails for currentStock -1 |
| Actual | {"ok": false, "validationRejected": false} |
| Root cause | Variant currentStock has no minimum validator. |
| Business impact | Invalid write paths can persist negative inventory. |
| Recommended fix | Enforce nonnegative finite inventory at schema and database write boundaries; retain conditional atomic updates. |
| Evidence | DB-NEGATIVE-STOCK in evidence/test-cases.json; raw request/DB evidence attached |

## BUG-013 — Socket connection requires authentication

| Field | Value |
| --- | --- |
| Severity | High |
| Affected files | backend/server.js:26 |
| Reproduction | [] |
| Expected | Anonymous socket rejected |
| Actual | {"ok": false, "anonymousConnectionAccepted": true} |
| Root cause | No Socket.io authentication middleware is installed; joinVendorRoom trusts the provided vendor ID. |
| Business impact | Anonymous clients can connect and room isolation lacks authorization. |
| Recommended fix | Authenticate connections and derive room membership from the authorized server-side identity; test expiry, suspension and reconnect. |
| Evidence | SOCKET-AUTH in evidence/test-cases.json; raw request/DB evidence attached |

## BUG-014 — Invalid credential requests are throttled

| Field | Value |
| --- | --- |
| Severity | High |
| Affected files | backend/app.js:19 |
| Reproduction | [{"method": "POST", "url": "/api/auth/login", "body": {"email": "customer@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, {"method": "POST", "url": "/api/auth/login", "body": {"email": "customer@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, {"method": "POST", "url": "/api/auth/login", "body": {"email": "customer@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, {"method": "POST", "url": "/api/auth/login", "body": {"email": "customer@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, {"method": "POST", "url": "/api/auth/login", "body": {"email": "customer@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, {"method": "POST", "url": "/api/auth/login", "body": {"email": "customer@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, {"method": "POST", "url": "/api/auth/login", "body": {"email": "customer@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, {"method": "POST", "url": "/api/auth/login", "body": {"email": "customer@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, {"method": "POST", "url": "/api/auth/login", "body": {"email": "customer@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, {"method": "POST", "url": "/api/auth/login", "body": {"email": "customer@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, {"method": "POST", "url": "/api/auth/login", "body": {"email": "customer@audit.invalid",  … (full evidence linked) |
| Expected | Rate limit returns 429 during finite 30-request burst |
| Actual | {"ok": false, "requests": 30, "statuses": [401, 401, 401, 401, 401, 401, 401, 401, 401, 401, 401, 401, 401, 401, 401, 401, 401, 401, 401, 401, 401, 401, 401, 401, 401, 401, 401, 401, 401, 401]} |
| Root cause | No authentication throttling middleware was found; all 30 invalid login attempts returned 401 without throttling. |
| Business impact | Credential and OTP guessing lacks an observed request limit. |
| Recommended fix | Add bounded per-account/IP authentication and challenge-attempt limits with safe lockout/recovery behavior. |
| Evidence | SECURITY-RATE-LIMIT in evidence/test-cases.json; raw request/DB evidence attached |

## BUG-016 — Product editing rejects negative prices and stock

| Field | Value |
| --- | --- |
| Severity | High |
| Affected files | backend/controllers/vendorProductController.js:249 |
| Reproduction | [{"method": "PATCH", "url": "/api/v1/vendor/products/6b35dbae5f6c41429380cc96", "body": {"variants": [{"size": "1", "unit": "Litre", "sku": "AUDIT-INVALID", "price": -5, "mrp": 10, "initialStock": 0, "currentStock": -3, "lowStockThreshold": 0}]}, "authenticated": true}] |
| Expected | 400; existing values unchanged |
| Actual | {"ok": false, "status": 200, "persisted": {"size": "1", "unit": "Litre", "sku": "AUDIT-INVALID", "price": -5, "mrp": 10, "initialStock": 0, "currentStock": -3, "lowStockThreshold": 0, "_id": {"buffer": {"0": 107, "1": 53, "2": 220, "3": 99, "4": 111, "5": 254, "6": 135, "7": 71, "8": 194, "9": 145, "10": 84, "11": 78}}}} |
| Root cause | Vendor update validates stock-alert relation but does not reject negative price/currentStock; schema accepts them. |
| Business impact | Sellers can persist negative prices and stock through editing. |
| Recommended fix | Reuse complete server validation for create/edit, reject invalid values, and validate updates before persistence. |
| Evidence | SUP-NEGATIVE-PRODUCT-EDIT in evidence/test-cases.json; raw request/DB evidence attached |

## BUG-017 — CSV export uses persisted product name and SKU

| Field | Value |
| --- | --- |
| Severity | High |
| Affected files | backend/controllers/vendorProductController.js:620 |
| Reproduction | [{"method": "GET", "url": "/api/v1/vendor/inventory/export", "authenticated": true}] |
| Expected | CSV contains Audit Mustard Oil and AUDIT-001 |
| Actual | {"ok": false, "status": 200, "csv": "Product Name,Category,SKU,Size/Variant,Physical Stock,Reserved,Available,Status\n\"undefined\",\"undefined\",\"undefined\",\"1\",\"18\",\"0\",\"18\",\"IN_STOCK\"\n\"undefined\",\"undefined\",\"undefined\",\"1\",\"5\",\"0\",\"5\",\"IN_STOCK\"\n\"undefined\",\"undefined\",\"undefined\",\"1\",\"0\",\"0\",\"0\",\"OUT_OF_STOCK\"\n"} |
| Root cause | CSV reads p.name, p.category and v.skuCode while stored schema uses basicDetails.name, compliance.oilType and sku. |
| Business impact | Inventory exports cannot reliably identify products or SKUs. |
| Recommended fix | Map CSV columns from actual schema fields, escape CSV values and verify a round trip with import. |
| Evidence | SUP-INVENTORY-CSV in evidence/test-cases.json; raw request/DB evidence attached |

## BUG-018 — Offer usage limit enforced

| Field | Value |
| --- | --- |
| Severity | High |
| Affected files | backend/controllers/publicShopController.js:432 |
| Reproduction | [{"method": "POST", "url": "/api/public/validate-coupon", "body": {"code": "AUDIT10", "items": [{"id": "6b35dbae5f6c41429380cc96", "vendorId": "6b35dbae5f6c41429380cc94", "price": 200, "qty": 1}], "subtotal": 200}, "authenticated": false}] |
| Expected | 400 when usedCount equals usageLimit |
| Actual | {"ok": false, "status": 200, "response": {"success": true, "valid": true, "code": "AUDIT10", "discount": 20, "message": "Coupon AUDIT10 applied!"}} |
| Root cause | Validation reads usageCount, but Offer stores usedCount. |
| Business impact | Coupons already at their usage limit remain accepted. |
| Recommended fix | Use one canonical usage counter and atomically claim coupon usage during authoritative checkout. |
| Evidence | SUP-COUPON-LIMIT in evidence/test-cases.json; raw request/DB evidence attached |

## BUG-019 — Payment view reflects successful paid orders

| Field | Value |
| --- | --- |
| Severity | High |
| Affected files | backend/controllers/adminController.js:1171 |
| Reproduction | [{"method": "GET", "url": "/api/admin/payments", "authenticated": true}] |
| Expected | New order with paymentStatus Success displayed PAID |
| Actual | {"ok": false, "displayed": "PENDING", "storedPaymentStatus": "Success"} |
| Root cause | Admin reporting tests paymentStatus PAID while Order stores Success; it also infers payment status from fulfillment state. |
| Business impact | Paid orders appear pending and financial summaries can be incorrect. |
| Recommended fix | Derive payment reporting from the persisted payment/reconciliation model and actual transaction ID; separate fulfillment from payment state. |
| Evidence | SUP-PAYMENT-STATUS in evidence/test-cases.json; raw request/DB evidence attached |

## BUG-028 — Authentication configuration silently falls back to a fixed signing secret

| Field | Value |
| --- | --- |
| Severity | High |
| Affected files | backend/middleware/authMiddleware.js:10 |
| Reproduction | ["Inspect backend/middleware/authMiddleware.js:10"] |
| Expected | Startup rejects absent signing configuration |
| Actual | Missing configuration selects a source-defined value |
| Root cause | Verified source behavior: Missing configuration selects a source-defined value |
| Business impact | Misconfigured deployments lose the intended credential boundary; no manipulation test performed |
| Recommended fix | Validate required configuration at startup; remove fallback consistently across issuers and middleware |
| Evidence | STATIC-SECRET in evidence/test-cases.json; raw request/DB evidence attached |

## BUG-029 — Vendor and product cloud uploads lack request file-size limits

| Field | Value |
| --- | --- |
| Severity | High |
| Affected files | backend/routes/vendorRoutes.js:35 |
| Reproduction | ["Inspect backend/routes/vendorRoutes.js:35"] |
| Expected | All upload routes enforce type, size and ownership before storage |
| Actual | Vendor upload has no limits; product Cloudinary upload also has no limits; news and CSV uploads do have limits |
| Root cause | Verified source behavior: Vendor upload has no limits; product Cloudinary upload also has no limits; news and CSV uploads do have limits |
| Business impact | Resource exhaustion and unwanted remote storage writes; remote upload tests blocked |
| Recommended fix | Add strict request limits, verified content types and early ownership checks |
| Evidence | STATIC-UPLOAD in evidence/test-cases.json; raw request/DB evidence attached |

## BUG-030 — CSV inventory imports bypass InventoryLedger

| Field | Value |
| --- | --- |
| Severity | High |
| Affected files | backend/controllers/vendorProductController.js:754 |
| Reproduction | ["Inspect backend/controllers/vendorProductController.js:754"] |
| Expected | Every persisted stock change has a matching ledger entry |
| Actual | CSV path saves product stock and increments a counter without writing a ledger entry |
| Root cause | Verified source behavior: CSV path saves product stock and increments a counter without writing a ledger entry |
| Business impact | Audit trail cannot reconcile imported stock changes |
| Recommended fix | Use one shared atomic adjustment operation for imports and manual edits |
| Evidence | STATIC-CSV-LEDGER in evidence/test-cases.json; raw request/DB evidence attached |

## BUG-031 — Payment creation lacks a database-enforced payment claim

| Field | Value |
| --- | --- |
| Severity | High |
| Affected files | backend/controllers/orderController.js:631 |
| Reproduction | ["Inspect backend/controllers/orderController.js:631"] |
| Expected | Concurrent callbacks claim payment once at database level |
| Actual | Order payment ID is indexed but not unique; handler performs check then write; multi-vendor orders legitimately share payment IDs |
| Root cause | Verified source behavior: Order payment ID is indexed but not unique; handler performs check then write; multi-vendor orders legitimately share payment IDs |
| Business impact | Concurrent callback duplication remains unverified and requires sandbox regression tests |
| Recommended fix | Introduce a unique payment claim/reconciliation record and atomic allocation; do not simply make Order payment ID unique |
| Evidence | STATIC-PAYMENT-IDEMPOTENCY in evidence/test-cases.json; raw request/DB evidence attached |

## BUG-032 — Checkout pricing ignores dynamic vendor offers

| Field | Value |
| --- | --- |
| Severity | High |
| Affected files | backend/controllers/orderController.js:218 |
| Reproduction | ["Inspect backend/controllers/orderController.js:218"] |
| Expected | Coupon preview and checkout share authoritative vendor-offer rules |
| Actual | Public coupon validation queries Offer; checkout only uses two fixed codes |
| Root cause | Verified source behavior: Public coupon validation queries Offer; checkout only uses two fixed codes |
| Business impact | Checkout may charge a different amount from coupon preview; paid flow not exercised |
| Recommended fix | Share server-side Offer validation across preview/payment and atomically reserve usage |
| Evidence | STATIC-COUPON-PRICING in evidence/test-cases.json; raw request/DB evidence attached |

## BUG-033 — Mobile accounts have no wallet or coin persistence fields

| Field | Value |
| --- | --- |
| Severity | High |
| Affected files | backend/models/MobileUser.js:3 |
| Reproduction | ["Inspect backend/models/MobileUser.js:3"] |
| Expected | Mobile wallet behavior persists safely or is explicitly unsupported |
| Actual | MobileUser schema lacks walletBalance, coins and walletTransactions; cancellation uses WebsiteUser |
| Root cause | Verified source behavior: MobileUser schema lacks walletBalance, coins and walletTransactions; cancellation uses WebsiteUser |
| Business impact | Mobile order refunds may fail to persist; mobile runtime not tested |
| Recommended fix | Define supported mobile financial model and resolve correct user model consistently |
| Evidence | STATIC-MOBILE-WALLET in evidence/test-cases.json; raw request/DB evidence attached |

## BUG-034 — Vendor settlements display fixed sample financial figures

| Field | Value |
| --- | --- |
| Severity | High |
| Affected files | vendor/src/vendor/pages/AdditionalPages.jsx:68 |
| Reproduction | ["Inspect vendor/src/vendor/pages/AdditionalPages.jsx:68"] |
| Expected | Financial figures come from persisted settlement records |
| Actual | Settlement IDs, periods and totals are literal sample data in the rendered component |
| Root cause | Verified source behavior: Settlement IDs, periods and totals are literal sample data in the rendered component |
| Business impact | Sellers may interpret sample payouts as actual earnings |
| Recommended fix | Implement backed settlement data or explicitly remove unsupported claims after approval |
| Evidence | STATIC-SETTLEMENTS in evidence/test-cases.json; raw request/DB evidence attached |

## BUG-015 — Route render and local resources /admin

| Field | Value |
| --- | --- |
| Severity | Medium |
| Affected files | admin/vite.config.js:7 |
| Reproduction | [] |
| Expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| Actual | {"ok": false, "browser": "chromium", "app": "admin", "path": "/admin", "finalURL": "http://127.0.0.1:5174/admin", "width": 1440, "bodyCharacters": 99, "uncaughtErrors": [], "localHTTPErrors": [{"url": "http://127.0.0.1:5174/admin", "status": 404}], "navigationMs": 701.3593999999866, "screenshot": "evidence/screenshots/chromium-admin-_admin-1440.png", "externalRequestsBlocked": 0} |
| Root cause | Vite serves the configured /admin/ base while a direct request to /admin returns 404 before React can redirect. |
| Business impact | A documented admin root entry URL fails in local development. |
| Recommended fix | Add the appropriate base-path redirect in development/hosting configuration and verify deep links after deployment configuration review. |
| Evidence | UI-ROUTE-chromium-admin-_admin in evidence/test-cases.json; raw request/DB evidence attached |

## BUG-024 — lint

| Field | Value |
| --- | --- |
| Severity | Medium |
| Affected files | frontend/package.json:9 |
| Reproduction | ["npm run lint"] |
| Expected | Command exits 0 |
| Actual | {"application": "frontend", "action": "lint", "exit_code": 2, "seconds": 8.013, "evidence": "evidence/frontend-lint.log"} |
| Root cause | ESLint 10 is invoked without a discoverable flat configuration. |
| Business impact | The configured quality check cannot run. |
| Recommended fix | Provide a compatible eslint.config file and run lint against project sources. |
| Evidence | CHECK-frontend-lint in evidence/test-cases.json; raw request/DB evidence attached |

## BUG-025 — lint

| Field | Value |
| --- | --- |
| Severity | Medium |
| Affected files | admin/src/admin/SendVendorLinkModal.jsx:19 |
| Reproduction | ["npm run lint"] |
| Expected | Command exits 0 |
| Actual | {"application": "admin", "action": "lint", "exit_code": 1, "seconds": 3.337, "evidence": "evidence/admin-lint.log"} |
| Root cause | An early conditional return precedes useState calls; oxlint reports Rules of Hooks errors. |
| Business impact | Communication modal hook order is invalid across prop changes. |
| Recommended fix | Call hooks unconditionally or render a separate mounted modal component after the visibility guard; verify opening/closing and changing vendors. |
| Evidence | CHECK-admin-lint in evidence/test-cases.json; raw request/DB evidence attached |

## BUG-035 — Importing news controller creates promotional records automatically

| Field | Value |
| --- | --- |
| Severity | Medium |
| Affected files | backend/controllers/rightSidebarNewsController.js:108 |
| Reproduction | ["Inspect backend/controllers/rightSidebarNewsController.js:108"] |
| Expected | Content seeding is explicit and environment controlled |
| Actual | Import starts a count-and-insert operation with default promotional content |
| Root cause | Verified source behavior: Import starts a count-and-insert operation with default promotional content |
| Business impact | Unexpected records and multi-process duplicate seed risk |
| Recommended fix | Move seeding to an explicit opt-in maintenance command |
| Evidence | STATIC-NEWS-SEED in evidence/test-cases.json; raw request/DB evidence attached |

## BUG-036 — Email delivery errors are swallowed

| Field | Value |
| --- | --- |
| Severity | Medium |
| Affected files | backend/utils/email.js:139 |
| Reproduction | ["Inspect backend/utils/email.js:139"] |
| Expected | Calling code can distinguish delivery failure from success |
| Actual | sendEmail catches delivery error without rethrowing or returning failure |
| Root cause | Verified source behavior: sendEmail catches delivery error without rethrowing or returning failure |
| Business impact | OTP and communication actions may report success after delivery failure |
| Recommended fix | Return a delivery result or propagate a safe failure; log queued versus delivered status accurately |
| Evidence | STATIC-SMTP in evidence/test-cases.json; raw request/DB evidence attached |

## BUG-037 — HTTP and socket origins allow every site

| Field | Value |
| --- | --- |
| Severity | Medium |
| Affected files | backend/app.js:19 |
| Reproduction | ["Inspect backend/app.js:19"] |
| Expected | Origins match approved application hosts where credentialed access is needed |
| Actual | HTTP cors() and server socket origin * are unrestricted; vendor client enables credentials |
| Root cause | Verified source behavior: HTTP cors() and server socket origin * are unrestricted; vendor client enables credentials |
| Business impact | Unnecessary cross-origin access; not itself proof of authenticated data theft |
| Recommended fix | Configure explicit environments/origins and align credentials behavior |
| Evidence | STATIC-CORS in evidence/test-cases.json; raw request/DB evidence attached |
