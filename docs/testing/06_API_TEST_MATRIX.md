# API test matrix

Audit date: 31 December 2026 (Asia/Kolkata). Scope: local isolated test environment; no deployment or application business-logic changes.

Every mounted method/path appears below. Seven planned scenario dimensions are stored per operation in [api-matrix.json](evidence/api-matrix.json), including valid request, invalid request, missing fields, anonymous request, wrong role, database side effects and response/error contract. That file records authentication, role, expected/actual status, evidence and observations. A linked executed authorization case is not counted twice in the master ledger. Other targeted functional cases remain separate; full contract coverage is conservatively NOT TESTED even where a narrower probe succeeded.

Actual bodies/statuses are in [api-probes.json](evidence/api-probes.json) and [supplemental-probes.json](evidence/supplemental-probes.json). Supplemental checks use Supertest over the real HTTP listener. The main harness uses Node fetch over real HTTP. No Express handlers or Mongoose methods are mocked. Secrets/challenges are redacted.

| Method | Endpoint | Role | Observed statuses | Anonymous | Wrong role | Full valid contract |
| --- | --- | --- | --- | --- | --- | --- |
| GET | / | public | 200 | NOT APPLICABLE | NOT APPLICABLE | NOT TESTED |
| POST | /api/auth/send-otp | public | 400 | NOT APPLICABLE | NOT APPLICABLE | BLOCKED |
| POST | /api/auth/register | public | 201, 400 | NOT APPLICABLE | NOT APPLICABLE | NOT TESTED |
| POST | /api/auth/login | public | 200, 400, 401 | NOT APPLICABLE | NOT APPLICABLE | NOT TESTED |
| POST | /api/auth/google-login | public | 400 | NOT APPLICABLE | NOT APPLICABLE | BLOCKED |
| POST | /api/auth/forgot-password-otp | public | 400 | NOT APPLICABLE | NOT APPLICABLE | BLOCKED |
| POST | /api/auth/reset-password | public | 200, 400 | NOT APPLICABLE | NOT APPLICABLE | NOT TESTED |
| GET | /api/auth/me | customer | 200, 401, 403 | PASS | NOT TESTED | NOT TESTED |
| PUT | /api/auth/me | customer | 401 | PASS | NOT TESTED | NOT TESTED |
| POST | /api/auth/addresses | customer | 200, 401 | PASS | NOT TESTED | NOT TESTED |
| DELETE | /api/auth/addresses/:id | customer | 401 | PASS | NOT TESTED | NOT TESTED |
| DELETE | /api/auth/delete-account | customer | 401 | PASS | NOT TESTED | NOT TESTED |
| DELETE | /api/auth/me | customer | 401 | PASS | NOT TESTED | NOT TESTED |
| POST | /api/admin/login | public | 200, 400 | NOT APPLICABLE | NOT APPLICABLE | NOT TESTED |
| GET | /api/admin/stats | admin | 200, 401 | PASS | PASS | NOT TESTED |
| GET | /api/admin/users | admin | 200, 401 | PASS | PASS | NOT TESTED |
| POST | /api/admin/users | admin | 401 | PASS | PASS | NOT TESTED |
| PUT | /api/admin/users/:id | admin | 401 | PASS | PASS | NOT TESTED |
| DELETE | /api/admin/users/:id | admin | 401 | PASS | PASS | NOT TESTED |
| PUT | /api/admin/users/:id/suspend | admin | 401 | PASS | PASS | NOT TESTED |
| GET | /api/admin/vendors | admin | 200, 401 | PASS | PASS | NOT TESTED |
| GET | /api/admin/vendors/export-excel | admin | 200, 401 | PASS | PASS | NOT TESTED |
| GET | /api/admin/vendors/pending | admin | 200, 401 | PASS | PASS | NOT TESTED |
| GET | /api/admin/vendors/approved | admin | 200, 401 | PASS | PASS | NOT TESTED |
| PATCH | /api/admin/vendors/:id/approve | admin | 200, 401 | PASS | PASS | NOT TESTED |
| PATCH | /api/admin/vendors/:id/reject | admin | 401 | PASS | PASS | NOT TESTED |
| PUT | /api/admin/vendors/:id/suspend | admin | 401 | PASS | PASS | NOT TESTED |
| POST | /api/admin/vendors/:id/communication | admin | 401 | PASS | PASS | BLOCKED |
| PUT | /api/admin/vendors/:id | admin | 401 | PASS | PASS | NOT TESTED |
| DELETE | /api/admin/vendors/:id | admin | 401 | PASS | PASS | NOT TESTED |
| GET | /api/admin/products | admin | 200, 401 | PASS | PASS | NOT TESTED |
| PATCH | /api/admin/products/:id/approve | admin | 200, 401 | PASS | PASS | NOT TESTED |
| PATCH | /api/admin/products/:id/reject | admin | 401 | PASS | PASS | NOT TESTED |
| PUT | /api/admin/products/:id | admin | 401 | PASS | PASS | NOT TESTED |
| DELETE | /api/admin/products/:id | admin | 401 | PASS | PASS | NOT TESTED |
| GET | /api/admin/orders | admin | 200, 401 | PASS | PASS | NOT TESTED |
| PUT | /api/admin/orders/:id/status | admin | 200, 401 | PASS | PASS | NOT TESTED |
| PUT | /api/admin/orders/:id/return | admin | 200, 400, 401 | PASS | PASS | NOT TESTED |
| DELETE | /api/admin/orders/:id | admin | 401 | PASS | PASS | NOT TESTED |
| GET | /api/admin/payments | admin | 200, 401 | PASS | PASS | NOT TESTED |
| GET | /api/admin/notifications | admin | 200, 401 | PASS | PASS | NOT TESTED |
| PATCH | /api/admin/notifications/mark-all-read | admin | 401 | PASS | PASS | NOT TESTED |
| PATCH | /api/admin/notifications/:id/read | admin | 401 | PASS | PASS | NOT TESTED |
| DELETE | /api/admin/notifications/:id | admin | 401 | PASS | PASS | NOT TESTED |
| DELETE | /api/admin/notifications | admin | 401 | PASS | PASS | NOT TESTED |
| GET | /api/admin/contacts | admin | 200, 401 | PASS | PASS | NOT TESTED |
| PATCH | /api/admin/contacts/:id | admin | 401 | PASS | PASS | NOT TESTED |
| DELETE | /api/admin/contacts/:id | admin | 401 | PASS | PASS | NOT TESTED |
| GET | /api/admin/cities/active | admin | 401 | NOT TESTED | NOT TESTED | NOT TESTED |
| GET | /api/admin/cities | admin | 200, 401 | PASS | PASS | NOT TESTED |
| GET | /api/admin/cities/vendor-distribution | admin | 200, 401 | PASS | PASS | NOT TESTED |
| POST | /api/admin/cities | admin | 201, 401 | PASS | PASS | NOT TESTED |
| PUT | /api/admin/cities/:id | admin | 401 | PASS | PASS | NOT TESTED |
| DELETE | /api/admin/cities/:id | admin | 401 | PASS | PASS | NOT TESTED |
| PATCH | /api/admin/cities/:id/toggle | admin | 401 | PASS | PASS | NOT TESTED |
| POST | /api/admin/cities/:cityId/areas | admin | 201, 401 | PASS | PASS | NOT TESTED |
| PUT | /api/admin/cities/:cityId/areas/:areaId | admin | 401 | PASS | PASS | NOT TESTED |
| DELETE | /api/admin/cities/:cityId/areas/:areaId | admin | 401 | PASS | PASS | NOT TESTED |
| PATCH | /api/admin/cities/:cityId/areas/:areaId/toggle | admin | 401 | PASS | PASS | NOT TESTED |
| GET | /api/admin/right-sidebar-news/resources | admin | 200, 401 | PASS | PASS | NOT TESTED |
| PUT | /api/admin/right-sidebar-news/settings | admin | 200, 401 | PASS | PASS | NOT TESTED |
| PUT | /api/admin/right-sidebar-news/reorder | admin | 401 | PASS | PASS | NOT TESTED |
| GET | /api/admin/right-sidebar-news | admin | 200, 401 | PASS | PASS | NOT TESTED |
| POST | /api/admin/right-sidebar-news | admin | 201, 401 | PASS | PASS | NOT TESTED |
| GET | /api/admin/right-sidebar-news/:id | admin | 200, 401 | PASS | PASS | NOT TESTED |
| PUT | /api/admin/right-sidebar-news/:id | admin | 200, 401 | PASS | PASS | NOT TESTED |
| PATCH | /api/admin/right-sidebar-news/:id/status | admin | 401 | PASS | PASS | NOT TESTED |
| DELETE | /api/admin/right-sidebar-news/:id | admin | 401 | PASS | PASS | NOT TESTED |
| GET | /api/cities/active | public | 200 | NOT APPLICABLE | NOT APPLICABLE | NOT TESTED |
| GET | /api/cities | admin | 200, 401 | PASS | PASS | NOT TESTED |
| GET | /api/cities/vendor-distribution | admin | 200, 401 | PASS | PASS | NOT TESTED |
| POST | /api/cities | admin | 401 | PASS | PASS | NOT TESTED |
| PUT | /api/cities/:id | admin | 401 | PASS | PASS | NOT TESTED |
| DELETE | /api/cities/:id | admin | 401 | PASS | PASS | NOT TESTED |
| PATCH | /api/cities/:id/toggle | admin | 401 | PASS | PASS | NOT TESTED |
| POST | /api/cities/:cityId/areas | admin | 401 | PASS | PASS | NOT TESTED |
| PUT | /api/cities/:cityId/areas/:areaId | admin | 401 | PASS | PASS | NOT TESTED |
| DELETE | /api/cities/:cityId/areas/:areaId | admin | 401 | PASS | PASS | NOT TESTED |
| PATCH | /api/cities/:cityId/areas/:areaId/toggle | admin | 401 | PASS | PASS | NOT TESTED |
| POST | /api/vendors/register | public | 201, 400 | NOT APPLICABLE | NOT APPLICABLE | NOT TESTED |
| POST | /api/vendors/otp/send | public | 200 | NOT APPLICABLE | NOT APPLICABLE | NOT TESTED |
| POST | /api/vendors/otp/verify | public | No probe | NOT APPLICABLE | NOT APPLICABLE | NOT TESTED |
| POST | /api/vendors/login | public | 200, 400 | NOT APPLICABLE | NOT APPLICABLE | NOT TESTED |
| POST | /api/vendors/forgot-password | public | No probe | NOT APPLICABLE | NOT APPLICABLE | NOT TESTED |
| POST | /api/vendors/reset-password | public | 400 | NOT APPLICABLE | NOT APPLICABLE | NOT TESTED |
| POST | /api/vendors/onboarding/business | vendor | 200, 401, 403 | PASS | PASS | NOT TESTED |
| POST | /api/vendors/onboarding/documents | vendor | 401, 403 | PASS | PASS | BLOCKED |
| POST | /api/vendors/onboarding/pickup | vendor | 401, 403 | PASS | PASS | NOT TESTED |
| POST | /api/vendors/onboarding/bank | vendor | 200, 401, 403 | PASS | PASS | NOT TESTED |
| POST | /api/vendors/onboarding/submit | vendor | 200, 401, 403 | PASS | PASS | NOT TESTED |
| GET | /api/vendors/registration-details | vendor | 200, 401, 403 | PASS | PASS | NOT TESTED |
| PUT | /api/vendors/registration-details | vendor | 401, 403 | PASS | PASS | NOT TESTED |
| GET | /api/vendors/shop/profile | vendor | 200, 401, 403 | PASS | PASS | NOT TESTED |
| PUT | /api/vendors/shop/profile | vendor | 401, 403 | PASS | PASS | NOT TESTED |
| POST | /api/vendors/shop/profile/images | vendor | 401, 403 | PASS | PASS | BLOCKED |
| GET | /api/vendors/dashboard/stats | vendor | 200, 401, 403 | PASS | PASS | NOT TESTED |
| GET | /api/vendors/orders | vendor | 200, 401, 403 | PASS | PASS | NOT TESTED |
| PUT | /api/vendors/orders/:orderId/status | vendor | 200, 401, 403 | PASS | PASS | NOT TESTED |
| GET | /api/vendors/analytics/reports | vendor | 200, 401, 403 | PASS | PASS | NOT TESTED |
| GET | /api/vendors/offers | vendor | 200, 401, 403 | PASS | PASS | NOT TESTED |
| POST | /api/vendors/offers | vendor | 201, 401, 403 | PASS | PASS | NOT TESTED |
| PUT | /api/vendors/offers/:id | vendor | 401, 403 | PASS | PASS | NOT TESTED |
| PATCH | /api/vendors/offers/:id/status | vendor | 401, 403 | PASS | PASS | NOT TESTED |
| DELETE | /api/vendors/offers/:id | vendor | 401, 403 | PASS | PASS | NOT TESTED |
| GET | /api/v1/vendor/config/oil-options | public | 200 | NOT APPLICABLE | NOT APPLICABLE | NOT TESTED |
| POST | /api/v1/vendor/products | vendor | 201, 401, 403 | PASS | PASS | NOT TESTED |
| GET | /api/v1/vendor/products | vendor | 200, 401, 403 | PASS | PASS | NOT TESTED |
| GET | /api/v1/vendor/products/:id | vendor | 401, 403, 404 | PASS | PASS | NOT TESTED |
| PATCH | /api/v1/vendor/products/:id | vendor | 200, 401, 403 | PASS | PASS | NOT TESTED |
| POST | /api/v1/vendor/products/:id/publish | vendor | 401, 403 | PASS | PASS | NOT TESTED |
| POST | /api/v1/vendor/products/:id/images | vendor | 401, 403 | PASS | PASS | BLOCKED |
| GET | /api/v1/vendor/variants/check-sku | vendor | 400, 401, 403 | PASS | PASS | NOT TESTED |
| GET | /api/v1/vendor/inventory | vendor | 200, 401, 403 | PASS | PASS | NOT TESTED |
| PATCH | /api/v1/vendor/inventory/:variantId/adjust | vendor | 200, 401, 403, 404 | PASS | PASS | NOT TESTED |
| PATCH | /api/v1/vendor/inventory/:variantId/threshold | vendor | 401, 403 | PASS | PASS | NOT TESTED |
| GET | /api/v1/vendor/inventory/ledger | vendor | 200, 401, 403 | PASS | PASS | NOT TESTED |
| GET | /api/v1/vendor/inventory/export | vendor | 200, 401, 403 | PASS | PASS | NOT TESTED |
| POST | /api/v1/vendor/inventory/import | vendor | 401, 403 | PASS | PASS | NOT TESTED |
| GET | /api/v1/vendor/inventory/import/:jobId | vendor | 401, 403 | PASS | PASS | NOT TESTED |
| GET | /api/public/shops | public | 200 | NOT APPLICABLE | NOT APPLICABLE | NOT TESTED |
| GET | /api/public/shops/:id | public | No probe | NOT APPLICABLE | NOT APPLICABLE | NOT TESTED |
| GET | /api/public/products | public | 200 | NOT APPLICABLE | NOT APPLICABLE | NOT TESTED |
| GET | /api/public/check-pincode | public | 200, 400 | NOT APPLICABLE | NOT APPLICABLE | NOT TESTED |
| POST | /api/public/validate-coupon | public | 200, 400 | NOT APPLICABLE | NOT APPLICABLE | NOT TESTED |
| POST | /api/public/newsletter/subscribe | public | 200, 201, 400 | NOT APPLICABLE | NOT APPLICABLE | NOT TESTED |
| GET | /api/public/right-sidebar-news | public | 200 | NOT APPLICABLE | NOT APPLICABLE | NOT TESTED |
| POST | /api/public/contact | public | 201, 400 | NOT APPLICABLE | NOT APPLICABLE | NOT TESTED |
| GET | /api/cart | customer | 200, 401 | PASS | NOT TESTED | NOT TESTED |
| POST | /api/cart/add | customer | 200, 401 | PASS | NOT TESTED | NOT TESTED |
| PUT | /api/cart/update | customer | 200, 401 | PASS | NOT TESTED | NOT TESTED |
| DELETE | /api/cart/remove | customer | 401 | PASS | NOT TESTED | NOT TESTED |
| POST | /api/cart/merge | customer | 401 | PASS | NOT TESTED | NOT TESTED |
| GET | /api/wishlist | customer | 200, 401 | PASS | NOT TESTED | NOT TESTED |
| POST | /api/wishlist/add | customer | 200, 401 | PASS | NOT TESTED | NOT TESTED |
| POST | /api/wishlist/remove | customer | 401 | PASS | NOT TESTED | NOT TESTED |
| DELETE | /api/wishlist/remove | customer | 401 | PASS | NOT TESTED | NOT TESTED |
| DELETE | /api/wishlist/:id | customer | 401 | PASS | NOT TESTED | NOT TESTED |
| POST | /api/orders/create-razorpay-order | customer | 401 | PASS | NOT TESTED | BLOCKED |
| POST | /api/orders/verify-payment | customer | 401 | PASS | NOT TESTED | BLOCKED |
| POST | /api/orders/:id/return | customer | 200, 400, 401 | PASS | NOT TESTED | NOT TESTED |
| POST | /api/orders/:id/cancel | customer | 200, 400, 401, 404, 500 | PASS | NOT TESTED | NOT TESTED |
| GET | /api/orders/my-orders | customer | 200, 401 | PASS | NOT TESTED | NOT TESTED |
| GET | /api/orders/track/:id | customer | 401 | PASS | NOT TESTED | NOT TESTED |
| GET | /api/orders | customer | 200, 401 | PASS | NOT TESTED | NOT TESTED |
| GET | /api/orders/:id | customer | 200, 401, 404 | PASS | NOT TESTED | NOT TESTED |
| POST | /api/reviews | customer | 200, 400, 401 | PASS | NOT TESTED | NOT TESTED |
| GET | /api/reviews/vendor/:vendorId | public | 200 | NOT APPLICABLE | NOT APPLICABLE | NOT TESTED |
| PUT | /api/reviews/:id/feature | vendor | 401, 403 | PASS | PASS | NOT TESTED |
| PUT | /api/reviews/:id/reply | vendor | 401, 403 | PASS | PASS | NOT TESTED |
| GET | /api/reviews/shop/:vendorId | public | No probe | NOT APPLICABLE | NOT APPLICABLE | NOT TESTED |
