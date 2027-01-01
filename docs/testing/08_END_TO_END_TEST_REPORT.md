# Cross-panel end-to-end report

Audit date: 31 December 2026 (Asia/Kolkata). Scope: local isolated test environment; no deployment or application business-logic changes.

No complete paid browser-to-database workflow is claimed as PASS. API workflow segments used explicitly inserted paid-order fixtures. The Razorpay SDK test created/fetched an unpaid test order; it did not create a paid application order.

| Workflow | Requested path | Status | Executed portion / blocker |
| --- | --- | --- | --- |
| A | Vendor registration → KYC → approval → product → checkout → payment → fulfillment → review | BLOCKED | Registration/business/bank/product/approval and seeded-order fulfillment/review tested separately; Cloudinary KYC and completed Razorpay checkout not executed |
| B | Cancellation → stock → wallet → all panels | NOT TESTED | API cancellation/refund and duplicate checks executed; all-panel UI trace not executed |
| C | Within-window return → admin approval → wallet → restock | NOT TESTED | API segment executed using a paid-order fixture; full cross-panel UI trace not executed |
| D | Return after seven days rejected | NOT TESTED | API date boundary beyond seven days executed; full UI trace not executed |
| E | Admin news CRUD → customer visibility → global OFF | NOT TESTED | API create/edit/disable and global OFF verified; full two-browser visible synchronization not traced |
| F | Inventory adjustment → customer availability → ledger | NOT TESTED | Database/ledger adjustment checked; customer availability update after adjustment not traced |
| G | Two buyers purchase final unit | BLOCKED | No completed test payment workflow; manual stock concurrency test is separate and does not prove purchase safety |
| H | Duplicate payment verification, cancellation or refund | BLOCKED | Sequential cancellation/return approval and concurrent cancellation executed; duplicate paid callbacks not executed |

## Executed segments

| Test ID | Application | Feature / assertion | Status | Evidence |
| --- | --- | --- | --- | --- |
| VENDOR-INVENTORY | vendor | Stock adjustment persists matching ledger | PASS | [record](evidence/test-cases.json) |
| VENDOR-PRODUCT | vendor | Product create, approval and public discovery | PASS | [record](evidence/test-cases.json) |
| ORDER-ISOLATION | backend | Other customer cannot track or cancel order | PASS | [record](evidence/test-cases.json) |
| ORDER-FULFILLMENT | backend | Vendor acceptance, admin packing shipping delivery and verified buyer review | PASS | [record](evidence/test-cases.json) |
| ORDER-VENDOR-REJECT | backend | Vendor rejection restores stock and wallet | FAIL | [record](evidence/test-cases.json) |
| ORDER-CANCEL | backend | Eligible cancellation and sequential duplicate request | PASS | [record](evidence/test-cases.json) |
| ORDER-CANCEL-RACE | backend | Concurrent duplicate cancellations | FAIL | [record](evidence/test-cases.json) |
| ORDER-RETURN | backend | Return within seven days; admin refund and restock; duplicate approval | PASS | [record](evidence/test-cases.json) |
| ORDER-RETURN-EXPIRED | backend | Return after seven days | PASS | [record](evidence/test-cases.json) |
| ORDER-TERMINAL | backend | Admin cannot reopen cancelled order | FAIL | [record](evidence/test-cases.json) |
| NEWS-TOGGLE | backend | Admin sidebar setting synchronizes to public endpoint | PASS | [record](evidence/test-cases.json) |
| NEWS-TOGGLE-CONTRACT | admin | Sidebar global setting uses enabled contract | PASS | [record](evidence/test-cases.json) |
| ADMIN-COUNTS | admin | Dashboard counts match isolated database | PASS | [record](evidence/test-cases.json) |
| NEWS-CREATE | admin | Admin creates news visible to public, edits and disables it | PASS | [record](evidence/test-cases.json) |
| VENDOR-ONBOARDING | vendor | Vendor registration, business and bank details, application and admin approval | PASS | [record](evidence/test-cases.json) |

Screenshots and API/database observations are linked in the master ledger. No fake payment success, provider callback or document upload was introduced. Sequential duplicate cancellation/return checks passing do not negate the reproduced concurrent cancellation failure.
