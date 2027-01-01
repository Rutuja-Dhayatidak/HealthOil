# Phase 15A configuration and migration requirements

Date: 31 December 2026 (Asia/Kolkata). Approved scope: Phase 15A security/authentication only. No deployment or production data access. Original audit artifacts are preserved.

## Required settings

| Variable | Requirement / default |
| --- | --- |
| JWT_SECRET | Required; at least 32 bytes of securely generated, non-placeholder secret material. No default. Do not put this in frontend/VITE configuration. |
| CORS_ALLOWED_ORIGINS | Required in production; comma-separated exact HTTP(S) origins without paths or trailing slashes. No wildcard. In development, absent configuration permits localhost and 127.0.0.1 ports 5173/5174/5175. |
| TRUST_PROXY | Default false. Configure actual trusted proxy IPs/CIDRs or Express named ranges only. Blanket true/hop counts rejected. Keep backend directly reachable only through the intended trusted network. |
| GOOGLE_CLIENT_ID | Required for Google login; official verifier must succeed for the configured audience. |
| SMTP_HOST / SMTP_PORT | Existing SMTP transport settings. Use an approved nonproduction transport for tests. |
| SMTP_USER / SMTP_PASS | Required by authenticated SMTP services; no auth object is used when SMTP_USER is absent. |
| SMTP_FROM | Approved sender. Configure explicitly in deployment. |
| CLOUDINARY_CLOUD_NAME / CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET | Existing upload configuration. Approved nonproduction project required for real upload/download verification. |
| MONGODB_URI | Existing database configuration. Phase tests always create their own loopback database instead. |

See [security.env.example](../../../backend/security.env.example). It contains no usable secret or guessed production origin. Existing environment files were not rewritten. Provision/rotate secrets with the deployment secret manager; never paste them into reports or browser code. Rotating the signing key invalidates existing sessions and OTP digests, requiring sign-in / challenge resend.

## Thresholds

| Setting | Default | Meaning |
| --- | --- | --- |
| OTP_TTL_SECONDS | 300 | Explicit verification lifetime, configurable up to 900 seconds after old TTL index migration. |
| OTP_RESEND_SECONDS | 60 | Shared persisted cooldown per identity/platform/purpose/account. |
| OTP_MAX_ATTEMPTS | 5 | Global persisted challenge attempt count, max configurable 10. |
| AUTH_RATE_WINDOW_SECONDS | 900 | MongoDB-backed fixed window, shared across workers. |
| AUTH_LOGIN_LIMIT | 20 | Requests per endpoint/network/account in window; network-wide cap is 5× this value. |
| AUTH_SEND_LIMIT | 5 | OTP sending/password recovery requests per endpoint/network/account; network cap 5×. |
| AUTH_VERIFY_LIMIT | 20 | Registration, OTP verification and reset requests per endpoint/network/account; network cap 5×. |
| SOCKET_STATUS_INTERVAL_MS | 15000 | Recheck connected account/session status; admin suspension also disconnects immediately. Max 60000. |
| KYC_UPLOAD_MAX_BYTES | 5242880 | Per KYC file (5 MiB), max configurable 10 MiB. |
| IMAGE_UPLOAD_MAX_BYTES | 5242880 | Per product/profile image (5 MiB), max configurable 10 MiB. |

Rate keys are keyed hashes, not plaintext emails/tokens/IPs. Network and network/account counters expire automatically; they do not permanently lock a globally shared account. Do not trust client-supplied X-Forwarded-For unless a known proxy supplied it. Account/network tests verify both the default spoof-resistant behavior and explicit loopback-proxy behavior. HTTP 429 includes Retry-After; persistence failure denies authentication with 503. Fixed-window boundary bursts and distributed abuse require deployment monitoring/policy.

## Database/index migration (operator review required; not executed against production)

1. Deploy with database access sufficient to initialize the security indexes **before serving traffic**. Startup now waits for Otp/AuthRateLimit index initialization. Plan index builds against existing collection size and deployment practices.
2. Otp adds `key`, `platform`, `purpose`, `accountId`, `digest`, `nonce`, `expiresAt`, `resendAfter`, `attemptsRemaining`, `deliveryState` and `consumedAt`. Unique partial index: `{key:1}` where key is a string. TTL index: `{expiresAt:1}`, expireAfterSeconds 0. The key binds normalized identity, platform, purpose and account. Legacy plaintext documents are never accepted. Users with old challenges must request a new code.
3. Inspect existing Otp indexes. The old `{createdAt:1}` TTL index (`createdAt_1`, 300 seconds) is not dropped automatically. Remove that old TTL index in the approved migration so it cannot shorten a longer configured lifetime. Index removal does not delete account/order records. Retire legacy plaintext challenge material under the approved retention policy; no legacy record cleanup was performed here.
4. New AuthRateLimit collection uses the built-in unique `_id` and TTL `{expiresAt:1}`. No application data backfill is needed. It is the twentieth Mongoose model; original 19-model inventory remains preserved.
5. Vendor document subdocuments add Cloudinary public ID, resource type, format and delivery type. New fileLocation is a protected API path, never a public KYC delivery URL. No vendor/customer/order records are deleted.

## KYC/private media migration — BLOCKED

New KYC uploads request Cloudinary `authenticated` delivery. Existing public assets do not become private just because application routes are protected. In an operator-approved environment, inventory old references, move/copy them to authenticated storage, verify owner/admin retrieval, update document metadata and revoke/invalidate the old public delivery and caches. Verify original URLs are no longer accessible before closing BUG-029. Do not delete database records or perform unapproved remote uploads/deletions. This phase did not access or modify production assets.

The owner/admin download endpoint is `GET /api/vendors/documents/:vendorId/:documentId`, using Authorization Bearer authentication. No query-string application tokens are accepted. Server-side private download links expire after 60 seconds and are not sent to the client; the response is a no-store attachment with nosniff. Legacy public-only metadata returns 409 until migrated. Admin UI download handlers fetch an authenticated blob; no URL-token workaround was introduced.

Upload limits: KYC one file; product main image one plus gallery five; store profile logo/image/banner/cover at most one each (four total). Multipart fields max 20, field bytes 64 KiB. Images accept PNG/JPEG/WebP; KYC accepts PNG/JPEG/PDF. Extensions and declared MIME must agree; PNG container/dimensions, JPEG markers, WebP container size and PDF header/EOF are inspected. This is not full image decoding, antivirus or PDF sanitization. All files are checked before cloud access; foreign product uploads are rejected first. Multi-file uploads can consume up to six times the configured image limit in memory; align reverse-proxy request limits and deployment capacity. Provider-side partial failures may require asset cleanup/reconciliation.

Cloudinary documents that authenticated delivery protects both original and derived resources; private-download helpers provide time-limited retrieval. [Cloudinary media access](https://cloudinary.com/documentation/control_access_to_media), [upload API](https://cloudinary.com/documentation/image_upload_api_reference).

## Socket/CORS deployment

Vendor clients now send the session in the Socket.IO auth handshake. Server-created rooms preserve the existing vendor-ID room used by order emitters and add role-specific identity rooms. Foreign room requests are denied. Native/server clients without an Origin remain supported but still require valid authentication on protected HTTP/socket paths. Allowed browser origins receive credential-compatible CORS; disallowed origins receive 403 or handshake rejection.

Socket.IO CORS applies to polling, so an engine allowRequest check additionally restricts websocket origins. Handshake middleware authenticates sessions; periodic checks and explicit expiry timers handle connected sessions. [Socket.IO CORS](https://socket.io/docs/v4/handling-cors), [authentication middleware](https://socket.io/docs/v4/middlewares).

## Test execution

From `backend`, run `npm run test:security`. Install/reuse audit tools from `docs/testing/tools` and the cached MongoDB 7.0.14 binary. Test SMTP is a real loopback-only capture server using synthetic recipients. Test provider boundaries are mocked and labeled; no real external email or media operation is run. From the project root, `python docs/testing/phase15a/run_checks.py` runs only the scoped suite and three frontend builds, writing exclusively to this phase directory.

No Phase 15B work or deployment is authorized by this report.
