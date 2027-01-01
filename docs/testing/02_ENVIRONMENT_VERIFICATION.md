# Environment verification

Audit date: 31 December 2026 (Asia/Kolkata). Scope: local isolated test environment; no deployment or application business-logic changes.

Node v22.17.1, npm 11.6.3, Windows x64. Installed dependency trees returned exit 0 for all four apps. Test-only dependencies were installed under `docs/testing/tools`; application manifests/lockfiles were not changed. [Environment presence metadata](evidence/environment.json) contains key names and nonempty flags only. Existing configured Razorpay key mode: test.

The audit backend used a fresh MongoDB 7.0.14 single-node replica set on loopback with a unique `healthoil_audit_` database. It never connected to the configured project database. The newest MongoDB binary download was abandoned before any tests ran, then the explicitly selected 7.0.14 binary was used. All schema indexes initialized against the test DB. Tests use synthetic `.invalid` identities; ordinary server startup, including its news seed, occurred only against the isolated DB.

All four ports were available before startup; no existing service was stopped. Backend started on 5006, storefront 5173, admin 5174, vendor 5175. [Backend log](evidence/backend-startup.log), [storefront log](evidence/frontend-startup.log), [admin log](evidence/admin-startup.log), [vendor log](evidence/vendor-startup.log). All audit-owned services were stopped after execution; an active server is not part of the deliverable.

Application subprocesses received sanitized environment configuration and a fresh signing secret. SMTP pointed to closed loopback port 9; backend external HTTP requests were denied. This is a failure boundary, **not a mock provider success**. Browser external requests (fonts, stock images, map services) were blocked and excluded from application-network assertions. Browser resource results therefore do not establish third-party availability. A separate real Razorpay Test API create/fetch check was executed with test credentials; see integration report.

| App | Check | Exit | Seconds | Evidence |
| --- | --- | --- | --- | --- |
| backend | dependencies | 0 | 3.295 | [evidence/backend-dependencies.log](evidence/backend-dependencies.log) |
| backend | audit | 1 | 7.857 | [evidence/backend-audit.log](evidence/backend-audit.log) |
| frontend | dependencies | 0 | 3.301 | [evidence/frontend-dependencies.log](evidence/frontend-dependencies.log) |
| frontend | audit | 1 | 6.111 | [evidence/frontend-audit.log](evidence/frontend-audit.log) |
| admin | dependencies | 0 | 4.235 | [evidence/admin-dependencies.log](evidence/admin-dependencies.log) |
| admin | audit | 1 | 5.325 | [evidence/admin-audit.log](evidence/admin-audit.log) |
| vendor | dependencies | 0 | 5.25 | [evidence/vendor-dependencies.log](evidence/vendor-dependencies.log) |
| vendor | audit | 1 | 8.032 | [evidence/vendor-audit.log](evidence/vendor-audit.log) |
| frontend | build | 0 | 7.333 | [evidence/frontend-build.log](evidence/frontend-build.log) |
| frontend | lint | 2 | 8.013 | [evidence/frontend-lint.log](evidence/frontend-lint.log) |
| admin | build | 0 | 7.774 | [evidence/admin-build.log](evidence/admin-build.log) |
| admin | lint | 1 | 3.337 | [evidence/admin-lint.log](evidence/admin-lint.log) |
| vendor | build | 0 | 7.324 | [evidence/vendor-build.log](evidence/vendor-build.log) |
| vendor | lint | 0 | 2.605 | [evidence/vendor-lint.log](evidence/vendor-lint.log) |

Backend has no build script and its test script is an intentional failing placeholder. Existing `backend/test-registration.js` was not run because it targets the default backend without isolating data. Frontend builds used the normal command with an alternate output directory; this proves local compilation with local API configuration, not production environment correctness.
