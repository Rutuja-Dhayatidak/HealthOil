# Integration report

Audit date: 31 December 2026 (Asia/Kolkata). Scope: local isolated test environment; no deployment or application business-logic changes.

| Test ID | Application | Feature / assertion | Status | Evidence |
| --- | --- | --- | --- | --- |
| SOCKET-AUTH | backend | Socket connection requires authentication | FAIL | [record](evidence/test-cases.json) |
| INTEGRATION-RAZORPAY-ORDER | backend | Real Razorpay Test Mode order create and fetch | PASS | [record](evidence/test-cases.json) |
| STATIC-OAUTH | backend | Google verification failure falls back to decoded claims | FAIL | [record](evidence/test-cases.json) |
| STATIC-VENDOR-OTP | backend | Vendor OTP has a fixed code and no persisted challenge | FAIL | [record](evidence/test-cases.json) |
| STATIC-SMTP | backend | Email delivery errors are swallowed | FAIL | [record](evidence/test-cases.json) |

| Integration | Real sandbox result | Limit |
| --- | --- | --- |
| Razorpay test SDK order create + fetch | PASS | Actual provider response; INR 1.00 test order remained created/unpaid. No payment attempted. |
| Razorpay full application checkout / callback / refund | BLOCKED | Paid browser flow not completed; no real or mocked success claimed |
| Cloudinary | BLOCKED | Approved nonproduction project not established; upload/deletion not run |
| SMTP / WhatsApp | BLOCKED | No approved test inbox/recipient; no actual messages sent |
| Google identity | BLOCKED | No authorized identity/session; unsafe fallback reviewed statically |
| Socket connection | FAIL | Actual anonymous connection was accepted; authenticated delivery/reconnect not verified |
| Geolocation / maps | NOT TESTED | Browser external map requests blocked; permission and radius controls not exercised |

Full real-provider result: [sandbox-results.json](evidence/sandbox-results.json). Configured project secrets were never copied into reports. Production data and live-mode payment keys were not used.
