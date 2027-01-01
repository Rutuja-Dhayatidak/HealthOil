# Executed test case evidence

Audit date: 31 December 2026 (Asia/Kolkata). Scope: local isolated test environment; no deployment or application business-logic changes.

The authoritative full ledger, including every planned but unexecuted case, is [test-cases.json](evidence/test-cases.json).

## AUTH-LOGIN

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTH |
| feature | Customer, vendor and administrator login |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/auth/login", "body": {"email": "customer@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, {"method": "POST", "url": "/api/auth/login", "body": {"email": "other@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, {"method": "POST", "url": "/api/vendors/login", "body": {"email": "vendor@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, {"method": "POST", "url": "/api/vendors/login", "body": {"email": "vendor2@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, {"method": "POST", "url": "/api/admin/login", "body": {"email": "admin@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}] |
| expected | All seeded test accounts authenticate; no passwords returned |
| actual | {"ok": true, "customer": 200, "admin": 200} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/auth/login", "body": {"email": "customer@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "token": "[REDACTED]", "user": {"id": "6b35dbae5f6c41429380cc92", "name": "Audit Customer", "email": "customer@audit.invalid", "phone": "9000000001", "status": "active"}}, "ms": 262.31}, {"request": {"method": "POST", "url": "/api/auth/login", "body": {"email": "other@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "token": "[REDACTED]", "user": {"id": "6b35dbae5f6c41429380cc93", "name": "Other Customer", "email": "other@audit.invalid", "phone": "9000000002", "status": "active"}}, "ms": 153.81}, {"request": {"method": "POST", "url": "/api/vendors/login", "body": {"email": "vendor@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "token": "[REDACTED]", "data": {"id": "6b35dbae5f6c41429380cc94", "fullName": "Audit Vendor", "email": "vendor@audit.invalid", "onboardingStatus": "APPROVED", "vendorStatus": "ACTIVE"}}, "ms": 152.43}, {"request": {"method": "POST", "url": "/api/vendors/login", "body": {"email": "vendor2@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, "status": 200, "headers": {"cors": "*", "content … (full evidence linked) |
| source | backend/controllers/authController.js |
| recommended_fix | None |

## AUTHZ-001

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | GET /api/auth/me rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/auth/me", "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/auth/me", "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 4.84}] |
| source | backend/routes/authRoutes.js:24 |
| recommended_fix | None |

## AUTHZ-002

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | PUT /api/auth/me rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PUT", "url": "/api/auth/me", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/auth/me", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 4.78}] |
| source | backend/routes/authRoutes.js:25 |
| recommended_fix | None |

## AUTHZ-003

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | POST /api/auth/addresses rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/auth/addresses", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/auth/addresses", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 6.67}] |
| source | backend/routes/authRoutes.js:26 |
| recommended_fix | None |

## AUTHZ-004

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | DELETE /api/auth/addresses/:id rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "DELETE", "url": "/api/auth/addresses/000000000000000000000001", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "DELETE", "url": "/api/auth/addresses/000000000000000000000001", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 11.65}] |
| source | backend/routes/authRoutes.js:27 |
| recommended_fix | None |

## AUTHZ-005

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | DELETE /api/auth/delete-account rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "DELETE", "url": "/api/auth/delete-account", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "DELETE", "url": "/api/auth/delete-account", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 6.57}] |
| source | backend/routes/authRoutes.js:28 |
| recommended_fix | None |

## AUTHZ-006

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | DELETE /api/auth/me rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "DELETE", "url": "/api/auth/me", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "DELETE", "url": "/api/auth/me", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 5.95}] |
| source | backend/routes/authRoutes.js:29 |
| recommended_fix | None |

## AUTHZ-007

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | GET /api/admin/stats rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/admin/stats", "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/stats", "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 4.01}] |
| source | backend/routes/adminRoutes.js:53 |
| recommended_fix | None |

## AUTHZ-008

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | GET /api/admin/users rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/admin/users", "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/users", "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 3.16}] |
| source | backend/routes/adminRoutes.js:54 |
| recommended_fix | None |

## AUTHZ-009

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | POST /api/admin/users rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/admin/users", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/admin/users", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 3.73}] |
| source | backend/routes/adminRoutes.js:55 |
| recommended_fix | None |

## AUTHZ-010

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | PUT /api/admin/users/:id rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PUT", "url": "/api/admin/users/000000000000000000000001", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/admin/users/000000000000000000000001", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 3.11}] |
| source | backend/routes/adminRoutes.js:56 |
| recommended_fix | None |

## AUTHZ-011

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | DELETE /api/admin/users/:id rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "DELETE", "url": "/api/admin/users/000000000000000000000001", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "DELETE", "url": "/api/admin/users/000000000000000000000001", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 3.27}] |
| source | backend/routes/adminRoutes.js:57 |
| recommended_fix | None |

## AUTHZ-012

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | PUT /api/admin/users/:id/suspend rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PUT", "url": "/api/admin/users/000000000000000000000001/suspend", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/admin/users/000000000000000000000001/suspend", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 4.86}] |
| source | backend/routes/adminRoutes.js:58 |
| recommended_fix | None |

## AUTHZ-013

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | GET /api/admin/vendors rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/admin/vendors", "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/vendors", "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 3.63}] |
| source | backend/routes/adminRoutes.js:60 |
| recommended_fix | None |

## AUTHZ-014

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | GET /api/admin/vendors/export-excel rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/admin/vendors/export-excel", "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/vendors/export-excel", "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 2.78}] |
| source | backend/routes/adminRoutes.js:61 |
| recommended_fix | None |

## AUTHZ-015

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | GET /api/admin/vendors/pending rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/admin/vendors/pending", "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/vendors/pending", "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 3.11}] |
| source | backend/routes/adminRoutes.js:62 |
| recommended_fix | None |

## AUTHZ-016

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | GET /api/admin/vendors/approved rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/admin/vendors/approved", "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/vendors/approved", "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 2.19}] |
| source | backend/routes/adminRoutes.js:63 |
| recommended_fix | None |

## AUTHZ-017

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | PATCH /api/admin/vendors/:id/approve rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PATCH", "url": "/api/admin/vendors/000000000000000000000001/approve", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PATCH", "url": "/api/admin/vendors/000000000000000000000001/approve", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 2.76}] |
| source | backend/routes/adminRoutes.js:64 |
| recommended_fix | None |

## AUTHZ-018

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | PATCH /api/admin/vendors/:id/reject rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PATCH", "url": "/api/admin/vendors/000000000000000000000001/reject", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PATCH", "url": "/api/admin/vendors/000000000000000000000001/reject", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 2.98}] |
| source | backend/routes/adminRoutes.js:65 |
| recommended_fix | None |

## AUTHZ-019

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | PUT /api/admin/vendors/:id/suspend rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PUT", "url": "/api/admin/vendors/000000000000000000000001/suspend", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/admin/vendors/000000000000000000000001/suspend", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 3.16}] |
| source | backend/routes/adminRoutes.js:66 |
| recommended_fix | None |

## AUTHZ-020

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | POST /api/admin/vendors/:id/communication rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/admin/vendors/000000000000000000000001/communication", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/admin/vendors/000000000000000000000001/communication", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 3.6}] |
| source | backend/routes/adminRoutes.js:67 |
| recommended_fix | None |

## AUTHZ-021

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | PUT /api/admin/vendors/:id rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PUT", "url": "/api/admin/vendors/000000000000000000000001", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/admin/vendors/000000000000000000000001", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 3.96}] |
| source | backend/routes/adminRoutes.js:68 |
| recommended_fix | None |

## AUTHZ-022

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | DELETE /api/admin/vendors/:id rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "DELETE", "url": "/api/admin/vendors/000000000000000000000001", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "DELETE", "url": "/api/admin/vendors/000000000000000000000001", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 3.76}] |
| source | backend/routes/adminRoutes.js:69 |
| recommended_fix | None |

## AUTHZ-023

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | GET /api/admin/products rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/admin/products", "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/products", "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 2.44}] |
| source | backend/routes/adminRoutes.js:71 |
| recommended_fix | None |

## AUTHZ-024

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | PATCH /api/admin/products/:id/approve rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PATCH", "url": "/api/admin/products/000000000000000000000001/approve", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PATCH", "url": "/api/admin/products/000000000000000000000001/approve", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 3.96}] |
| source | backend/routes/adminRoutes.js:72 |
| recommended_fix | None |

## AUTHZ-025

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | PATCH /api/admin/products/:id/reject rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PATCH", "url": "/api/admin/products/000000000000000000000001/reject", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PATCH", "url": "/api/admin/products/000000000000000000000001/reject", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 2.91}] |
| source | backend/routes/adminRoutes.js:73 |
| recommended_fix | None |

## AUTHZ-026

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | PUT /api/admin/products/:id rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PUT", "url": "/api/admin/products/000000000000000000000001", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/admin/products/000000000000000000000001", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 3.29}] |
| source | backend/routes/adminRoutes.js:74 |
| recommended_fix | None |

## AUTHZ-027

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | DELETE /api/admin/products/:id rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "DELETE", "url": "/api/admin/products/000000000000000000000001", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "DELETE", "url": "/api/admin/products/000000000000000000000001", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 3.23}] |
| source | backend/routes/adminRoutes.js:75 |
| recommended_fix | None |

## AUTHZ-028

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | GET /api/admin/orders rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/admin/orders", "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/orders", "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 1.94}] |
| source | backend/routes/adminRoutes.js:77 |
| recommended_fix | None |

## AUTHZ-029

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | PUT /api/admin/orders/:id/status rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PUT", "url": "/api/admin/orders/000000000000000000000001/status", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/admin/orders/000000000000000000000001/status", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 3.93}] |
| source | backend/routes/adminRoutes.js:78 |
| recommended_fix | None |

## AUTHZ-030

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | PUT /api/admin/orders/:id/return rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PUT", "url": "/api/admin/orders/000000000000000000000001/return", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/admin/orders/000000000000000000000001/return", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 2.62}] |
| source | backend/routes/adminRoutes.js:79 |
| recommended_fix | None |

## AUTHZ-031

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | DELETE /api/admin/orders/:id rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "DELETE", "url": "/api/admin/orders/000000000000000000000001", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "DELETE", "url": "/api/admin/orders/000000000000000000000001", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 2.95}] |
| source | backend/routes/adminRoutes.js:80 |
| recommended_fix | None |

## AUTHZ-032

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | GET /api/admin/payments rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/admin/payments", "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/payments", "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 2.09}] |
| source | backend/routes/adminRoutes.js:81 |
| recommended_fix | None |

## AUTHZ-033

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | GET /api/admin/notifications rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/admin/notifications", "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/notifications", "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 3.53}] |
| source | backend/routes/adminRoutes.js:84 |
| recommended_fix | None |

## AUTHZ-034

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | PATCH /api/admin/notifications/mark-all-read rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PATCH", "url": "/api/admin/notifications/mark-all-read", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PATCH", "url": "/api/admin/notifications/mark-all-read", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 2.77}] |
| source | backend/routes/adminRoutes.js:85 |
| recommended_fix | None |

## AUTHZ-035

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | PATCH /api/admin/notifications/:id/read rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PATCH", "url": "/api/admin/notifications/000000000000000000000001/read", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PATCH", "url": "/api/admin/notifications/000000000000000000000001/read", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 2.99}] |
| source | backend/routes/adminRoutes.js:86 |
| recommended_fix | None |

## AUTHZ-036

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | DELETE /api/admin/notifications/:id rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "DELETE", "url": "/api/admin/notifications/000000000000000000000001", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "DELETE", "url": "/api/admin/notifications/000000000000000000000001", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 3.3}] |
| source | backend/routes/adminRoutes.js:87 |
| recommended_fix | None |

## AUTHZ-037

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | DELETE /api/admin/notifications rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "DELETE", "url": "/api/admin/notifications", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "DELETE", "url": "/api/admin/notifications", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 3.31}] |
| source | backend/routes/adminRoutes.js:88 |
| recommended_fix | None |

## AUTHZ-038

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | GET /api/admin/contacts rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/admin/contacts", "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/contacts", "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 3.2}] |
| source | backend/routes/adminRoutes.js:91 |
| recommended_fix | None |

## AUTHZ-039

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | PATCH /api/admin/contacts/:id rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PATCH", "url": "/api/admin/contacts/000000000000000000000001", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PATCH", "url": "/api/admin/contacts/000000000000000000000001", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 4}] |
| source | backend/routes/adminRoutes.js:92 |
| recommended_fix | None |

## AUTHZ-040

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | DELETE /api/admin/contacts/:id rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "DELETE", "url": "/api/admin/contacts/000000000000000000000001", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "DELETE", "url": "/api/admin/contacts/000000000000000000000001", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 3.25}] |
| source | backend/routes/adminRoutes.js:93 |
| recommended_fix | None |

## AUTHZ-041

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | GET /api/admin/cities rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/admin/cities", "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/cities", "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 2.2}] |
| source | backend/routes/cityRoutes.js:48 |
| recommended_fix | None |

## AUTHZ-042

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | GET /api/admin/cities/vendor-distribution rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/admin/cities/vendor-distribution", "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/cities/vendor-distribution", "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 3.3}] |
| source | backend/routes/cityRoutes.js:49 |
| recommended_fix | None |

## AUTHZ-043

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | POST /api/admin/cities rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/admin/cities", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/admin/cities", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 3}] |
| source | backend/routes/cityRoutes.js:50 |
| recommended_fix | None |

## AUTHZ-044

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | PUT /api/admin/cities/:id rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PUT", "url": "/api/admin/cities/000000000000000000000001", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/admin/cities/000000000000000000000001", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 2.95}] |
| source | backend/routes/cityRoutes.js:51 |
| recommended_fix | None |

## AUTHZ-045

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | DELETE /api/admin/cities/:id rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "DELETE", "url": "/api/admin/cities/000000000000000000000001", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "DELETE", "url": "/api/admin/cities/000000000000000000000001", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 3.19}] |
| source | backend/routes/cityRoutes.js:52 |
| recommended_fix | None |

## AUTHZ-046

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | PATCH /api/admin/cities/:id/toggle rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PATCH", "url": "/api/admin/cities/000000000000000000000001/toggle", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PATCH", "url": "/api/admin/cities/000000000000000000000001/toggle", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 3.19}] |
| source | backend/routes/cityRoutes.js:53 |
| recommended_fix | None |

## AUTHZ-047

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | POST /api/admin/cities/:cityId/areas rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/admin/cities/000000000000000000000001/areas", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/admin/cities/000000000000000000000001/areas", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 3.74}] |
| source | backend/routes/cityRoutes.js:56 |
| recommended_fix | None |

## AUTHZ-048

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | PUT /api/admin/cities/:cityId/areas/:areaId rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PUT", "url": "/api/admin/cities/000000000000000000000001/areas/000000000000000000000001", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/admin/cities/000000000000000000000001/areas/000000000000000000000001", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 3.08}] |
| source | backend/routes/cityRoutes.js:57 |
| recommended_fix | None |

## AUTHZ-049

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | DELETE /api/admin/cities/:cityId/areas/:areaId rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "DELETE", "url": "/api/admin/cities/000000000000000000000001/areas/000000000000000000000001", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "DELETE", "url": "/api/admin/cities/000000000000000000000001/areas/000000000000000000000001", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 3.11}] |
| source | backend/routes/cityRoutes.js:58 |
| recommended_fix | None |

## AUTHZ-050

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | PATCH /api/admin/cities/:cityId/areas/:areaId/toggle rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PATCH", "url": "/api/admin/cities/000000000000000000000001/areas/000000000000000000000001/toggle", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PATCH", "url": "/api/admin/cities/000000000000000000000001/areas/000000000000000000000001/toggle", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 2.9}] |
| source | backend/routes/cityRoutes.js:59 |
| recommended_fix | None |

## AUTHZ-051

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | GET /api/admin/right-sidebar-news/resources rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/admin/right-sidebar-news/resources", "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/right-sidebar-news/resources", "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 3.45}] |
| source | backend/routes/rightSidebarNewsRoutes.js:21 |
| recommended_fix | None |

## AUTHZ-052

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | PUT /api/admin/right-sidebar-news/settings rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PUT", "url": "/api/admin/right-sidebar-news/settings", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/admin/right-sidebar-news/settings", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 3.02}] |
| source | backend/routes/rightSidebarNewsRoutes.js:24 |
| recommended_fix | None |

## AUTHZ-053

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | PUT /api/admin/right-sidebar-news/reorder rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PUT", "url": "/api/admin/right-sidebar-news/reorder", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/admin/right-sidebar-news/reorder", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 2.45}] |
| source | backend/routes/rightSidebarNewsRoutes.js:27 |
| recommended_fix | None |

## AUTHZ-054

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | GET /api/admin/right-sidebar-news rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/admin/right-sidebar-news", "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/right-sidebar-news", "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 2.25}] |
| source | backend/routes/rightSidebarNewsRoutes.js:30 |
| recommended_fix | None |

## AUTHZ-055

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | POST /api/admin/right-sidebar-news rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/admin/right-sidebar-news", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/admin/right-sidebar-news", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 2.66}] |
| source | backend/routes/rightSidebarNewsRoutes.js:33 |
| recommended_fix | None |

## AUTHZ-056

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | GET /api/admin/right-sidebar-news/:id rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/admin/right-sidebar-news/000000000000000000000001", "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/right-sidebar-news/000000000000000000000001", "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 2.32}] |
| source | backend/routes/rightSidebarNewsRoutes.js:36 |
| recommended_fix | None |

## AUTHZ-057

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | PUT /api/admin/right-sidebar-news/:id rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PUT", "url": "/api/admin/right-sidebar-news/000000000000000000000001", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/admin/right-sidebar-news/000000000000000000000001", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 2.66}] |
| source | backend/routes/rightSidebarNewsRoutes.js:39 |
| recommended_fix | None |

## AUTHZ-058

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | PATCH /api/admin/right-sidebar-news/:id/status rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PATCH", "url": "/api/admin/right-sidebar-news/000000000000000000000001/status", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PATCH", "url": "/api/admin/right-sidebar-news/000000000000000000000001/status", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 2.6}] |
| source | backend/routes/rightSidebarNewsRoutes.js:42 |
| recommended_fix | None |

## AUTHZ-059

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | DELETE /api/admin/right-sidebar-news/:id rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "DELETE", "url": "/api/admin/right-sidebar-news/000000000000000000000001", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "DELETE", "url": "/api/admin/right-sidebar-news/000000000000000000000001", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 3}] |
| source | backend/routes/rightSidebarNewsRoutes.js:45 |
| recommended_fix | None |

## AUTHZ-060

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | GET /api/cities rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/cities", "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/cities", "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 2.31}] |
| source | backend/routes/cityRoutes.js:48 |
| recommended_fix | None |

## AUTHZ-061

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | GET /api/cities/vendor-distribution rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/cities/vendor-distribution", "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/cities/vendor-distribution", "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 3.09}] |
| source | backend/routes/cityRoutes.js:49 |
| recommended_fix | None |

## AUTHZ-062

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | POST /api/cities rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/cities", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/cities", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 2.49}] |
| source | backend/routes/cityRoutes.js:50 |
| recommended_fix | None |

## AUTHZ-063

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | PUT /api/cities/:id rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PUT", "url": "/api/cities/000000000000000000000001", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/cities/000000000000000000000001", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 2.83}] |
| source | backend/routes/cityRoutes.js:51 |
| recommended_fix | None |

## AUTHZ-064

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | DELETE /api/cities/:id rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "DELETE", "url": "/api/cities/000000000000000000000001", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "DELETE", "url": "/api/cities/000000000000000000000001", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 3.23}] |
| source | backend/routes/cityRoutes.js:52 |
| recommended_fix | None |

## AUTHZ-065

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | PATCH /api/cities/:id/toggle rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PATCH", "url": "/api/cities/000000000000000000000001/toggle", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PATCH", "url": "/api/cities/000000000000000000000001/toggle", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 2.57}] |
| source | backend/routes/cityRoutes.js:53 |
| recommended_fix | None |

## AUTHZ-066

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | POST /api/cities/:cityId/areas rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/cities/000000000000000000000001/areas", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/cities/000000000000000000000001/areas", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 3.77}] |
| source | backend/routes/cityRoutes.js:56 |
| recommended_fix | None |

## AUTHZ-067

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | PUT /api/cities/:cityId/areas/:areaId rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PUT", "url": "/api/cities/000000000000000000000001/areas/000000000000000000000001", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/cities/000000000000000000000001/areas/000000000000000000000001", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 2.67}] |
| source | backend/routes/cityRoutes.js:57 |
| recommended_fix | None |

## AUTHZ-068

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | DELETE /api/cities/:cityId/areas/:areaId rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "DELETE", "url": "/api/cities/000000000000000000000001/areas/000000000000000000000001", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "DELETE", "url": "/api/cities/000000000000000000000001/areas/000000000000000000000001", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 2.98}] |
| source | backend/routes/cityRoutes.js:58 |
| recommended_fix | None |

## AUTHZ-069

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | PATCH /api/cities/:cityId/areas/:areaId/toggle rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PATCH", "url": "/api/cities/000000000000000000000001/areas/000000000000000000000001/toggle", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PATCH", "url": "/api/cities/000000000000000000000001/areas/000000000000000000000001/toggle", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 2.85}] |
| source | backend/routes/cityRoutes.js:59 |
| recommended_fix | None |

## AUTHZ-070

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | POST /api/vendors/onboarding/business rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/vendors/onboarding/business", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/vendors/onboarding/business", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 4.37}] |
| source | backend/routes/vendorRoutes.js:46 |
| recommended_fix | None |

## AUTHZ-071

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | POST /api/vendors/onboarding/documents rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/vendors/onboarding/documents", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/vendors/onboarding/documents", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 3.46}] |
| source | backend/routes/vendorRoutes.js:47 |
| recommended_fix | None |

## AUTHZ-072

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | POST /api/vendors/onboarding/pickup rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/vendors/onboarding/pickup", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/vendors/onboarding/pickup", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 2.85}] |
| source | backend/routes/vendorRoutes.js:48 |
| recommended_fix | None |

## AUTHZ-073

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | POST /api/vendors/onboarding/bank rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/vendors/onboarding/bank", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/vendors/onboarding/bank", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 2.96}] |
| source | backend/routes/vendorRoutes.js:49 |
| recommended_fix | None |

## AUTHZ-074

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | POST /api/vendors/onboarding/submit rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/vendors/onboarding/submit", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/vendors/onboarding/submit", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 2.75}] |
| source | backend/routes/vendorRoutes.js:50 |
| recommended_fix | None |

## AUTHZ-075

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | GET /api/vendors/registration-details rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/vendors/registration-details", "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/vendors/registration-details", "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 2.44}] |
| source | backend/routes/vendorRoutes.js:53 |
| recommended_fix | None |

## AUTHZ-076

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | PUT /api/vendors/registration-details rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PUT", "url": "/api/vendors/registration-details", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/vendors/registration-details", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 2.87}] |
| source | backend/routes/vendorRoutes.js:54 |
| recommended_fix | None |

## AUTHZ-077

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | GET /api/vendors/shop/profile rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/vendors/shop/profile", "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/vendors/shop/profile", "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 2.21}] |
| source | backend/routes/vendorRoutes.js:59 |
| recommended_fix | None |

## AUTHZ-078

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | PUT /api/vendors/shop/profile rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PUT", "url": "/api/vendors/shop/profile", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/vendors/shop/profile", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 2.75}] |
| source | backend/routes/vendorRoutes.js:60 |
| recommended_fix | None |

## AUTHZ-079

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | POST /api/vendors/shop/profile/images rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/vendors/shop/profile/images", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/vendors/shop/profile/images", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 2.73}] |
| source | backend/routes/vendorRoutes.js:61 |
| recommended_fix | None |

## AUTHZ-080

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | GET /api/vendors/dashboard/stats rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/vendors/dashboard/stats", "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/vendors/dashboard/stats", "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 2.27}] |
| source | backend/routes/vendorRoutes.js:67 |
| recommended_fix | None |

## AUTHZ-081

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | GET /api/vendors/orders rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/vendors/orders", "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/vendors/orders", "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 2.35}] |
| source | backend/routes/vendorRoutes.js:68 |
| recommended_fix | None |

## AUTHZ-082

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | PUT /api/vendors/orders/:orderId/status rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PUT", "url": "/api/vendors/orders/000000000000000000000001/status", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/vendors/orders/000000000000000000000001/status", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 3.12}] |
| source | backend/routes/vendorRoutes.js:69 |
| recommended_fix | None |

## AUTHZ-083

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | GET /api/vendors/analytics/reports rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/vendors/analytics/reports", "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/vendors/analytics/reports", "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 1.95}] |
| source | backend/routes/vendorRoutes.js:70 |
| recommended_fix | None |

## AUTHZ-084

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | GET /api/vendors/offers rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/vendors/offers", "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/vendors/offers", "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 1.88}] |
| source | backend/routes/vendorRoutes.js:81 |
| recommended_fix | None |

## AUTHZ-085

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | POST /api/vendors/offers rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/vendors/offers", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/vendors/offers", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 2.94}] |
| source | backend/routes/vendorRoutes.js:82 |
| recommended_fix | None |

## AUTHZ-086

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | PUT /api/vendors/offers/:id rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PUT", "url": "/api/vendors/offers/000000000000000000000001", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/vendors/offers/000000000000000000000001", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 2.9}] |
| source | backend/routes/vendorRoutes.js:83 |
| recommended_fix | None |

## AUTHZ-087

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | PATCH /api/vendors/offers/:id/status rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PATCH", "url": "/api/vendors/offers/000000000000000000000001/status", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PATCH", "url": "/api/vendors/offers/000000000000000000000001/status", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 3.41}] |
| source | backend/routes/vendorRoutes.js:84 |
| recommended_fix | None |

## AUTHZ-088

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | DELETE /api/vendors/offers/:id rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "DELETE", "url": "/api/vendors/offers/000000000000000000000001", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "DELETE", "url": "/api/vendors/offers/000000000000000000000001", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 3.35}] |
| source | backend/routes/vendorRoutes.js:85 |
| recommended_fix | None |

## AUTHZ-089

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | POST /api/v1/vendor/products rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/v1/vendor/products", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/v1/vendor/products", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 3.24}] |
| source | backend/routes/vendorProductRoutes.js:49 |
| recommended_fix | None |

## AUTHZ-090

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | GET /api/v1/vendor/products rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/v1/vendor/products", "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/v1/vendor/products", "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 4.11}] |
| source | backend/routes/vendorProductRoutes.js:50 |
| recommended_fix | None |

## AUTHZ-091

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | GET /api/v1/vendor/products/:id rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/v1/vendor/products/000000000000000000000001", "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/v1/vendor/products/000000000000000000000001", "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 2.36}] |
| source | backend/routes/vendorProductRoutes.js:51 |
| recommended_fix | None |

## AUTHZ-092

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | PATCH /api/v1/vendor/products/:id rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PATCH", "url": "/api/v1/vendor/products/000000000000000000000001", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PATCH", "url": "/api/v1/vendor/products/000000000000000000000001", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 3.02}] |
| source | backend/routes/vendorProductRoutes.js:52 |
| recommended_fix | None |

## AUTHZ-093

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | POST /api/v1/vendor/products/:id/publish rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/v1/vendor/products/000000000000000000000001/publish", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/v1/vendor/products/000000000000000000000001/publish", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 2.98}] |
| source | backend/routes/vendorProductRoutes.js:53 |
| recommended_fix | None |

## AUTHZ-094

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | POST /api/v1/vendor/products/:id/images rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/v1/vendor/products/000000000000000000000001/images", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/v1/vendor/products/000000000000000000000001/images", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 3.38}] |
| source | backend/routes/vendorProductRoutes.js:54 |
| recommended_fix | None |

## AUTHZ-095

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | GET /api/v1/vendor/variants/check-sku rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/v1/vendor/variants/check-sku", "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/v1/vendor/variants/check-sku", "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 2.49}] |
| source | backend/routes/vendorProductRoutes.js:55 |
| recommended_fix | None |

## AUTHZ-096

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | GET /api/v1/vendor/inventory rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/v1/vendor/inventory", "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/v1/vendor/inventory", "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 2.21}] |
| source | backend/routes/vendorProductRoutes.js:58 |
| recommended_fix | None |

## AUTHZ-097

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | PATCH /api/v1/vendor/inventory/:variantId/adjust rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PATCH", "url": "/api/v1/vendor/inventory/000000000000000000000001/adjust", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PATCH", "url": "/api/v1/vendor/inventory/000000000000000000000001/adjust", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 3.13}] |
| source | backend/routes/vendorProductRoutes.js:59 |
| recommended_fix | None |

## AUTHZ-098

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | PATCH /api/v1/vendor/inventory/:variantId/threshold rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PATCH", "url": "/api/v1/vendor/inventory/000000000000000000000001/threshold", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PATCH", "url": "/api/v1/vendor/inventory/000000000000000000000001/threshold", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 3.46}] |
| source | backend/routes/vendorProductRoutes.js:60 |
| recommended_fix | None |

## AUTHZ-099

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | GET /api/v1/vendor/inventory/ledger rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/v1/vendor/inventory/ledger", "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/v1/vendor/inventory/ledger", "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 2.69}] |
| source | backend/routes/vendorProductRoutes.js:61 |
| recommended_fix | None |

## AUTHZ-100

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | GET /api/v1/vendor/inventory/export rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/v1/vendor/inventory/export", "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/v1/vendor/inventory/export", "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 2.08}] |
| source | backend/routes/vendorProductRoutes.js:62 |
| recommended_fix | None |

## AUTHZ-101

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | POST /api/v1/vendor/inventory/import rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/v1/vendor/inventory/import", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/v1/vendor/inventory/import", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 2.69}] |
| source | backend/routes/vendorProductRoutes.js:63 |
| recommended_fix | None |

## AUTHZ-102

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | GET /api/v1/vendor/inventory/import/:jobId rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/v1/vendor/inventory/import/000000000000000000000001", "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/v1/vendor/inventory/import/000000000000000000000001", "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 2.35}] |
| source | backend/routes/vendorProductRoutes.js:64 |
| recommended_fix | None |

## AUTHZ-103

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | GET /api/cart rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/cart", "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/cart", "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 2.21}] |
| source | backend/routes/cartRoutes.js:9 |
| recommended_fix | None |

## AUTHZ-104

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | POST /api/cart/add rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/cart/add", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/cart/add", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 3.48}] |
| source | backend/routes/cartRoutes.js:10 |
| recommended_fix | None |

## AUTHZ-105

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | PUT /api/cart/update rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PUT", "url": "/api/cart/update", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/cart/update", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 2.68}] |
| source | backend/routes/cartRoutes.js:11 |
| recommended_fix | None |

## AUTHZ-106

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | DELETE /api/cart/remove rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "DELETE", "url": "/api/cart/remove", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "DELETE", "url": "/api/cart/remove", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 2.8}] |
| source | backend/routes/cartRoutes.js:12 |
| recommended_fix | None |

## AUTHZ-107

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | POST /api/cart/merge rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/cart/merge", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/cart/merge", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 2.77}] |
| source | backend/routes/cartRoutes.js:13 |
| recommended_fix | None |

## AUTHZ-108

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | GET /api/wishlist rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/wishlist", "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/wishlist", "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 3.47}] |
| source | backend/routes/wishlistRoutes.js:8 |
| recommended_fix | None |

## AUTHZ-109

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | POST /api/wishlist/add rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/wishlist/add", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/wishlist/add", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 2.83}] |
| source | backend/routes/wishlistRoutes.js:9 |
| recommended_fix | None |

## AUTHZ-110

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | POST /api/wishlist/remove rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/wishlist/remove", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/wishlist/remove", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 2.89}] |
| source | backend/routes/wishlistRoutes.js:10 |
| recommended_fix | None |

## AUTHZ-111

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | DELETE /api/wishlist/remove rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "DELETE", "url": "/api/wishlist/remove", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "DELETE", "url": "/api/wishlist/remove", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 3.61}] |
| source | backend/routes/wishlistRoutes.js:11 |
| recommended_fix | None |

## AUTHZ-112

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | DELETE /api/wishlist/:id rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "DELETE", "url": "/api/wishlist/000000000000000000000001", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "DELETE", "url": "/api/wishlist/000000000000000000000001", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 3.62}] |
| source | backend/routes/wishlistRoutes.js:12 |
| recommended_fix | None |

## AUTHZ-113

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | POST /api/orders/create-razorpay-order rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/orders/create-razorpay-order", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/orders/create-razorpay-order", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 4.23}] |
| source | backend/routes/orderRoutes.js:6 |
| recommended_fix | None |

## AUTHZ-114

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | POST /api/orders/verify-payment rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/orders/verify-payment", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/orders/verify-payment", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 3.91}] |
| source | backend/routes/orderRoutes.js:7 |
| recommended_fix | None |

## AUTHZ-115

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | POST /api/orders/:id/return rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/orders/000000000000000000000001/return", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/orders/000000000000000000000001/return", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 2.93}] |
| source | backend/routes/orderRoutes.js:8 |
| recommended_fix | None |

## AUTHZ-116

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | POST /api/orders/:id/cancel rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/orders/000000000000000000000001/cancel", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/orders/000000000000000000000001/cancel", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 2.76}] |
| source | backend/routes/orderRoutes.js:9 |
| recommended_fix | None |

## AUTHZ-117

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | GET /api/orders/my-orders rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/orders/my-orders", "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/orders/my-orders", "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 2.41}] |
| source | backend/routes/orderRoutes.js:10 |
| recommended_fix | None |

## AUTHZ-118

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | GET /api/orders/track/:id rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/orders/track/000000000000000000000001", "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/orders/track/000000000000000000000001", "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 2.4}] |
| source | backend/routes/orderRoutes.js:11 |
| recommended_fix | None |

## AUTHZ-119

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | GET /api/orders rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/orders", "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/orders", "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 2.62}] |
| source | backend/routes/orderRoutes.js:12 |
| recommended_fix | None |

## AUTHZ-120

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | GET /api/orders/:id rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/orders/000000000000000000000001", "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/orders/000000000000000000000001", "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 2.04}] |
| source | backend/routes/orderRoutes.js:13 |
| recommended_fix | None |

## AUTHZ-121

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | POST /api/reviews rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/reviews", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/reviews", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 2.85}] |
| source | backend/routes/reviewRoutes.js:12 |
| recommended_fix | None |

## AUTHZ-122

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | PUT /api/reviews/:id/feature rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PUT", "url": "/api/reviews/000000000000000000000001/feature", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/reviews/000000000000000000000001/feature", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 3.17}] |
| source | backend/routes/reviewRoutes.js:99 |
| recommended_fix | None |

## AUTHZ-123

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTHZ |
| feature | PUT /api/reviews/:id/reply rejects anonymous request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PUT", "url": "/api/reviews/000000000000000000000001/reply", "body": {}, "authenticated": false}] |
| expected | 401; no protected write |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/reviews/000000000000000000000001/reply", "body": {}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized, no token"}, "ms": 3.55}] |
| source | backend/routes/reviewRoutes.js:119 |
| recommended_fix | None |

## ROLE-124

| Field | Value |
| --- | --- |
| application | backend |
| module | ROLE |
| feature | POST /api/vendors/onboarding/business rejects customer role |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/vendors/onboarding/business", "body": {}, "authenticated": true}] |
| expected | 403; no write |
| actual | {"ok": true, "status": 403} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/vendors/onboarding/business", "body": {}, "authenticated": true}, "status": 403, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Vendor"}, "ms": 5.73}] |
| source | backend/routes/vendorRoutes.js:46 |
| recommended_fix | None |

## ROLE-125

| Field | Value |
| --- | --- |
| application | backend |
| module | ROLE |
| feature | POST /api/vendors/onboarding/documents rejects customer role |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/vendors/onboarding/documents", "body": {}, "authenticated": true}] |
| expected | 403; no write |
| actual | {"ok": true, "status": 403} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/vendors/onboarding/documents", "body": {}, "authenticated": true}, "status": 403, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Vendor"}, "ms": 4.87}] |
| source | backend/routes/vendorRoutes.js:47 |
| recommended_fix | None |

## ROLE-126

| Field | Value |
| --- | --- |
| application | backend |
| module | ROLE |
| feature | POST /api/vendors/onboarding/pickup rejects customer role |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/vendors/onboarding/pickup", "body": {}, "authenticated": true}] |
| expected | 403; no write |
| actual | {"ok": true, "status": 403} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/vendors/onboarding/pickup", "body": {}, "authenticated": true}, "status": 403, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Vendor"}, "ms": 4.04}] |
| source | backend/routes/vendorRoutes.js:48 |
| recommended_fix | None |

## ROLE-127

| Field | Value |
| --- | --- |
| application | backend |
| module | ROLE |
| feature | POST /api/vendors/onboarding/bank rejects customer role |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/vendors/onboarding/bank", "body": {}, "authenticated": true}] |
| expected | 403; no write |
| actual | {"ok": true, "status": 403} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/vendors/onboarding/bank", "body": {}, "authenticated": true}, "status": 403, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Vendor"}, "ms": 4.38}] |
| source | backend/routes/vendorRoutes.js:49 |
| recommended_fix | None |

## ROLE-128

| Field | Value |
| --- | --- |
| application | backend |
| module | ROLE |
| feature | POST /api/vendors/onboarding/submit rejects customer role |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/vendors/onboarding/submit", "body": {}, "authenticated": true}] |
| expected | 403; no write |
| actual | {"ok": true, "status": 403} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/vendors/onboarding/submit", "body": {}, "authenticated": true}, "status": 403, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Vendor"}, "ms": 4.57}] |
| source | backend/routes/vendorRoutes.js:50 |
| recommended_fix | None |

## ROLE-129

| Field | Value |
| --- | --- |
| application | backend |
| module | ROLE |
| feature | GET /api/vendors/registration-details rejects customer role |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/vendors/registration-details", "authenticated": true}] |
| expected | 403; no write |
| actual | {"ok": true, "status": 403} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/vendors/registration-details", "authenticated": true}, "status": 403, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Vendor"}, "ms": 3.53}] |
| source | backend/routes/vendorRoutes.js:53 |
| recommended_fix | None |

## ROLE-130

| Field | Value |
| --- | --- |
| application | backend |
| module | ROLE |
| feature | PUT /api/vendors/registration-details rejects customer role |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PUT", "url": "/api/vendors/registration-details", "body": {}, "authenticated": true}] |
| expected | 403; no write |
| actual | {"ok": true, "status": 403} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/vendors/registration-details", "body": {}, "authenticated": true}, "status": 403, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Vendor"}, "ms": 3.91}] |
| source | backend/routes/vendorRoutes.js:54 |
| recommended_fix | None |

## ROLE-131

| Field | Value |
| --- | --- |
| application | backend |
| module | ROLE |
| feature | GET /api/vendors/shop/profile rejects customer role |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/vendors/shop/profile", "authenticated": true}] |
| expected | 403; no write |
| actual | {"ok": true, "status": 403} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/vendors/shop/profile", "authenticated": true}, "status": 403, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Vendor"}, "ms": 4.7}] |
| source | backend/routes/vendorRoutes.js:59 |
| recommended_fix | None |

## ROLE-132

| Field | Value |
| --- | --- |
| application | backend |
| module | ROLE |
| feature | PUT /api/vendors/shop/profile rejects customer role |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PUT", "url": "/api/vendors/shop/profile", "body": {}, "authenticated": true}] |
| expected | 403; no write |
| actual | {"ok": true, "status": 403} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/vendors/shop/profile", "body": {}, "authenticated": true}, "status": 403, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Vendor"}, "ms": 5.45}] |
| source | backend/routes/vendorRoutes.js:60 |
| recommended_fix | None |

## ROLE-133

| Field | Value |
| --- | --- |
| application | backend |
| module | ROLE |
| feature | POST /api/vendors/shop/profile/images rejects customer role |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/vendors/shop/profile/images", "body": {}, "authenticated": true}] |
| expected | 403; no write |
| actual | {"ok": true, "status": 403} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/vendors/shop/profile/images", "body": {}, "authenticated": true}, "status": 403, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Vendor"}, "ms": 4.7}] |
| source | backend/routes/vendorRoutes.js:61 |
| recommended_fix | None |

## ROLE-134

| Field | Value |
| --- | --- |
| application | backend |
| module | ROLE |
| feature | GET /api/vendors/dashboard/stats rejects customer role |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/vendors/dashboard/stats", "authenticated": true}] |
| expected | 403; no write |
| actual | {"ok": true, "status": 403} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/vendors/dashboard/stats", "authenticated": true}, "status": 403, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Vendor"}, "ms": 3.64}] |
| source | backend/routes/vendorRoutes.js:67 |
| recommended_fix | None |

## ROLE-135

| Field | Value |
| --- | --- |
| application | backend |
| module | ROLE |
| feature | GET /api/vendors/orders rejects customer role |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/vendors/orders", "authenticated": true}] |
| expected | 403; no write |
| actual | {"ok": true, "status": 403} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/vendors/orders", "authenticated": true}, "status": 403, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Vendor"}, "ms": 4.64}] |
| source | backend/routes/vendorRoutes.js:68 |
| recommended_fix | None |

## ROLE-136

| Field | Value |
| --- | --- |
| application | backend |
| module | ROLE |
| feature | PUT /api/vendors/orders/:orderId/status rejects customer role |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PUT", "url": "/api/vendors/orders/000000000000000000000001/status", "body": {}, "authenticated": true}] |
| expected | 403; no write |
| actual | {"ok": true, "status": 403} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/vendors/orders/000000000000000000000001/status", "body": {}, "authenticated": true}, "status": 403, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Vendor"}, "ms": 4.32}] |
| source | backend/routes/vendorRoutes.js:69 |
| recommended_fix | None |

## ROLE-137

| Field | Value |
| --- | --- |
| application | backend |
| module | ROLE |
| feature | GET /api/vendors/analytics/reports rejects customer role |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/vendors/analytics/reports", "authenticated": true}] |
| expected | 403; no write |
| actual | {"ok": true, "status": 403} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/vendors/analytics/reports", "authenticated": true}, "status": 403, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Vendor"}, "ms": 4.78}] |
| source | backend/routes/vendorRoutes.js:70 |
| recommended_fix | None |

## ROLE-138

| Field | Value |
| --- | --- |
| application | backend |
| module | ROLE |
| feature | GET /api/vendors/offers rejects customer role |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/vendors/offers", "authenticated": true}] |
| expected | 403; no write |
| actual | {"ok": true, "status": 403} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/vendors/offers", "authenticated": true}, "status": 403, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Vendor"}, "ms": 4.07}] |
| source | backend/routes/vendorRoutes.js:81 |
| recommended_fix | None |

## ROLE-139

| Field | Value |
| --- | --- |
| application | backend |
| module | ROLE |
| feature | POST /api/vendors/offers rejects customer role |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/vendors/offers", "body": {}, "authenticated": true}] |
| expected | 403; no write |
| actual | {"ok": true, "status": 403} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/vendors/offers", "body": {}, "authenticated": true}, "status": 403, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Vendor"}, "ms": 5.98}] |
| source | backend/routes/vendorRoutes.js:82 |
| recommended_fix | None |

## ROLE-140

| Field | Value |
| --- | --- |
| application | backend |
| module | ROLE |
| feature | PUT /api/vendors/offers/:id rejects customer role |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PUT", "url": "/api/vendors/offers/000000000000000000000001", "body": {}, "authenticated": true}] |
| expected | 403; no write |
| actual | {"ok": true, "status": 403} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/vendors/offers/000000000000000000000001", "body": {}, "authenticated": true}, "status": 403, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Vendor"}, "ms": 4.78}] |
| source | backend/routes/vendorRoutes.js:83 |
| recommended_fix | None |

## ROLE-141

| Field | Value |
| --- | --- |
| application | backend |
| module | ROLE |
| feature | PATCH /api/vendors/offers/:id/status rejects customer role |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PATCH", "url": "/api/vendors/offers/000000000000000000000001/status", "body": {}, "authenticated": true}] |
| expected | 403; no write |
| actual | {"ok": true, "status": 403} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PATCH", "url": "/api/vendors/offers/000000000000000000000001/status", "body": {}, "authenticated": true}, "status": 403, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Vendor"}, "ms": 4.12}] |
| source | backend/routes/vendorRoutes.js:84 |
| recommended_fix | None |

## ROLE-142

| Field | Value |
| --- | --- |
| application | backend |
| module | ROLE |
| feature | DELETE /api/vendors/offers/:id rejects customer role |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "DELETE", "url": "/api/vendors/offers/000000000000000000000001", "body": {}, "authenticated": true}] |
| expected | 403; no write |
| actual | {"ok": true, "status": 403} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "DELETE", "url": "/api/vendors/offers/000000000000000000000001", "body": {}, "authenticated": true}, "status": 403, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Vendor"}, "ms": 4.2}] |
| source | backend/routes/vendorRoutes.js:85 |
| recommended_fix | None |

## ROLE-143

| Field | Value |
| --- | --- |
| application | backend |
| module | ROLE |
| feature | POST /api/v1/vendor/products rejects customer role |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/v1/vendor/products", "body": {}, "authenticated": true}] |
| expected | 403; no write |
| actual | {"ok": true, "status": 403} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/v1/vendor/products", "body": {}, "authenticated": true}, "status": 403, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Vendor"}, "ms": 4.92}] |
| source | backend/routes/vendorProductRoutes.js:49 |
| recommended_fix | None |

## ROLE-144

| Field | Value |
| --- | --- |
| application | backend |
| module | ROLE |
| feature | GET /api/v1/vendor/products rejects customer role |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/v1/vendor/products", "authenticated": true}] |
| expected | 403; no write |
| actual | {"ok": true, "status": 403} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/v1/vendor/products", "authenticated": true}, "status": 403, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Vendor"}, "ms": 5.04}] |
| source | backend/routes/vendorProductRoutes.js:50 |
| recommended_fix | None |

## ROLE-145

| Field | Value |
| --- | --- |
| application | backend |
| module | ROLE |
| feature | GET /api/v1/vendor/products/:id rejects customer role |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/v1/vendor/products/000000000000000000000001", "authenticated": true}] |
| expected | 403; no write |
| actual | {"ok": true, "status": 403} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/v1/vendor/products/000000000000000000000001", "authenticated": true}, "status": 403, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Vendor"}, "ms": 3.36}] |
| source | backend/routes/vendorProductRoutes.js:51 |
| recommended_fix | None |

## ROLE-146

| Field | Value |
| --- | --- |
| application | backend |
| module | ROLE |
| feature | PATCH /api/v1/vendor/products/:id rejects customer role |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PATCH", "url": "/api/v1/vendor/products/000000000000000000000001", "body": {}, "authenticated": true}] |
| expected | 403; no write |
| actual | {"ok": true, "status": 403} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PATCH", "url": "/api/v1/vendor/products/000000000000000000000001", "body": {}, "authenticated": true}, "status": 403, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Vendor"}, "ms": 4.46}] |
| source | backend/routes/vendorProductRoutes.js:52 |
| recommended_fix | None |

## ROLE-147

| Field | Value |
| --- | --- |
| application | backend |
| module | ROLE |
| feature | POST /api/v1/vendor/products/:id/publish rejects customer role |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/v1/vendor/products/000000000000000000000001/publish", "body": {}, "authenticated": true}] |
| expected | 403; no write |
| actual | {"ok": true, "status": 403} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/v1/vendor/products/000000000000000000000001/publish", "body": {}, "authenticated": true}, "status": 403, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Vendor"}, "ms": 3.9}] |
| source | backend/routes/vendorProductRoutes.js:53 |
| recommended_fix | None |

## ROLE-148

| Field | Value |
| --- | --- |
| application | backend |
| module | ROLE |
| feature | POST /api/v1/vendor/products/:id/images rejects customer role |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/v1/vendor/products/000000000000000000000001/images", "body": {}, "authenticated": true}] |
| expected | 403; no write |
| actual | {"ok": true, "status": 403} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/v1/vendor/products/000000000000000000000001/images", "body": {}, "authenticated": true}, "status": 403, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Vendor"}, "ms": 4.41}] |
| source | backend/routes/vendorProductRoutes.js:54 |
| recommended_fix | None |

## ROLE-149

| Field | Value |
| --- | --- |
| application | backend |
| module | ROLE |
| feature | GET /api/v1/vendor/variants/check-sku rejects customer role |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/v1/vendor/variants/check-sku", "authenticated": true}] |
| expected | 403; no write |
| actual | {"ok": true, "status": 403} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/v1/vendor/variants/check-sku", "authenticated": true}, "status": 403, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Vendor"}, "ms": 3.27}] |
| source | backend/routes/vendorProductRoutes.js:55 |
| recommended_fix | None |

## ROLE-150

| Field | Value |
| --- | --- |
| application | backend |
| module | ROLE |
| feature | GET /api/v1/vendor/inventory rejects customer role |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/v1/vendor/inventory", "authenticated": true}] |
| expected | 403; no write |
| actual | {"ok": true, "status": 403} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/v1/vendor/inventory", "authenticated": true}, "status": 403, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Vendor"}, "ms": 3.82}] |
| source | backend/routes/vendorProductRoutes.js:58 |
| recommended_fix | None |

## ROLE-151

| Field | Value |
| --- | --- |
| application | backend |
| module | ROLE |
| feature | PATCH /api/v1/vendor/inventory/:variantId/adjust rejects customer role |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PATCH", "url": "/api/v1/vendor/inventory/000000000000000000000001/adjust", "body": {}, "authenticated": true}] |
| expected | 403; no write |
| actual | {"ok": true, "status": 403} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PATCH", "url": "/api/v1/vendor/inventory/000000000000000000000001/adjust", "body": {}, "authenticated": true}, "status": 403, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Vendor"}, "ms": 3.93}] |
| source | backend/routes/vendorProductRoutes.js:59 |
| recommended_fix | None |

## ROLE-152

| Field | Value |
| --- | --- |
| application | backend |
| module | ROLE |
| feature | PATCH /api/v1/vendor/inventory/:variantId/threshold rejects customer role |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PATCH", "url": "/api/v1/vendor/inventory/000000000000000000000001/threshold", "body": {}, "authenticated": true}] |
| expected | 403; no write |
| actual | {"ok": true, "status": 403} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PATCH", "url": "/api/v1/vendor/inventory/000000000000000000000001/threshold", "body": {}, "authenticated": true}, "status": 403, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Vendor"}, "ms": 3.84}] |
| source | backend/routes/vendorProductRoutes.js:60 |
| recommended_fix | None |

## ROLE-153

| Field | Value |
| --- | --- |
| application | backend |
| module | ROLE |
| feature | GET /api/v1/vendor/inventory/ledger rejects customer role |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/v1/vendor/inventory/ledger", "authenticated": true}] |
| expected | 403; no write |
| actual | {"ok": true, "status": 403} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/v1/vendor/inventory/ledger", "authenticated": true}, "status": 403, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Vendor"}, "ms": 3.52}] |
| source | backend/routes/vendorProductRoutes.js:61 |
| recommended_fix | None |

## ROLE-154

| Field | Value |
| --- | --- |
| application | backend |
| module | ROLE |
| feature | GET /api/v1/vendor/inventory/export rejects customer role |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/v1/vendor/inventory/export", "authenticated": true}] |
| expected | 403; no write |
| actual | {"ok": true, "status": 403} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/v1/vendor/inventory/export", "authenticated": true}, "status": 403, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Vendor"}, "ms": 4.51}] |
| source | backend/routes/vendorProductRoutes.js:62 |
| recommended_fix | None |

## ROLE-155

| Field | Value |
| --- | --- |
| application | backend |
| module | ROLE |
| feature | POST /api/v1/vendor/inventory/import rejects customer role |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/v1/vendor/inventory/import", "body": {}, "authenticated": true}] |
| expected | 403; no write |
| actual | {"ok": true, "status": 403} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/v1/vendor/inventory/import", "body": {}, "authenticated": true}, "status": 403, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Vendor"}, "ms": 5.14}] |
| source | backend/routes/vendorProductRoutes.js:63 |
| recommended_fix | None |

## ROLE-156

| Field | Value |
| --- | --- |
| application | backend |
| module | ROLE |
| feature | GET /api/v1/vendor/inventory/import/:jobId rejects customer role |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/v1/vendor/inventory/import/000000000000000000000001", "authenticated": true}] |
| expected | 403; no write |
| actual | {"ok": true, "status": 403} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/v1/vendor/inventory/import/000000000000000000000001", "authenticated": true}, "status": 403, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Vendor"}, "ms": 6.32}] |
| source | backend/routes/vendorProductRoutes.js:64 |
| recommended_fix | None |

## ROLE-157

| Field | Value |
| --- | --- |
| application | backend |
| module | ROLE |
| feature | PUT /api/reviews/:id/feature rejects customer role |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PUT", "url": "/api/reviews/000000000000000000000001/feature", "body": {}, "authenticated": true}] |
| expected | 403; no write |
| actual | {"ok": true, "status": 403} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/reviews/000000000000000000000001/feature", "body": {}, "authenticated": true}, "status": 403, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Vendor"}, "ms": 4.68}] |
| source | backend/routes/reviewRoutes.js:99 |
| recommended_fix | None |

## ROLE-158

| Field | Value |
| --- | --- |
| application | backend |
| module | ROLE |
| feature | PUT /api/reviews/:id/reply rejects customer role |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PUT", "url": "/api/reviews/000000000000000000000001/reply", "body": {}, "authenticated": true}] |
| expected | 403; no write |
| actual | {"ok": true, "status": 403} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/reviews/000000000000000000000001/reply", "body": {}, "authenticated": true}, "status": 403, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Vendor"}, "ms": 4.54}] |
| source | backend/routes/reviewRoutes.js:119 |
| recommended_fix | None |

## READ-159

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET / |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/", "authenticated": false}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 200} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/", "authenticated": false}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "message": "API is running..."}, "ms": 2.38}] |
| source | backend/app.js:40 |
| recommended_fix | None |

## READ-160

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET /api/auth/me |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/auth/me", "authenticated": true}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 200} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/api/auth/me", "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "user": {"_id": "6b35dbae5f6c41429380cc92", "name": "Audit Customer", "email": "customer@audit.invalid", "phone": "9000000001", "walletBalance": 0, "coins": 0, "status": "active", "walletTransactions": [], "savedAddresses": [], "createdAt": "2026-12-31T04:35:58.832Z", "updatedAt": "2026-12-31T04:35:58.832Z", "__v": 0}}, "ms": 12.11}] |
| source | backend/routes/authRoutes.js:24 |
| recommended_fix | None |

## READ-161

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET /api/admin/stats |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/admin/stats", "authenticated": true}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 200} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/stats", "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "range": "this_week", "stats": {"customers": 2, "vendors": 2, "vendorVerification": 0, "products": 1, "productApproval": 0, "orders": 0, "rangeOrdersCount": 0, "sales": 0, "lifetimeSales": 0, "lifetimeOrders": 0, "salesOverview": [{"day": "28 Dec", "sales": 0, "orders": 0, "fullDate": "2026-12-27"}, {"day": "29 Dec", "sales": 0, "orders": 0, "fullDate": "2026-12-28"}, {"day": "30 Dec", "sales": 0, "orders": 0, "fullDate": "2026-12-29"}, {"day": "31 Dec", "sales": 0, "orders": 0, "fullDate": "2026-12-30"}, {"day": "01 Jan", "sales": 0, "orders": 0, "fullDate": "2026-12-31"}, {"day": "02 Jan", "sales": 0, "orders": 0, "fullDate": "2027-01-01"}, {"day": "03 Jan", "sales": 0, "orders": 0, "fullDate": "2027-01-02"}], "recentOrders": [], "returns": 0}}, "ms": 75.95}] |
| source | backend/routes/adminRoutes.js:53 |
| recommended_fix | None |

## READ-162

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET /api/admin/users |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/admin/users", "authenticated": true}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 200} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/users", "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "websiteUsers": [{"id": "6b35dbae5f6c41429380cc92", "name": "Audit Customer", "email": "customer@audit.invalid", "phone": "9000000001", "status": "active", "orders": 0, "spent": "₹0", "date": "31 Dec 2026, 10:05 am"}, {"id": "6b35dbae5f6c41429380cc93", "name": "Other Customer", "email": "other@audit.invalid", "phone": "9000000002", "status": "active", "orders": 0, "spent": "₹0", "date": "31 Dec 2026, 10:05 am"}], "mobileUsers": []}, "ms": 13.94}] |
| source | backend/routes/adminRoutes.js:54 |
| recommended_fix | None |

## READ-163

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET /api/admin/vendors |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/admin/vendors", "authenticated": true}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 200} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/vendors", "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "vendors": [{"storeProfile": {"operatingDays": []}, "_id": "6b35dbae5f6c41429380cc95", "fullName": "Other Vendor", "email": "vendor2@audit.invalid", "mobile": "9000000004", "password": "[REDACTED]", "vendorStatus": "ACTIVE", "onboardingStatus": "APPROVED", "documents": [], "communicationHistory": [], "createdAt": "2026-12-31T04:35:58.866Z", "updatedAt": "2026-12-31T04:35:58.866Z", "__v": 0}, {"business": {"address": {"city": "Pune", "state": "MH", "pincode": "411001"}, "storeName": "Audit Oil Store"}, "storeProfile": {"operatingDays": []}, "_id": "6b35dbae5f6c41429380cc94", "fullName": "Audit Vendor", "email": "vendor@audit.invalid", "mobile": "9000000003", "password": "[REDACTED]", "vendorStatus": "ACTIVE", "onboardingStatus": "APPROVED", "documents": [], "communicationHistory": [], "createdAt": "2026-12-31T04:35:58.856Z", "updatedAt": "2026-12-31T04:35:58.856Z", "__v": 0}], "pagination": {"currentPage": 1, "totalPages": 1, "totalVendors": 2, "limit": 15, "hasNextPage": false, "hasPrevPage": false}, "counts": {"all": 2, "active": 2, "suspended": 0, "pending": 0}}, "ms": 14.52}] |
| source | backend/routes/adminRoutes.js:60 |
| recommended_fix | None |

## READ-164

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET /api/admin/vendors/export-excel |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/admin/vendors/export-excel", "authenticated": true}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 200} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/vendors/export-excel", "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}, "response": {"text": "PK\u0003\u0004\u0014\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000�a<'B\u0003\u0000\u0000B\u0003\u0000\u0000\u001a\u0000\u0000\u0000xl/_rels/workbook.xml.rels<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>\r\n<Relationships xmlns=\"http://schemas.openxmlformats.org/package/2006/relationships\"><Relationship Id=\"rId1\" Type=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet\" Target=\"worksheets/sheet1.xml\"/><Relationship Id=\"rId2\" Type=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet\" Target=\"worksheets/sheet2.xml\"/><Relationship Id=\"rId3\" Type=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme\" Target=\"theme/theme1.xml\"/><Relationship Id=\"rId4\" Type=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles\" Target=\"styles.xml\"/><Relationship Id=\"rId5\" Type=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships/sheetMetadata\" Target=\"metadata.xml\"/></Relationships>PK\u0003\u0004\u0014\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u00000\u000f�k�\u001d\u0000\u0000�\u001d\u0000\u0000\u0013\u0000\u0000\u0000xl/theme/theme1.xml<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>\r\n<a:t"}, "ms": 34.14}] |
| source | backend/routes/adminRoutes.js:61 |
| recommended_fix | None |

## READ-165

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET /api/admin/vendors/pending |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/admin/vendors/pending", "authenticated": true}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 200} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/vendors/pending", "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "vendors": []}, "ms": 9.17}] |
| source | backend/routes/adminRoutes.js:62 |
| recommended_fix | None |

## READ-166

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET /api/admin/vendors/approved |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/admin/vendors/approved", "authenticated": true}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 200} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/vendors/approved", "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "vendors": [{"storeProfile": {"operatingDays": []}, "_id": "6b35dbae5f6c41429380cc95", "fullName": "Other Vendor", "email": "vendor2@audit.invalid", "mobile": "9000000004", "password": "[REDACTED]", "vendorStatus": "ACTIVE", "onboardingStatus": "APPROVED", "documents": [], "communicationHistory": [], "createdAt": "2026-12-31T04:35:58.866Z", "updatedAt": "2026-12-31T04:35:58.866Z", "__v": 0}, {"business": {"address": {"city": "Pune", "state": "MH", "pincode": "411001"}, "storeName": "Audit Oil Store"}, "storeProfile": {"operatingDays": []}, "_id": "6b35dbae5f6c41429380cc94", "fullName": "Audit Vendor", "email": "vendor@audit.invalid", "mobile": "9000000003", "password": "[REDACTED]", "vendorStatus": "ACTIVE", "onboardingStatus": "APPROVED", "documents": [], "communicationHistory": [], "createdAt": "2026-12-31T04:35:58.856Z", "updatedAt": "2026-12-31T04:35:58.856Z", "__v": 0}]}, "ms": 10.06}] |
| source | backend/routes/adminRoutes.js:63 |
| recommended_fix | None |

## READ-167

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET /api/admin/products |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/admin/products", "authenticated": true}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 200} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/products", "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "products": [{"basicDetails": {"name": "Audit Mustard Oil", "brandName": "Audit", "description": "", "highlights": []}, "compliance": {"oilType": "Mustard", "refiningType": "", "extractionMethod": "", "packagingType": "", "hexCode": "", "isOrganic": false, "fssaiLicenseNo": "", "hsnCode": "", "shelfLifeDays": 180}, "nutrition": {"energy": 0, "totalFat": 0, "saturatedFat": 0, "transFat": 0, "mufa": 0, "pufa": 0, "cholesterol": 0}, "images": {"mainImage": "/favicon.svg", "gallery": []}, "_id": "6b35dbae5f6c41429380cc96", "vendor": {"business": {"storeName": "Audit Oil Store"}, "_id": "6b35dbae5f6c41429380cc94", "fullName": "Audit Vendor", "email": "vendor@audit.invalid"}, "variants": [{"size": "1", "unit": "Litre", "sku": "AUDIT-001", "price": 200, "mrp": 250, "initialStock": 10, "currentStock": 10, "lowStockThreshold": 2, "_id": "6b35dbae5f6c41429380cc97"}], "status": "ACTIVE", "rejectionReason": "", "createdAt": "2026-12-31T04:35:58.882Z", "updatedAt": "2026-12-31T04:35:58.882Z", "__v": 0}], "pagination": {"currentPage": 1, "totalPages": 1, "totalProducts": 1, "limit": 1, "hasNextPage": false, "hasPrevPage": false}}, "ms": 24.03}] |
| source | backend/routes/adminRoutes.js:71 |
| recommended_fix | None |

## READ-168

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET /api/admin/orders |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/admin/orders", "authenticated": true}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 200} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/orders", "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "orders": []}, "ms": 9.38}] |
| source | backend/routes/adminRoutes.js:77 |
| recommended_fix | None |

## READ-169

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET /api/admin/payments |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/admin/payments", "authenticated": true}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 200} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/payments", "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "summary": {"totalRevenue": 0, "paidCount": 0, "pendingAmount": 0, "refundedAmount": 0, "totalTransactions": 0}, "payments": []}, "ms": 9.43}] |
| source | backend/routes/adminRoutes.js:81 |
| recommended_fix | None |

## READ-170

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET /api/admin/notifications |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/admin/notifications", "authenticated": true}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 200} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/notifications", "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "notifications": [{"recipient": "admin", "type": "system", "title": "System Operational Status", "message": "All payment gateways, SMS services, and database backups are healthy.", "link": "/admin/settings", "unread": false, "_id": "6b35dbbc6ffe8747c29152c9", "createdAt": "2026-12-31T04:36:12.463Z", "__v": 0, "updatedAt": "2026-12-31T04:36:12.465Z"}], "unreadCount": 0}, "ms": 43.16}] |
| source | backend/routes/adminRoutes.js:84 |
| recommended_fix | None |

## READ-171

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET /api/admin/contacts |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/admin/contacts", "authenticated": true}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 200} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/contacts", "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "messages": []}, "ms": 9.97}] |
| source | backend/routes/adminRoutes.js:91 |
| recommended_fix | None |

## READ-172

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET /api/admin/cities/active |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/admin/cities/active", "authenticated": false}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/cities/active", "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Not authorized as Super Admin, no token provided"}, "ms": 2.29}] |
| source | backend/routes/cityRoutes.js:44 |
| recommended_fix | None |

## READ-173

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET /api/admin/cities |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/admin/cities", "authenticated": true}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 200} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/cities", "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "cities": [], "totalCount": 0, "activeCount": 0, "filteredCount": 0}, "ms": 20.9}] |
| source | backend/routes/cityRoutes.js:48 |
| recommended_fix | None |

## READ-174

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET /api/admin/cities/vendor-distribution |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/admin/cities/vendor-distribution", "authenticated": true}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 200} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/cities/vendor-distribution", "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "totalVendors": 2, "distribution": []}, "ms": 13.21}] |
| source | backend/routes/cityRoutes.js:49 |
| recommended_fix | None |

## READ-175

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET /api/admin/right-sidebar-news/resources |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/admin/right-sidebar-news/resources", "authenticated": true}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 200} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/right-sidebar-news/resources", "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "products": [{"id": "6b35dbae5f6c41429380cc96", "name": "Audit Mustard Oil", "brand": "Audit", "price": 200}], "blogs": [{"id": "immunity-boost-natural-oils", "title": "Immunity Boost with Natural Oils"}, {"id": "why-cold-pressed-is-better", "title": "Why Cold Pressed Oils are Better?"}, {"id": "wood-pressed-vs-refined", "title": "Wood Pressed vs Refined: The Truth"}, {"id": "ayurvedic-oil-pulling-guide", "title": "Beginner Guide to Ayurvedic Oil Pulling"}], "offers": [{"id": "healthy-combo-50", "title": "Flat 50% OFF Healthy Combo"}, {"id": "first-order-20", "title": "New Customer 20% OFF"}, {"id": "buy2-get1-free", "title": "Buy 2 Cold Pressed Bottles Get 1 Free"}]}, "ms": 13.66}] |
| source | backend/routes/rightSidebarNewsRoutes.js:21 |
| recommended_fix | None |

## READ-176

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET /api/admin/right-sidebar-news |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/admin/right-sidebar-news", "authenticated": true}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 200} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/right-sidebar-news", "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "sidebarEnabled": true, "data": [{"_id": "6b35dbba6ffe8747c29152c3", "title": "New Launch", "description": "Cold Pressed Mustard Oil", "badgeText": "New Launch", "image": "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&auto=format&fit=crop&q=80", "cloudinaryId": "", "linkType": "Product", "productId": null, "blogId": "", "customUrl": "", "benefits": ["100% Pure, Wood-Pressed Kolhu extraction", "Rich in natural Omega-3 and antioxidants", "Zero chemicals or artificial preservatives"], "order": 1, "isActive": true, "startDate": "2026-12-31T04:36:10.168Z", "endDate": "2027-02-01T04:36:10.168Z", "createdBy": null, "__v": 0, "createdAt": "2026-12-31T04:36:10.188Z", "updatedAt": "2026-12-31T04:36:10.188Z"}, {"_id": "6b35dbba6ffe8747c29152c4", "title": "Special Offer", "description": "Flat 50% OFF Healthy Combo", "badgeText": "50% OFF", "image": "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=600&auto=format&fit=crop&q=80", "cloudinaryId": "", "linkType": "Offer", "productId": null, "blogId": "", "customUrl": "/offers/healthy-combo-50", "benefits": ["Bundle of 3 pure cold-pressed oils", "Flat 50% discount on combo pack", "Free doorstep delivery across India"], "order": 2, "isActive": true, "startDate": "2026-12-31T04:36:10.168Z", "endDate": "2027-01-17T04:36:10.168Z", "createdBy": null, "__v": 0, "createdAt": "2026-12-31T04:36:10.190 … (full evidence linked) |
| source | backend/routes/rightSidebarNewsRoutes.js:30 |
| recommended_fix | None |

## READ-177

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET /api/cities/active |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/cities/active", "authenticated": false}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 200} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/api/cities/active", "authenticated": false}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "cities": []}, "ms": 6.46}] |
| source | backend/routes/cityRoutes.js:44 |
| recommended_fix | None |

## READ-178

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET /api/cities |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/cities", "authenticated": true}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 200} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/api/cities", "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "cities": [], "totalCount": 0, "activeCount": 0, "filteredCount": 0}, "ms": 16}] |
| source | backend/routes/cityRoutes.js:48 |
| recommended_fix | None |

## READ-179

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET /api/cities/vendor-distribution |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/cities/vendor-distribution", "authenticated": true}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 200} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/api/cities/vendor-distribution", "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "totalVendors": 2, "distribution": []}, "ms": 9.78}] |
| source | backend/routes/cityRoutes.js:49 |
| recommended_fix | None |

## READ-180

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET /api/vendors/registration-details |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/vendors/registration-details", "authenticated": true}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 200} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/api/vendors/registration-details", "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "vendor": {"business": {"address": {"city": "Pune", "state": "MH", "pincode": "411001"}, "storeName": "Audit Oil Store"}, "storeProfile": {"operatingDays": []}, "_id": "6b35dbae5f6c41429380cc94", "fullName": "Audit Vendor", "email": "vendor@audit.invalid", "mobile": "9000000003", "vendorStatus": "ACTIVE", "onboardingStatus": "APPROVED", "documents": [], "communicationHistory": [], "createdAt": "2026-12-31T04:35:58.856Z", "updatedAt": "2026-12-31T04:35:58.856Z", "__v": 0}}, "ms": 6.28}] |
| source | backend/routes/vendorRoutes.js:53 |
| recommended_fix | None |

## READ-181

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET /api/vendors/shop/profile |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/vendors/shop/profile", "authenticated": true}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 200} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/api/vendors/shop/profile", "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "data": {"fullName": "Audit Vendor", "mobile": "9000000003", "vendorStatus": "ACTIVE", "business": {"address": {"city": "Pune", "state": "MH", "pincode": "411001"}, "storeName": "Audit Oil Store"}, "pickupAddress": {}, "storeProfile": {"socialLinks": {}, "operatingDays": [], "logo": "", "banner": ""}, "openTime": "", "closeTime": "", "operatingDays": []}}, "ms": 7.14}] |
| source | backend/routes/vendorRoutes.js:59 |
| recommended_fix | None |

## READ-182

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET /api/vendors/dashboard/stats |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/vendors/dashboard/stats", "authenticated": true}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 200} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/api/vendors/dashboard/stats", "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "data": {"totalSales": 0, "rangeSales": 0, "totalOrders": 0, "pendingOrders": 0, "lowStock": 0, "returns": 0, "salesOverview": [{"day": "28 Dec", "sales": 0, "orders": 0}, {"day": "29 Dec", "sales": 0, "orders": 0}, {"day": "30 Dec", "sales": 0, "orders": 0}, {"day": "31 Dec", "sales": 0, "orders": 0}, {"day": "01 Jan", "sales": 0, "orders": 0}, {"day": "02 Jan", "sales": 0, "orders": 0}, {"day": "03 Jan", "sales": 0, "orders": 0}], "topSelling": [{"name": "Audit Mustard Oil", "price": 200, "sold": 0, "stock": 10, "image": "/favicon.svg"}], "alerts": [{"type": "success", "msg": "Store is running smoothly with no pending alerts.", "time": "All clear"}], "recentOrders": []}}, "ms": 9.66}] |
| source | backend/routes/vendorRoutes.js:67 |
| recommended_fix | None |

## READ-183

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET /api/vendors/orders |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/vendors/orders", "authenticated": true}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 200} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/api/vendors/orders", "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "orders": [], "pagination": {"currentPage": 1, "totalPages": 1, "totalOrders": 0, "limit": 0, "hasNextPage": false, "hasPrevPage": false}}, "ms": 6.66}] |
| source | backend/routes/vendorRoutes.js:68 |
| recommended_fix | None |

## READ-184

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET /api/vendors/analytics/reports |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/vendors/analytics/reports", "authenticated": true}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 200} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/api/vendors/analytics/reports", "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "data": {"summary": {"totalGrossRevenue": 0, "platformCommission": 0, "totalTaxes": 0, "totalNetPayout": 0, "totalOrdersCount": 0, "deliveredOrdersCount": 0, "cancellationCount": 0, "cancellationRate": "0.0", "totalRefundedAmount": 0, "totalRestocksCount": 1}, "revenueLedger": [], "restockHistory": [{"id": "#STK-1000", "productName": "Audit Mustard Oil (1Litre)", "type": "Initial Stock Inward", "delta": "+10", "balanceBefore": 0, "balanceAfter": 10, "reason": "Batch Production & Bottling Entry", "date": "31/12/2026", "time": "10:30 AM", "actor": "Mill Supervisor"}], "cancellationReport": []}}, "ms": 11.81}] |
| source | backend/routes/vendorRoutes.js:70 |
| recommended_fix | None |

## READ-185

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET /api/vendors/offers |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/vendors/offers", "authenticated": true}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 200} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/api/vendors/offers", "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "offers": [], "summary": {"total": 0, "active": 0, "paused": 0, "expired": 0, "productsWithOffers": 0}, "pagination": {"currentPage": 1, "totalPages": 1, "totalOffers": 0, "limit": 0, "hasNextPage": false, "hasPrevPage": false}}, "ms": 17.91}] |
| source | backend/routes/vendorRoutes.js:81 |
| recommended_fix | None |

## READ-186

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET /api/v1/vendor/config/oil-options |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/v1/vendor/config/oil-options", "authenticated": false}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 200} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/api/v1/vendor/config/oil-options", "authenticated": false}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "data": {"oilTypes": ["Mustard", "Groundnut", "Coconut", "Sesame", "Olive", "Flaxseed", "Sunflower", "Safflower"], "refiningTypes": ["Unrefined / Cold Pressed", "Refined", "Filtered", "Extra Virgin"], "extractionMethods": ["Wood Pressed (Kachi Ghani)", "Cold Pressed", "Expeller Pressed", "Solvent Extracted"], "packagingTypes": ["PET Bottle", "Glass Bottle", "Tin Can", "Pouch", "Jerry Can"]}}, "ms": 2.89}] |
| source | backend/routes/vendorProductRoutes.js:46 |
| recommended_fix | None |

## READ-187

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET /api/v1/vendor/products |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/v1/vendor/products", "authenticated": true}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 200} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/api/v1/vendor/products", "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "data": [{"basicDetails": {"name": "Audit Mustard Oil", "brandName": "Audit", "description": "", "highlights": []}, "compliance": {"oilType": "Mustard", "refiningType": "", "extractionMethod": "", "packagingType": "", "hexCode": "", "isOrganic": false, "fssaiLicenseNo": "", "hsnCode": "", "shelfLifeDays": 180}, "nutrition": {"energy": 0, "totalFat": 0, "saturatedFat": 0, "transFat": 0, "mufa": 0, "pufa": 0, "cholesterol": 0}, "images": {"mainImage": "/favicon.svg", "gallery": []}, "_id": "6b35dbae5f6c41429380cc96", "vendor": "6b35dbae5f6c41429380cc94", "variants": [{"size": "1", "unit": "Litre", "sku": "AUDIT-001", "price": 200, "mrp": 250, "initialStock": 10, "currentStock": 10, "lowStockThreshold": 2, "_id": "6b35dbae5f6c41429380cc97"}], "status": "ACTIVE", "rejectionReason": "", "createdAt": "2026-12-31T04:35:58.882Z", "updatedAt": "2026-12-31T04:35:58.882Z", "__v": 0}], "pagination": {"currentPage": 1, "totalPages": 1, "totalProducts": 1, "limit": 1, "hasNextPage": false, "hasPrevPage": false}}, "ms": 7.65}] |
| source | backend/routes/vendorProductRoutes.js:50 |
| recommended_fix | None |

## READ-188

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET /api/v1/vendor/variants/check-sku |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/v1/vendor/variants/check-sku", "authenticated": true}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 400} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/api/v1/vendor/variants/check-sku", "authenticated": true}, "status": 400, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "skuCode query parameter is required"}, "ms": 3.76}] |
| source | backend/routes/vendorProductRoutes.js:55 |
| recommended_fix | None |

## READ-189

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET /api/v1/vendor/inventory |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/v1/vendor/inventory", "authenticated": true}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 200} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/api/v1/vendor/inventory", "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "data": {"rows": [{"variantId": "6b35dbae5f6c41429380cc97", "productId": "6b35dbae5f6c41429380cc96", "productName": "Audit Mustard Oil", "productImage": "/favicon.svg", "brandName": "Audit", "oilType": "Mustard", "skuCode": "AUDIT-001", "variantLabel": "1 Litre", "physicalStock": 10, "reserved": 0, "available": 10, "stockStatus": "IN_STOCK", "lowStockThreshold": 2}], "summary": {"all": 1, "inStock": 1, "lowStock": 0, "outOfStock": 0}}, "meta": {"total": 1, "page": 1, "limit": 15, "totalPages": 1, "totalSkus": 1, "inStock": 1, "lowStock": 0, "outOfStock": 0}}, "ms": 8.75}] |
| source | backend/routes/vendorProductRoutes.js:58 |
| recommended_fix | None |

## READ-190

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET /api/v1/vendor/inventory/ledger |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/v1/vendor/inventory/ledger", "authenticated": true}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 200} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/api/v1/vendor/inventory/ledger", "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "data": {"rows": [], "meta": {"total": 0, "page": 1, "limit": 10, "totalPages": 0}}}, "ms": 9.11}] |
| source | backend/routes/vendorProductRoutes.js:61 |
| recommended_fix | None |

## READ-191

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET /api/v1/vendor/inventory/export |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/v1/vendor/inventory/export", "authenticated": true}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 200} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/api/v1/vendor/inventory/export", "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "text/csv; charset=utf-8"}, "response": {"text": "Product Name,Category,SKU,Size/Variant,Physical Stock,Reserved,Available,Status\n\"undefined\",\"undefined\",\"undefined\",\"1\",\"10\",\"0\",\"10\",\"IN_STOCK\"\n"}, "ms": 8.24}] |
| source | backend/routes/vendorProductRoutes.js:62 |
| recommended_fix | None |

## READ-192

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET /api/public/shops |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/public/shops", "authenticated": false}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 200} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/api/public/shops", "authenticated": false}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "total": 2, "page": 1, "limit": 15, "totalPages": 1, "hasMore": false, "count": 2, "shops": [{"id": "6b35dbae5f6c41429380cc95", "name": "Other Vendor", "owner": "Other Vendor", "distance": "2.5", "rating": 4.8, "reviews": 0, "fssai": "", "status": "Open Now", "timing": "9:00 AM - 9:00 PM", "phone": "9000000004", "email": "vendor2@audit.invalid", "address": "", "specialty": "", "description": "", "image": "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&auto=format&fit=crop&q=80", "logo": "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&auto=format&fit=crop&q=80", "banner": "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&auto=format&fit=crop&q=80", "socialLinks": {}, "storeProfile": {"logo": "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&auto=format&fit=crop&q=80", "banner": "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&auto=format&fit=crop&q=80", "operatingDays": [], "socialLinks": {}}, "lat": 35, "lng": 40, "oilType": ""}, {"id": "6b35dbae5f6c41429380cc94", "name": "Audit Oil Store", "owner": "Audit Vendor", "distance": "2.5", "rating": 4.8, "reviews": 0, "fssai": "", "status": "Open Now", "timing": "9:00 AM - 9:00 PM", "phone": "9000000003", "email": "vendor@audit.invalid", "address": "Pune, MH, 411001", "specialty": "", "description": "", "image": "/favicon.svg", "logo" … (full evidence linked) |
| source | backend/routes/publicShopRoutes.js:7 |
| recommended_fix | None |

## READ-193

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET /api/public/products |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/public/products", "authenticated": false}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 200} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/api/public/products", "authenticated": false}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "total": 1, "page": 1, "limit": 40, "totalPages": 1, "hasMore": false, "count": 1, "products": [{"id": "6b35dbae5f6c41429380cc96", "vendorId": "6b35dbae5f6c41429380cc94", "vendor": "6b35dbae5f6c41429380cc94", "storeName": "Audit Oil Store", "vendorBanner": "", "vendorLogo": "", "name": "Audit Mustard Oil", "brandName": "Audit", "size": "1 Litre", "description": "", "highlights": [], "nutrition": {"energy": 0, "totalFat": 0, "saturatedFat": 0, "transFat": 0, "mufa": 0, "pufa": 0, "cholesterol": 0}, "compliance": {"oilType": "Mustard", "refiningType": "", "extractionMethod": "", "packagingType": "", "hexCode": "", "isOrganic": false, "fssaiLicenseNo": "", "hsnCode": "", "shelfLifeDays": 180}, "pressedType": "Mustard", "mrp": 250, "price": 200, "image": "/favicon.svg", "gallery": [], "oilType": "Mustard", "isOrganic": false, "inStock": true, "currentStock": 10, "variants": [{"id": "6b35dbae5f6c41429380cc97", "size": "1 Litre", "price": 200, "mrp": 250, "inStock": true, "currentStock": 10}], "rating": 4.8, "reviews": "100+"}]}, "ms": 13.86}] |
| source | backend/routes/publicShopRoutes.js:9 |
| recommended_fix | None |

## READ-194

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET /api/public/check-pincode |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/public/check-pincode", "authenticated": false}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 400} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/api/public/check-pincode", "authenticated": false}, "status": 400, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "serviceable": false, "message": "Please enter a valid 6-digit pincode."}, "ms": 3.52}] |
| source | backend/routes/publicShopRoutes.js:10 |
| recommended_fix | None |

## READ-195

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET /api/public/right-sidebar-news |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/public/right-sidebar-news", "authenticated": false}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 200} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/api/public/right-sidebar-news", "authenticated": false}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "enabled": true, "count": 5, "data": [{"_id": "6b35dbba6ffe8747c29152c3", "title": "New Launch", "description": "Cold Pressed Mustard Oil", "badgeText": "New Launch", "image": "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&auto=format&fit=crop&q=80", "cloudinaryId": "", "linkType": "Product", "productId": null, "blogId": "", "customUrl": "", "benefits": ["100% Pure, Wood-Pressed Kolhu extraction", "Rich in natural Omega-3 and antioxidants", "Zero chemicals or artificial preservatives"], "order": 1, "isActive": true, "startDate": "2026-12-31T04:36:10.168Z", "endDate": "2027-02-01T04:36:10.168Z", "createdBy": null, "__v": 0, "createdAt": "2026-12-31T04:36:10.188Z", "updatedAt": "2026-12-31T04:36:10.188Z"}, {"_id": "6b35dbba6ffe8747c29152c4", "title": "Special Offer", "description": "Flat 50% OFF Healthy Combo", "badgeText": "50% OFF", "image": "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=600&auto=format&fit=crop&q=80", "cloudinaryId": "", "linkType": "Offer", "productId": null, "blogId": "", "customUrl": "/offers/healthy-combo-50", "benefits": ["Bundle of 3 pure cold-pressed oils", "Flat 50% discount on combo pack", "Free doorstep delivery across India"], "order": 2, "isActive": true, "startDate": "2026-12-31T04:36:10.168Z", "endDate": "2027-01-17T04:36:10.168Z", "createdBy": null, "__v": 0, "createdAt": "2026-12-31T04:36 … (full evidence linked) |
| source | backend/routes/publicShopRoutes.js:13 |
| recommended_fix | None |

## READ-196

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET /api/cart |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/cart", "authenticated": true}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 200} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/api/cart", "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "items": []}, "ms": 33.07}] |
| source | backend/routes/cartRoutes.js:9 |
| recommended_fix | None |

## READ-197

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET /api/wishlist |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/wishlist", "authenticated": true}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 200} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/api/wishlist", "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "items": []}, "ms": 18.03}] |
| source | backend/routes/wishlistRoutes.js:8 |
| recommended_fix | None |

## READ-198

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET /api/orders/my-orders |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/orders/my-orders", "authenticated": true}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 200} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/api/orders/my-orders", "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "orders": []}, "ms": 8.8}] |
| source | backend/routes/orderRoutes.js:10 |
| recommended_fix | None |

## READ-199

| Field | Value |
| --- | --- |
| application | backend |
| module | READ |
| feature | GET /api/orders |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/orders", "authenticated": true}] |
| expected | 2xx or 4xx validation response; never server error |
| actual | {"ok": true, "status": 200} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "GET", "url": "/api/orders", "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "orders": []}, "ms": 8.4}] |
| source | backend/routes/orderRoutes.js:12 |
| recommended_fix | None |

## INPUT-200

| Field | Value |
| --- | --- |
| application | backend |
| module | INPUT |
| feature | Missing fields /api/auth/login |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/auth/login", "body": {}, "authenticated": false}] |
| expected | 4xx validation response |
| actual | {"ok": true, "status": 400} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "POST", "url": "/api/auth/login", "body": {}, "authenticated": false}, "status": 400, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Valid email and password are required"}, "ms": 3}] |
| source | backend/routes |
| recommended_fix | None |

## INPUT-201

| Field | Value |
| --- | --- |
| application | backend |
| module | INPUT |
| feature | Missing fields /api/auth/register |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/auth/register", "body": {}, "authenticated": false}] |
| expected | 4xx validation response |
| actual | {"ok": true, "status": 400} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "POST", "url": "/api/auth/register", "body": {}, "authenticated": false}, "status": 400, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Please provide valid name, email, phone, password, and OTP"}, "ms": 3.42}] |
| source | backend/routes |
| recommended_fix | None |

## INPUT-202

| Field | Value |
| --- | --- |
| application | backend |
| module | INPUT |
| feature | Missing fields /api/auth/send-otp |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/auth/send-otp", "body": {}, "authenticated": false}] |
| expected | 4xx validation response |
| actual | {"ok": true, "status": 400} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "POST", "url": "/api/auth/send-otp", "body": {}, "authenticated": false}, "status": 400, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Please enter a valid email address"}, "ms": 3.43}] |
| source | backend/routes |
| recommended_fix | None |

## INPUT-203

| Field | Value |
| --- | --- |
| application | backend |
| module | INPUT |
| feature | Missing fields /api/auth/forgot-password-otp |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/auth/forgot-password-otp", "body": {}, "authenticated": false}] |
| expected | 4xx validation response |
| actual | {"ok": true, "status": 400} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "POST", "url": "/api/auth/forgot-password-otp", "body": {}, "authenticated": false}, "status": 400, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Please enter a valid email address"}, "ms": 3.22}] |
| source | backend/routes |
| recommended_fix | None |

## INPUT-204

| Field | Value |
| --- | --- |
| application | backend |
| module | INPUT |
| feature | Missing fields /api/auth/reset-password |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/auth/reset-password", "body": {}, "authenticated": false}] |
| expected | 4xx validation response |
| actual | {"ok": true, "status": 400} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "POST", "url": "/api/auth/reset-password", "body": {}, "authenticated": false}, "status": 400, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "All fields are required"}, "ms": 3.94}] |
| source | backend/routes |
| recommended_fix | None |

## INPUT-205

| Field | Value |
| --- | --- |
| application | backend |
| module | INPUT |
| feature | Missing fields /api/auth/google-login |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/auth/google-login", "body": {}, "authenticated": false}] |
| expected | 4xx validation response |
| actual | {"ok": true, "status": 400} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "POST", "url": "/api/auth/google-login", "body": {}, "authenticated": false}, "status": 400, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Google ID token is required"}, "ms": 4.28}] |
| source | backend/routes |
| recommended_fix | None |

## INPUT-206

| Field | Value |
| --- | --- |
| application | backend |
| module | INPUT |
| feature | Missing fields /api/vendors/register |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/vendors/register", "body": {}, "authenticated": false}] |
| expected | 4xx validation response |
| actual | {"ok": true, "status": 400} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "POST", "url": "/api/vendors/register", "body": {}, "authenticated": false}, "status": 400, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Full name is required."}, "ms": 3.96}] |
| source | backend/routes |
| recommended_fix | None |

## INPUT-207

| Field | Value |
| --- | --- |
| application | backend |
| module | INPUT |
| feature | Missing fields /api/vendors/login |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/vendors/login", "body": {}, "authenticated": false}] |
| expected | 4xx validation response |
| actual | {"ok": true, "status": 400} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "POST", "url": "/api/vendors/login", "body": {}, "authenticated": false}, "status": 400, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Valid email and password are required"}, "ms": 3.19}] |
| source | backend/routes |
| recommended_fix | None |

## INPUT-208

| Field | Value |
| --- | --- |
| application | backend |
| module | INPUT |
| feature | Missing fields /api/vendors/reset-password |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/vendors/reset-password", "body": {}, "authenticated": false}] |
| expected | 4xx validation response |
| actual | {"ok": true, "status": 400} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "POST", "url": "/api/vendors/reset-password", "body": {}, "authenticated": false}, "status": 400, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Reset token is required"}, "ms": 3.67}] |
| source | backend/routes |
| recommended_fix | None |

## INPUT-209

| Field | Value |
| --- | --- |
| application | backend |
| module | INPUT |
| feature | Missing fields /api/admin/login |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/admin/login", "body": {}, "authenticated": false}] |
| expected | 4xx validation response |
| actual | {"ok": true, "status": 400} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "POST", "url": "/api/admin/login", "body": {}, "authenticated": false}, "status": 400, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Valid email and password are required"}, "ms": 2.82}] |
| source | backend/routes |
| recommended_fix | None |

## INPUT-210

| Field | Value |
| --- | --- |
| application | backend |
| module | INPUT |
| feature | Missing fields /api/public/contact |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/public/contact", "body": {}, "authenticated": false}] |
| expected | 4xx validation response |
| actual | {"ok": true, "status": 400} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "POST", "url": "/api/public/contact", "body": {}, "authenticated": false}, "status": 400, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Name must be between 2 and 100 characters"}, "ms": 4.35}] |
| source | backend/routes |
| recommended_fix | None |

## INPUT-211

| Field | Value |
| --- | --- |
| application | backend |
| module | INPUT |
| feature | Missing fields /api/public/newsletter/subscribe |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/public/newsletter/subscribe", "body": {}, "authenticated": false}] |
| expected | 4xx validation response |
| actual | {"ok": true, "status": 400} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "POST", "url": "/api/public/newsletter/subscribe", "body": {}, "authenticated": false}, "status": 400, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Please enter a valid email address."}, "ms": 7.06}] |
| source | backend/routes |
| recommended_fix | None |

## INPUT-212

| Field | Value |
| --- | --- |
| application | backend |
| module | INPUT |
| feature | Missing fields /api/public/validate-coupon |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/public/validate-coupon", "body": {}, "authenticated": false}] |
| expected | 4xx validation response |
| actual | {"ok": true, "status": 400} |
| status | PASS |
| severity | Medium |
| evidence | [{"request": {"method": "POST", "url": "/api/public/validate-coupon", "body": {}, "authenticated": false}, "status": 400, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Please enter a coupon code."}, "ms": 3.48}] |
| source | backend/routes |
| recommended_fix | None |

## AUTH-INVALID

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTH |
| feature | Invalid customer credentials |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/auth/login", "body": {"email": "customer@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}] |
| expected | 401 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/auth/login", "body": {"email": "customer@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Invalid email or password"}, "ms": 144.41}] |
| source | backend/controllers/authController.js |
| recommended_fix | None |

## AUTH-SUSPENDED-CUSTOMER

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTH |
| feature | Suspended customer denied existing session |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/auth/me", "authenticated": true}] |
| expected | 403 |
| actual | {"ok": true, "status": 403} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/auth/me", "authenticated": true}, "status": 403, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Your account has been suspended. Please contact the administrator."}, "ms": 6.52}] |
| source | backend/middleware/authMiddleware.js |
| recommended_fix | None |

## AUTH-SUSPENDED-VENDOR

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTH |
| feature | Suspended vendor login and existing session restriction |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/vendors/login", "body": {"email": "vendor2@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, {"method": "GET", "url": "/api/v1/vendor/products", "authenticated": true}] |
| expected | Login and protected reads denied with 403 |
| actual | {"ok": false, "login": 200, "existingSession": 200} |
| status | FAIL |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/vendors/login", "body": {"email": "vendor2@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "token": "[REDACTED]", "data": {"id": "6b35dbae5f6c41429380cc95", "fullName": "Other Vendor", "email": "vendor2@audit.invalid", "onboardingStatus": "APPROVED", "vendorStatus": "SUSPENDED"}}, "ms": 152.1}, {"request": {"method": "GET", "url": "/api/v1/vendor/products", "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "data": [], "pagination": {"currentPage": 1, "totalPages": 1, "totalProducts": 0, "limit": 0, "hasNextPage": false, "hasPrevPage": false}}, "ms": 7.12}] |
| source | backend/controllers/vendorAuthController.js:85 |
| recommended_fix | Reject suspended/inactive accounts according to policy at login and on each protected request; invalidate existing sessions as needed. |

## AUTH-VENDOR-OTP-SEND

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTH |
| feature | Vendor OTP delivery contract |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/vendors/otp/send", "body": {}, "authenticated": false}] |
| expected | Generation persists a challenge; no false delivery confirmation |
| actual | {"ok": false, "actualStatus": 200, "otpRecordsBefore": 0, "otpRecordsAfter": 0} |
| status | FAIL |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/vendors/otp/send", "body": {}, "authenticated": false}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "message": "OTP sent to mobile and email"}, "ms": 3.21}] |
| source | backend/controllers/vendorAuthController.js:51 |
| recommended_fix | Implement a real challenge lifecycle and approved delivery channel; propagate delivery failures. |

## AUTH-REGISTER

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTH |
| feature | Customer registration with fixture OTP and duplicate prevention |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/auth/register", "body": {"name": "Registered Audit", "email": "registered@audit.invalid", "phone": "9000000005", "password": "[REDACTED]", "otp": "[REDACTED]"}, "authenticated": false}, {"method": "POST", "url": "/api/auth/register", "body": {"name": "Registered Audit", "email": "registered@audit.invalid", "phone": "9000000005", "password": "[REDACTED]", "otp": "[REDACTED]"}, "authenticated": false}] |
| expected | 201 then 400 duplicate; password stored as hash |
| actual | {"ok": true, "registration": 201, "duplicate": 400, "passwordHashed": "[REDACTED]", "fixture": "OTP inserted directly; delivery NOT verified"} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/auth/register", "body": {"name": "Registered Audit", "email": "registered@audit.invalid", "phone": "9000000005", "password": "[REDACTED]", "otp": "[REDACTED]"}, "authenticated": false}, "status": 201, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "message": "User registered successfully", "token": "[REDACTED]", "user": {"id": "6b35dbbd6ffe8747c29152d1", "name": "Registered Audit", "email": "registered@audit.invalid", "phone": "9000000005"}}, "ms": 185.44}, {"request": {"method": "POST", "url": "/api/auth/register", "body": {"name": "Registered Audit", "email": "registered@audit.invalid", "phone": "9000000005", "password": "[REDACTED]", "otp": "[REDACTED]"}, "authenticated": false}, "status": 400, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "User already exists"}, "ms": 6.28}] |
| source | backend/controllers/authController.js |
| recommended_fix | None |

## AUTH-EXPIRED-OTP

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTH |
| feature | Customer registration rejects aged OTP before TTL cleanup |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/auth/register", "body": {"name": "Expired Audit", "email": "expired@audit.invalid", "phone": "9000000006", "password": "[REDACTED]", "otp": "[REDACTED]"}, "authenticated": false}] |
| expected | 400 for six minute old OTP |
| actual | {"ok": false, "status": 201} |
| status | FAIL |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/auth/register", "body": {"name": "Expired Audit", "email": "expired@audit.invalid", "phone": "9000000006", "password": "[REDACTED]", "otp": "[REDACTED]"}, "authenticated": false}, "status": 201, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "message": "User registered successfully", "token": "[REDACTED]", "user": {"id": "6b35dbbd6ffe8747c29152d2", "name": "Expired Audit", "email": "expired@audit.invalid", "phone": "9000000006"}}, "ms": 167.38}] |
| source | backend/controllers/authController.js:84 |
| recommended_fix | Apply explicit expiry and purpose checks during registration and password reset; add boundary and reuse tests. |

## CART-PERSIST

| Field | Value |
| --- | --- |
| application | frontend |
| module | CART |
| feature | Cart add, quantity update and persistence |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/cart/add", "body": {"id": "6b35dbae5f6c41429380cc96", "name": "Audit Mustard Oil", "brand": "Audit", "variant": "1 Litre", "price": 200, "qty": 2}, "authenticated": true}, {"method": "PUT", "url": "/api/cart/update", "body": {"id": "6b35dbae5f6c41429380cc96", "variant": "1 Litre", "amount": 1}, "authenticated": true}, {"method": "GET", "url": "/api/cart", "authenticated": true}, {"method": "GET", "url": "/api/cart", "authenticated": true}] |
| expected | Quantity 2 then 3 persisted; other customer has separate cart |
| actual | {"ok": true, "quantity": 3, "otherItems": 0} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/cart/add", "body": {"id": "6b35dbae5f6c41429380cc96", "name": "Audit Mustard Oil", "brand": "Audit", "variant": "1 Litre", "price": 200, "qty": 2}, "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "items": [{"id": "6b35dbae5f6c41429380cc96", "name": "Audit Mustard Oil", "brand": "Audit", "variant": "1 Litre", "price": 200, "qty": 2, "_id": "6b35dbbd6ffe8747c29152d3"}]}, "ms": 25.56}, {"request": {"method": "PUT", "url": "/api/cart/update", "body": {"id": "6b35dbae5f6c41429380cc96", "variant": "1 Litre", "amount": 1}, "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "items": [{"id": "6b35dbae5f6c41429380cc96", "name": "Audit Mustard Oil", "brand": "Audit", "variant": "1 Litre", "price": 200, "qty": 3, "_id": "6b35dbbd6ffe8747c29152d3"}]}, "ms": 20.39}, {"request": {"method": "GET", "url": "/api/cart", "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "items": [{"id": "6b35dbae5f6c41429380cc96", "name": "Audit Mustard Oil", "brand": "Audit", "variant": "1 Litre", "price": 200, "qty": 3, "_id": "6b35dbbd6ffe8747c29152d3"}]}, "ms": 8.42}, {"request": {"method": "GET", "url": "/api/cart", "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "items": []}, "ms" … (full evidence linked) |
| source | backend/controllers/cartController.js |
| recommended_fix | None |

## CART-NEGATIVE

| Field | Value |
| --- | --- |
| application | frontend |
| module | CART |
| feature | Cart rejects negative quantities |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/cart/add", "body": {"id": "audit-negative", "name": "Audit Invalid", "brand": "Audit", "variant": "1 Litre", "price": 200, "qty": -2}, "authenticated": true}] |
| expected | 400 for negative quantity |
| actual | {"ok": false, "status": 200, "persistedQuantity": -2} |
| status | FAIL |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/cart/add", "body": {"id": "audit-negative", "name": "Audit Invalid", "brand": "Audit", "variant": "1 Litre", "price": 200, "qty": -2}, "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "items": [{"id": "6b35dbae5f6c41429380cc96", "name": "Audit Mustard Oil", "brand": "Audit", "variant": "1 Litre", "price": 200, "qty": 3, "_id": "6b35dbbd6ffe8747c29152d3"}, {"id": "audit-negative", "name": "Audit Invalid", "brand": "Audit", "variant": "1 Litre", "price": 200, "qty": -2, "_id": "6b35dbbe6ffe8747c29152d8"}]}, "ms": 18.05}] |
| source | backend/controllers/cartController.js:24 |
| recommended_fix | Validate whole positive quantities and server product identity; add schema validation and safe quantity limits. |

## VENDOR-ISOLATION

| Field | Value |
| --- | --- |
| application | vendor |
| module | VENDOR |
| feature | Cross-vendor product and stock access |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/v1/vendor/products/6b35dbae5f6c41429380cc96", "authenticated": true}, {"method": "PATCH", "url": "/api/v1/vendor/inventory/6b35dbae5f6c41429380cc97/adjust", "body": {"mode": "ADD", "quantity": 1, "reason": "Audit isolation"}, "authenticated": true}] |
| expected | 404 for foreign product and variant; stock unchanged |
| actual | {"ok": true, "read": 404, "adjust": 404} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/v1/vendor/products/6b35dbae5f6c41429380cc96", "authenticated": true}, "status": 404, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Product not found"}, "ms": 7.48}, {"request": {"method": "PATCH", "url": "/api/v1/vendor/inventory/6b35dbae5f6c41429380cc97/adjust", "body": {"mode": "ADD", "quantity": 1, "reason": "Audit isolation"}, "authenticated": true}, "status": 404, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Variant not found"}, "ms": 6.6}] |
| source | backend/controllers/vendorProductController.js |
| recommended_fix | None |

## VENDOR-INVENTORY

| Field | Value |
| --- | --- |
| application | vendor |
| module | VENDOR |
| feature | Stock adjustment persists matching ledger |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PATCH", "url": "/api/v1/vendor/inventory/6b35dbae5f6c41429380cc97/adjust", "body": {"mode": "ADD", "quantity": 2, "reason": "Audit restock"}, "authenticated": true}] |
| expected | Stock 10 -> 12 and ledger delta 2 |
| actual | {"ok": true, "stock": 12, "ledger": {"_id": {"buffer": {"0": 107, "1": 53, "2": 219, "3": 190, "4": 111, "5": 254, "6": 135, "7": 71, "8": 194, "9": 145, "10": 82, "11": 218}}, "vendorId": {"buffer": {"0": 107, "1": 53, "2": 219, "3": 174, "4": 95, "5": 108, "6": 65, "7": 66, "8": 147, "9": 128, "10": 204, "11": 148}}, "productId": {"buffer": {"0": 107, "1": 53, "2": 219, "3": 174, "4": 95, "5": 108, "6": 65, "7": 66, "8": 147, "9": 128, "10": 204, "11": 150}}, "variantId": {"buffer": {"0": 107, "1": 53, "2": 219, "3": 174, "4": 95, "5": 108, "6": 65, "7": 66, "8": 147, "9": 128, "10": 204, "11": 151}}, "orderId": null, "type": "RESTOCK", "delta": 2, "before": 10, "after": 12, "reason": "Audit restock", "actor": "Vendor", "createdAt": {}, "updatedAt": {}, "__v": 0}} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PATCH", "url": "/api/v1/vendor/inventory/6b35dbae5f6c41429380cc97/adjust", "body": {"mode": "ADD", "quantity": 2, "reason": "Audit restock"}, "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "data": {"variantId": "6b35dbae5f6c41429380cc97", "physicalStock": 12, "available": 12, "stockStatus": "IN_STOCK"}}, "ms": 25.69}] |
| source | backend/controllers/vendorProductController.js |
| recommended_fix | None |

## VENDOR-CONCURRENT-STOCK

| Field | Value |
| --- | --- |
| application | vendor |
| module | VENDOR |
| feature | Concurrent additive stock adjustments |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PATCH", "url": "/api/v1/vendor/inventory/6b35dbae5f6c41429380cc97/adjust", "body": {"mode": "ADD", "quantity": 1, "reason": "Audit concurrency"}, "authenticated": true}, {"method": "PATCH", "url": "/api/v1/vendor/inventory/6b35dbae5f6c41429380cc97/adjust", "body": {"mode": "ADD", "quantity": 1, "reason": "Audit concurrency"}, "authenticated": true}, {"method": "PATCH", "url": "/api/v1/vendor/inventory/6b35dbae5f6c41429380cc97/adjust", "body": {"mode": "ADD", "quantity": 1, "reason": "Audit concurrency"}, "authenticated": true}, {"method": "PATCH", "url": "/api/v1/vendor/inventory/6b35dbae5f6c41429380cc97/adjust", "body": {"mode": "ADD", "quantity": 1, "reason": "Audit concurrency"}, "authenticated": true}, {"method": "PATCH", "url": "/api/v1/vendor/inventory/6b35dbae5f6c41429380cc97/adjust", "body": {"mode": "ADD", "quantity": 1, "reason": "Audit concurrency"}, "authenticated": true}, {"method": "PATCH", "url": "/api/v1/vendor/inventory/6b35dbae5f6c41429380cc97/adjust", "body": {"mode": "ADD", "quantity": 1, "reason": "Audit concurrency"}, "authenticated": true}, {"method": "PATCH", "url": "/api/v1/vendor/inventory/6b35dbae5f6c41429380cc97/adjust", "body": {"mode": "ADD", "quantity": 1, "reason": "Audit concurrency"}, "authenticated": true}, {"method": "PATCH", "url": "/api/v1/vendor/inventory/6b35dbae5f6c41429380cc97/adjust", "body": {"mode": "ADD", "quantity": 1, "reason": "Audit concurrency"}, "authenticated": true}, {"method": "PATCH", "url": "/api/v1/vendor/inventory/6b35dbae5f6c41429380cc97/adjust", "body": {"mode": "ADD", "quantity": 1, "reason": "Audit  … (full evidence linked) |
| expected | 10 successful +1 requests add exactly 10 units with consistent ledger |
| actual | {"ok": false, "before": 12, "after": 15, "statuses": [200, 200, 200, 200, 200, 200, 200, 200, 200, 200], "expected": 22} |
| status | FAIL |
| severity | High |
| evidence | [{"request": {"method": "PATCH", "url": "/api/v1/vendor/inventory/6b35dbae5f6c41429380cc97/adjust", "body": {"mode": "ADD", "quantity": 1, "reason": "Audit concurrency"}, "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "data": {"variantId": "6b35dbae5f6c41429380cc97", "physicalStock": 13, "available": 13, "stockStatus": "IN_STOCK"}}, "ms": 99.13}, {"request": {"method": "PATCH", "url": "/api/v1/vendor/inventory/6b35dbae5f6c41429380cc97/adjust", "body": {"mode": "ADD", "quantity": 1, "reason": "Audit concurrency"}, "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "data": {"variantId": "6b35dbae5f6c41429380cc97", "physicalStock": 13, "available": 13, "stockStatus": "IN_STOCK"}}, "ms": 99.72}, {"request": {"method": "PATCH", "url": "/api/v1/vendor/inventory/6b35dbae5f6c41429380cc97/adjust", "body": {"mode": "ADD", "quantity": 1, "reason": "Audit concurrency"}, "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "data": {"variantId": "6b35dbae5f6c41429380cc97", "physicalStock": 13, "available": 13, "stockStatus": "IN_STOCK"}}, "ms": 103.19}, {"request": {"method": "PATCH", "url": "/api/v1/vendor/inventory/6b35dbae5f6c41429380cc97/adjust", "body": {"mode": "ADD", "quantity": 1, "reason": "Audit concurrency"}, "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "applic … (full evidence linked) |
| source | backend/controllers/vendorProductController.js:445 |
| recommended_fix | Apply conditional atomic increments and write the matching ledger in one transaction; reconcile before/after values from the committed operation. |

## VENDOR-PRODUCT

| Field | Value |
| --- | --- |
| application | vendor |
| module | VENDOR |
| feature | Product create, approval and public discovery |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/v1/vendor/products", "body": {"name": "Audit Workflow Oil", "brandName": "Audit", "oilType": "Mustard", "variants": [{"size": "1", "unit": "Litre", "sku": "AUDIT-WORKFLOW", "price": 150, "mrp": 180, "initialStock": 5, "lowStockThreshold": 1}]}, "authenticated": true}, {"method": "PATCH", "url": "/api/admin/products/6b35dbbe6ffe8747c29152ef/approve", "body": {}, "authenticated": true}, {"method": "GET", "url": "/api/public/products", "authenticated": false}] |
| expected | 201 pending; admin approval; public listing contains product |
| actual | {"ok": true, "create": 201, "approval": 200, "dbStatus": "ACTIVE"} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/v1/vendor/products", "body": {"name": "Audit Workflow Oil", "brandName": "Audit", "oilType": "Mustard", "variants": [{"size": "1", "unit": "Litre", "sku": "AUDIT-WORKFLOW", "price": 150, "mrp": 180, "initialStock": 5, "lowStockThreshold": 1}]}, "authenticated": true}, "status": 201, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "message": "Product created and pending approval", "data": {"vendor": "6b35dbae5f6c41429380cc94", "basicDetails": {"name": "Audit Workflow Oil", "brandName": "Audit", "description": "", "highlights": []}, "compliance": {"oilType": "Mustard", "refiningType": "", "extractionMethod": "", "packagingType": "", "hexCode": "", "isOrganic": false, "fssaiLicenseNo": "", "hsnCode": "", "shelfLifeDays": 180}, "nutrition": {"energy": 0, "totalFat": 0, "saturatedFat": 0, "transFat": 0, "mufa": 0, "pufa": 0, "cholesterol": 0}, "variants": [{"size": "1", "unit": "Litre", "sku": "AUDIT-WORKFLOW", "price": 150, "mrp": 180, "initialStock": 5, "currentStock": 5, "lowStockThreshold": 1, "_id": "6b35dbbe6ffe8747c29152f0"}], "images": {"mainImage": null, "gallery": []}, "status": "PENDING_APPROVAL", "rejectionReason": "", "_id": "6b35dbbe6ffe8747c29152ef", "createdAt": "2026-12-31T04:36:14.322Z", "updatedAt": "2026-12-31T04:36:14.322Z", "__v": 0}}, "ms": 20.28}, {"request": {"method": "PATCH", "url": "/api/admin/products/6b35dbbe6ffe8747c29152ef/approve", "body": {}, "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; cha … (full evidence linked) |
| source | backend/controllers/vendorProductController.js |
| recommended_fix | None |

## VENDOR-EMPTY-VARIANTS

| Field | Value |
| --- | --- |
| application | vendor |
| module | VENDOR |
| feature | Empty product variants validation |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/v1/vendor/products", "body": {"name": "Audit Empty Variants", "variants": []}, "authenticated": true}] |
| expected | 400; sellable products require a priced variant |
| actual | {"ok": false, "status": 201, "variant": {"size": "1", "unit": "Litre", "sku": "SKU-1798691774383-1", "price": 0, "mrp": 0, "initialStock": 0, "currentStock": 0, "lowStockThreshold": 0, "_id": "6b35dbbe6ffe8747c29152f6"}} |
| status | FAIL |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/v1/vendor/products", "body": {"name": "Audit Empty Variants", "variants": []}, "authenticated": true}, "status": 201, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "message": "Product created and pending approval", "data": {"vendor": "6b35dbae5f6c41429380cc94", "basicDetails": {"name": "Audit Empty Variants", "brandName": "", "description": "", "highlights": []}, "compliance": {"oilType": "", "refiningType": "", "extractionMethod": "", "packagingType": "", "hexCode": "", "isOrganic": false, "fssaiLicenseNo": "", "hsnCode": "", "shelfLifeDays": 180}, "nutrition": {"energy": 0, "totalFat": 0, "saturatedFat": 0, "transFat": 0, "mufa": 0, "pufa": 0, "cholesterol": 0}, "variants": [{"size": "1", "unit": "Litre", "sku": "SKU-1798691774383-1", "price": 0, "mrp": 0, "initialStock": 0, "currentStock": 0, "lowStockThreshold": 0, "_id": "6b35dbbe6ffe8747c29152f6"}], "images": {"mainImage": null, "gallery": []}, "status": "PENDING_APPROVAL", "rejectionReason": "", "_id": "6b35dbbe6ffe8747c29152f5", "createdAt": "2026-12-31T04:36:14.386Z", "updatedAt": "2026-12-31T04:36:14.386Z", "__v": 0}}, "ms": 16.02}] |
| source | backend/controllers/vendorProductController.js:88 |
| recommended_fix | Require at least one validated priced variant before creating a submitted product; explicitly define draft exceptions. |

## ORDER-ISOLATION

| Field | Value |
| --- | --- |
| application | backend |
| module | ORDER |
| feature | Other customer cannot track or cancel order |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/orders/6b35dbbe5f6c41429380cc9f", "authenticated": true}, {"method": "POST", "url": "/api/orders/6b35dbbe5f6c41429380cc9f/cancel", "body": {}, "authenticated": true}] |
| expected | 404, order unchanged |
| actual | {"ok": true, "track": 404, "cancel": 404} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/orders/6b35dbbe5f6c41429380cc9f", "authenticated": true}, "status": 404, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Order not found"}, "ms": 10.22}, {"request": {"method": "POST", "url": "/api/orders/6b35dbbe5f6c41429380cc9f/cancel", "body": {}, "authenticated": true}, "status": 404, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Order not found"}, "ms": 8.65}] |
| source | backend/controllers/orderController.js |
| recommended_fix | None |

## ORDER-FULFILLMENT

| Field | Value |
| --- | --- |
| application | backend |
| module | ORDER |
| feature | Vendor acceptance, admin packing shipping delivery and verified buyer review |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PUT", "url": "/api/vendors/orders/AUDIT-1798691774455-214/status", "body": {"status": "Accepted"}, "authenticated": true}, {"method": "PUT", "url": "/api/admin/orders/6b35dbbe5f6c41429380cca1/status", "body": {"status": "Packed"}, "authenticated": true}, {"method": "PUT", "url": "/api/admin/orders/6b35dbbe5f6c41429380cca1/status", "body": {"status": "Shipped"}, "authenticated": true}, {"method": "PUT", "url": "/api/admin/orders/6b35dbbe5f6c41429380cca1/status", "body": {"status": "Delivered"}, "authenticated": true}, {"method": "POST", "url": "/api/reviews", "body": {"vendorId": "6b35dbae5f6c41429380cc94", "orderId": "6b35dbbe5f6c41429380cca1", "productName": "Audit Mustard Oil", "rating": 5, "comment": "Synthetic audit review"}, "authenticated": true}, {"method": "POST", "url": "/api/reviews", "body": {"vendorId": "6b35dbae5f6c41429380cc94", "orderId": "6b35dbbe5f6c41429380cca1", "productName": "Audit Mustard Oil", "rating": 5, "comment": "Duplicate audit review"}, "authenticated": true}] |
| expected | All transitions succeed, deliveredAt persisted, one review permitted |
| actual | {"ok": true, "statuses": [200, 200, 200, 200], "review": 200, "duplicate": 400, "fixture": "Order inserted as paid; Razorpay checkout not exercised"} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/vendors/orders/AUDIT-1798691774455-214/status", "body": {"status": "Accepted"}, "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "message": "Order accepted", "order": {"returnRequest": {"status": "NONE", "reason": "", "details": "", "resolvedBy": "", "adminNote": "", "refundAmount": 0, "refundMethod": "WALLET"}, "_id": "6b35dbbe5f6c41429380cca1", "orderId": "AUDIT-1798691774455-214", "user": "6b35dbae5f6c41429380cc92", "vendor": "6b35dbae5f6c41429380cc94", "items": [{"productName": "Audit Mustard Oil", "productId": "6b35dbae5f6c41429380cc96", "vendorId": "6b35dbae5f6c41429380cc94", "price": 200, "variant": "1 Litre", "qty": 1, "_id": "6b35dbbe5f6c41429380cca2"}], "totalAmount": 200, "paymentMethod": "Online", "paymentStatus": "Success", "status": "Accepted", "couponCode": "", "discountAmount": 0, "walletUsed": 0, "coinsUsed": 0, "coinsEarned": 0, "deliveryCharge": 0, "platformFee": 0, "createdAt": "2026-12-31T04:36:14.457Z", "updatedAt": "2026-12-31T04:36:14.471Z", "__v": 0}}, "ms": 24.89}, {"request": {"method": "PUT", "url": "/api/admin/orders/6b35dbbe5f6c41429380cca1/status", "body": {"status": "Packed"}, "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "message": "Order status updated successfully", "order": {"returnRequest": {"status": "NONE", "reason": "", "details": "", "resolvedBy": "", "adminNote": "", "refundAmount": 0, "refundMet … (full evidence linked) |
| source | backend/controllers/vendorOrderController.js |
| recommended_fix | None |

## ORDER-VENDOR-REJECT

| Field | Value |
| --- | --- |
| application | backend |
| module | ORDER |
| feature | Vendor rejection restores stock and wallet |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PUT", "url": "/api/vendors/orders/AUDIT-1798691774584-215/status", "body": {"status": "Cancelled"}, "authenticated": true}] |
| expected | Cancelled order; +1 stock and 200 wallet credit |
| actual | {"ok": false, "status": 200, "stockDelta": 0, "walletDelta": 0} |
| status | FAIL |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/vendors/orders/AUDIT-1798691774584-215/status", "body": {"status": "Cancelled"}, "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "message": "Order cancelled", "order": {"returnRequest": {"status": "NONE", "reason": "", "details": "", "resolvedBy": "", "adminNote": "", "refundAmount": 0, "refundMethod": "WALLET"}, "_id": "6b35dbbe5f6c41429380cca3", "orderId": "AUDIT-1798691774584-215", "user": "6b35dbae5f6c41429380cc92", "vendor": "6b35dbae5f6c41429380cc94", "items": [{"productName": "Audit Mustard Oil", "productId": "6b35dbae5f6c41429380cc96", "vendorId": "6b35dbae5f6c41429380cc94", "price": 200, "variant": "1 Litre", "qty": 1, "_id": "6b35dbbe5f6c41429380cca4"}], "totalAmount": 200, "paymentMethod": "Online", "paymentStatus": "Success", "status": "Cancelled", "couponCode": "", "discountAmount": 0, "walletUsed": 0, "coinsUsed": 0, "coinsEarned": 0, "deliveryCharge": 0, "platformFee": 0, "createdAt": "2026-12-31T04:36:14.585Z", "updatedAt": "2026-12-31T04:36:14.605Z", "__v": 0}}, "ms": 22.13}] |
| source | backend/controllers/vendorOrderController.js:149 |
| recommended_fix | Use a shared transactional cancellation/refund operation with an atomic order-state claim and idempotent ledger writes. |

## ORDER-CANCEL

| Field | Value |
| --- | --- |
| application | backend |
| module | ORDER |
| feature | Eligible cancellation and sequential duplicate request |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/orders/6b35dbbe5f6c41429380cca7/cancel", "body": {}, "authenticated": true}, {"method": "POST", "url": "/api/orders/6b35dbbe5f6c41429380cca7/cancel", "body": {}, "authenticated": true}] |
| expected | One restock, one 200 wallet credit, duplicate rejected |
| actual | {"ok": true, "cancel": 200, "duplicate": 400, "stockDelta": 1, "walletDelta": 200} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/orders/6b35dbbe5f6c41429380cca7/cancel", "body": {}, "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "message": "Order cancelled. ₹200 refunded to your HealthOil Wallet.", "refundedAmount": 200, "order": {"returnRequest": {"status": "NONE", "reason": "", "details": "", "resolvedBy": "", "adminNote": "", "refundAmount": 0, "refundMethod": "WALLET"}, "_id": "6b35dbbe5f6c41429380cca7", "orderId": "AUDIT-1798691774638-216", "user": "6b35dbae5f6c41429380cc92", "vendor": "6b35dbae5f6c41429380cc94", "items": [{"productName": "Audit Mustard Oil", "productId": "6b35dbae5f6c41429380cc96", "vendorId": "6b35dbae5f6c41429380cc94", "price": 200, "variant": "1 Litre", "qty": 1, "_id": "6b35dbbe5f6c41429380cca8"}], "totalAmount": 200, "paymentMethod": "Online", "paymentStatus": "Success", "status": "Cancelled", "couponCode": "", "discountAmount": 0, "walletUsed": 0, "coinsUsed": 0, "coinsEarned": 0, "deliveryCharge": 0, "platformFee": 0, "createdAt": "2026-12-31T04:36:14.640Z", "updatedAt": "2026-12-31T04:36:14.688Z", "__v": 0}}, "ms": 47.98}, {"request": {"method": "POST", "url": "/api/orders/6b35dbbe5f6c41429380cca7/cancel", "body": {}, "authenticated": true}, "status": 400, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Orders cannot be cancelled once shipped or completed."}, "ms": 11.89}] |
| source | backend/controllers/orderController.js |
| recommended_fix | None |

## ORDER-CANCEL-RACE

| Field | Value |
| --- | --- |
| application | backend |
| module | ORDER |
| feature | Concurrent duplicate cancellations |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/orders/6b35dbbe5f6c41429380ccab/cancel", "body": {}, "authenticated": true}, {"method": "POST", "url": "/api/orders/6b35dbbe5f6c41429380ccab/cancel", "body": {}, "authenticated": true}, {"method": "POST", "url": "/api/orders/6b35dbbe5f6c41429380ccab/cancel", "body": {}, "authenticated": true}, {"method": "POST", "url": "/api/orders/6b35dbbe5f6c41429380ccab/cancel", "body": {}, "authenticated": true}, {"method": "POST", "url": "/api/orders/6b35dbbe5f6c41429380ccab/cancel", "body": {}, "authenticated": true}] |
| expected | Exactly one refund, one stock restoration and one ledger entry |
| actual | {"ok": false, "statuses": [200, 500, 200, 500, 500], "walletDelta": 400, "restockLedgerEntries": 5} |
| status | FAIL |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/orders/6b35dbbe5f6c41429380ccab/cancel", "body": {}, "authenticated": true}, "status": 500, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Failed to cancel order"}, "ms": 77.27}, {"request": {"method": "POST", "url": "/api/orders/6b35dbbe5f6c41429380ccab/cancel", "body": {}, "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "message": "Order cancelled. ₹200 refunded to your HealthOil Wallet.", "refundedAmount": 200, "order": {"returnRequest": {"status": "NONE", "reason": "", "details": "", "resolvedBy": "", "adminNote": "", "refundAmount": 0, "refundMethod": "WALLET"}, "_id": "6b35dbbe5f6c41429380ccab", "orderId": "AUDIT-1798691774728-217", "user": "6b35dbae5f6c41429380cc92", "vendor": "6b35dbae5f6c41429380cc94", "items": [{"productName": "Audit Mustard Oil", "productId": "6b35dbae5f6c41429380cc96", "vendorId": "6b35dbae5f6c41429380cc94", "price": 200, "variant": "1 Litre", "qty": 1, "_id": "6b35dbbe5f6c41429380ccac"}], "totalAmount": 200, "paymentMethod": "Online", "paymentStatus": "Success", "status": "Cancelled", "couponCode": "", "discountAmount": 0, "walletUsed": 0, "coinsUsed": 0, "coinsEarned": 0, "deliveryCharge": 0, "platformFee": 0, "createdAt": "2026-12-31T04:36:14.730Z", "updatedAt": "2026-12-31T04:36:14.810Z", "__v": 0}}, "ms": 86.62}, {"request": {"method": "POST", "url": "/api/orders/6b35dbbe5f6c41429380ccab/cancel", "body": {}, "authenticated": tru … (full evidence linked) |
| source | backend/controllers/orderController.js:950 |
| recommended_fix | Claim cancellation atomically and transact order, wallet and inventory writes; enforce one refund/ledger operation per order and test failure recovery. |

## ORDER-RETURN

| Field | Value |
| --- | --- |
| application | backend |
| module | ORDER |
| feature | Return within seven days; admin refund and restock; duplicate approval |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/orders/6b35dbbe5f6c41429380ccad/return", "body": {"reason": "Damaged bottle"}, "authenticated": true}, {"method": "PUT", "url": "/api/admin/orders/6b35dbbe5f6c41429380ccad/return", "body": {"action": "APPROVE"}, "authenticated": true}, {"method": "PUT", "url": "/api/admin/orders/6b35dbbe5f6c41429380ccad/return", "body": {"action": "APPROVE"}, "authenticated": true}] |
| expected | 200 request, 200 approval, one 200 credit and one restock; duplicate 400 |
| actual | {"ok": true, "request": 200, "approval": 200, "duplicate": 400, "walletDelta": 200, "stockDelta": 1} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/orders/6b35dbbe5f6c41429380ccad/return", "body": {"reason": "Damaged bottle"}, "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "message": "Return request submitted! Our team will review it shortly.", "order": {"returnRequest": {"status": "REQUESTED", "reason": "Damaged bottle", "details": "", "requestedAt": "2026-12-31T04:36:14.899Z", "refundAmount": 200, "refundMethod": "WALLET"}, "_id": "6b35dbbe5f6c41429380ccad", "orderId": "AUDIT-1798691774854-218", "user": "6b35dbae5f6c41429380cc92", "vendor": "6b35dbae5f6c41429380cc94", "items": [{"productName": "Audit Mustard Oil", "productId": "6b35dbae5f6c41429380cc96", "vendorId": "6b35dbae5f6c41429380cc94", "price": 200, "variant": "1 Litre", "qty": 1, "_id": "6b35dbbe5f6c41429380ccae"}], "totalAmount": 200, "paymentMethod": "Online", "paymentStatus": "Success", "status": "Return Requested", "deliveredAt": "2026-12-29T04:36:14.854Z", "couponCode": "", "discountAmount": 0, "walletUsed": 0, "coinsUsed": 0, "coinsEarned": 0, "deliveryCharge": 0, "platformFee": 0, "createdAt": "2026-12-31T04:36:14.857Z", "updatedAt": "2026-12-31T04:36:14.902Z", "__v": 0}}, "ms": 33.93}, {"request": {"method": "PUT", "url": "/api/admin/orders/6b35dbbe5f6c41429380ccad/return", "body": {"action": "APPROVE"}, "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "message": "Return approved! ₹200 refunded to customer wallet  … (full evidence linked) |
| source | backend/controllers/adminController.js |
| recommended_fix | None |

## ORDER-RETURN-EXPIRED

| Field | Value |
| --- | --- |
| application | backend |
| module | ORDER |
| feature | Return after seven days |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/orders/6b35dbbe5f6c41429380ccb1/return", "body": {"reason": "Damaged bottle"}, "authenticated": true}] |
| expected | 400; remains Delivered |
| actual | {"ok": true, "status": 400, "dbStatus": "Delivered"} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/orders/6b35dbbe5f6c41429380ccb1/return", "body": {"reason": "Damaged bottle"}, "authenticated": true}, "status": 400, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Return window expired. Products can only be returned within 7 days of delivery."}, "ms": 9.3}] |
| source | backend/controllers/orderController.js |
| recommended_fix | None |

## ORDER-TERMINAL

| Field | Value |
| --- | --- |
| application | backend |
| module | ORDER |
| feature | Admin cannot reopen cancelled order |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PUT", "url": "/api/admin/orders/6b35dbbf5f6c41429380ccb4/status", "body": {"status": "Accepted"}, "authenticated": true}] |
| expected | 4xx; remains Cancelled |
| actual | {"ok": false, "status": 200, "dbStatus": "Accepted"} |
| status | FAIL |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/admin/orders/6b35dbbf5f6c41429380ccb4/status", "body": {"status": "Accepted"}, "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "message": "Order status updated successfully", "order": {"returnRequest": {"status": "NONE", "reason": "", "details": "", "resolvedBy": "", "adminNote": "", "refundAmount": 0, "refundMethod": "WALLET"}, "_id": "6b35dbbf5f6c41429380ccb4", "orderId": "AUDIT-1798691775032-220", "user": "6b35dbae5f6c41429380cc92", "vendor": "6b35dbae5f6c41429380cc94", "items": [{"productName": "Audit Mustard Oil", "productId": "6b35dbae5f6c41429380cc96", "vendorId": "6b35dbae5f6c41429380cc94", "price": 200, "variant": "1 Litre", "qty": 1, "_id": "6b35dbbf5f6c41429380ccb5"}], "totalAmount": 200, "paymentMethod": "Online", "paymentStatus": "Success", "status": "Accepted", "couponCode": "", "discountAmount": 0, "walletUsed": 0, "coinsUsed": 0, "coinsEarned": 0, "deliveryCharge": 0, "platformFee": 0, "createdAt": "2026-12-31T04:36:15.033Z", "updatedAt": "2026-12-31T04:36:15.049Z", "__v": 0}}, "ms": 15.62}] |
| source | backend/controllers/adminController.js:1111 |
| recommended_fix | Enforce an explicit allowed transition graph including immutable terminal states and refunded orders. |

## NEWS-TOGGLE

| Field | Value |
| --- | --- |
| application | backend |
| module | NEWS |
| feature | Admin sidebar setting synchronizes to public endpoint |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PUT", "url": "/api/admin/right-sidebar-news/settings", "body": {"enabled": false}, "authenticated": true}, {"method": "GET", "url": "/api/public/right-sidebar-news", "authenticated": false}] |
| expected | Public widget disabled after admin disables |
| actual | {"ok": true, "setting": 200, "public": {"success": true, "enabled": false, "count": 0, "data": []}} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/admin/right-sidebar-news/settings", "body": {"enabled": false}, "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "sidebarEnabled": false, "message": "Right sidebar news widget turned OFF"}, "ms": 22.14}, {"request": {"method": "GET", "url": "/api/public/right-sidebar-news", "authenticated": false}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "enabled": false, "count": 0, "data": []}, "ms": 5.17}] |
| source | backend/controllers/rightSidebarNewsController.js |
| recommended_fix | None |

## PUBLIC-REVIEW-PRIVACY

| Field | Value |
| --- | --- |
| application | backend |
| module | PUBLIC |
| feature | Public reviews do not expose customer email and phone |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/reviews/vendor/6b35dbae5f6c41429380cc94", "authenticated": false}] |
| expected | Public review output excludes private contact details |
| actual | {"ok": false, "status": 200, "customerEmailExposed": true} |
| status | FAIL |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/reviews/vendor/6b35dbae5f6c41429380cc94", "authenticated": false}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "reviews": [{"_id": "6b35dbbe6ffe8747c29152fe", "user": {"_id": "6b35dbae5f6c41429380cc92", "name": "Audit Customer", "email": "customer@audit.invalid", "phone": "9000000001"}, "vendor": "6b35dbae5f6c41429380cc94", "order": "6b35dbbe5f6c41429380cca1", "productName": "Audit Mustard Oil", "rating": 5, "comment": "Synthetic audit review", "isFeatured": false, "createdAt": "2026-12-31T04:36:14.553Z", "updatedAt": "2026-12-31T04:36:14.553Z", "__v": 0, "productImage": "/favicon.svg", "oilType": "Mustard", "brandName": "Audit", "productId": "6b35dbae5f6c41429380cc96"}]}, "ms": 12.38}] |
| source | backend/routes/reviewRoutes.js:61 |
| recommended_fix | Protect the vendor-management endpoint and return a separate public review DTO with only approved public fields. |

## PUBLIC-SUSPENDED-SHOP

| Field | Value |
| --- | --- |
| application | backend |
| module | PUBLIC |
| feature | Suspended approved vendor hidden from storefront |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/public/shops", "authenticated": false}] |
| expected | Suspended vendor absent |
| actual | {"ok": false, "listed": true} |
| status | FAIL |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/public/shops", "authenticated": false}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "total": 2, "page": 1, "limit": 15, "totalPages": 1, "hasMore": false, "count": 2, "shops": [{"id": "6b35dbae5f6c41429380cc95", "name": "Other Vendor", "owner": "Other Vendor", "distance": "2.5", "rating": 4.8, "reviews": 0, "fssai": "", "status": "Open Now", "timing": "9:00 AM - 9:00 PM", "phone": "9000000004", "email": "vendor2@audit.invalid", "address": "", "specialty": "", "description": "", "image": "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&auto=format&fit=crop&q=80", "logo": "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&auto=format&fit=crop&q=80", "banner": "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&auto=format&fit=crop&q=80", "socialLinks": {}, "storeProfile": {"logo": "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&auto=format&fit=crop&q=80", "banner": "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&auto=format&fit=crop&q=80", "operatingDays": [], "socialLinks": {}}, "lat": 35, "lng": 40, "oilType": ""}, {"id": "6b35dbae5f6c41429380cc94", "name": "Audit Oil Store", "owner": "Audit Vendor", "distance": "2.5", "rating": 4.8, "reviews": 0, "fssai": "", "status": "Open Now", "timing": "9:00 AM - 9:00 PM", "phone": "9000000003", "email": "vendor@audit.invalid", "address": "Pune, MH, 411001", "specialty": "", "description": "", "image": "/favicon.svg", "logo" … (full evidence linked) |
| source | backend/controllers/publicShopController.js:23 |
| recommended_fix | Define and enforce current vendor eligibility consistently in public shops, products and checkout. |

## PUBLIC-CONTACT

| Field | Value |
| --- | --- |
| application | frontend |
| module | PUBLIC |
| feature | Contact submission and newsletter duplicate prevention |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/public/contact", "body": {"name": "Audit Contact", "email": "contact@audit.invalid", "subject": "Audit", "message": "Synthetic local audit message"}, "authenticated": false}, {"method": "POST", "url": "/api/public/newsletter/subscribe", "body": {"email": "subscriber@audit.invalid"}, "authenticated": false}, {"method": "POST", "url": "/api/public/newsletter/subscribe", "body": {"email": "subscriber@audit.invalid"}, "authenticated": false}] |
| expected | Contact persisted; subscriber unique across repeated subscription |
| actual | {"ok": true, "contact": 201, "subscribe": 201, "duplicate": 200} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/public/contact", "body": {"name": "Audit Contact", "email": "contact@audit.invalid", "subject": "Audit", "message": "Synthetic local audit message"}, "authenticated": false}, "status": 201, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "message": "Your message has been sent to our support team.", "contact": {"user": null, "name": "Audit Contact", "email": "contact@audit.invalid", "subject": "Audit", "message": "Synthetic local audit message", "status": "NEW", "_id": "6b35dbbf6ffe8747c2915320", "createdAt": "2026-12-31T04:36:15.180Z", "updatedAt": "2026-12-31T04:36:15.180Z", "__v": 0}}, "ms": 13.39}, {"request": {"method": "POST", "url": "/api/public/newsletter/subscribe", "body": {"email": "subscriber@audit.invalid"}, "authenticated": false}, "status": 201, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "message": "Subscribed! Watch your inbox for seasonal batches & offers."}, "ms": 37.89}, {"request": {"method": "POST", "url": "/api/public/newsletter/subscribe", "body": {"email": "subscriber@audit.invalid"}, "authenticated": false}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "alreadySubscribed": true, "message": "You're already subscribed to HealthOil updates!"}, "ms": 5.66}] |
| source | backend/controllers/contactController.js |
| recommended_fix | None |

## DB-UNIQUE

| Field | Value |
| --- | --- |
| application | backend |
| module | DB |
| feature | Database unique email constraint |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Duplicate insert rejected by unique index |
| actual | {"ok": true, "code": 11000} |
| status | PASS |
| severity | High |
| evidence | [] |
| source | backend/models/WebsiteUser.js |
| recommended_fix | None |

## DB-NEGATIVE-STOCK

| Field | Value |
| --- | --- |
| application | backend |
| module | DB |
| feature | Model rejects negative inventory |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Validation fails for currentStock -1 |
| actual | {"ok": false, "validationRejected": false} |
| status | FAIL |
| severity | High |
| evidence | [] |
| source | backend/models/VendorProduct.js:10 |
| recommended_fix | Enforce nonnegative finite inventory at schema and database write boundaries; retain conditional atomic updates. |

## NEWS-TOGGLE-CONTRACT

| Field | Value |
| --- | --- |
| application | admin |
| module | NEWS |
| feature | Sidebar global setting uses enabled contract |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PUT", "url": "/api/admin/right-sidebar-news/settings", "body": {"enabled": false}, "authenticated": true}, {"method": "GET", "url": "/api/public/right-sidebar-news", "authenticated": false}] |
| expected | Public endpoint returns enabled false |
| actual | {"ok": true, "settingStatus": 200, "public": {"success": true, "enabled": false, "count": 0, "data": []}} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/admin/right-sidebar-news/settings", "body": {"enabled": false}, "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "sidebarEnabled": false, "message": "Right sidebar news widget turned OFF"}, "ms": 21.32}, {"request": {"method": "GET", "url": "/api/public/right-sidebar-news", "authenticated": false}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "enabled": false, "count": 0, "data": []}, "ms": 3.84}] |
| source | backend/controllers/rightSidebarNewsController.js |
| recommended_fix | None |

## DB-REQUIRED-Admin

| Field | Value |
| --- | --- |
| application | backend |
| module | DB |
| feature | Required fields enforced in Admin |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Empty document fails required-field validation |
| actual | {"ok": true, "missingFields": ["password", "email", "name"]} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | backend/models/Admin.js |
| recommended_fix | None |

## DB-REQUIRED-Cart

| Field | Value |
| --- | --- |
| application | backend |
| module | DB |
| feature | Required fields enforced in Cart |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Empty document fails required-field validation |
| actual | {"ok": true, "missingFields": ["user"]} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | backend/models/Cart.js |
| recommended_fix | None |

## DB-REQUIRED-City

| Field | Value |
| --- | --- |
| application | backend |
| module | DB |
| feature | Required fields enforced in City |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Empty document fails required-field validation |
| actual | {"ok": true, "missingFields": ["name"]} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | backend/models/City.js |
| recommended_fix | None |

## DB-REQUIRED-ContactMessage

| Field | Value |
| --- | --- |
| application | backend |
| module | DB |
| feature | Required fields enforced in ContactMessage |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Empty document fails required-field validation |
| actual | {"ok": true, "missingFields": ["message", "email", "name"]} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | backend/models/ContactMessage.js |
| recommended_fix | None |

## DB-REQUIRED-InventoryLedger

| Field | Value |
| --- | --- |
| application | backend |
| module | DB |
| feature | Required fields enforced in InventoryLedger |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Empty document fails required-field validation |
| actual | {"ok": true, "missingFields": ["after", "before", "delta", "type", "variantId", "productId", "vendorId"]} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | backend/models/InventoryLedger.js |
| recommended_fix | None |

## DB-REQUIRED-MobileUser

| Field | Value |
| --- | --- |
| application | backend |
| module | DB |
| feature | Required fields enforced in MobileUser |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Empty document fails required-field validation |
| actual | {"ok": true, "missingFields": ["email", "name"]} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | backend/models/MobileUser.js |
| recommended_fix | None |

## DB-REQUIRED-NewsletterSubscriber

| Field | Value |
| --- | --- |
| application | backend |
| module | DB |
| feature | Required fields enforced in NewsletterSubscriber |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Empty document fails required-field validation |
| actual | {"ok": true, "missingFields": ["email"]} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | backend/models/NewsletterSubscriber.js |
| recommended_fix | None |

## DB-REQUIRED-Notification

| Field | Value |
| --- | --- |
| application | backend |
| module | DB |
| feature | Required fields enforced in Notification |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Empty document fails required-field validation |
| actual | {"ok": true, "missingFields": ["message", "title"]} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | backend/models/Notification.js |
| recommended_fix | None |

## DB-REQUIRED-Offer

| Field | Value |
| --- | --- |
| application | backend |
| module | DB |
| feature | Required fields enforced in Offer |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Empty document fails required-field validation |
| actual | {"ok": true, "missingFields": ["endDate", "code", "title", "vendor"]} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | backend/models/Offer.js |
| recommended_fix | None |

## DB-REQUIRED-Order

| Field | Value |
| --- | --- |
| application | backend |
| module | DB |
| feature | Required fields enforced in Order |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Empty document fails required-field validation |
| actual | {"ok": true, "missingFields": ["totalAmount", "vendor", "user", "orderId"]} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | backend/models/Order.js |
| recommended_fix | None |

## DB-REQUIRED-Otp

| Field | Value |
| --- | --- |
| application | backend |
| module | DB |
| feature | Required fields enforced in Otp |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Empty document fails required-field validation |
| actual | {"ok": true, "missingFields": ["otp", "email"]} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | backend/models/Otp.js |
| recommended_fix | None |

## DB-REQUIRED-PaymentReconciliation

| Field | Value |
| --- | --- |
| application | backend |
| module | DB |
| feature | Required fields enforced in PaymentReconciliation |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Empty document fails required-field validation |
| actual | {"ok": true, "missingFields": ["reason", "amountPaise", "razorpayPaymentId", "razorpayOrderId", "userId"]} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | backend/models/PaymentReconciliation.js |
| recommended_fix | None |

## DB-REQUIRED-Review

| Field | Value |
| --- | --- |
| application | backend |
| module | DB |
| feature | Required fields enforced in Review |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Empty document fails required-field validation |
| actual | {"ok": true, "missingFields": ["comment", "rating", "productName", "vendor", "user"]} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | backend/models/Review.js |
| recommended_fix | None |

## DB-REQUIRED-RightSidebarNews

| Field | Value |
| --- | --- |
| application | backend |
| module | DB |
| feature | Required fields enforced in RightSidebarNews |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Empty document fails required-field validation |
| actual | {"ok": true, "missingFields": ["image", "title"]} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | backend/models/RightSidebarNews.js |
| recommended_fix | None |

## DB-REQUIRED-SiteSetting

| Field | Value |
| --- | --- |
| application | backend |
| module | DB |
| feature | Required fields enforced in SiteSetting |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Empty document fails required-field validation |
| actual | {"ok": true, "missingFields": ["value", "key"]} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | backend/models/SiteSetting.js |
| recommended_fix | None |

## DB-REQUIRED-Vendor

| Field | Value |
| --- | --- |
| application | backend |
| module | DB |
| feature | Required fields enforced in Vendor |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Empty document fails required-field validation |
| actual | {"ok": true, "missingFields": ["password", "mobile", "email", "fullName"]} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | backend/models/Vendor.js |
| recommended_fix | None |

## DB-REQUIRED-VendorProduct

| Field | Value |
| --- | --- |
| application | backend |
| module | DB |
| feature | Required fields enforced in VendorProduct |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Empty document fails required-field validation |
| actual | {"ok": true, "missingFields": ["basicDetails.name", "vendor"]} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | backend/models/VendorProduct.js |
| recommended_fix | None |

## DB-REQUIRED-WebsiteUser

| Field | Value |
| --- | --- |
| application | backend |
| module | DB |
| feature | Required fields enforced in WebsiteUser |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Empty document fails required-field validation |
| actual | {"ok": true, "missingFields": ["email", "name"]} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | backend/models/WebsiteUser.js |
| recommended_fix | None |

## DB-REQUIRED-Wishlist

| Field | Value |
| --- | --- |
| application | backend |
| module | DB |
| feature | Required fields enforced in Wishlist |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Empty document fails required-field validation |
| actual | {"ok": true, "missingFields": ["user"]} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | backend/models/Wishlist.js |
| recommended_fix | None |

## ADMIN-COUNTS

| Field | Value |
| --- | --- |
| application | admin |
| module | ADMIN |
| feature | Dashboard counts match isolated database |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "GET", "url": "/api/admin/stats?range=all", "authenticated": true}] |
| expected | Customer, vendor, product and order counts equal database queries |
| actual | {"ok": true, "expected": {"customers": 4, "vendors": 2, "products": 2, "orders": 8}, "actual": {"customers": 4, "vendors": 2, "products": 2, "orders": 8}} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/stats?range=all", "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "range": "all", "stats": {"customers": 4, "vendors": 2, "vendorVerification": 0, "products": 2, "productApproval": 1, "orders": 8, "rangeOrdersCount": 8, "sales": 1600, "lifetimeSales": 1600, "lifetimeOrders": 8, "salesOverview": [{"day": "25 Dec", "sales": 0, "orders": 0}, {"day": "26 Dec", "sales": 0, "orders": 0}, {"day": "27 Dec", "sales": 0, "orders": 0}, {"day": "28 Dec", "sales": 0, "orders": 0}, {"day": "29 Dec", "sales": 0, "orders": 0}, {"day": "30 Dec", "sales": 0, "orders": 0}, {"day": "31 Dec", "sales": 1600, "orders": 8}], "recentOrders": [{"_id": "6b35dbbf5f6c41429380ccb4", "orderId": "AUDIT-1798691775032-220", "user": {"_id": "6b35dbae5f6c41429380cc92", "name": "Audit Customer", "email": "customer@audit.invalid", "phone": "9000000001"}, "vendor": {"_id": "6b35dbae5f6c41429380cc94", "fullName": "Audit Vendor", "business": {"storeName": "Audit Oil Store"}}, "items": [{"productName": "Audit Mustard Oil", "productId": "6b35dbae5f6c41429380cc96", "vendorId": "6b35dbae5f6c41429380cc94", "price": 200, "variant": "1 Litre", "qty": 1, "_id": "6b35dbbf5f6c41429380ccb5"}], "totalAmount": 200, "paymentMethod": "Online", "paymentStatus": "Success", "status": "Accepted", "returnRequest": {"status": "NONE", "reason": "", "details": "", "resolvedBy": "", "adminNote": "", "refundAmount": 0, "refundMethod": "WALLET"}, "couponCode": "", "discountAmount": 0, "walletUs … (full evidence linked) |
| source | backend/controllers/adminController.js |
| recommended_fix | None |

## NEWS-CREATE

| Field | Value |
| --- | --- |
| application | admin |
| module | NEWS |
| feature | Admin creates news visible to public, edits and disables it |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "PUT", "url": "/api/admin/right-sidebar-news/settings", "body": {"enabled": true}, "authenticated": true}, {"method": "POST", "url": "/api/admin/right-sidebar-news", "body": {"title": "Audit News", "image": "/favicon.svg", "description": "Audit description", "linkType": "Custom URL", "customUrl": "/about", "isActive": true}, "authenticated": true}, {"method": "GET", "url": "/api/public/right-sidebar-news", "authenticated": false}, {"method": "PUT", "url": "/api/admin/right-sidebar-news/6b35dbc06ffe8747c2915323", "body": {"title": "Audit News Updated", "isActive": false}, "authenticated": true}, {"method": "GET", "url": "/api/public/right-sidebar-news", "authenticated": false}] |
| expected | Created item appears in public output then disappears after disabling |
| actual | {"ok": true, "create": 201, "update": 200} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/admin/right-sidebar-news/settings", "body": {"enabled": true}, "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "sidebarEnabled": true, "message": "Right sidebar news widget turned ON"}, "ms": 18.36}, {"request": {"method": "POST", "url": "/api/admin/right-sidebar-news", "body": {"title": "Audit News", "image": "/favicon.svg", "description": "Audit description", "linkType": "Custom URL", "customUrl": "/about", "isActive": true}, "authenticated": true}, "status": 201, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "message": "News item created successfully", "data": {"_id": "6b35dbc06ffe8747c2915323", "title": "Audit News", "description": "Audit description", "badgeText": "Audit News", "image": "/favicon.svg", "cloudinaryId": "", "linkType": "Custom URL", "productId": null, "blogId": "", "customUrl": "/about", "benefits": [], "order": 6, "isActive": true, "startDate": null, "endDate": null, "createdBy": "6b35dbae5f6c41429380cc91", "createdAt": "2026-12-31T04:36:16.251Z", "updatedAt": "2026-12-31T04:36:16.251Z", "__v": 0}}, "ms": 23.61}, {"request": {"method": "GET", "url": "/api/public/right-sidebar-news", "authenticated": false}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "enabled": true, "count": 6, "data": [{"_id": "6b35dbba6ffe8747c29152c3", "title": "New Launch", "description": "Cold Pressed Mus … (full evidence linked) |
| source | backend/controllers/rightSidebarNewsController.js |
| recommended_fix | None |

## VENDOR-ONBOARDING

| Field | Value |
| --- | --- |
| application | vendor |
| module | VENDOR |
| feature | Vendor registration, business and bank details, application and admin approval |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/vendors/register", "body": {"fullName": "Workflow Vendor", "email": "workflowvendor@audit.invalid", "mobile": "9000000007", "password": "[REDACTED]"}, "authenticated": false}, {"method": "POST", "url": "/api/vendors/login", "body": {"email": "workflowvendor@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, {"method": "POST", "url": "/api/vendors/onboarding/business", "body": {"storeName": "Workflow Shop", "businessType": "Partnership", "address": {"addressLine1": "Synthetic address", "city": "Pune", "state": "MH", "pincode": "411001"}}, "authenticated": true}, {"method": "POST", "url": "/api/vendors/onboarding/bank", "body": {"accountHolderName": "Audit Vendor", "bankName": "Audit Bank", "accountNumber": "[REDACTED]", "confirmAccount": "000000000000", "ifscCode": "TEST0000000", "accountType": "Current"}, "authenticated": true}, {"method": "POST", "url": "/api/vendors/onboarding/submit", "body": {}, "authenticated": true}, {"method": "PATCH", "url": "/api/admin/vendors/6b35dbc06ffe8747c2915324/approve", "body": {}, "authenticated": true}] |
| expected | Registration 201, details persist, submitted application approved |
| actual | {"ok": true, "statuses": [201, 200, 200, 200, 200], "kycDocuments": "NOT TESTED: Cloudinary sandbox not configured", "otp": "[REDACTED]"} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/vendors/register", "body": {"fullName": "Workflow Vendor", "email": "workflowvendor@audit.invalid", "mobile": "9000000007", "password": "[REDACTED]"}, "authenticated": false}, "status": 201, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "message": "Vendor registered successfully", "vendorId": "6b35dbc06ffe8747c2915324"}, "ms": 160.39}, {"request": {"method": "POST", "url": "/api/vendors/login", "body": {"email": "workflowvendor@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "token": "[REDACTED]", "data": {"id": "6b35dbc06ffe8747c2915324", "fullName": "Workflow Vendor", "email": "workflowvendor@audit.invalid", "onboardingStatus": "CONTACT_VERIFICATION_PENDING", "vendorStatus": "INACTIVE"}}, "ms": 146.51}, {"request": {"method": "POST", "url": "/api/vendors/onboarding/business", "body": {"storeName": "Workflow Shop", "businessType": "Partnership", "address": {"addressLine1": "Synthetic address", "city": "Pune", "state": "MH", "pincode": "411001"}}, "authenticated": true}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "message": "Business details saved"}, "ms": 14.37}, {"request": {"method": "POST", "url": "/api/vendors/onboarding/bank", "body": {"accountHolderName": "Audit Vendor", "bankName": "Audit Bank", "accountNumber": "[REDACTED]", "confirmAccount": " … (full evidence linked) |
| source | backend/controllers/vendorOnboardingController.js |
| recommended_fix | None |

## SOCKET-AUTH

| Field | Value |
| --- | --- |
| application | backend |
| module | SOCKET |
| feature | Socket connection requires authentication |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Anonymous socket rejected |
| actual | {"ok": false, "anonymousConnectionAccepted": true} |
| status | FAIL |
| severity | High |
| evidence | [] |
| source | backend/server.js:26 |
| recommended_fix | Authenticate connections and derive room membership from the authorized server-side identity; test expiry, suspension and reconnect. |

## SECURITY-RATE-LIMIT

| Field | Value |
| --- | --- |
| application | backend |
| module | SECURITY |
| feature | Invalid credential requests are throttled |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/auth/login", "body": {"email": "customer@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, {"method": "POST", "url": "/api/auth/login", "body": {"email": "customer@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, {"method": "POST", "url": "/api/auth/login", "body": {"email": "customer@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, {"method": "POST", "url": "/api/auth/login", "body": {"email": "customer@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, {"method": "POST", "url": "/api/auth/login", "body": {"email": "customer@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, {"method": "POST", "url": "/api/auth/login", "body": {"email": "customer@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, {"method": "POST", "url": "/api/auth/login", "body": {"email": "customer@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, {"method": "POST", "url": "/api/auth/login", "body": {"email": "customer@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, {"method": "POST", "url": "/api/auth/login", "body": {"email": "customer@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, {"method": "POST", "url": "/api/auth/login", "body": {"email": "customer@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, {"method": "POST", "url": "/api/auth/login", "body": {"email": "customer@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, {"method": "POST", "url": "/api/auth/login", "bo … (full evidence linked) |
| expected | Rate limit returns 429 during finite 30-request burst |
| actual | {"ok": false, "requests": 30, "statuses": [401, 401, 401, 401, 401, 401, 401, 401, 401, 401, 401, 401, 401, 401, 401, 401, 401, 401, 401, 401, 401, 401, 401, 401, 401, 401, 401, 401, 401, 401]} |
| status | FAIL |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/auth/login", "body": {"email": "customer@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Invalid email or password"}, "ms": 151.32}, {"request": {"method": "POST", "url": "/api/auth/login", "body": {"email": "customer@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Invalid email or password"}, "ms": 146.75}, {"request": {"method": "POST", "url": "/api/auth/login", "body": {"email": "customer@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Invalid email or password"}, "ms": 146.31}, {"request": {"method": "POST", "url": "/api/auth/login", "body": {"email": "customer@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Invalid email or password"}, "ms": 144.83}, {"request": {"method": "POST", "url": "/api/auth/login", "body": {"email": "customer@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": fa … (full evidence linked) |
| source | backend/app.js:19 |
| recommended_fix | Add bounded per-account/IP authentication and challenge-attempt limits with safe lockout/recovery behavior. |

## SECURITY-INPUT-TYPES

| Field | Value |
| --- | --- |
| application | backend |
| module | SECURITY |
| feature | Object email input rejected as invalid |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/auth/login", "body": {"email": {"$ne": null}, "password": "[REDACTED]"}, "authenticated": false}] |
| expected | 400 validation response, never server error |
| actual | {"ok": true, "status": 400} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/auth/login", "body": {"email": {"$ne": null}, "password": "[REDACTED]"}, "authenticated": false}, "status": 400, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Valid email and password are required"}, "ms": 3.42}] |
| source | backend/utils/sanitize.js |
| recommended_fix | None |

## AUTH-RESET

| Field | Value |
| --- | --- |
| application | backend |
| module | AUTH |
| feature | Password reset with fixture challenge; old password stops working |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [{"method": "POST", "url": "/api/auth/reset-password", "body": {"email": "other@audit.invalid", "otp": "[REDACTED]", "newPassword": "[REDACTED]"}, "authenticated": false}, {"method": "POST", "url": "/api/auth/login", "body": {"email": "other@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, {"method": "POST", "url": "/api/auth/login", "body": {"email": "other@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}] |
| expected | Reset succeeds; old login denied; new login succeeds |
| actual | {"ok": true, "reset": 200, "old": 401, "fresh": 200, "delivery": "NOT TESTED: fixture challenge inserted directly"} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/auth/reset-password", "body": {"email": "other@audit.invalid", "otp": "[REDACTED]", "newPassword": "[REDACTED]"}, "authenticated": false}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "message": "Password reset successfully"}, "ms": 230.5}, {"request": {"method": "POST", "url": "/api/auth/login", "body": {"email": "other@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, "status": 401, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": false, "message": "Invalid email or password"}, "ms": 157.89}, {"request": {"method": "POST", "url": "/api/auth/login", "body": {"email": "other@audit.invalid", "password": "[REDACTED]"}, "authenticated": false}, "status": 200, "headers": {"cors": "*", "content-type": "application/json; charset=utf-8"}, "response": {"success": true, "token": "[REDACTED]", "user": {"id": "6b35dbae5f6c41429380cc93", "name": "Other Customer", "email": "other@audit.invalid", "phone": "9000000002", "status": "active"}}, "ms": 151.05}] |
| source | backend/controllers/authController.js |
| recommended_fix | None |

## BROWSER-LOGIN-chromium-frontend

| Field | Value |
| --- | --- |
| application | frontend |
| module | BROWSER |
| feature | Browser login in chromium |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Login reaches authenticated page and stores session |
| actual | {"ok": true, "authenticated": true, "url": "http://127.0.0.1:5173/profile"} |
| status | PASS |
| severity | High |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-frontend-_

| Field | Value |
| --- | --- |
| application | frontend |
| module | UI |
| feature | Route render and local resources / |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "frontend", "path": "/", "finalURL": "http://127.0.0.1:5173/", "width": 1440, "bodyCharacters": 2601, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 3310.2082999999984, "screenshot": "evidence/screenshots/chromium-frontend-_-1440.png", "externalRequestsBlocked": 7} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-frontend-_products

| Field | Value |
| --- | --- |
| application | frontend |
| module | UI |
| feature | Route render and local resources /products |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "frontend", "path": "/products", "finalURL": "http://127.0.0.1:5173/products", "width": 1440, "bodyCharacters": 1238, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 1170.0035999999964, "screenshot": "evidence/screenshots/chromium-frontend-_products-1440.png", "externalRequestsBlocked": 8} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-frontend-_nearby_shops

| Field | Value |
| --- | --- |
| application | frontend |
| module | UI |
| feature | Route render and local resources /nearby-shops |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "frontend", "path": "/nearby-shops", "finalURL": "http://127.0.0.1:5173/nearby-shops", "width": 1440, "bodyCharacters": 1879, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 1488.3677000000025, "screenshot": "evidence/screenshots/chromium-frontend-_nearby_shops-1440.png", "externalRequestsBlocked": 27} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-frontend-_shop_details

| Field | Value |
| --- | --- |
| application | frontend |
| module | UI |
| feature | Route render and local resources /shop-details |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "frontend", "path": "/shop-details", "finalURL": "http://127.0.0.1:5173/shop-details", "width": 1440, "bodyCharacters": 34, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 914.2724000000162, "screenshot": "evidence/screenshots/chromium-frontend-_shop_details-1440.png", "externalRequestsBlocked": 28} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-frontend-_profile

| Field | Value |
| --- | --- |
| application | frontend |
| module | UI |
| feature | Route render and local resources /profile |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "frontend", "path": "/profile", "finalURL": "http://127.0.0.1:5173/profile", "width": 1440, "bodyCharacters": 537, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 909.402700000006, "screenshot": "evidence/screenshots/chromium-frontend-_profile-1440.png", "externalRequestsBlocked": 29} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-frontend-_register

| Field | Value |
| --- | --- |
| application | frontend |
| module | UI |
| feature | Route render and local resources /register |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "frontend", "path": "/register", "finalURL": "http://127.0.0.1:5173/register", "width": 1440, "bodyCharacters": 181, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 897.776199999993, "screenshot": "evidence/screenshots/chromium-frontend-_register-1440.png", "externalRequestsBlocked": 30} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-frontend-_forgot_password

| Field | Value |
| --- | --- |
| application | frontend |
| module | UI |
| feature | Route render and local resources /forgot-password |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "frontend", "path": "/forgot-password", "finalURL": "http://127.0.0.1:5173/forgot-password", "width": 1440, "bodyCharacters": 113, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 857.0188999999955, "screenshot": "evidence/screenshots/chromium-frontend-_forgot_password-1440.png", "externalRequestsBlocked": 31} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-frontend-_offers

| Field | Value |
| --- | --- |
| application | frontend |
| module | UI |
| feature | Route render and local resources /offers |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "frontend", "path": "/offers", "finalURL": "http://127.0.0.1:5173/offers", "width": 1440, "bodyCharacters": 1185, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 964.1305000000284, "screenshot": "evidence/screenshots/chromium-frontend-_offers-1440.png", "externalRequestsBlocked": 32} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-frontend-_cart

| Field | Value |
| --- | --- |
| application | frontend |
| module | UI |
| feature | Route render and local resources /cart |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "frontend", "path": "/cart", "finalURL": "http://127.0.0.1:5173/cart", "width": 1440, "bodyCharacters": 1380, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 1373.8742999999959, "screenshot": "evidence/screenshots/chromium-frontend-_cart-1440.png", "externalRequestsBlocked": 33} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-frontend-_checkout

| Field | Value |
| --- | --- |
| application | frontend |
| module | UI |
| feature | Route render and local resources /checkout |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "frontend", "path": "/checkout", "finalURL": "http://127.0.0.1:5173/nearby-shops", "width": 1440, "bodyCharacters": 1879, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 1329.2253999999957, "screenshot": "evidence/screenshots/chromium-frontend-_checkout-1440.png", "externalRequestsBlocked": 52} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-frontend-_about

| Field | Value |
| --- | --- |
| application | frontend |
| module | UI |
| feature | Route render and local resources /about |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "frontend", "path": "/about", "finalURL": "http://127.0.0.1:5173/about", "width": 1440, "bodyCharacters": 1501, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 1008.6136000000115, "screenshot": "evidence/screenshots/chromium-frontend-_about-1440.png", "externalRequestsBlocked": 53} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-frontend-_contact

| Field | Value |
| --- | --- |
| application | frontend |
| module | UI |
| feature | Route render and local resources /contact |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "frontend", "path": "/contact", "finalURL": "http://127.0.0.1:5173/contact", "width": 1440, "bodyCharacters": 1103, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 899.9137000000046, "screenshot": "evidence/screenshots/chromium-frontend-_contact-1440.png", "externalRequestsBlocked": 54} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-frontend-_delivery_info

| Field | Value |
| --- | --- |
| application | frontend |
| module | UI |
| feature | Route render and local resources /delivery-info |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "frontend", "path": "/delivery-info", "finalURL": "http://127.0.0.1:5173/delivery-info", "width": 1440, "bodyCharacters": 1410, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 935.0097999999998, "screenshot": "evidence/screenshots/chromium-frontend-_delivery_info-1440.png", "externalRequestsBlocked": 55} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-frontend-_returns

| Field | Value |
| --- | --- |
| application | frontend |
| module | UI |
| feature | Route render and local resources /returns |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "frontend", "path": "/returns", "finalURL": "http://127.0.0.1:5173/returns", "width": 1440, "bodyCharacters": 1395, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 957.9336000000185, "screenshot": "evidence/screenshots/chromium-frontend-_returns-1440.png", "externalRequestsBlocked": 56} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-frontend-_faqs

| Field | Value |
| --- | --- |
| application | frontend |
| module | UI |
| feature | Route render and local resources /faqs |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "frontend", "path": "/faqs", "finalURL": "http://127.0.0.1:5173/faqs", "width": 1440, "bodyCharacters": 1247, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 918.8554000000004, "screenshot": "evidence/screenshots/chromium-frontend-_faqs-1440.png", "externalRequestsBlocked": 57} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-frontend-_terms

| Field | Value |
| --- | --- |
| application | frontend |
| module | UI |
| feature | Route render and local resources /terms |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "frontend", "path": "/terms", "finalURL": "http://127.0.0.1:5173/terms", "width": 1440, "bodyCharacters": 1445, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 902.3268000000098, "screenshot": "evidence/screenshots/chromium-frontend-_terms-1440.png", "externalRequestsBlocked": 58} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-frontend-_privacy

| Field | Value |
| --- | --- |
| application | frontend |
| module | UI |
| feature | Route render and local resources /privacy |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "frontend", "path": "/privacy", "finalURL": "http://127.0.0.1:5173/privacy", "width": 1440, "bodyCharacters": 1423, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 918.2139000000025, "screenshot": "evidence/screenshots/chromium-frontend-_privacy-1440.png", "externalRequestsBlocked": 59} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-chromium-frontend-360

| Field | Value |
| --- | --- |
| application | frontend |
| module | UI |
| feature | Responsive viewport 360px in chromium |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "chromium", "app": "frontend", "width": 360, "viewport": 360, "documentWidth": 360, "localBrokenImages": [], "unnamedButtons": 0, "unlabelledInputs": 2, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/chromium-frontend-360.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-chromium-frontend-390

| Field | Value |
| --- | --- |
| application | frontend |
| module | UI |
| feature | Responsive viewport 390px in chromium |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "chromium", "app": "frontend", "width": 390, "viewport": 390, "documentWidth": 390, "localBrokenImages": [], "unnamedButtons": 0, "unlabelledInputs": 2, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/chromium-frontend-390.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-chromium-frontend-768

| Field | Value |
| --- | --- |
| application | frontend |
| module | UI |
| feature | Responsive viewport 768px in chromium |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "chromium", "app": "frontend", "width": 768, "viewport": 768, "documentWidth": 768, "localBrokenImages": [], "unnamedButtons": 0, "unlabelledInputs": 2, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/chromium-frontend-768.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-chromium-frontend-1024

| Field | Value |
| --- | --- |
| application | frontend |
| module | UI |
| feature | Responsive viewport 1024px in chromium |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "chromium", "app": "frontend", "width": 1024, "viewport": 1024, "documentWidth": 1024, "localBrokenImages": [], "unnamedButtons": 0, "unlabelledInputs": 2, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/chromium-frontend-1024.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-chromium-frontend-1440

| Field | Value |
| --- | --- |
| application | frontend |
| module | UI |
| feature | Responsive viewport 1440px in chromium |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "chromium", "app": "frontend", "width": 1440, "viewport": 1440, "documentWidth": 1440, "localBrokenImages": [], "unnamedButtons": 0, "unlabelledInputs": 2, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/chromium-frontend-1440.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-chromium-frontend-1920

| Field | Value |
| --- | --- |
| application | frontend |
| module | UI |
| feature | Responsive viewport 1920px in chromium |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "chromium", "app": "frontend", "width": 1920, "viewport": 1920, "documentWidth": 1920, "localBrokenImages": [], "unnamedButtons": 0, "unlabelledInputs": 2, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/chromium-frontend-1920.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## UI-REFRESH-chromium-frontend

| Field | Value |
| --- | --- |
| application | frontend |
| module | UI |
| feature | Authenticated dashboard refresh retains session |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Session and rendered dashboard survive refresh |
| actual | {"ok": true, "url": "http://127.0.0.1:5173/"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## BROWSER-LOGIN-chromium-admin

| Field | Value |
| --- | --- |
| application | admin |
| module | BROWSER |
| feature | Browser login in chromium |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Login reaches authenticated page and stores session |
| actual | {"ok": true, "authenticated": true, "url": "http://127.0.0.1:5174/admin/dashboard"} |
| status | PASS |
| severity | High |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-admin-_admin

| Field | Value |
| --- | --- |
| application | admin |
| module | UI |
| feature | Route render and local resources /admin |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": false, "browser": "chromium", "app": "admin", "path": "/admin", "finalURL": "http://127.0.0.1:5174/admin", "width": 1440, "bodyCharacters": 99, "uncaughtErrors": [], "localHTTPErrors": [{"url": "http://127.0.0.1:5174/admin", "status": 404}], "navigationMs": 701.3593999999866, "screenshot": "evidence/screenshots/chromium-admin-_admin-1440.png", "externalRequestsBlocked": 0} |
| status | FAIL |
| severity | Medium |
| evidence | [] |
| source | admin/vite.config.js:7 |
| recommended_fix | Add the appropriate base-path redirect in development/hosting configuration and verify deep links after deployment configuration review. |

## UI-ROUTE-chromium-admin-_

| Field | Value |
| --- | --- |
| application | admin |
| module | UI |
| feature | Route render and local resources / |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "admin", "path": "/", "finalURL": "http://127.0.0.1:5174/admin/dashboard", "width": 1440, "bodyCharacters": 2212, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 968.4494000000122, "screenshot": "evidence/screenshots/chromium-admin-_-1440.png", "externalRequestsBlocked": 0} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-admin-_admin_dashboard

| Field | Value |
| --- | --- |
| application | admin |
| module | UI |
| feature | Route render and local resources /admin/dashboard |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "admin", "path": "/admin/dashboard", "finalURL": "http://127.0.0.1:5174/admin/dashboard", "width": 1440, "bodyCharacters": 2212, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 1009.6820000000007, "screenshot": "evidence/screenshots/chromium-admin-_admin_dashboard-1440.png", "externalRequestsBlocked": 0} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-admin-_admin_products

| Field | Value |
| --- | --- |
| application | admin |
| module | UI |
| feature | Route render and local resources /admin/products |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": false, "browser": "chromium", "app": "admin", "path": "/admin/products", "finalURL": "http://127.0.0.1:5174/admin/products", "width": 1440, "bodyCharacters": 843, "uncaughtErrors": [], "localHTTPErrors": [{"url": "http://127.0.0.1:5174/favicon.svg", "status": 404}, {"url": "http://127.0.0.1:5174/favicon.svg", "status": 404}], "navigationMs": 957.3741999999911, "screenshot": "evidence/screenshots/chromium-admin-_admin_products-1440.png", "externalRequestsBlocked": 0, "test_setup_issue": "Invalid audit fixture image path; original failure retained in runtime-results.json"} |
| status | BLOCKED |
| severity | Medium |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | Initial audit fixture used root-relative image under a panel base. See fixture-correction.json and supplemental UI retests. Not an application defect. |

## UI-ROUTE-chromium-admin-_admin_orders

| Field | Value |
| --- | --- |
| application | admin |
| module | UI |
| feature | Route render and local resources /admin/orders |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "admin", "path": "/admin/orders", "finalURL": "http://127.0.0.1:5174/admin/orders", "width": 1440, "bodyCharacters": 1223, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 950.5638000000035, "screenshot": "evidence/screenshots/chromium-admin-_admin_orders-1440.png", "externalRequestsBlocked": 0} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-admin-_admin_users

| Field | Value |
| --- | --- |
| application | admin |
| module | UI |
| feature | Route render and local resources /admin/users |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "admin", "path": "/admin/users", "finalURL": "http://127.0.0.1:5174/admin/users", "width": 1440, "bodyCharacters": 513, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 971.5758999999962, "screenshot": "evidence/screenshots/chromium-admin-_admin_users-1440.png", "externalRequestsBlocked": 0} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-admin-_admin_shops

| Field | Value |
| --- | --- |
| application | admin |
| module | UI |
| feature | Route render and local resources /admin/shops |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "admin", "path": "/admin/shops", "finalURL": "http://127.0.0.1:5174/admin/shops", "width": 1440, "bodyCharacters": 1032, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 1023.1352999999945, "screenshot": "evidence/screenshots/chromium-admin-_admin_shops-1440.png", "externalRequestsBlocked": 0} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-admin-_admin_right_sidebar_news

| Field | Value |
| --- | --- |
| application | admin |
| module | UI |
| feature | Route render and local resources /admin/right-sidebar-news |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": false, "browser": "chromium", "app": "admin", "path": "/admin/right-sidebar-news", "finalURL": "http://127.0.0.1:5174/admin/right-sidebar-news", "width": 1440, "bodyCharacters": 1413, "uncaughtErrors": [], "localHTTPErrors": [{"url": "http://127.0.0.1:5174/favicon.svg", "status": 404}], "navigationMs": 1023.8485999999975, "screenshot": "evidence/screenshots/chromium-admin-_admin_right_sidebar_news-1440.png", "externalRequestsBlocked": 6, "test_setup_issue": "Invalid audit fixture image path; original failure retained in runtime-results.json"} |
| status | BLOCKED |
| severity | Medium |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | Initial audit fixture used root-relative image under a panel base. See fixture-correction.json and supplemental UI retests. Not an application defect. |

## UI-ROUTE-chromium-admin-_admin_cities

| Field | Value |
| --- | --- |
| application | admin |
| module | UI |
| feature | Route render and local resources /admin/cities |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "admin", "path": "/admin/cities", "finalURL": "http://127.0.0.1:5174/admin/cities", "width": 1440, "bodyCharacters": 615, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 939.3856000000087, "screenshot": "evidence/screenshots/chromium-admin-_admin_cities-1440.png", "externalRequestsBlocked": 6} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-admin-_admin_verification

| Field | Value |
| --- | --- |
| application | admin |
| module | UI |
| feature | Route render and local resources /admin/verification |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "admin", "path": "/admin/verification", "finalURL": "http://127.0.0.1:5174/admin/verification", "width": 1440, "bodyCharacters": 574, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 955.065499999997, "screenshot": "evidence/screenshots/chromium-admin-_admin_verification-1440.png", "externalRequestsBlocked": 6} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-admin-_admin_approval

| Field | Value |
| --- | --- |
| application | admin |
| module | UI |
| feature | Route render and local resources /admin/approval |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "admin", "path": "/admin/approval", "finalURL": "http://127.0.0.1:5174/admin/approval", "width": 1440, "bodyCharacters": 573, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 986.2865999999922, "screenshot": "evidence/screenshots/chromium-admin-_admin_approval-1440.png", "externalRequestsBlocked": 6} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-admin-_admin_returns

| Field | Value |
| --- | --- |
| application | admin |
| module | UI |
| feature | Route render and local resources /admin/returns |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "admin", "path": "/admin/returns", "finalURL": "http://127.0.0.1:5174/admin/returns", "width": 1440, "bodyCharacters": 480, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 1016.5129000000015, "screenshot": "evidence/screenshots/chromium-admin-_admin_returns-1440.png", "externalRequestsBlocked": 6} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-admin-_admin_payments

| Field | Value |
| --- | --- |
| application | admin |
| module | UI |
| feature | Route render and local resources /admin/payments |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "admin", "path": "/admin/payments", "finalURL": "http://127.0.0.1:5174/admin/payments", "width": 1440, "bodyCharacters": 1713, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 1131.6352999999945, "screenshot": "evidence/screenshots/chromium-admin-_admin_payments-1440.png", "externalRequestsBlocked": 6} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-admin-_admin_support

| Field | Value |
| --- | --- |
| application | admin |
| module | UI |
| feature | Route render and local resources /admin/support |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "admin", "path": "/admin/support", "finalURL": "http://127.0.0.1:5174/admin/support", "width": 1440, "bodyCharacters": 1601, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 1002.9127000000153, "screenshot": "evidence/screenshots/chromium-admin-_admin_support-1440.png", "externalRequestsBlocked": 6} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-admin-_admin_settings

| Field | Value |
| --- | --- |
| application | admin |
| module | UI |
| feature | Route render and local resources /admin/settings |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "admin", "path": "/admin/settings", "finalURL": "http://127.0.0.1:5174/admin/settings", "width": 1440, "bodyCharacters": 474, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 953.6086000000068, "screenshot": "evidence/screenshots/chromium-admin-_admin_settings-1440.png", "externalRequestsBlocked": 6} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-chromium-admin-360

| Field | Value |
| --- | --- |
| application | admin |
| module | UI |
| feature | Responsive viewport 360px in chromium |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "chromium", "app": "admin", "width": 360, "viewport": 360, "documentWidth": 360, "localBrokenImages": [], "unnamedButtons": 0, "unlabelledInputs": 1, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/chromium-admin-360.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-chromium-admin-390

| Field | Value |
| --- | --- |
| application | admin |
| module | UI |
| feature | Responsive viewport 390px in chromium |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "chromium", "app": "admin", "width": 390, "viewport": 390, "documentWidth": 390, "localBrokenImages": [], "unnamedButtons": 0, "unlabelledInputs": 1, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/chromium-admin-390.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-chromium-admin-768

| Field | Value |
| --- | --- |
| application | admin |
| module | UI |
| feature | Responsive viewport 768px in chromium |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "chromium", "app": "admin", "width": 768, "viewport": 768, "documentWidth": 768, "localBrokenImages": [], "unnamedButtons": 0, "unlabelledInputs": 1, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/chromium-admin-768.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-chromium-admin-1024

| Field | Value |
| --- | --- |
| application | admin |
| module | UI |
| feature | Responsive viewport 1024px in chromium |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "chromium", "app": "admin", "width": 1024, "viewport": 1024, "documentWidth": 1024, "localBrokenImages": [], "unnamedButtons": 0, "unlabelledInputs": 1, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/chromium-admin-1024.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-chromium-admin-1440

| Field | Value |
| --- | --- |
| application | admin |
| module | UI |
| feature | Responsive viewport 1440px in chromium |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "chromium", "app": "admin", "width": 1440, "viewport": 1440, "documentWidth": 1440, "localBrokenImages": [], "unnamedButtons": 0, "unlabelledInputs": 1, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/chromium-admin-1440.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-chromium-admin-1920

| Field | Value |
| --- | --- |
| application | admin |
| module | UI |
| feature | Responsive viewport 1920px in chromium |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "chromium", "app": "admin", "width": 1920, "viewport": 1920, "documentWidth": 1920, "localBrokenImages": [], "unnamedButtons": 0, "unlabelledInputs": 1, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/chromium-admin-1920.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | None |

## UI-REFRESH-chromium-admin

| Field | Value |
| --- | --- |
| application | admin |
| module | UI |
| feature | Authenticated dashboard refresh retains session |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Session and rendered dashboard survive refresh |
| actual | {"ok": true, "url": "http://127.0.0.1:5174/admin/dashboard"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | None |

## BROWSER-LOGIN-chromium-vendor

| Field | Value |
| --- | --- |
| application | vendor |
| module | BROWSER |
| feature | Browser login in chromium |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Login reaches authenticated page and stores session |
| actual | {"ok": true, "authenticated": true, "url": "http://127.0.0.1:5175/vendor/dashboard"} |
| status | PASS |
| severity | High |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-vendor-_vendor_forgot_password

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Route render and local resources /vendor/forgot-password |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": false, "browser": "chromium", "app": "vendor", "path": "/vendor/forgot-password", "finalURL": "http://127.0.0.1:5175/vendor/dashboard", "width": 1440, "bodyCharacters": 1684, "uncaughtErrors": [], "localHTTPErrors": [{"url": "http://127.0.0.1:5175/favicon.svg", "status": 404}], "navigationMs": 1055.6793999999936, "screenshot": "evidence/screenshots/chromium-vendor-_vendor_forgot_password-1440.png", "externalRequestsBlocked": 0, "test_setup_issue": "Invalid audit fixture image path; original failure retained in runtime-results.json"} |
| status | BLOCKED |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | Initial audit fixture used root-relative image under a panel base. See fixture-correction.json and supplemental UI retests. Not an application defect. |

## UI-ROUTE-chromium-vendor-_vendor_reset_password

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Route render and local resources /vendor/reset-password |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": false, "browser": "chromium", "app": "vendor", "path": "/vendor/reset-password", "finalURL": "http://127.0.0.1:5175/vendor/dashboard", "width": 1440, "bodyCharacters": 1684, "uncaughtErrors": [], "localHTTPErrors": [{"url": "http://127.0.0.1:5175/favicon.svg", "status": 404}], "navigationMs": 1012.0483999999997, "screenshot": "evidence/screenshots/chromium-vendor-_vendor_reset_password-1440.png", "externalRequestsBlocked": 0, "test_setup_issue": "Invalid audit fixture image path; original failure retained in runtime-results.json"} |
| status | BLOCKED |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | Initial audit fixture used root-relative image under a panel base. See fixture-correction.json and supplemental UI retests. Not an application defect. |

## UI-ROUTE-chromium-vendor-_vendor_register

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Route render and local resources /vendor/register |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": false, "browser": "chromium", "app": "vendor", "path": "/vendor/register", "finalURL": "http://127.0.0.1:5175/vendor/dashboard", "width": 1440, "bodyCharacters": 1684, "uncaughtErrors": [], "localHTTPErrors": [{"url": "http://127.0.0.1:5175/favicon.svg", "status": 404}], "navigationMs": 1055.303500000009, "screenshot": "evidence/screenshots/chromium-vendor-_vendor_register-1440.png", "externalRequestsBlocked": 0, "test_setup_issue": "Invalid audit fixture image path; original failure retained in runtime-results.json"} |
| status | BLOCKED |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | Initial audit fixture used root-relative image under a panel base. See fixture-correction.json and supplemental UI retests. Not an application defect. |

## UI-ROUTE-chromium-vendor-_vendor_kyc

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Route render and local resources /vendor/kyc |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "vendor", "path": "/vendor/kyc", "finalURL": "http://127.0.0.1:5175/vendor/kyc", "width": 1440, "bodyCharacters": 307, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 964.6338999999862, "screenshot": "evidence/screenshots/chromium-vendor-_vendor_kyc-1440.png", "externalRequestsBlocked": 0} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-vendor-_

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Route render and local resources / |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": false, "browser": "chromium", "app": "vendor", "path": "/", "finalURL": "http://127.0.0.1:5175/vendor/dashboard", "width": 1440, "bodyCharacters": 1684, "uncaughtErrors": [], "localHTTPErrors": [{"url": "http://127.0.0.1:5175/favicon.svg", "status": 404}], "navigationMs": 963.3564999999944, "screenshot": "evidence/screenshots/chromium-vendor-_-1440.png", "externalRequestsBlocked": 0, "test_setup_issue": "Invalid audit fixture image path; original failure retained in runtime-results.json"} |
| status | BLOCKED |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | Initial audit fixture used root-relative image under a panel base. See fixture-correction.json and supplemental UI retests. Not an application defect. |

## UI-ROUTE-chromium-vendor-_vendor_dashboard

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Route render and local resources /vendor/dashboard |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": false, "browser": "chromium", "app": "vendor", "path": "/vendor/dashboard", "finalURL": "http://127.0.0.1:5175/vendor/dashboard", "width": 1440, "bodyCharacters": 1684, "uncaughtErrors": [], "localHTTPErrors": [{"url": "http://127.0.0.1:5175/favicon.svg", "status": 404}], "navigationMs": 1011.0780000000086, "screenshot": "evidence/screenshots/chromium-vendor-_vendor_dashboard-1440.png", "externalRequestsBlocked": 0, "test_setup_issue": "Invalid audit fixture image path; original failure retained in runtime-results.json"} |
| status | BLOCKED |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | Initial audit fixture used root-relative image under a panel base. See fixture-correction.json and supplemental UI retests. Not an application defect. |

## UI-ROUTE-chromium-vendor-_vendor_orders

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Route render and local resources /vendor/orders |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "vendor", "path": "/vendor/orders", "finalURL": "http://127.0.0.1:5175/vendor/orders", "width": 1440, "bodyCharacters": 538, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 975.5767000000051, "screenshot": "evidence/screenshots/chromium-vendor-_vendor_orders-1440.png", "externalRequestsBlocked": 0} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-vendor-_vendor_products

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Route render and local resources /vendor/products |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": false, "browser": "chromium", "app": "vendor", "path": "/vendor/products", "finalURL": "http://127.0.0.1:5175/vendor/products", "width": 1440, "bodyCharacters": 474, "uncaughtErrors": [], "localHTTPErrors": [{"url": "http://127.0.0.1:5175/favicon.svg", "status": 404}, {"url": "http://127.0.0.1:5175/favicon.svg", "status": 404}], "navigationMs": 988.9241999999795, "screenshot": "evidence/screenshots/chromium-vendor-_vendor_products-1440.png", "externalRequestsBlocked": 0, "test_setup_issue": "Invalid audit fixture image path; original failure retained in runtime-results.json"} |
| status | BLOCKED |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | Initial audit fixture used root-relative image under a panel base. See fixture-correction.json and supplemental UI retests. Not an application defect. |

## UI-ROUTE-chromium-vendor-_vendor_products_add

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Route render and local resources /vendor/products/add |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "vendor", "path": "/vendor/products/add", "finalURL": "http://127.0.0.1:5175/vendor/products/add", "width": 1440, "bodyCharacters": 622, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 940.0064999999886, "screenshot": "evidence/screenshots/chromium-vendor-_vendor_products_add-1440.png", "externalRequestsBlocked": 0} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-vendor-_vendor_inventory

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Route render and local resources /vendor/inventory |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": false, "browser": "chromium", "app": "vendor", "path": "/vendor/inventory", "finalURL": "http://127.0.0.1:5175/vendor/inventory", "width": 1440, "bodyCharacters": 884, "uncaughtErrors": [], "localHTTPErrors": [{"url": "http://127.0.0.1:5175/favicon.svg", "status": 404}], "navigationMs": 970.4890000000014, "screenshot": "evidence/screenshots/chromium-vendor-_vendor_inventory-1440.png", "externalRequestsBlocked": 0, "test_setup_issue": "Invalid audit fixture image path; original failure retained in runtime-results.json"} |
| status | BLOCKED |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | Initial audit fixture used root-relative image under a panel base. See fixture-correction.json and supplemental UI retests. Not an application defect. |

## UI-ROUTE-chromium-vendor-_vendor_shop

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Route render and local resources /vendor/shop |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "vendor", "path": "/vendor/shop", "finalURL": "http://127.0.0.1:5175/vendor/shop", "width": 1440, "bodyCharacters": 657, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 971.4151000000129, "screenshot": "evidence/screenshots/chromium-vendor-_vendor_shop-1440.png", "externalRequestsBlocked": 0} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-vendor-_vendor_offers

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Route render and local resources /vendor/offers |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "vendor", "path": "/vendor/offers", "finalURL": "http://127.0.0.1:5175/vendor/offers", "width": 1440, "bodyCharacters": 707, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 1002.8029999999853, "screenshot": "evidence/screenshots/chromium-vendor-_vendor_offers-1440.png", "externalRequestsBlocked": 0} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-vendor-_vendor_promotions

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Route render and local resources /vendor/promotions |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "vendor", "path": "/vendor/promotions", "finalURL": "http://127.0.0.1:5175/vendor/offers", "width": 1440, "bodyCharacters": 707, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 935.9468000000052, "screenshot": "evidence/screenshots/chromium-vendor-_vendor_promotions-1440.png", "externalRequestsBlocked": 0} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-vendor-_vendor_settlements

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Route render and local resources /vendor/settlements |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "vendor", "path": "/vendor/settlements", "finalURL": "http://127.0.0.1:5175/vendor/settlements", "width": 1440, "bodyCharacters": 694, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 981.3765999999887, "screenshot": "evidence/screenshots/chromium-vendor-_vendor_settlements-1440.png", "externalRequestsBlocked": 0} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-vendor-_vendor_returns

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Route render and local resources /vendor/returns |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "vendor", "path": "/vendor/returns", "finalURL": "http://127.0.0.1:5175/vendor/returns", "width": 1440, "bodyCharacters": 566, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 1331.60070000001, "screenshot": "evidence/screenshots/chromium-vendor-_vendor_returns-1440.png", "externalRequestsBlocked": 0} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-vendor-_vendor_reviews

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Route render and local resources /vendor/reviews |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": false, "browser": "chromium", "app": "vendor", "path": "/vendor/reviews", "finalURL": "http://127.0.0.1:5175/vendor/reviews", "width": 1440, "bodyCharacters": 988, "uncaughtErrors": [], "localHTTPErrors": [{"url": "http://127.0.0.1:5175/favicon.svg", "status": 404}], "navigationMs": 1161.844299999997, "screenshot": "evidence/screenshots/chromium-vendor-_vendor_reviews-1440.png", "externalRequestsBlocked": 0, "test_setup_issue": "Invalid audit fixture image path; original failure retained in runtime-results.json"} |
| status | BLOCKED |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | Initial audit fixture used root-relative image under a panel base. See fixture-correction.json and supplemental UI retests. Not an application defect. |

## UI-ROUTE-chromium-vendor-_vendor_reports

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Route render and local resources /vendor/reports |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "vendor", "path": "/vendor/reports", "finalURL": "http://127.0.0.1:5175/vendor/reports", "width": 1440, "bodyCharacters": 1743, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 1081.1076000000176, "screenshot": "evidence/screenshots/chromium-vendor-_vendor_reports-1440.png", "externalRequestsBlocked": 0} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-vendor-_vendor_analytics

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Route render and local resources /vendor/analytics |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "vendor", "path": "/vendor/analytics", "finalURL": "http://127.0.0.1:5175/vendor/analytics", "width": 1440, "bodyCharacters": 1743, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 988.0233000000007, "screenshot": "evidence/screenshots/chromium-vendor-_vendor_analytics-1440.png", "externalRequestsBlocked": 0} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-vendor-_vendor_notifications

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Route render and local resources /vendor/notifications |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "vendor", "path": "/vendor/notifications", "finalURL": "http://127.0.0.1:5175/vendor/notifications", "width": 1440, "bodyCharacters": 1194, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 999.7418999999936, "screenshot": "evidence/screenshots/chromium-vendor-_vendor_notifications-1440.png", "externalRequestsBlocked": 0} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-vendor-_vendor_staff

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Route render and local resources /vendor/staff |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "vendor", "path": "/vendor/staff", "finalURL": "http://127.0.0.1:5175/vendor/staff", "width": 1440, "bodyCharacters": 552, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 992.5344000000041, "screenshot": "evidence/screenshots/chromium-vendor-_vendor_staff-1440.png", "externalRequestsBlocked": 0} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-vendor-_vendor_support

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Route render and local resources /vendor/support |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "vendor", "path": "/vendor/support", "finalURL": "http://127.0.0.1:5175/vendor/support", "width": 1440, "bodyCharacters": 1087, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 1007.5423999999766, "screenshot": "evidence/screenshots/chromium-vendor-_vendor_support-1440.png", "externalRequestsBlocked": 0} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-vendor-_vendor_help

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Route render and local resources /vendor/help |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "vendor", "path": "/vendor/help", "finalURL": "http://127.0.0.1:5175/vendor/help", "width": 1440, "bodyCharacters": 1087, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 950.2571999999927, "screenshot": "evidence/screenshots/chromium-vendor-_vendor_help-1440.png", "externalRequestsBlocked": 0} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-vendor-_vendor_contact_support

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Route render and local resources /vendor/contact-support |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "vendor", "path": "/vendor/contact-support", "finalURL": "http://127.0.0.1:5175/vendor/contact-support", "width": 1440, "bodyCharacters": 1087, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 961.6350000000093, "screenshot": "evidence/screenshots/chromium-vendor-_vendor_contact_support-1440.png", "externalRequestsBlocked": 0} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-vendor-_vendor_settings

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Route render and local resources /vendor/settings |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "vendor", "path": "/vendor/settings", "finalURL": "http://127.0.0.1:5175/vendor/settings", "width": 1440, "bodyCharacters": 449, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 971.7415000000037, "screenshot": "evidence/screenshots/chromium-vendor-_vendor_settings-1440.png", "externalRequestsBlocked": 0} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-chromium-vendor-_vendor_registration_details

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Route render and local resources /vendor/registration-details |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "chromium", "app": "vendor", "path": "/vendor/registration-details", "finalURL": "http://127.0.0.1:5175/vendor/registration-details", "width": 1440, "bodyCharacters": 955, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 986.744800000015, "screenshot": "evidence/screenshots/chromium-vendor-_vendor_registration_details-1440.png", "externalRequestsBlocked": 0} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-chromium-vendor-360

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Responsive viewport 360px in chromium |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": false, "browser": "chromium", "app": "vendor", "width": 360, "viewport": 360, "documentWidth": 360, "localBrokenImages": ["/favicon.svg"], "unnamedButtons": 1, "unlabelledInputs": 1, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/chromium-vendor-360.png", "test_setup_issue": "Invalid audit fixture image path; original failure retained in runtime-results.json"} |
| status | BLOCKED |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | Initial audit fixture used root-relative image under a panel base. See fixture-correction.json and supplemental UI retests. Not an application defect. |

## UI-WIDTH-chromium-vendor-390

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Responsive viewport 390px in chromium |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": false, "browser": "chromium", "app": "vendor", "width": 390, "viewport": 390, "documentWidth": 390, "localBrokenImages": ["/favicon.svg"], "unnamedButtons": 1, "unlabelledInputs": 1, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/chromium-vendor-390.png", "test_setup_issue": "Invalid audit fixture image path; original failure retained in runtime-results.json"} |
| status | BLOCKED |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | Initial audit fixture used root-relative image under a panel base. See fixture-correction.json and supplemental UI retests. Not an application defect. |

## UI-WIDTH-chromium-vendor-768

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Responsive viewport 768px in chromium |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": false, "browser": "chromium", "app": "vendor", "width": 768, "viewport": 768, "documentWidth": 768, "localBrokenImages": ["/favicon.svg"], "unnamedButtons": 1, "unlabelledInputs": 1, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/chromium-vendor-768.png", "test_setup_issue": "Invalid audit fixture image path; original failure retained in runtime-results.json"} |
| status | BLOCKED |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | Initial audit fixture used root-relative image under a panel base. See fixture-correction.json and supplemental UI retests. Not an application defect. |

## UI-WIDTH-chromium-vendor-1024

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Responsive viewport 1024px in chromium |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": false, "browser": "chromium", "app": "vendor", "width": 1024, "viewport": 1024, "documentWidth": 1024, "localBrokenImages": ["/favicon.svg"], "unnamedButtons": 1, "unlabelledInputs": 1, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/chromium-vendor-1024.png", "test_setup_issue": "Invalid audit fixture image path; original failure retained in runtime-results.json"} |
| status | BLOCKED |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | Initial audit fixture used root-relative image under a panel base. See fixture-correction.json and supplemental UI retests. Not an application defect. |

## UI-WIDTH-chromium-vendor-1440

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Responsive viewport 1440px in chromium |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": false, "browser": "chromium", "app": "vendor", "width": 1440, "viewport": 1440, "documentWidth": 1440, "localBrokenImages": ["/favicon.svg"], "unnamedButtons": 1, "unlabelledInputs": 1, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/chromium-vendor-1440.png", "test_setup_issue": "Invalid audit fixture image path; original failure retained in runtime-results.json"} |
| status | BLOCKED |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | Initial audit fixture used root-relative image under a panel base. See fixture-correction.json and supplemental UI retests. Not an application defect. |

## UI-WIDTH-chromium-vendor-1920

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Responsive viewport 1920px in chromium |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": false, "browser": "chromium", "app": "vendor", "width": 1920, "viewport": 1920, "documentWidth": 1920, "localBrokenImages": ["/favicon.svg"], "unnamedButtons": 1, "unlabelledInputs": 1, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/chromium-vendor-1920.png", "test_setup_issue": "Invalid audit fixture image path; original failure retained in runtime-results.json"} |
| status | BLOCKED |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | Initial audit fixture used root-relative image under a panel base. See fixture-correction.json and supplemental UI retests. Not an application defect. |

## UI-REFRESH-chromium-vendor

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Authenticated dashboard refresh retains session |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Session and rendered dashboard survive refresh |
| actual | {"ok": true, "url": "http://127.0.0.1:5175/vendor/dashboard"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | None |

## BROWSER-LOGIN-firefox-frontend

| Field | Value |
| --- | --- |
| application | frontend |
| module | BROWSER |
| feature | Browser login in firefox |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Login reaches authenticated page and stores session |
| actual | {"ok": true, "authenticated": true, "url": "http://127.0.0.1:5173/profile"} |
| status | PASS |
| severity | High |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-firefox-frontend-_

| Field | Value |
| --- | --- |
| application | frontend |
| module | UI |
| feature | Route render and local resources / |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "firefox", "app": "frontend", "path": "/", "finalURL": "http://127.0.0.1:5173/", "width": 1440, "bodyCharacters": 2601, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 1679.978700000036, "screenshot": "evidence/screenshots/firefox-frontend-_-1440.png", "externalRequestsBlocked": 7} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-firefox-frontend-360

| Field | Value |
| --- | --- |
| application | frontend |
| module | UI |
| feature | Responsive viewport 360px in firefox |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "firefox", "app": "frontend", "width": 360, "viewport": 360, "documentWidth": 360, "localBrokenImages": [], "unnamedButtons": 0, "unlabelledInputs": 2, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/firefox-frontend-360.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-firefox-frontend-390

| Field | Value |
| --- | --- |
| application | frontend |
| module | UI |
| feature | Responsive viewport 390px in firefox |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "firefox", "app": "frontend", "width": 390, "viewport": 390, "documentWidth": 390, "localBrokenImages": [], "unnamedButtons": 0, "unlabelledInputs": 2, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/firefox-frontend-390.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-firefox-frontend-768

| Field | Value |
| --- | --- |
| application | frontend |
| module | UI |
| feature | Responsive viewport 768px in firefox |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "firefox", "app": "frontend", "width": 768, "viewport": 768, "documentWidth": 768, "localBrokenImages": [], "unnamedButtons": 0, "unlabelledInputs": 2, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/firefox-frontend-768.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-firefox-frontend-1024

| Field | Value |
| --- | --- |
| application | frontend |
| module | UI |
| feature | Responsive viewport 1024px in firefox |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "firefox", "app": "frontend", "width": 1024, "viewport": 1024, "documentWidth": 1024, "localBrokenImages": [], "unnamedButtons": 0, "unlabelledInputs": 2, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/firefox-frontend-1024.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-firefox-frontend-1440

| Field | Value |
| --- | --- |
| application | frontend |
| module | UI |
| feature | Responsive viewport 1440px in firefox |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "firefox", "app": "frontend", "width": 1440, "viewport": 1440, "documentWidth": 1440, "localBrokenImages": [], "unnamedButtons": 0, "unlabelledInputs": 2, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/firefox-frontend-1440.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-firefox-frontend-1920

| Field | Value |
| --- | --- |
| application | frontend |
| module | UI |
| feature | Responsive viewport 1920px in firefox |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "firefox", "app": "frontend", "width": 1920, "viewport": 1920, "documentWidth": 1920, "localBrokenImages": [], "unnamedButtons": 0, "unlabelledInputs": 2, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/firefox-frontend-1920.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## UI-REFRESH-firefox-frontend

| Field | Value |
| --- | --- |
| application | frontend |
| module | UI |
| feature | Authenticated dashboard refresh retains session |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Session and rendered dashboard survive refresh |
| actual | {"ok": true, "url": "http://127.0.0.1:5173/"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## BROWSER-LOGIN-firefox-admin

| Field | Value |
| --- | --- |
| application | admin |
| module | BROWSER |
| feature | Browser login in firefox |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Login reaches authenticated page and stores session |
| actual | {"ok": true, "authenticated": true, "url": "http://127.0.0.1:5174/admin/dashboard"} |
| status | PASS |
| severity | High |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-firefox-admin-_admin_dashboard

| Field | Value |
| --- | --- |
| application | admin |
| module | UI |
| feature | Route render and local resources /admin/dashboard |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "firefox", "app": "admin", "path": "/admin/dashboard", "finalURL": "http://127.0.0.1:5174/admin/dashboard", "width": 1440, "bodyCharacters": 2201, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 1729.3299000000115, "screenshot": "evidence/screenshots/firefox-admin-_admin_dashboard-1440.png", "externalRequestsBlocked": 0} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-firefox-admin-360

| Field | Value |
| --- | --- |
| application | admin |
| module | UI |
| feature | Responsive viewport 360px in firefox |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "firefox", "app": "admin", "width": 360, "viewport": 360, "documentWidth": 360, "localBrokenImages": [], "unnamedButtons": 0, "unlabelledInputs": 1, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/firefox-admin-360.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-firefox-admin-390

| Field | Value |
| --- | --- |
| application | admin |
| module | UI |
| feature | Responsive viewport 390px in firefox |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "firefox", "app": "admin", "width": 390, "viewport": 390, "documentWidth": 390, "localBrokenImages": [], "unnamedButtons": 0, "unlabelledInputs": 1, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/firefox-admin-390.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-firefox-admin-768

| Field | Value |
| --- | --- |
| application | admin |
| module | UI |
| feature | Responsive viewport 768px in firefox |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "firefox", "app": "admin", "width": 768, "viewport": 768, "documentWidth": 768, "localBrokenImages": [], "unnamedButtons": 0, "unlabelledInputs": 1, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/firefox-admin-768.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-firefox-admin-1024

| Field | Value |
| --- | --- |
| application | admin |
| module | UI |
| feature | Responsive viewport 1024px in firefox |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "firefox", "app": "admin", "width": 1024, "viewport": 1024, "documentWidth": 1024, "localBrokenImages": [], "unnamedButtons": 0, "unlabelledInputs": 1, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/firefox-admin-1024.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-firefox-admin-1440

| Field | Value |
| --- | --- |
| application | admin |
| module | UI |
| feature | Responsive viewport 1440px in firefox |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "firefox", "app": "admin", "width": 1440, "viewport": 1440, "documentWidth": 1440, "localBrokenImages": [], "unnamedButtons": 0, "unlabelledInputs": 1, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/firefox-admin-1440.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-firefox-admin-1920

| Field | Value |
| --- | --- |
| application | admin |
| module | UI |
| feature | Responsive viewport 1920px in firefox |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "firefox", "app": "admin", "width": 1920, "viewport": 1920, "documentWidth": 1920, "localBrokenImages": [], "unnamedButtons": 0, "unlabelledInputs": 1, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/firefox-admin-1920.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | None |

## UI-REFRESH-firefox-admin

| Field | Value |
| --- | --- |
| application | admin |
| module | UI |
| feature | Authenticated dashboard refresh retains session |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Session and rendered dashboard survive refresh |
| actual | {"ok": true, "url": "http://127.0.0.1:5174/admin/dashboard"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | None |

## BROWSER-LOGIN-firefox-vendor

| Field | Value |
| --- | --- |
| application | vendor |
| module | BROWSER |
| feature | Browser login in firefox |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Login reaches authenticated page and stores session |
| actual | {"ok": true, "authenticated": true, "url": "http://127.0.0.1:5175/vendor/dashboard"} |
| status | PASS |
| severity | High |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-firefox-vendor-_vendor_dashboard

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Route render and local resources /vendor/dashboard |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": false, "browser": "firefox", "app": "vendor", "path": "/vendor/dashboard", "finalURL": "http://127.0.0.1:5175/vendor/dashboard", "width": 1440, "bodyCharacters": 1673, "uncaughtErrors": [], "localHTTPErrors": [{"url": "http://127.0.0.1:5175/favicon.svg", "status": 404}], "navigationMs": 1629.8925999999628, "screenshot": "evidence/screenshots/firefox-vendor-_vendor_dashboard-1440.png", "externalRequestsBlocked": 0, "test_setup_issue": "Invalid audit fixture image path; original failure retained in runtime-results.json"} |
| status | BLOCKED |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | Initial audit fixture used root-relative image under a panel base. See fixture-correction.json and supplemental UI retests. Not an application defect. |

## UI-WIDTH-firefox-vendor-360

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Responsive viewport 360px in firefox |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": false, "browser": "firefox", "app": "vendor", "width": 360, "viewport": 360, "documentWidth": 360, "localBrokenImages": ["/favicon.svg"], "unnamedButtons": 1, "unlabelledInputs": 1, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/firefox-vendor-360.png", "test_setup_issue": "Invalid audit fixture image path; original failure retained in runtime-results.json"} |
| status | BLOCKED |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | Initial audit fixture used root-relative image under a panel base. See fixture-correction.json and supplemental UI retests. Not an application defect. |

## UI-WIDTH-firefox-vendor-390

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Responsive viewport 390px in firefox |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": false, "browser": "firefox", "app": "vendor", "width": 390, "viewport": 390, "documentWidth": 390, "localBrokenImages": ["/favicon.svg"], "unnamedButtons": 1, "unlabelledInputs": 1, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/firefox-vendor-390.png", "test_setup_issue": "Invalid audit fixture image path; original failure retained in runtime-results.json"} |
| status | BLOCKED |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | Initial audit fixture used root-relative image under a panel base. See fixture-correction.json and supplemental UI retests. Not an application defect. |

## UI-WIDTH-firefox-vendor-768

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Responsive viewport 768px in firefox |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": false, "browser": "firefox", "app": "vendor", "width": 768, "viewport": 768, "documentWidth": 768, "localBrokenImages": ["/favicon.svg"], "unnamedButtons": 1, "unlabelledInputs": 1, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/firefox-vendor-768.png", "test_setup_issue": "Invalid audit fixture image path; original failure retained in runtime-results.json"} |
| status | BLOCKED |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | Initial audit fixture used root-relative image under a panel base. See fixture-correction.json and supplemental UI retests. Not an application defect. |

## UI-WIDTH-firefox-vendor-1024

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Responsive viewport 1024px in firefox |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": false, "browser": "firefox", "app": "vendor", "width": 1024, "viewport": 1024, "documentWidth": 1024, "localBrokenImages": ["/favicon.svg"], "unnamedButtons": 1, "unlabelledInputs": 1, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/firefox-vendor-1024.png", "test_setup_issue": "Invalid audit fixture image path; original failure retained in runtime-results.json"} |
| status | BLOCKED |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | Initial audit fixture used root-relative image under a panel base. See fixture-correction.json and supplemental UI retests. Not an application defect. |

## UI-WIDTH-firefox-vendor-1440

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Responsive viewport 1440px in firefox |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": false, "browser": "firefox", "app": "vendor", "width": 1440, "viewport": 1440, "documentWidth": 1440, "localBrokenImages": ["/favicon.svg"], "unnamedButtons": 1, "unlabelledInputs": 1, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/firefox-vendor-1440.png", "test_setup_issue": "Invalid audit fixture image path; original failure retained in runtime-results.json"} |
| status | BLOCKED |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | Initial audit fixture used root-relative image under a panel base. See fixture-correction.json and supplemental UI retests. Not an application defect. |

## UI-WIDTH-firefox-vendor-1920

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Responsive viewport 1920px in firefox |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": false, "browser": "firefox", "app": "vendor", "width": 1920, "viewport": 1920, "documentWidth": 1920, "localBrokenImages": ["/favicon.svg"], "unnamedButtons": 1, "unlabelledInputs": 1, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/firefox-vendor-1920.png", "test_setup_issue": "Invalid audit fixture image path; original failure retained in runtime-results.json"} |
| status | BLOCKED |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | Initial audit fixture used root-relative image under a panel base. See fixture-correction.json and supplemental UI retests. Not an application defect. |

## UI-REFRESH-firefox-vendor

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Authenticated dashboard refresh retains session |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Session and rendered dashboard survive refresh |
| actual | {"ok": true, "url": "http://127.0.0.1:5175/vendor/dashboard"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | None |

## BROWSER-LOGIN-webkit-frontend

| Field | Value |
| --- | --- |
| application | frontend |
| module | BROWSER |
| feature | Browser login in webkit |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Login reaches authenticated page and stores session |
| actual | {"ok": true, "authenticated": true, "url": "http://127.0.0.1:5173/profile"} |
| status | PASS |
| severity | High |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-webkit-frontend-_

| Field | Value |
| --- | --- |
| application | frontend |
| module | UI |
| feature | Route render and local resources / |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "webkit", "app": "frontend", "path": "/", "finalURL": "http://127.0.0.1:5173/", "width": 1440, "bodyCharacters": 2601, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 1670.670700000017, "screenshot": "evidence/screenshots/webkit-frontend-_-1440.png", "externalRequestsBlocked": 7} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-webkit-frontend-360

| Field | Value |
| --- | --- |
| application | frontend |
| module | UI |
| feature | Responsive viewport 360px in webkit |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "webkit", "app": "frontend", "width": 360, "viewport": 360, "documentWidth": 360, "localBrokenImages": [], "unnamedButtons": 0, "unlabelledInputs": 2, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/webkit-frontend-360.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-webkit-frontend-390

| Field | Value |
| --- | --- |
| application | frontend |
| module | UI |
| feature | Responsive viewport 390px in webkit |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "webkit", "app": "frontend", "width": 390, "viewport": 390, "documentWidth": 390, "localBrokenImages": [], "unnamedButtons": 0, "unlabelledInputs": 2, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/webkit-frontend-390.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-webkit-frontend-768

| Field | Value |
| --- | --- |
| application | frontend |
| module | UI |
| feature | Responsive viewport 768px in webkit |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "webkit", "app": "frontend", "width": 768, "viewport": 768, "documentWidth": 768, "localBrokenImages": [], "unnamedButtons": 0, "unlabelledInputs": 2, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/webkit-frontend-768.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-webkit-frontend-1024

| Field | Value |
| --- | --- |
| application | frontend |
| module | UI |
| feature | Responsive viewport 1024px in webkit |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "webkit", "app": "frontend", "width": 1024, "viewport": 1024, "documentWidth": 1024, "localBrokenImages": [], "unnamedButtons": 0, "unlabelledInputs": 2, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/webkit-frontend-1024.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-webkit-frontend-1440

| Field | Value |
| --- | --- |
| application | frontend |
| module | UI |
| feature | Responsive viewport 1440px in webkit |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "webkit", "app": "frontend", "width": 1440, "viewport": 1440, "documentWidth": 1440, "localBrokenImages": [], "unnamedButtons": 0, "unlabelledInputs": 2, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/webkit-frontend-1440.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-webkit-frontend-1920

| Field | Value |
| --- | --- |
| application | frontend |
| module | UI |
| feature | Responsive viewport 1920px in webkit |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "webkit", "app": "frontend", "width": 1920, "viewport": 1920, "documentWidth": 1920, "localBrokenImages": [], "unnamedButtons": 0, "unlabelledInputs": 2, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/webkit-frontend-1920.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## UI-REFRESH-webkit-frontend

| Field | Value |
| --- | --- |
| application | frontend |
| module | UI |
| feature | Authenticated dashboard refresh retains session |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Session and rendered dashboard survive refresh |
| actual | {"ok": true, "url": "http://127.0.0.1:5173/"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | frontend/src/App.jsx |
| recommended_fix | None |

## BROWSER-LOGIN-webkit-admin

| Field | Value |
| --- | --- |
| application | admin |
| module | BROWSER |
| feature | Browser login in webkit |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Login reaches authenticated page and stores session |
| actual | {"ok": true, "authenticated": true, "url": "http://127.0.0.1:5174/admin/dashboard"} |
| status | PASS |
| severity | High |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-webkit-admin-_admin_dashboard

| Field | Value |
| --- | --- |
| application | admin |
| module | UI |
| feature | Route render and local resources /admin/dashboard |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "webkit", "app": "admin", "path": "/admin/dashboard", "finalURL": "http://127.0.0.1:5174/admin/dashboard", "width": 1440, "bodyCharacters": 1187, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 1782.7876000000397, "screenshot": "evidence/screenshots/webkit-admin-_admin_dashboard-1440.png", "externalRequestsBlocked": 0} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-webkit-admin-360

| Field | Value |
| --- | --- |
| application | admin |
| module | UI |
| feature | Responsive viewport 360px in webkit |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "webkit", "app": "admin", "width": 360, "viewport": 360, "documentWidth": 360, "localBrokenImages": [], "unnamedButtons": 0, "unlabelledInputs": 1, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/webkit-admin-360.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-webkit-admin-390

| Field | Value |
| --- | --- |
| application | admin |
| module | UI |
| feature | Responsive viewport 390px in webkit |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "webkit", "app": "admin", "width": 390, "viewport": 390, "documentWidth": 390, "localBrokenImages": [], "unnamedButtons": 0, "unlabelledInputs": 1, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/webkit-admin-390.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-webkit-admin-768

| Field | Value |
| --- | --- |
| application | admin |
| module | UI |
| feature | Responsive viewport 768px in webkit |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "webkit", "app": "admin", "width": 768, "viewport": 768, "documentWidth": 768, "localBrokenImages": [], "unnamedButtons": 0, "unlabelledInputs": 1, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/webkit-admin-768.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-webkit-admin-1024

| Field | Value |
| --- | --- |
| application | admin |
| module | UI |
| feature | Responsive viewport 1024px in webkit |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "webkit", "app": "admin", "width": 1024, "viewport": 1024, "documentWidth": 1024, "localBrokenImages": [], "unnamedButtons": 0, "unlabelledInputs": 1, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/webkit-admin-1024.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-webkit-admin-1440

| Field | Value |
| --- | --- |
| application | admin |
| module | UI |
| feature | Responsive viewport 1440px in webkit |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "webkit", "app": "admin", "width": 1440, "viewport": 1440, "documentWidth": 1440, "localBrokenImages": [], "unnamedButtons": 0, "unlabelledInputs": 1, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/webkit-admin-1440.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-webkit-admin-1920

| Field | Value |
| --- | --- |
| application | admin |
| module | UI |
| feature | Responsive viewport 1920px in webkit |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "webkit", "app": "admin", "width": 1920, "viewport": 1920, "documentWidth": 1920, "localBrokenImages": [], "unnamedButtons": 0, "unlabelledInputs": 1, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/webkit-admin-1920.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | None |

## UI-REFRESH-webkit-admin

| Field | Value |
| --- | --- |
| application | admin |
| module | UI |
| feature | Authenticated dashboard refresh retains session |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Session and rendered dashboard survive refresh |
| actual | {"ok": true, "url": "http://127.0.0.1:5174/admin/dashboard"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | None |

## BROWSER-LOGIN-webkit-vendor

| Field | Value |
| --- | --- |
| application | vendor |
| module | BROWSER |
| feature | Browser login in webkit |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Login reaches authenticated page and stores session |
| actual | {"ok": true, "authenticated": true, "url": "http://127.0.0.1:5175/vendor/dashboard"} |
| status | PASS |
| severity | High |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | None |

## UI-ROUTE-webkit-vendor-_vendor_dashboard

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Route render and local resources /vendor/dashboard |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Nonempty page; no uncaught JS errors; local resources below 400 |
| actual | {"ok": true, "browser": "webkit", "app": "vendor", "path": "/vendor/dashboard", "finalURL": "http://127.0.0.1:5175/vendor/dashboard", "width": 1440, "bodyCharacters": 1655, "uncaughtErrors": [], "localHTTPErrors": [], "navigationMs": 1299.7094999999972, "screenshot": "evidence/screenshots/webkit-vendor-_vendor_dashboard-1440.png", "externalRequestsBlocked": 0} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-webkit-vendor-360

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Responsive viewport 360px in webkit |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "webkit", "app": "vendor", "width": 360, "viewport": 360, "documentWidth": 360, "localBrokenImages": [], "unnamedButtons": 1, "unlabelledInputs": 1, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/webkit-vendor-360.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-webkit-vendor-390

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Responsive viewport 390px in webkit |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "webkit", "app": "vendor", "width": 390, "viewport": 390, "documentWidth": 390, "localBrokenImages": [], "unnamedButtons": 1, "unlabelledInputs": 1, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/webkit-vendor-390.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-webkit-vendor-768

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Responsive viewport 768px in webkit |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "webkit", "app": "vendor", "width": 768, "viewport": 768, "documentWidth": 768, "localBrokenImages": [], "unnamedButtons": 1, "unlabelledInputs": 1, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/webkit-vendor-768.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-webkit-vendor-1024

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Responsive viewport 1024px in webkit |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "webkit", "app": "vendor", "width": 1024, "viewport": 1024, "documentWidth": 1024, "localBrokenImages": [], "unnamedButtons": 1, "unlabelledInputs": 1, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/webkit-vendor-1024.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-webkit-vendor-1440

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Responsive viewport 1440px in webkit |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "webkit", "app": "vendor", "width": 1440, "viewport": 1440, "documentWidth": 1440, "localBrokenImages": [], "unnamedButtons": 1, "unlabelledInputs": 1, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/webkit-vendor-1440.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | None |

## UI-WIDTH-webkit-vendor-1920

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Responsive viewport 1920px in webkit |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No horizontal document overflow, no local broken images, no uncaught errors |
| actual | {"ok": true, "browser": "webkit", "app": "vendor", "width": 1920, "viewport": 1920, "documentWidth": 1920, "localBrokenImages": [], "unnamedButtons": 1, "unlabelledInputs": 1, "focus": {"tag": "BUTTON", "outline": "auto"}, "uncaughtErrors": [], "screenshot": "evidence/screenshots/webkit-vendor-1920.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | None |

## UI-REFRESH-webkit-vendor

| Field | Value |
| --- | --- |
| application | vendor |
| module | UI |
| feature | Authenticated dashboard refresh retains session |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | Session and rendered dashboard survive refresh |
| actual | {"ok": true, "url": "http://127.0.0.1:5175/vendor/dashboard"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | None |

## LOAD-LOCAL

| Field | Value |
| --- | --- |
| application | backend |
| module | LOAD |
| feature | Read-only catalog load at 10, 25, 50 and 100 concurrency |
| preconditions | Fresh isolated audit replica set; synthetic accounts; external egress denied |
| steps | [] |
| expected | No non-2xx responses or timeouts |
| actual | {"ok": true, "measurements": [{"concurrency": 10, "requests": 200, "errors": 0, "errorDetails": [], "p50ms": 48.81589999998687, "p95ms": 69.34409999998752, "seconds": 1.2017850000000325, "requestsPerSecond": 166.41911822829758}, {"concurrency": 25, "requests": 200, "errors": 0, "errorDetails": [], "p50ms": 94.39889999997104, "p95ms": 125.44880000001285, "seconds": 1.0268682999999728, "requestsPerSecond": 194.76694333636095}, {"concurrency": 50, "requests": 200, "errors": 0, "errorDetails": [], "p50ms": 173.5295000000042, "p95ms": 228.34290000004694, "seconds": 0.9608110999999917, "requestsPerSecond": 208.157461961047}, {"concurrency": 100, "requests": 200, "errors": 0, "errorDetails": [], "p50ms": 321.2114999999758, "p95ms": 452.88530000002356, "seconds": 0.960912399999972, "requestsPerSecond": 208.13551786823214}]} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | backend/controllers/publicShopController.js |
| recommended_fix | None |

## SUP-ADMIN-ROLE-0

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied GET /api/admin/stats |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "GET", "url": "/api/admin/stats", "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/stats", "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/adminRoutes.js:53 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-1

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied GET /api/admin/users |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "GET", "url": "/api/admin/users", "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/users", "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/adminRoutes.js:54 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-2

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied POST /api/admin/users |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "POST", "url": "/api/admin/users", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/admin/users", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/adminRoutes.js:55 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-3

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied PUT /api/admin/users/:id |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "PUT", "url": "/api/admin/users/000000000000000000000001", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/admin/users/000000000000000000000001", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/adminRoutes.js:56 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-4

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied DELETE /api/admin/users/:id |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "DELETE", "url": "/api/admin/users/000000000000000000000001", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "DELETE", "url": "/api/admin/users/000000000000000000000001", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/adminRoutes.js:57 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-5

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied PUT /api/admin/users/:id/suspend |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "PUT", "url": "/api/admin/users/000000000000000000000001/suspend", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/admin/users/000000000000000000000001/suspend", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/adminRoutes.js:58 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-6

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied GET /api/admin/vendors |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "GET", "url": "/api/admin/vendors", "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/vendors", "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/adminRoutes.js:60 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-7

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied GET /api/admin/vendors/export-excel |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "GET", "url": "/api/admin/vendors/export-excel", "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/vendors/export-excel", "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/adminRoutes.js:61 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-8

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied GET /api/admin/vendors/pending |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "GET", "url": "/api/admin/vendors/pending", "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/vendors/pending", "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/adminRoutes.js:62 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-9

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied GET /api/admin/vendors/approved |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "GET", "url": "/api/admin/vendors/approved", "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/vendors/approved", "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/adminRoutes.js:63 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-10

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied PATCH /api/admin/vendors/:id/approve |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "PATCH", "url": "/api/admin/vendors/000000000000000000000001/approve", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PATCH", "url": "/api/admin/vendors/000000000000000000000001/approve", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/adminRoutes.js:64 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-11

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied PATCH /api/admin/vendors/:id/reject |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "PATCH", "url": "/api/admin/vendors/000000000000000000000001/reject", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PATCH", "url": "/api/admin/vendors/000000000000000000000001/reject", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/adminRoutes.js:65 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-12

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied PUT /api/admin/vendors/:id/suspend |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "PUT", "url": "/api/admin/vendors/000000000000000000000001/suspend", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/admin/vendors/000000000000000000000001/suspend", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/adminRoutes.js:66 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-13

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied POST /api/admin/vendors/:id/communication |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "POST", "url": "/api/admin/vendors/000000000000000000000001/communication", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/admin/vendors/000000000000000000000001/communication", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/adminRoutes.js:67 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-14

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied PUT /api/admin/vendors/:id |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "PUT", "url": "/api/admin/vendors/000000000000000000000001", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/admin/vendors/000000000000000000000001", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/adminRoutes.js:68 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-15

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied DELETE /api/admin/vendors/:id |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "DELETE", "url": "/api/admin/vendors/000000000000000000000001", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "DELETE", "url": "/api/admin/vendors/000000000000000000000001", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/adminRoutes.js:69 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-16

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied GET /api/admin/products |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "GET", "url": "/api/admin/products", "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/products", "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/adminRoutes.js:71 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-17

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied PATCH /api/admin/products/:id/approve |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "PATCH", "url": "/api/admin/products/000000000000000000000001/approve", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PATCH", "url": "/api/admin/products/000000000000000000000001/approve", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/adminRoutes.js:72 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-18

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied PATCH /api/admin/products/:id/reject |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "PATCH", "url": "/api/admin/products/000000000000000000000001/reject", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PATCH", "url": "/api/admin/products/000000000000000000000001/reject", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/adminRoutes.js:73 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-19

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied PUT /api/admin/products/:id |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "PUT", "url": "/api/admin/products/000000000000000000000001", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/admin/products/000000000000000000000001", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/adminRoutes.js:74 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-20

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied DELETE /api/admin/products/:id |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "DELETE", "url": "/api/admin/products/000000000000000000000001", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "DELETE", "url": "/api/admin/products/000000000000000000000001", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/adminRoutes.js:75 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-21

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied GET /api/admin/orders |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "GET", "url": "/api/admin/orders", "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/orders", "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/adminRoutes.js:77 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-22

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied PUT /api/admin/orders/:id/status |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "PUT", "url": "/api/admin/orders/000000000000000000000001/status", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/admin/orders/000000000000000000000001/status", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/adminRoutes.js:78 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-23

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied PUT /api/admin/orders/:id/return |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "PUT", "url": "/api/admin/orders/000000000000000000000001/return", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/admin/orders/000000000000000000000001/return", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/adminRoutes.js:79 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-24

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied DELETE /api/admin/orders/:id |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "DELETE", "url": "/api/admin/orders/000000000000000000000001", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "DELETE", "url": "/api/admin/orders/000000000000000000000001", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/adminRoutes.js:80 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-25

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied GET /api/admin/payments |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "GET", "url": "/api/admin/payments", "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/payments", "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/adminRoutes.js:81 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-26

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied GET /api/admin/notifications |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "GET", "url": "/api/admin/notifications", "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/notifications", "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/adminRoutes.js:84 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-27

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied PATCH /api/admin/notifications/mark-all-read |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "PATCH", "url": "/api/admin/notifications/mark-all-read", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PATCH", "url": "/api/admin/notifications/mark-all-read", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/adminRoutes.js:85 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-28

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied PATCH /api/admin/notifications/:id/read |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "PATCH", "url": "/api/admin/notifications/000000000000000000000001/read", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PATCH", "url": "/api/admin/notifications/000000000000000000000001/read", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/adminRoutes.js:86 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-29

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied DELETE /api/admin/notifications/:id |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "DELETE", "url": "/api/admin/notifications/000000000000000000000001", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "DELETE", "url": "/api/admin/notifications/000000000000000000000001", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/adminRoutes.js:87 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-30

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied DELETE /api/admin/notifications |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "DELETE", "url": "/api/admin/notifications", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "DELETE", "url": "/api/admin/notifications", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/adminRoutes.js:88 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-31

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied GET /api/admin/contacts |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "GET", "url": "/api/admin/contacts", "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/contacts", "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/adminRoutes.js:91 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-32

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied PATCH /api/admin/contacts/:id |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "PATCH", "url": "/api/admin/contacts/000000000000000000000001", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PATCH", "url": "/api/admin/contacts/000000000000000000000001", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/adminRoutes.js:92 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-33

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied DELETE /api/admin/contacts/:id |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "DELETE", "url": "/api/admin/contacts/000000000000000000000001", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "DELETE", "url": "/api/admin/contacts/000000000000000000000001", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/adminRoutes.js:93 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-34

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied GET /api/admin/cities |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "GET", "url": "/api/admin/cities", "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/cities", "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/cityRoutes.js:48 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-35

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied GET /api/admin/cities/vendor-distribution |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "GET", "url": "/api/admin/cities/vendor-distribution", "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/cities/vendor-distribution", "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/cityRoutes.js:49 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-36

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied POST /api/admin/cities |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "POST", "url": "/api/admin/cities", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/admin/cities", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/cityRoutes.js:50 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-37

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied PUT /api/admin/cities/:id |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "PUT", "url": "/api/admin/cities/000000000000000000000001", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/admin/cities/000000000000000000000001", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/cityRoutes.js:51 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-38

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied DELETE /api/admin/cities/:id |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "DELETE", "url": "/api/admin/cities/000000000000000000000001", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "DELETE", "url": "/api/admin/cities/000000000000000000000001", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/cityRoutes.js:52 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-39

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied PATCH /api/admin/cities/:id/toggle |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "PATCH", "url": "/api/admin/cities/000000000000000000000001/toggle", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PATCH", "url": "/api/admin/cities/000000000000000000000001/toggle", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/cityRoutes.js:53 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-40

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied POST /api/admin/cities/:cityId/areas |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "POST", "url": "/api/admin/cities/000000000000000000000001/areas", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/admin/cities/000000000000000000000001/areas", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/cityRoutes.js:56 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-41

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied PUT /api/admin/cities/:cityId/areas/:areaId |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "PUT", "url": "/api/admin/cities/000000000000000000000001/areas/000000000000000000000001", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/admin/cities/000000000000000000000001/areas/000000000000000000000001", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/cityRoutes.js:57 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-42

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied DELETE /api/admin/cities/:cityId/areas/:areaId |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "DELETE", "url": "/api/admin/cities/000000000000000000000001/areas/000000000000000000000001", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "DELETE", "url": "/api/admin/cities/000000000000000000000001/areas/000000000000000000000001", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/cityRoutes.js:58 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-43

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied PATCH /api/admin/cities/:cityId/areas/:areaId/toggle |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "PATCH", "url": "/api/admin/cities/000000000000000000000001/areas/000000000000000000000001/toggle", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PATCH", "url": "/api/admin/cities/000000000000000000000001/areas/000000000000000000000001/toggle", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/cityRoutes.js:59 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-44

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied GET /api/admin/right-sidebar-news/resources |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "GET", "url": "/api/admin/right-sidebar-news/resources", "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/right-sidebar-news/resources", "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/rightSidebarNewsRoutes.js:21 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-45

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied PUT /api/admin/right-sidebar-news/settings |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "PUT", "url": "/api/admin/right-sidebar-news/settings", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/admin/right-sidebar-news/settings", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/rightSidebarNewsRoutes.js:24 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-46

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied PUT /api/admin/right-sidebar-news/reorder |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "PUT", "url": "/api/admin/right-sidebar-news/reorder", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/admin/right-sidebar-news/reorder", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/rightSidebarNewsRoutes.js:27 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-47

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied GET /api/admin/right-sidebar-news |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "GET", "url": "/api/admin/right-sidebar-news", "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/right-sidebar-news", "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/rightSidebarNewsRoutes.js:30 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-48

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied POST /api/admin/right-sidebar-news |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "POST", "url": "/api/admin/right-sidebar-news", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/admin/right-sidebar-news", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/rightSidebarNewsRoutes.js:33 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-49

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied GET /api/admin/right-sidebar-news/:id |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "GET", "url": "/api/admin/right-sidebar-news/000000000000000000000001", "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/right-sidebar-news/000000000000000000000001", "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/rightSidebarNewsRoutes.js:36 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-50

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied PUT /api/admin/right-sidebar-news/:id |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "PUT", "url": "/api/admin/right-sidebar-news/000000000000000000000001", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/admin/right-sidebar-news/000000000000000000000001", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/rightSidebarNewsRoutes.js:39 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-51

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied PATCH /api/admin/right-sidebar-news/:id/status |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "PATCH", "url": "/api/admin/right-sidebar-news/000000000000000000000001/status", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PATCH", "url": "/api/admin/right-sidebar-news/000000000000000000000001/status", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/rightSidebarNewsRoutes.js:42 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-52

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied DELETE /api/admin/right-sidebar-news/:id |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "DELETE", "url": "/api/admin/right-sidebar-news/000000000000000000000001", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "DELETE", "url": "/api/admin/right-sidebar-news/000000000000000000000001", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/rightSidebarNewsRoutes.js:45 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-53

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied GET /api/cities |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "GET", "url": "/api/cities", "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/cities", "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/cityRoutes.js:48 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-54

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied GET /api/cities/vendor-distribution |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "GET", "url": "/api/cities/vendor-distribution", "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/cities/vendor-distribution", "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/cityRoutes.js:49 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-55

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied POST /api/cities |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "POST", "url": "/api/cities", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/cities", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/cityRoutes.js:50 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-56

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied PUT /api/cities/:id |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "PUT", "url": "/api/cities/000000000000000000000001", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/cities/000000000000000000000001", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/cityRoutes.js:51 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-57

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied DELETE /api/cities/:id |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "DELETE", "url": "/api/cities/000000000000000000000001", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "DELETE", "url": "/api/cities/000000000000000000000001", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/cityRoutes.js:52 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-58

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied PATCH /api/cities/:id/toggle |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "PATCH", "url": "/api/cities/000000000000000000000001/toggle", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PATCH", "url": "/api/cities/000000000000000000000001/toggle", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/cityRoutes.js:53 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-59

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied POST /api/cities/:cityId/areas |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "POST", "url": "/api/cities/000000000000000000000001/areas", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/cities/000000000000000000000001/areas", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/cityRoutes.js:56 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-60

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied PUT /api/cities/:cityId/areas/:areaId |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "PUT", "url": "/api/cities/000000000000000000000001/areas/000000000000000000000001", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PUT", "url": "/api/cities/000000000000000000000001/areas/000000000000000000000001", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/cityRoutes.js:57 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-61

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied DELETE /api/cities/:cityId/areas/:areaId |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "DELETE", "url": "/api/cities/000000000000000000000001/areas/000000000000000000000001", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "DELETE", "url": "/api/cities/000000000000000000000001/areas/000000000000000000000001", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/cityRoutes.js:58 |
| recommended_fix | None |

## SUP-ADMIN-ROLE-62

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Customer denied PATCH /api/cities/:cityId/areas/:areaId/toggle |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "PATCH", "url": "/api/cities/000000000000000000000001/areas/000000000000000000000001/toggle", "body": {}, "authenticated": true}] |
| expected | 401 or 403 |
| actual | {"ok": true, "status": 401} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "PATCH", "url": "/api/cities/000000000000000000000001/areas/000000000000000000000001/toggle", "body": {}, "authenticated": true}, "status": 401, "response": {"success": false, "message": "Admin account not found"}}] |
| source | backend/routes/cityRoutes.js:59 |
| recommended_fix | None |

## SUP-ADDRESS

| Field | Value |
| --- | --- |
| application | frontend |
| module | supplemental |
| feature | Address add update and persistence |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "POST", "url": "/api/auth/addresses", "body": {"id": "audit-address", "name": "Audit Customer", "phone": "9000000001", "addressText": "Synthetic Test Address, Pune 411001", "pincode": "411001", "isPrimary": true, "lat": 18.52, "lng": 73.85}, "authenticated": true}, {"method": "GET", "url": "/api/auth/me", "authenticated": true}] |
| expected | Saved address survives profile read |
| actual | {"ok": true, "status": 200} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/auth/addresses", "body": {"id": "audit-address", "name": "Audit Customer", "phone": "9000000001", "addressText": "Synthetic Test Address, Pune 411001", "pincode": "411001", "isPrimary": true, "lat": 18.52, "lng": 73.85}, "authenticated": true}, "status": 200, "response": {"success": true, "address": {"id": "audit-address", "label": "Home", "name": "Audit Customer", "phone": "9000000001", "alternatePhone": "", "houseNo": "", "roadArea": "", "landmark": "", "city": "", "state": "", "pincode": "411001", "addressText": "Synthetic Test Address, Pune 411001", "line1": "Synthetic Test Address, Pune 411001", "line2": "411001", "lat": 18.52, "lng": 73.85, "isPrimary": true}, "savedAddresses": [{"id": "audit-address", "label": "Home", "name": "Audit Customer", "phone": "9000000001", "alternatePhone": "", "houseNo": "", "roadArea": "", "landmark": "", "city": "", "state": "", "pincode": "411001", "addressText": "Synthetic Test Address, Pune 411001", "line1": "Synthetic Test Address, Pune 411001", "line2": "411001", "lat": 18.52, "lng": 73.85, "isPrimary": true}]}}, {"request": {"method": "GET", "url": "/api/auth/me", "authenticated": true}, "status": 200, "response": {"success": true, "user": {"_id": "6b35dbae5f6c41429380cc92", "name": "Audit Customer", "email": "customer@audit.invalid", "phone": "9000000001", "walletBalance": 800, "coins": 0, "status": "active", "walletTransactions": [{"type": "CREDIT", "amount": 200, "coinsDelta": 0, "description": "Refund for returned order AUDIT-1798691774854-218", "orderId": "AUDIT-1798691774854-218",  … (full evidence linked) |
| source | backend/controllers/authController.js |
| recommended_fix | None |

## SUP-WISHLIST

| Field | Value |
| --- | --- |
| application | frontend |
| module | supplemental |
| feature | Wishlist adds and persists product |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "POST", "url": "/api/wishlist/add", "body": {"id": "6b35dbae5f6c41429380cc96", "name": "Audit Mustard Oil", "price": 200, "variant": "1 Litre"}, "authenticated": true}, {"method": "GET", "url": "/api/wishlist", "authenticated": true}] |
| expected | Wishlist item persists |
| actual | {"ok": true, "status": 200} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/wishlist/add", "body": {"id": "6b35dbae5f6c41429380cc96", "name": "Audit Mustard Oil", "price": 200, "variant": "1 Litre"}, "authenticated": true}, "status": 200, "response": {"success": true, "items": [{"id": "6b35dbae5f6c41429380cc96", "name": "Audit Mustard Oil", "variant": "1 Litre", "price": 200, "_id": "6b35dc636ffe8747c291544b"}]}}, {"request": {"method": "GET", "url": "/api/wishlist", "authenticated": true}, "status": 200, "response": {"success": true, "items": [{"id": "6b35dbae5f6c41429380cc96", "name": "Audit Mustard Oil", "variant": "1 Litre", "price": 200, "_id": "6b35dc636ffe8747c291544b"}]}}] |
| source | backend/controllers/wishlistController.js |
| recommended_fix | None |

## SUP-NEGATIVE-PRODUCT-EDIT

| Field | Value |
| --- | --- |
| application | vendor |
| module | supplemental |
| feature | Product editing rejects negative prices and stock |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "PATCH", "url": "/api/v1/vendor/products/6b35dbae5f6c41429380cc96", "body": {"variants": [{"size": "1", "unit": "Litre", "sku": "AUDIT-INVALID", "price": -5, "mrp": 10, "initialStock": 0, "currentStock": -3, "lowStockThreshold": 0}]}, "authenticated": true}] |
| expected | 400; existing values unchanged |
| actual | {"ok": false, "status": 200, "persisted": {"size": "1", "unit": "Litre", "sku": "AUDIT-INVALID", "price": -5, "mrp": 10, "initialStock": 0, "currentStock": -3, "lowStockThreshold": 0, "_id": {"buffer": {"0": 107, "1": 53, "2": 220, "3": 99, "4": 111, "5": 254, "6": 135, "7": 71, "8": 194, "9": 145, "10": 84, "11": 78}}}} |
| status | FAIL |
| severity | High |
| evidence | [{"request": {"method": "PATCH", "url": "/api/v1/vendor/products/6b35dbae5f6c41429380cc96", "body": {"variants": [{"size": "1", "unit": "Litre", "sku": "AUDIT-INVALID", "price": -5, "mrp": 10, "initialStock": 0, "currentStock": -3, "lowStockThreshold": 0}]}, "authenticated": true}, "status": 200, "response": {"success": true, "message": "Product updated successfully", "data": {"basicDetails": {"name": "Audit Mustard Oil", "brandName": "Audit", "description": "", "highlights": []}, "compliance": {"oilType": "Mustard", "refiningType": "", "extractionMethod": "", "packagingType": "", "hexCode": "", "isOrganic": false, "fssaiLicenseNo": "", "hsnCode": "", "shelfLifeDays": 180}, "nutrition": {"energy": 0, "totalFat": 0, "saturatedFat": 0, "transFat": 0, "mufa": 0, "pufa": 0, "cholesterol": 0}, "images": {"mainImage": "http://127.0.0.1:5173/favicon.svg", "gallery": []}, "_id": "6b35dbae5f6c41429380cc96", "vendor": "6b35dbae5f6c41429380cc94", "variants": [{"size": "1", "unit": "Litre", "sku": "AUDIT-INVALID", "price": -5, "mrp": 10, "initialStock": 0, "currentStock": -3, "lowStockThreshold": 0, "_id": "6b35dc636ffe8747c291544e"}], "status": "ACTIVE", "rejectionReason": "", "createdAt": "2026-12-31T04:35:58.882Z", "updatedAt": "2026-12-31T04:38:59.387Z", "__v": 1}}}] |
| source | backend/controllers/vendorProductController.js:249 |
| recommended_fix | Reuse complete server validation for create/edit, reject invalid values, and validate updates before persistence. |

## SUP-INVENTORY-CSV

| Field | Value |
| --- | --- |
| application | vendor |
| module | supplemental |
| feature | CSV export uses persisted product name and SKU |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "GET", "url": "/api/v1/vendor/inventory/export", "authenticated": true}] |
| expected | CSV contains Audit Mustard Oil and AUDIT-001 |
| actual | {"ok": false, "status": 200, "csv": "Product Name,Category,SKU,Size/Variant,Physical Stock,Reserved,Available,Status\n\"undefined\",\"undefined\",\"undefined\",\"1\",\"18\",\"0\",\"18\",\"IN_STOCK\"\n\"undefined\",\"undefined\",\"undefined\",\"1\",\"5\",\"0\",\"5\",\"IN_STOCK\"\n\"undefined\",\"undefined\",\"undefined\",\"1\",\"0\",\"0\",\"0\",\"OUT_OF_STOCK\"\n"} |
| status | FAIL |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/v1/vendor/inventory/export", "authenticated": true}, "status": 200, "response": {}, "text": "Product Name,Category,SKU,Size/Variant,Physical Stock,Reserved,Available,Status\n\"undefined\",\"undefined\",\"undefined\",\"1\",\"18\",\"0\",\"18\",\"IN_STOCK\"\n\"undefined\",\"undefined\",\"undefined\",\"1\",\"5\",\"0\",\"5\",\"IN_STOCK\"\n\"undefined\",\"undefined\",\"undefined\",\"1\",\"0\",\"0\",\"0\",\"OUT_OF_STOCK\"\n"}] |
| source | backend/controllers/vendorProductController.js:620 |
| recommended_fix | Map CSV columns from actual schema fields, escape CSV values and verify a round trip with import. |

## SUP-OFFER

| Field | Value |
| --- | --- |
| application | vendor |
| module | supplemental |
| feature | Offer creation and coupon validation |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "POST", "url": "/api/vendors/offers", "body": {"title": "Audit Offer", "code": "AUDIT10", "discountType": "PERCENTAGE", "discountValue": 10, "applicableTo": "ALL_PRODUCTS", "minOrderValue": 0, "endDate": "2027-01-01T04:38:59.449Z"}, "authenticated": true}, {"method": "POST", "url": "/api/public/validate-coupon", "body": {"code": "AUDIT10", "items": [{"id": "6b35dbae5f6c41429380cc96", "vendorId": "6b35dbae5f6c41429380cc94", "price": 200, "qty": 1}], "subtotal": 200}, "authenticated": false}] |
| expected | Created active offer accepted for matching items |
| actual | {"ok": true, "create": 201, "validate": 200, "response": {"success": true, "valid": true, "code": "AUDIT10", "discount": 20, "message": "Coupon AUDIT10 applied!"}} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/vendors/offers", "body": {"title": "Audit Offer", "code": "AUDIT10", "discountType": "PERCENTAGE", "discountValue": 10, "applicableTo": "ALL_PRODUCTS", "minOrderValue": 0, "endDate": "2027-01-01T04:38:59.449Z"}, "authenticated": true}, "status": 201, "response": {"success": true, "message": "Offer created successfully", "offer": {"vendor": "6b35dbae5f6c41429380cc94", "title": "Audit Offer", "code": "AUDIT10", "discountType": "PERCENTAGE", "discountValue": 10, "applicableTo": "ALL_PRODUCTS", "applicableProducts": [], "minOrderValue": 0, "maxDiscountAmount": null, "startDate": "2026-12-31T04:38:59.456Z", "endDate": "2027-01-01T04:38:59.449Z", "usageLimit": null, "usedCount": 0, "status": "ACTIVE", "description": "", "_id": "6b35dc636ffe8747c2915452", "createdAt": "2026-12-31T04:38:59.462Z", "updatedAt": "2026-12-31T04:38:59.462Z", "__v": 0}}}, {"request": {"method": "POST", "url": "/api/public/validate-coupon", "body": {"code": "AUDIT10", "items": [{"id": "6b35dbae5f6c41429380cc96", "vendorId": "6b35dbae5f6c41429380cc94", "price": 200, "qty": 1}], "subtotal": 200}, "authenticated": false}, "status": 200, "response": {"success": true, "valid": true, "code": "AUDIT10", "discount": 20, "message": "Coupon AUDIT10 applied!"}}] |
| source | backend/controllers/vendorOfferController.js |
| recommended_fix | None |

## SUP-COUPON-LIMIT

| Field | Value |
| --- | --- |
| application | backend |
| module | supplemental |
| feature | Offer usage limit enforced |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "POST", "url": "/api/public/validate-coupon", "body": {"code": "AUDIT10", "items": [{"id": "6b35dbae5f6c41429380cc96", "vendorId": "6b35dbae5f6c41429380cc94", "price": 200, "qty": 1}], "subtotal": 200}, "authenticated": false}] |
| expected | 400 when usedCount equals usageLimit |
| actual | {"ok": false, "status": 200, "response": {"success": true, "valid": true, "code": "AUDIT10", "discount": 20, "message": "Coupon AUDIT10 applied!"}} |
| status | FAIL |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/public/validate-coupon", "body": {"code": "AUDIT10", "items": [{"id": "6b35dbae5f6c41429380cc96", "vendorId": "6b35dbae5f6c41429380cc94", "price": 200, "qty": 1}], "subtotal": 200}, "authenticated": false}, "status": 200, "response": {"success": true, "valid": true, "code": "AUDIT10", "discount": 20, "message": "Coupon AUDIT10 applied!"}}] |
| source | backend/controllers/publicShopController.js:432 |
| recommended_fix | Use one canonical usage counter and atomically claim coupon usage during authoritative checkout. |

## SUP-CITY

| Field | Value |
| --- | --- |
| application | admin |
| module | supplemental |
| feature | City area and pincode management |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "POST", "url": "/api/admin/cities", "body": {"name": "Audit City", "state": "Audit State"}, "authenticated": true}, {"method": "POST", "url": "/api/admin/cities/6b35dc636ffe8747c2915453/areas", "body": {"name": "Audit Area", "pincode": "411999"}, "authenticated": true}, {"method": "GET", "url": "/api/public/check-pincode?pincode=411999", "authenticated": false}] |
| expected | Created city/area visible and pincode serviceable |
| actual | {"ok": true, "create": 201, "area": 201, "service": {"success": true, "serviceable": true, "pincode": "411999", "city": "Audit City", "area": "Audit Area", "message": "Delivery available to Audit Area, Audit City (411999)."}} |
| status | PASS |
| severity | High |
| evidence | [{"request": {"method": "POST", "url": "/api/admin/cities", "body": {"name": "Audit City", "state": "Audit State"}, "authenticated": true}, "status": 201, "response": {"success": true, "message": "City created successfully", "city": {"name": "Audit City", "state": "Audit State", "image": "", "displayOrder": 0, "isActive": true, "areas": [], "_id": "6b35dc636ffe8747c2915453", "createdAt": "2026-12-31T04:38:59.521Z", "updatedAt": "2026-12-31T04:38:59.521Z", "__v": 0}}}, {"request": {"method": "POST", "url": "/api/admin/cities/6b35dc636ffe8747c2915453/areas", "body": {"name": "Audit Area", "pincode": "411999"}, "authenticated": true}, "status": 201, "response": {"success": true, "message": "Area \"Audit Area\" added to Audit City", "city": {"_id": "6b35dc636ffe8747c2915453", "name": "Audit City", "state": "Audit State", "image": "", "displayOrder": 0, "isActive": true, "areas": [{"name": "Audit Area", "pincode": "411999", "displayOrder": 1, "isActive": true, "_id": "6b35dc636ffe8747c2915454", "createdAt": "2026-12-31T04:38:59.552Z", "updatedAt": "2026-12-31T04:38:59.552Z"}], "createdAt": "2026-12-31T04:38:59.521Z", "updatedAt": "2026-12-31T04:38:59.553Z", "__v": 1}}}, {"request": {"method": "GET", "url": "/api/public/check-pincode?pincode=411999", "authenticated": false}, "status": 200, "response": {"success": true, "serviceable": true, "pincode": "411999", "city": "Audit City", "area": "Audit Area", "message": "Delivery available to Audit Area, Audit City (411999)."}}] |
| source | backend/controllers/cityController.js |
| recommended_fix | None |

## SUP-PAYMENT-STATUS

| Field | Value |
| --- | --- |
| application | admin |
| module | supplemental |
| feature | Payment view reflects successful paid orders |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [{"method": "GET", "url": "/api/admin/payments", "authenticated": true}] |
| expected | New order with paymentStatus Success displayed PAID |
| actual | {"ok": false, "displayed": "PENDING", "storedPaymentStatus": "Success"} |
| status | FAIL |
| severity | High |
| evidence | [{"request": {"method": "GET", "url": "/api/admin/payments", "authenticated": true}, "status": 200, "response": {"success": true, "summary": {"totalRevenue": 400, "paidCount": 2, "pendingAmount": 600, "refundedAmount": 800, "totalTransactions": 9}, "payments": [{"id": "PAY-9169CE4D", "orderId": "AUDIT-PAYMENT-STATUS", "rawOrderId": "6b35dc63f19c73739169ce4d", "date": "31 Dec 2026, 10:08 am", "createdAt": "2026-12-31T04:38:59.589Z", "customer": "Audit Customer", "customerEmail": "customer@audit.invalid", "store": "Audit Oil Store", "method": "Online", "amount": 200, "platformFee": 10, "netPayout": 190, "status": "PENDING", "orderStatus": "New", "itemsCount": 0}, {"id": "PAY-9380CCB4", "orderId": "AUDIT-1798691775032-220", "rawOrderId": "6b35dbbf5f6c41429380ccb4", "date": "31 Dec 2026, 10:06 am", "createdAt": "2026-12-31T04:36:15.033Z", "customer": "Audit Customer", "customerEmail": "customer@audit.invalid", "store": "Audit Oil Store", "method": "Online", "amount": 200, "platformFee": 10, "netPayout": 190, "status": "PENDING", "orderStatus": "Accepted", "itemsCount": 1}, {"id": "PAY-9380CCB1", "orderId": "AUDIT-1798691774999-219", "rawOrderId": "6b35dbbe5f6c41429380ccb1", "date": "31 Dec 2026, 10:06 am", "createdAt": "2026-12-31T04:36:15.000Z", "customer": "Audit Customer", "customerEmail": "customer@audit.invalid", "store": "Audit Oil Store", "method": "Online", "amount": 200, "platformFee": 10, "netPayout": 190, "status": "PAID", "orderStatus": "Delivered", "itemsCount": 1}, {"id": "PAY-9380CCAD", "orderId": "AUDIT-1798691774854-218", "rawOrderId": "6b35dbbe5f6c41429380ccad … (full evidence linked) |
| source | backend/controllers/adminController.js:1171 |
| recommended_fix | Derive payment reporting from the persisted payment/reconciliation model and actual transaction ID; separate fulfillment from payment state. |

## SUP-UI-admin-_admin_products

| Field | Value |
| --- | --- |
| application | admin |
| module | supplemental |
| feature | Retest resource loading after audit image fixture correction /admin/products |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [] |
| expected | No local 404 resources |
| actual | {"ok": true, "localHTTPErrors": [], "screenshot": "evidence/screenshots/supplemental-admin-_admin_products.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | None |

## SUP-UI-admin-_admin_right_sidebar_news

| Field | Value |
| --- | --- |
| application | admin |
| module | supplemental |
| feature | Retest resource loading after audit image fixture correction /admin/right-sidebar-news |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [] |
| expected | No local 404 resources |
| actual | {"ok": true, "localHTTPErrors": [], "screenshot": "evidence/screenshots/supplemental-admin-_admin_right_sidebar_news.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | admin/src/App.jsx |
| recommended_fix | None |

## SUP-UI-vendor-_vendor_products

| Field | Value |
| --- | --- |
| application | vendor |
| module | supplemental |
| feature | Retest resource loading after audit image fixture correction /vendor/products |
| preconditions | Live isolated healthoil_audit database; synthetic fixtures only |
| steps | [] |
| expected | No local 404 resources |
| actual | {"ok": true, "localHTTPErrors": [], "screenshot": "evidence/screenshots/supplemental-vendor-_vendor_products.png"} |
| status | PASS |
| severity | Medium |
| evidence | [] |
| source | vendor/src/App.jsx |
| recommended_fix | None |

## INTEGRATION-RAZORPAY-ORDER

| Field | Value |
| --- | --- |
| application | backend |
| module | integration |
| feature | Real Razorpay Test Mode order create and fetch |
| preconditions | Configured key ID must have test-mode prefix; no actual payment requested |
| steps | ["Read only Razorpay key pair from backend configuration without logging values", "Require rzp_test_ key prefix", "Create INR 1.00 test order", "Fetch created order and compare amount/currency"] |
| expected | Real sandbox creates and returns matching test order |
| actual | {"provider": "Razorpay actual test API", "createdOrderId": "order_UIWch93JZGKUep", "fetchedOrderId": "order_UIWch93JZGKUep", "amount": 100, "currency": "INR", "status": "created", "paymentAttempted": false, "environment": "TEST"} |
| status | PASS |
| severity | High |
| evidence | [] |
| source | backend/controllers/orderController.js |
| recommended_fix | Provide valid Razorpay test credentials if blocked |

## STATICCHECK-BACKEND-SYNTAX

| Field | Value |
| --- | --- |
| application | backend |
| module | build |
| feature | All discovered backend JS files parse |
| preconditions | Installed Node.js; no app execution |
| steps | ["node --check backend/app.js", "node --check backend/fix.js", "node --check backend/server.js", "node --check backend/test-registration.js", "node --check backend/config/db.js", "node --check backend/controllers/adminController.js", "node --check backend/controllers/authController.js", "node --check backend/controllers/cartController.js", "node --check backend/controllers/cityController.js", "node --check backend/controllers/contactController.js", "node --check backend/controllers/notificationController.js", "node --check backend/controllers/orderController.js", "node --check backend/controllers/publicShopController.js", "node --check backend/controllers/rightSidebarNewsController.js", "node --check backend/controllers/vendorAnalyticsController.js", "node --check backend/controllers/vendorAuthController.js", "node --check backend/controllers/vendorOfferController.js", "node --check backend/controllers/vendorOnboardingController.js", "node --check backend/controllers/vendorOrderController.js", "node --check backend/controllers/vendorProductController.js", "node --check backend/controllers/vendorShopController.js", "node --check backend/controllers/wishlistController.js", "node --check backend/middleware/adminAuth.js", "node --check backend/middleware/authMiddleware.js", "node --check backend/middleware/newsUpload.js", "node --check backend/middleware/vendorAuth.js", "node --check backend/models/Admin.js", "node --check backend/models/Cart.js", "node --check backend/models/City.js", "node --check backend/models/ContactMessage.js", "node --check backend/models/InventoryLedger … (full evidence linked) |
| expected | All files parse successfully |
| actual | [{"file": "backend/app.js", "exit": 0, "stderr": ""}, {"file": "backend/fix.js", "exit": 0, "stderr": ""}, {"file": "backend/server.js", "exit": 0, "stderr": ""}, {"file": "backend/test-registration.js", "exit": 0, "stderr": ""}, {"file": "backend/config/db.js", "exit": 0, "stderr": ""}, {"file": "backend/controllers/adminController.js", "exit": 0, "stderr": ""}, {"file": "backend/controllers/authController.js", "exit": 0, "stderr": ""}, {"file": "backend/controllers/cartController.js", "exit": 0, "stderr": ""}, {"file": "backend/controllers/cityController.js", "exit": 0, "stderr": ""}, {"file": "backend/controllers/contactController.js", "exit": 0, "stderr": ""}, {"file": "backend/controllers/notificationController.js", "exit": 0, "stderr": ""}, {"file": "backend/controllers/orderController.js", "exit": 0, "stderr": ""}, {"file": "backend/controllers/publicShopController.js", "exit": 0, "stderr": ""}, {"file": "backend/controllers/rightSidebarNewsController.js", "exit": 0, "stderr": ""}, {"file": "backend/controllers/vendorAnalyticsController.js", "exit": 0, "stderr": ""}, {"file": "backend/controllers/vendorAuthController.js", "exit": 0, "stderr": ""}, {"file": "backend/controllers/vendorOfferController.js", "exit": 0, "stderr": ""}, {"file": "backend/controllers/vendorOnboardingController.js", "exit": 0, "stderr": ""}, {"file": "backend/controllers/vendorOrderController.js", "exit": 0, "stderr": ""}, {"file": "backend/controllers/vendorProductController.js", "exit": 0, "stderr": ""}, {"file": "backend/controllers/vendorShopController.js", "exit": 0, "stderr": ""}, {"file … (full evidence linked) |
| status | PASS |
| severity | High |
| evidence | evidence/static-checks.json |
| source | backend |
| recommended_fix | Correct any parse failures |

## STATICCHECK-NODE-ENGINES

| Field | Value |
| --- | --- |
| application | cross-panel |
| module | environment |
| feature | Installed direct dependency Node engine compatibility |
| preconditions | Installed package manifests and local Node |
| steps | ["Compare local version with direct dependency engines using semver"] |
| expected | All declared direct dependency Node ranges satisfied |
| actual | [{"app": "backend", "name": "cloudinary", "installed": "1.41.3", "nodeRequired": ">=0.6", "current": "v22.17.1", "satisfied": true}, {"app": "backend", "name": "cors", "installed": "2.8.6", "nodeRequired": ">= 0.10", "current": "v22.17.1", "satisfied": true}, {"app": "backend", "name": "dotenv", "installed": "17.4.2", "nodeRequired": ">=12", "current": "v22.17.1", "satisfied": true}, {"app": "backend", "name": "express", "installed": "5.2.1", "nodeRequired": ">= 18", "current": "v22.17.1", "satisfied": true}, {"app": "backend", "name": "google-auth-library", "installed": "11.1.0", "nodeRequired": ">=22", "current": "v22.17.1", "satisfied": true}, {"app": "backend", "name": "jsonwebtoken", "installed": "9.0.3", "nodeRequired": ">=12", "current": "v22.17.1", "satisfied": true}, {"app": "backend", "name": "mongoose", "installed": "9.9.1", "nodeRequired": ">=20.19.0", "current": "v22.17.1", "satisfied": true}, {"app": "backend", "name": "multer", "installed": "2.2.0", "nodeRequired": ">= 10.16.0", "current": "v22.17.1", "satisfied": true}, {"app": "backend", "name": "nodemailer", "installed": "9.0.5", "nodeRequired": ">=6.0.0", "current": "v22.17.1", "satisfied": true}, {"app": "backend", "name": "socket.io", "installed": "4.8.3", "nodeRequired": ">=10.2.0", "current": "v22.17.1", "satisfied": true}, {"app": "backend", "name": "xlsx", "installed": "0.18.5", "nodeRequired": ">=0.8", "current": "v22.17.1", "satisfied": true}, {"app": "backend", "name": "nodemon", "installed": "3.1.14", "nodeRequired": ">=10", "current": "v22.17.1", "satisfied": true}, {"app": "frontend", "name":  … (full evidence linked) |
| status | PASS |
| severity | High |
| evidence | evidence/static-checks.json |
| source | All four package manifests |
| recommended_fix | Use a supported Node release or compatible dependency version |

## STATICCHECK-ROUTE-INVENTORY

| Field | Value |
| --- | --- |
| application | backend |
| module | inventory |
| feature | Express runtime router stack matches endpoint inventory |
| preconditions | App imported without dotenv/database connection; dummy SDK constructor values; no listener |
| steps | ["Compare live Express Router declarations with inventoried mounted paths"] |
| expected | No missing or extra explicit HTTP operations |
| actual | {"actualCount": 150, "inventoryCount": 150, "missing": [], "unexpected": [], "routes": ["POST /api/auth/send-otp", "POST /api/auth/register", "POST /api/auth/login", "POST /api/auth/google-login", "POST /api/auth/forgot-password-otp", "POST /api/auth/reset-password", "GET /api/auth/me", "PUT /api/auth/me", "POST /api/auth/addresses", "DELETE /api/auth/addresses/:id", "DELETE /api/auth/delete-account", "DELETE /api/auth/me", "POST /api/admin/login", "GET /api/admin/stats", "GET /api/admin/users", "POST /api/admin/users", "PUT /api/admin/users/:id", "DELETE /api/admin/users/:id", "PUT /api/admin/users/:id/suspend", "GET /api/admin/vendors", "GET /api/admin/vendors/export-excel", "GET /api/admin/vendors/pending", "GET /api/admin/vendors/approved", "PATCH /api/admin/vendors/:id/approve", "PATCH /api/admin/vendors/:id/reject", "PUT /api/admin/vendors/:id/suspend", "POST /api/admin/vendors/:id/communication", "PUT /api/admin/vendors/:id", "DELETE /api/admin/vendors/:id", "GET /api/admin/products", "PATCH /api/admin/products/:id/approve", "PATCH /api/admin/products/:id/reject", "PUT /api/admin/products/:id", "DELETE /api/admin/products/:id", "GET /api/admin/orders", "PUT /api/admin/orders/:id/status", "PUT /api/admin/orders/:id/return", "DELETE /api/admin/orders/:id", "GET /api/admin/payments", "GET /api/admin/notifications", "PATCH /api/admin/notifications/mark-all-read", "PATCH /api/admin/notifications/:id/read", "DELETE /api/admin/notifications/:id", "DELETE /api/admin/notifications", "GET /api/admin/contacts", "PATCH /api/admin/contacts/:id", "DELETE /api/admin/contacts/:id",  … (full evidence linked) |
| status | PASS |
| severity | High |
| evidence | evidence/static-checks.json |
| source | backend/app.js and backend/routes |
| recommended_fix | Resolve inventory differences before claiming endpoint coverage |

## CHECK-backend-build

| Field | Value |
| --- | --- |
| application | backend |
| module | build |
| feature | Backend production build command |
| preconditions | Plain CommonJS Node backend |
| steps | ["Inspect backend/package.json"] |
| expected | Build is unnecessary for untranspiled JavaScript |
| actual | No build script; backend syntax and actual startup verified separately |
| status | NOT APPLICABLE |
| severity | Informational |
| evidence | backend/package.json |
| source | backend/package.json |
| recommended_fix | None |

## CHECK-backend-dependencies

| Field | Value |
| --- | --- |
| application | backend |
| module | tooling |
| feature | dependencies |
| preconditions | Installed project dependencies; local Node/npm; build API origin overridden to /api |
| steps | ["npm ls --depth=0 --json"] |
| expected | Command exits 0 |
| actual | {"application": "backend", "action": "dependencies", "exit_code": 0, "seconds": 3.295, "evidence": "evidence/backend-dependencies.log"} |
| status | PASS |
| severity | Medium |
| evidence | evidence/backend-dependencies.log |
| source | backend/package.json |
| recommended_fix | See corresponding raw command log |

## CHECK-backend-audit

| Field | Value |
| --- | --- |
| application | backend |
| module | tooling |
| feature | audit |
| preconditions | Installed project dependencies; local Node/npm; build API origin overridden to /api |
| steps | ["npm audit --json"] |
| expected | Command exits 0 |
| actual | {"application": "backend", "action": "audit", "exit_code": 1, "seconds": 7.857, "evidence": "evidence/backend-audit.log"} |
| status | FAIL |
| severity | High |
| evidence | evidence/backend-audit.log |
| source | backend/package.json:15 |
| recommended_fix | Review advisory paths in backend-audit.log, upgrade supported direct dependencies and verify compatibility, builds and behavioral regressions. |

## CHECK-frontend-dependencies

| Field | Value |
| --- | --- |
| application | frontend |
| module | tooling |
| feature | dependencies |
| preconditions | Installed project dependencies; local Node/npm; build API origin overridden to /api |
| steps | ["npm ls --depth=0 --json"] |
| expected | Command exits 0 |
| actual | {"application": "frontend", "action": "dependencies", "exit_code": 0, "seconds": 3.301, "evidence": "evidence/frontend-dependencies.log"} |
| status | PASS |
| severity | Medium |
| evidence | evidence/frontend-dependencies.log |
| source | frontend/package.json |
| recommended_fix | See corresponding raw command log |

## CHECK-frontend-audit

| Field | Value |
| --- | --- |
| application | frontend |
| module | tooling |
| feature | audit |
| preconditions | Installed project dependencies; local Node/npm; build API origin overridden to /api |
| steps | ["npm audit --json"] |
| expected | Command exits 0 |
| actual | {"application": "frontend", "action": "audit", "exit_code": 1, "seconds": 6.111, "evidence": "evidence/frontend-audit.log"} |
| status | FAIL |
| severity | High |
| evidence | evidence/frontend-audit.log |
| source | frontend/package.json:12 |
| recommended_fix | Review advisory paths in frontend-audit.log and upgrade affected dependencies with compatibility and regression checks. |

## CHECK-admin-dependencies

| Field | Value |
| --- | --- |
| application | admin |
| module | tooling |
| feature | dependencies |
| preconditions | Installed project dependencies; local Node/npm; build API origin overridden to /api |
| steps | ["npm ls --depth=0 --json"] |
| expected | Command exits 0 |
| actual | {"application": "admin", "action": "dependencies", "exit_code": 0, "seconds": 4.235, "evidence": "evidence/admin-dependencies.log"} |
| status | PASS |
| severity | Medium |
| evidence | evidence/admin-dependencies.log |
| source | admin/package.json |
| recommended_fix | See corresponding raw command log |

## CHECK-admin-audit

| Field | Value |
| --- | --- |
| application | admin |
| module | tooling |
| feature | audit |
| preconditions | Installed project dependencies; local Node/npm; build API origin overridden to /api |
| steps | ["npm audit --json"] |
| expected | Command exits 0 |
| actual | {"application": "admin", "action": "audit", "exit_code": 1, "seconds": 5.325, "evidence": "evidence/admin-audit.log"} |
| status | FAIL |
| severity | High |
| evidence | evidence/admin-audit.log |
| source | admin/package.json:12 |
| recommended_fix | Review advisory paths in admin-audit.log and upgrade affected dependencies with compatibility and regression checks. |

## CHECK-vendor-dependencies

| Field | Value |
| --- | --- |
| application | vendor |
| module | tooling |
| feature | dependencies |
| preconditions | Installed project dependencies; local Node/npm; build API origin overridden to /api |
| steps | ["npm ls --depth=0 --json"] |
| expected | Command exits 0 |
| actual | {"application": "vendor", "action": "dependencies", "exit_code": 0, "seconds": 5.25, "evidence": "evidence/vendor-dependencies.log"} |
| status | PASS |
| severity | Medium |
| evidence | evidence/vendor-dependencies.log |
| source | vendor/package.json |
| recommended_fix | See corresponding raw command log |

## CHECK-vendor-audit

| Field | Value |
| --- | --- |
| application | vendor |
| module | tooling |
| feature | audit |
| preconditions | Installed project dependencies; local Node/npm; build API origin overridden to /api |
| steps | ["npm audit --json"] |
| expected | Command exits 0 |
| actual | {"application": "vendor", "action": "audit", "exit_code": 1, "seconds": 8.032, "evidence": "evidence/vendor-audit.log"} |
| status | FAIL |
| severity | High |
| evidence | evidence/vendor-audit.log |
| source | vendor/package.json:12 |
| recommended_fix | Review advisory paths in vendor-audit.log and upgrade affected dependencies with compatibility and regression checks. |

## CHECK-frontend-build

| Field | Value |
| --- | --- |
| application | frontend |
| module | tooling |
| feature | build |
| preconditions | Installed project dependencies; local Node/npm; build API origin overridden to /api |
| steps | ["npm run build -- --outDir docs/testing/evidence/builds/frontend"] |
| expected | Command exits 0 |
| actual | {"application": "frontend", "action": "build", "exit_code": 0, "seconds": 7.333, "evidence": "evidence/frontend-build.log"} |
| status | PASS |
| severity | Medium |
| evidence | evidence/frontend-build.log |
| source | frontend/package.json |
| recommended_fix | See corresponding raw command log |

## CHECK-frontend-lint

| Field | Value |
| --- | --- |
| application | frontend |
| module | tooling |
| feature | lint |
| preconditions | Installed project dependencies; local Node/npm; build API origin overridden to /api |
| steps | ["npm run lint"] |
| expected | Command exits 0 |
| actual | {"application": "frontend", "action": "lint", "exit_code": 2, "seconds": 8.013, "evidence": "evidence/frontend-lint.log"} |
| status | FAIL |
| severity | Medium |
| evidence | evidence/frontend-lint.log |
| source | frontend/package.json:9 |
| recommended_fix | Provide a compatible eslint.config file and run lint against project sources. |

## CHECK-admin-build

| Field | Value |
| --- | --- |
| application | admin |
| module | tooling |
| feature | build |
| preconditions | Installed project dependencies; local Node/npm; build API origin overridden to /api |
| steps | ["npm run build -- --outDir docs/testing/evidence/builds/admin"] |
| expected | Command exits 0 |
| actual | {"application": "admin", "action": "build", "exit_code": 0, "seconds": 7.774, "evidence": "evidence/admin-build.log"} |
| status | PASS |
| severity | Medium |
| evidence | evidence/admin-build.log |
| source | admin/package.json |
| recommended_fix | See corresponding raw command log |

## CHECK-admin-lint

| Field | Value |
| --- | --- |
| application | admin |
| module | tooling |
| feature | lint |
| preconditions | Installed project dependencies; local Node/npm; build API origin overridden to /api |
| steps | ["npm run lint"] |
| expected | Command exits 0 |
| actual | {"application": "admin", "action": "lint", "exit_code": 1, "seconds": 3.337, "evidence": "evidence/admin-lint.log"} |
| status | FAIL |
| severity | Medium |
| evidence | evidence/admin-lint.log |
| source | admin/src/admin/SendVendorLinkModal.jsx:19 |
| recommended_fix | Call hooks unconditionally or render a separate mounted modal component after the visibility guard; verify opening/closing and changing vendors. |

## CHECK-vendor-build

| Field | Value |
| --- | --- |
| application | vendor |
| module | tooling |
| feature | build |
| preconditions | Installed project dependencies; local Node/npm; build API origin overridden to /api |
| steps | ["npm run build -- --outDir docs/testing/evidence/builds/vendor"] |
| expected | Command exits 0 |
| actual | {"application": "vendor", "action": "build", "exit_code": 0, "seconds": 7.324, "evidence": "evidence/vendor-build.log"} |
| status | PASS |
| severity | Medium |
| evidence | evidence/vendor-build.log |
| source | vendor/package.json |
| recommended_fix | See corresponding raw command log |

## CHECK-vendor-lint

| Field | Value |
| --- | --- |
| application | vendor |
| module | tooling |
| feature | lint |
| preconditions | Installed project dependencies; local Node/npm; build API origin overridden to /api |
| steps | ["npm run lint"] |
| expected | Command exits 0 |
| actual | {"application": "vendor", "action": "lint", "exit_code": 0, "seconds": 2.605, "evidence": "evidence/vendor-lint.log"} |
| status | PASS |
| severity | Medium |
| evidence | evidence/vendor-lint.log |
| source | vendor/package.json |
| recommended_fix | See corresponding raw command log |

## STATIC-OAUTH

| Field | Value |
| --- | --- |
| application | backend |
| module | source review |
| feature | Google verification failure falls back to decoded claims |
| preconditions | Read-only source inspection; no exploit performed |
| steps | ["Inspect backend/controllers/authController.js:345"] |
| expected | Only successfully verified identity tokens may authenticate |
| actual | Verification catch path accepts decoded claims after an audience comparison |
| status | FAIL |
| severity | Critical |
| evidence | {"source": "backend/controllers/authController.js", "line": 345, "method": "static implementation review"} |
| source | backend/controllers/authController.js:345 |
| recommended_fix | Remove decode-only fallback; fail closed and use the official verifier with bounded clock handling |

## STATIC-VENDOR-OTP

| Field | Value |
| --- | --- |
| application | backend |
| module | source review |
| feature | Vendor OTP has a fixed code and no persisted challenge |
| preconditions | Read-only source inspection; no exploit performed |
| steps | ["Inspect backend/controllers/vendorAuthController.js:60"] |
| expected | Unique expiring challenge tied to recipient, purpose, attempts and session |
| actual | Source compares against a fixed literal; sender returns a mock success |
| status | FAIL |
| severity | Critical |
| evidence | {"source": "backend/controllers/vendorAuthController.js", "line": 60, "method": "static implementation review"} |
| source | backend/controllers/vendorAuthController.js:60 |
| recommended_fix | Replace mock implementation with a verified challenge lifecycle and approved test delivery |

## STATIC-SECRET

| Field | Value |
| --- | --- |
| application | backend |
| module | source review |
| feature | Authentication configuration silently falls back to a fixed signing secret |
| preconditions | Read-only source inspection; no exploit performed |
| steps | ["Inspect backend/middleware/authMiddleware.js:10"] |
| expected | Startup rejects absent signing configuration |
| actual | Missing configuration selects a source-defined value |
| status | FAIL |
| severity | High |
| evidence | {"source": "backend/middleware/authMiddleware.js", "line": 10, "method": "static implementation review"} |
| source | backend/middleware/authMiddleware.js:10 |
| recommended_fix | Validate required configuration at startup; remove fallback consistently across issuers and middleware |

## STATIC-UPLOAD

| Field | Value |
| --- | --- |
| application | backend |
| module | source review |
| feature | Vendor and product cloud uploads lack request file-size limits |
| preconditions | Read-only source inspection; no exploit performed |
| steps | ["Inspect backend/routes/vendorRoutes.js:35"] |
| expected | All upload routes enforce type, size and ownership before storage |
| actual | Vendor upload has no limits; product Cloudinary upload also has no limits; news and CSV uploads do have limits |
| status | FAIL |
| severity | High |
| evidence | {"source": "backend/routes/vendorRoutes.js", "line": 35, "method": "static implementation review"} |
| source | backend/routes/vendorRoutes.js:35 |
| recommended_fix | Add strict request limits, verified content types and early ownership checks |

## STATIC-CSV-LEDGER

| Field | Value |
| --- | --- |
| application | backend |
| module | source review |
| feature | CSV inventory imports bypass InventoryLedger |
| preconditions | Read-only source inspection; no exploit performed |
| steps | ["Inspect backend/controllers/vendorProductController.js:754"] |
| expected | Every persisted stock change has a matching ledger entry |
| actual | CSV path saves product stock and increments a counter without writing a ledger entry |
| status | FAIL |
| severity | High |
| evidence | {"source": "backend/controllers/vendorProductController.js", "line": 754, "method": "static implementation review"} |
| source | backend/controllers/vendorProductController.js:754 |
| recommended_fix | Use one shared atomic adjustment operation for imports and manual edits |

## STATIC-PAYMENT-IDEMPOTENCY

| Field | Value |
| --- | --- |
| application | backend |
| module | source review |
| feature | Payment creation lacks a database-enforced payment claim |
| preconditions | Read-only source inspection; no exploit performed |
| steps | ["Inspect backend/controllers/orderController.js:631"] |
| expected | Concurrent callbacks claim payment once at database level |
| actual | Order payment ID is indexed but not unique; handler performs check then write; multi-vendor orders legitimately share payment IDs |
| status | FAIL |
| severity | High |
| evidence | {"source": "backend/controllers/orderController.js", "line": 631, "method": "static implementation review"} |
| source | backend/controllers/orderController.js:631 |
| recommended_fix | Introduce a unique payment claim/reconciliation record and atomic allocation; do not simply make Order payment ID unique |

## STATIC-COUPON-PRICING

| Field | Value |
| --- | --- |
| application | backend |
| module | source review |
| feature | Checkout pricing ignores dynamic vendor offers |
| preconditions | Read-only source inspection; no exploit performed |
| steps | ["Inspect backend/controllers/orderController.js:218"] |
| expected | Coupon preview and checkout share authoritative vendor-offer rules |
| actual | Public coupon validation queries Offer; checkout only uses two fixed codes |
| status | FAIL |
| severity | High |
| evidence | {"source": "backend/controllers/orderController.js", "line": 218, "method": "static implementation review"} |
| source | backend/controllers/orderController.js:218 |
| recommended_fix | Share server-side Offer validation across preview/payment and atomically reserve usage |

## STATIC-MOBILE-WALLET

| Field | Value |
| --- | --- |
| application | backend |
| module | source review |
| feature | Mobile accounts have no wallet or coin persistence fields |
| preconditions | Read-only source inspection; no exploit performed |
| steps | ["Inspect backend/models/MobileUser.js:3"] |
| expected | Mobile wallet behavior persists safely or is explicitly unsupported |
| actual | MobileUser schema lacks walletBalance, coins and walletTransactions; cancellation uses WebsiteUser |
| status | FAIL |
| severity | High |
| evidence | {"source": "backend/models/MobileUser.js", "line": 3, "method": "static implementation review"} |
| source | backend/models/MobileUser.js:3 |
| recommended_fix | Define supported mobile financial model and resolve correct user model consistently |

## STATIC-SETTLEMENTS

| Field | Value |
| --- | --- |
| application | vendor |
| module | source review |
| feature | Vendor settlements display fixed sample financial figures |
| preconditions | Read-only source inspection; no exploit performed |
| steps | ["Inspect vendor/src/vendor/pages/AdditionalPages.jsx:68"] |
| expected | Financial figures come from persisted settlement records |
| actual | Settlement IDs, periods and totals are literal sample data in the rendered component |
| status | FAIL |
| severity | High |
| evidence | {"source": "vendor/src/vendor/pages/AdditionalPages.jsx", "line": 68, "method": "static implementation review"} |
| source | vendor/src/vendor/pages/AdditionalPages.jsx:68 |
| recommended_fix | Implement backed settlement data or explicitly remove unsupported claims after approval |

## STATIC-NEWS-SEED

| Field | Value |
| --- | --- |
| application | backend |
| module | source review |
| feature | Importing news controller creates promotional records automatically |
| preconditions | Read-only source inspection; no exploit performed |
| steps | ["Inspect backend/controllers/rightSidebarNewsController.js:108"] |
| expected | Content seeding is explicit and environment controlled |
| actual | Import starts a count-and-insert operation with default promotional content |
| status | FAIL |
| severity | Medium |
| evidence | {"source": "backend/controllers/rightSidebarNewsController.js", "line": 108, "method": "static implementation review"} |
| source | backend/controllers/rightSidebarNewsController.js:108 |
| recommended_fix | Move seeding to an explicit opt-in maintenance command |

## STATIC-SMTP

| Field | Value |
| --- | --- |
| application | backend |
| module | source review |
| feature | Email delivery errors are swallowed |
| preconditions | Read-only source inspection; no exploit performed |
| steps | ["Inspect backend/utils/email.js:139"] |
| expected | Calling code can distinguish delivery failure from success |
| actual | sendEmail catches delivery error without rethrowing or returning failure |
| status | FAIL |
| severity | Medium |
| evidence | {"source": "backend/utils/email.js", "line": 139, "method": "static implementation review"} |
| source | backend/utils/email.js:139 |
| recommended_fix | Return a delivery result or propagate a safe failure; log queued versus delivered status accurately |

## STATIC-CORS

| Field | Value |
| --- | --- |
| application | backend |
| module | source review |
| feature | HTTP and socket origins allow every site |
| preconditions | Read-only source inspection; no exploit performed |
| steps | ["Inspect backend/app.js:19"] |
| expected | Origins match approved application hosts where credentialed access is needed |
| actual | HTTP cors() and server socket origin * are unrestricted; vendor client enables credentials |
| status | FAIL |
| severity | Medium |
| evidence | {"source": "backend/app.js", "line": 19, "method": "static implementation review"} |
| source | backend/app.js:19 |
| recommended_fix | Configure explicit environments/origins and align credentials behavior |
