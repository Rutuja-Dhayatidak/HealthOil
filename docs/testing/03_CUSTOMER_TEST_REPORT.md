# Customer test report

Audit date: 31 December 2026 (Asia/Kolkata). Scope: local isolated test environment; no deployment or application business-logic changes.

Scope includes executed API behavior and browser smoke assertions listed below. A rendered page, redirect or 4xx validation response does not prove every feature on that page. Exact preconditions, steps, expected/actual, severity, source and recommended fix for each ID are in [test-cases.json](evidence/test-cases.json).

| Test ID | Application | Feature / assertion | Status | Evidence |
| --- | --- | --- | --- | --- |
| AUTH-REGISTER | backend | Customer registration with fixture OTP and duplicate prevention | PASS | [record](evidence/test-cases.json) |
| AUTH-EXPIRED-OTP | backend | Customer registration rejects aged OTP before TTL cleanup | FAIL | [record](evidence/test-cases.json) |
| CART-PERSIST | frontend | Cart add, quantity update and persistence | PASS | [record](evidence/test-cases.json) |
| CART-NEGATIVE | frontend | Cart rejects negative quantities | FAIL | [record](evidence/test-cases.json) |
| ORDER-ISOLATION | backend | Other customer cannot track or cancel order | PASS | [record](evidence/test-cases.json) |
| ORDER-FULFILLMENT | backend | Vendor acceptance, admin packing shipping delivery and verified buyer review | PASS | [record](evidence/test-cases.json) |
| ORDER-VENDOR-REJECT | backend | Vendor rejection restores stock and wallet | FAIL | [record](evidence/test-cases.json) |
| ORDER-CANCEL | backend | Eligible cancellation and sequential duplicate request | PASS | [record](evidence/test-cases.json) |
| ORDER-CANCEL-RACE | backend | Concurrent duplicate cancellations | FAIL | [record](evidence/test-cases.json) |
| ORDER-RETURN | backend | Return within seven days; admin refund and restock; duplicate approval | PASS | [record](evidence/test-cases.json) |
| ORDER-RETURN-EXPIRED | backend | Return after seven days | PASS | [record](evidence/test-cases.json) |
| ORDER-TERMINAL | backend | Admin cannot reopen cancelled order | FAIL | [record](evidence/test-cases.json) |
| PUBLIC-CONTACT | frontend | Contact submission and newsletter duplicate prevention | PASS | [record](evidence/test-cases.json) |
| BROWSER-LOGIN-chromium-frontend | frontend | Browser login in chromium | PASS | [record](evidence/test-cases.json) |
| UI-ROUTE-chromium-frontend-_ | frontend | Route render and local resources / | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-frontend-_-1440.png) |
| UI-ROUTE-chromium-frontend-_products | frontend | Route render and local resources /products | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-frontend-_products-1440.png) |
| UI-ROUTE-chromium-frontend-_nearby_shops | frontend | Route render and local resources /nearby-shops | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-frontend-_nearby_shops-1440.png) |
| UI-ROUTE-chromium-frontend-_shop_details | frontend | Route render and local resources /shop-details | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-frontend-_shop_details-1440.png) |
| UI-ROUTE-chromium-frontend-_profile | frontend | Route render and local resources /profile | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-frontend-_profile-1440.png) |
| UI-ROUTE-chromium-frontend-_register | frontend | Route render and local resources /register | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-frontend-_register-1440.png) |
| UI-ROUTE-chromium-frontend-_forgot_password | frontend | Route render and local resources /forgot-password | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-frontend-_forgot_password-1440.png) |
| UI-ROUTE-chromium-frontend-_offers | frontend | Route render and local resources /offers | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-frontend-_offers-1440.png) |
| UI-ROUTE-chromium-frontend-_cart | frontend | Route render and local resources /cart | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-frontend-_cart-1440.png) |
| UI-ROUTE-chromium-frontend-_checkout | frontend | Route render and local resources /checkout | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-frontend-_checkout-1440.png) |
| UI-ROUTE-chromium-frontend-_about | frontend | Route render and local resources /about | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-frontend-_about-1440.png) |
| UI-ROUTE-chromium-frontend-_contact | frontend | Route render and local resources /contact | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-frontend-_contact-1440.png) |
| UI-ROUTE-chromium-frontend-_delivery_info | frontend | Route render and local resources /delivery-info | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-frontend-_delivery_info-1440.png) |
| UI-ROUTE-chromium-frontend-_returns | frontend | Route render and local resources /returns | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-frontend-_returns-1440.png) |
| UI-ROUTE-chromium-frontend-_faqs | frontend | Route render and local resources /faqs | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-frontend-_faqs-1440.png) |
| UI-ROUTE-chromium-frontend-_terms | frontend | Route render and local resources /terms | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-frontend-_terms-1440.png) |
| UI-ROUTE-chromium-frontend-_privacy | frontend | Route render and local resources /privacy | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-frontend-_privacy-1440.png) |
| UI-WIDTH-chromium-frontend-360 | frontend | Responsive viewport 360px in chromium | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-frontend-360.png) |
| UI-WIDTH-chromium-frontend-390 | frontend | Responsive viewport 390px in chromium | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-frontend-390.png) |
| UI-WIDTH-chromium-frontend-768 | frontend | Responsive viewport 768px in chromium | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-frontend-768.png) |
| UI-WIDTH-chromium-frontend-1024 | frontend | Responsive viewport 1024px in chromium | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-frontend-1024.png) |
| UI-WIDTH-chromium-frontend-1440 | frontend | Responsive viewport 1440px in chromium | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-frontend-1440.png) |
| UI-WIDTH-chromium-frontend-1920 | frontend | Responsive viewport 1920px in chromium | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-frontend-1920.png) |
| UI-REFRESH-chromium-frontend | frontend | Authenticated dashboard refresh retains session | PASS | [record](evidence/test-cases.json) |
| BROWSER-LOGIN-firefox-frontend | frontend | Browser login in firefox | PASS | [record](evidence/test-cases.json) |
| UI-ROUTE-firefox-frontend-_ | frontend | Route render and local resources / | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-frontend-_-1440.png) |
| UI-WIDTH-firefox-frontend-360 | frontend | Responsive viewport 360px in firefox | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-frontend-360.png) |
| UI-WIDTH-firefox-frontend-390 | frontend | Responsive viewport 390px in firefox | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-frontend-390.png) |
| UI-WIDTH-firefox-frontend-768 | frontend | Responsive viewport 768px in firefox | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-frontend-768.png) |
| UI-WIDTH-firefox-frontend-1024 | frontend | Responsive viewport 1024px in firefox | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-frontend-1024.png) |
| UI-WIDTH-firefox-frontend-1440 | frontend | Responsive viewport 1440px in firefox | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-frontend-1440.png) |
| UI-WIDTH-firefox-frontend-1920 | frontend | Responsive viewport 1920px in firefox | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-frontend-1920.png) |
| UI-REFRESH-firefox-frontend | frontend | Authenticated dashboard refresh retains session | PASS | [record](evidence/test-cases.json) |
| BROWSER-LOGIN-webkit-frontend | frontend | Browser login in webkit | PASS | [record](evidence/test-cases.json) |
| UI-ROUTE-webkit-frontend-_ | frontend | Route render and local resources / | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-frontend-_-1440.png) |
| UI-WIDTH-webkit-frontend-360 | frontend | Responsive viewport 360px in webkit | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-frontend-360.png) |
| UI-WIDTH-webkit-frontend-390 | frontend | Responsive viewport 390px in webkit | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-frontend-390.png) |
| UI-WIDTH-webkit-frontend-768 | frontend | Responsive viewport 768px in webkit | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-frontend-768.png) |
| UI-WIDTH-webkit-frontend-1024 | frontend | Responsive viewport 1024px in webkit | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-frontend-1024.png) |
| UI-WIDTH-webkit-frontend-1440 | frontend | Responsive viewport 1440px in webkit | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-frontend-1440.png) |
| UI-WIDTH-webkit-frontend-1920 | frontend | Responsive viewport 1920px in webkit | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-frontend-1920.png) |
| UI-REFRESH-webkit-frontend | frontend | Authenticated dashboard refresh retains session | PASS | [record](evidence/test-cases.json) |
| SUP-ADDRESS | frontend | Address add update and persistence | PASS | [record](evidence/test-cases.json) |
| SUP-WISHLIST | frontend | Wishlist adds and persists product | PASS | [record](evidence/test-cases.json) |
| CHECK-frontend-dependencies | frontend | dependencies | PASS | [record](evidence/test-cases.json) |
| CHECK-frontend-audit | frontend | audit | FAIL | [record](evidence/test-cases.json) |
| CHECK-frontend-build | frontend | build | PASS | [record](evidence/test-cases.json) |
| CHECK-frontend-lint | frontend | lint | FAIL | [record](evidence/test-cases.json) |

## Unverified behavior

All control-specific cases and full workflow cases retain NOT TESTED/BLOCKED status in the master ledger. Real checkout, uploaded KYC, external map interactions, all dialog paths, full accessibility and every responsive page combination are not verified. See [end-to-end report](08_END_TO_END_TEST_REPORT.md) and [UI report](11_UI_RESPONSIVE_TEST_REPORT.md).
