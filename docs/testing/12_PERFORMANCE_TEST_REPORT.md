# Performance and reliability

Audit date: 31 December 2026 (Asia/Kolkata). Scope: local isolated test environment; no deployment or application business-logic changes.

Controlled local read-only load hit `/api/public/products` on the isolated database: 200 requests per level, 800 total. No transactional/payment load was attempted. The fixture catalog is tiny and not representative of production. The server/browser/dev-build environment shares this workstation; no production SLA conclusion follows.

| Concurrent requests | Requests | Errors | p50 ms | p95 ms | Requests/sec |
| --- | --- | --- | --- | --- | --- |
| 10 | 200 | 0 | 48.82 | 69.34 | 166.42 |
| 25 | 200 | 0 | 94.4 | 125.45 | 194.77 |
| 50 | 200 | 0 | 173.53 | 228.34 | 208.16 |
| 100 | 200 | 0 | 321.21 | 452.89 | 208.14 |

[Raw load evidence](evidence/load.json). Levels are concurrent HTTP requests, not sustained user sessions.

| App | Total built JS bytes | Largest JS asset bytes |
| --- | --- | --- |
| frontend | 800075 | 799419 |
| admin | 1069157 | 1069157 |
| vendor | 1199878 | 1199878 |

All three builds warned about large chunks. Navigation durations in browser-evidence.json are measured around DOMContentLoaded plus a 400ms observation delay and screenshot work; **they are not Web Vitals, cold load time or reliable user-perceived page-load measurements**. Per-request HTTP timings appear in api-probes.json. Query explain plans on fixtures appear in query-explain.json.

Not measured: representative homepage/catalog/search/dashboard/checkout load time, LCP/INP/CLS, image throughput, sustained memory/RSS, socket recovery, server restart, DB failure recovery, network/payment interruption and full transactional 100-user load. These remain explicit NOT TESTED cases.
