# Vendor test report

Audit date: 31 December 2026 (Asia/Kolkata). Scope: local isolated test environment; no deployment or application business-logic changes.

Scope includes executed API behavior and browser smoke assertions listed below. A rendered page, redirect or 4xx validation response does not prove every feature on that page. Exact preconditions, steps, expected/actual, severity, source and recommended fix for each ID are in [test-cases.json](evidence/test-cases.json).

| Test ID | Application | Feature / assertion | Status | Evidence |
| --- | --- | --- | --- | --- |
| AUTH-SUSPENDED-VENDOR | backend | Suspended vendor login and existing session restriction | FAIL | [record](evidence/test-cases.json) |
| AUTH-VENDOR-OTP-SEND | backend | Vendor OTP delivery contract | FAIL | [record](evidence/test-cases.json) |
| VENDOR-ISOLATION | vendor | Cross-vendor product and stock access | PASS | [record](evidence/test-cases.json) |
| VENDOR-INVENTORY | vendor | Stock adjustment persists matching ledger | PASS | [record](evidence/test-cases.json) |
| VENDOR-CONCURRENT-STOCK | vendor | Concurrent additive stock adjustments | FAIL | [record](evidence/test-cases.json) |
| VENDOR-PRODUCT | vendor | Product create, approval and public discovery | PASS | [record](evidence/test-cases.json) |
| VENDOR-EMPTY-VARIANTS | vendor | Empty product variants validation | FAIL | [record](evidence/test-cases.json) |
| VENDOR-ONBOARDING | vendor | Vendor registration, business and bank details, application and admin approval | PASS | [record](evidence/test-cases.json) |
| BROWSER-LOGIN-chromium-vendor | vendor | Browser login in chromium | PASS | [record](evidence/test-cases.json) |
| UI-ROUTE-chromium-vendor-_vendor_forgot_password | vendor | Route render and local resources /vendor/forgot-password | BLOCKED | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-vendor-_vendor_forgot_password-1440.png) |
| UI-ROUTE-chromium-vendor-_vendor_reset_password | vendor | Route render and local resources /vendor/reset-password | BLOCKED | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-vendor-_vendor_reset_password-1440.png) |
| UI-ROUTE-chromium-vendor-_vendor_register | vendor | Route render and local resources /vendor/register | BLOCKED | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-vendor-_vendor_register-1440.png) |
| UI-ROUTE-chromium-vendor-_vendor_kyc | vendor | Route render and local resources /vendor/kyc | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-vendor-_vendor_kyc-1440.png) |
| UI-ROUTE-chromium-vendor-_ | vendor | Route render and local resources / | BLOCKED | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-vendor-_-1440.png) |
| UI-ROUTE-chromium-vendor-_vendor_dashboard | vendor | Route render and local resources /vendor/dashboard | BLOCKED | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-vendor-_vendor_dashboard-1440.png) |
| UI-ROUTE-chromium-vendor-_vendor_orders | vendor | Route render and local resources /vendor/orders | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-vendor-_vendor_orders-1440.png) |
| UI-ROUTE-chromium-vendor-_vendor_products | vendor | Route render and local resources /vendor/products | BLOCKED | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-vendor-_vendor_products-1440.png) |
| UI-ROUTE-chromium-vendor-_vendor_products_add | vendor | Route render and local resources /vendor/products/add | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-vendor-_vendor_products_add-1440.png) |
| UI-ROUTE-chromium-vendor-_vendor_inventory | vendor | Route render and local resources /vendor/inventory | BLOCKED | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-vendor-_vendor_inventory-1440.png) |
| UI-ROUTE-chromium-vendor-_vendor_shop | vendor | Route render and local resources /vendor/shop | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-vendor-_vendor_shop-1440.png) |
| UI-ROUTE-chromium-vendor-_vendor_offers | vendor | Route render and local resources /vendor/offers | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-vendor-_vendor_offers-1440.png) |
| UI-ROUTE-chromium-vendor-_vendor_promotions | vendor | Route render and local resources /vendor/promotions | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-vendor-_vendor_promotions-1440.png) |
| UI-ROUTE-chromium-vendor-_vendor_settlements | vendor | Route render and local resources /vendor/settlements | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-vendor-_vendor_settlements-1440.png) |
| UI-ROUTE-chromium-vendor-_vendor_returns | vendor | Route render and local resources /vendor/returns | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-vendor-_vendor_returns-1440.png) |
| UI-ROUTE-chromium-vendor-_vendor_reviews | vendor | Route render and local resources /vendor/reviews | BLOCKED | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-vendor-_vendor_reviews-1440.png) |
| UI-ROUTE-chromium-vendor-_vendor_reports | vendor | Route render and local resources /vendor/reports | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-vendor-_vendor_reports-1440.png) |
| UI-ROUTE-chromium-vendor-_vendor_analytics | vendor | Route render and local resources /vendor/analytics | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-vendor-_vendor_analytics-1440.png) |
| UI-ROUTE-chromium-vendor-_vendor_notifications | vendor | Route render and local resources /vendor/notifications | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-vendor-_vendor_notifications-1440.png) |
| UI-ROUTE-chromium-vendor-_vendor_staff | vendor | Route render and local resources /vendor/staff | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-vendor-_vendor_staff-1440.png) |
| UI-ROUTE-chromium-vendor-_vendor_support | vendor | Route render and local resources /vendor/support | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-vendor-_vendor_support-1440.png) |
| UI-ROUTE-chromium-vendor-_vendor_help | vendor | Route render and local resources /vendor/help | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-vendor-_vendor_help-1440.png) |
| UI-ROUTE-chromium-vendor-_vendor_contact_support | vendor | Route render and local resources /vendor/contact-support | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-vendor-_vendor_contact_support-1440.png) |
| UI-ROUTE-chromium-vendor-_vendor_settings | vendor | Route render and local resources /vendor/settings | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-vendor-_vendor_settings-1440.png) |
| UI-ROUTE-chromium-vendor-_vendor_registration_details | vendor | Route render and local resources /vendor/registration-details | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-vendor-_vendor_registration_details-1440.png) |
| UI-WIDTH-chromium-vendor-360 | vendor | Responsive viewport 360px in chromium | BLOCKED | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-vendor-360.png) |
| UI-WIDTH-chromium-vendor-390 | vendor | Responsive viewport 390px in chromium | BLOCKED | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-vendor-390.png) |
| UI-WIDTH-chromium-vendor-768 | vendor | Responsive viewport 768px in chromium | BLOCKED | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-vendor-768.png) |
| UI-WIDTH-chromium-vendor-1024 | vendor | Responsive viewport 1024px in chromium | BLOCKED | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-vendor-1024.png) |
| UI-WIDTH-chromium-vendor-1440 | vendor | Responsive viewport 1440px in chromium | BLOCKED | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-vendor-1440.png) |
| UI-WIDTH-chromium-vendor-1920 | vendor | Responsive viewport 1920px in chromium | BLOCKED | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-vendor-1920.png) |
| UI-REFRESH-chromium-vendor | vendor | Authenticated dashboard refresh retains session | PASS | [record](evidence/test-cases.json) |
| BROWSER-LOGIN-firefox-vendor | vendor | Browser login in firefox | PASS | [record](evidence/test-cases.json) |
| UI-ROUTE-firefox-vendor-_vendor_dashboard | vendor | Route render and local resources /vendor/dashboard | BLOCKED | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-vendor-_vendor_dashboard-1440.png) |
| UI-WIDTH-firefox-vendor-360 | vendor | Responsive viewport 360px in firefox | BLOCKED | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-vendor-360.png) |
| UI-WIDTH-firefox-vendor-390 | vendor | Responsive viewport 390px in firefox | BLOCKED | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-vendor-390.png) |
| UI-WIDTH-firefox-vendor-768 | vendor | Responsive viewport 768px in firefox | BLOCKED | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-vendor-768.png) |
| UI-WIDTH-firefox-vendor-1024 | vendor | Responsive viewport 1024px in firefox | BLOCKED | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-vendor-1024.png) |
| UI-WIDTH-firefox-vendor-1440 | vendor | Responsive viewport 1440px in firefox | BLOCKED | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-vendor-1440.png) |
| UI-WIDTH-firefox-vendor-1920 | vendor | Responsive viewport 1920px in firefox | BLOCKED | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-vendor-1920.png) |
| UI-REFRESH-firefox-vendor | vendor | Authenticated dashboard refresh retains session | PASS | [record](evidence/test-cases.json) |
| BROWSER-LOGIN-webkit-vendor | vendor | Browser login in webkit | PASS | [record](evidence/test-cases.json) |
| UI-ROUTE-webkit-vendor-_vendor_dashboard | vendor | Route render and local resources /vendor/dashboard | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-vendor-_vendor_dashboard-1440.png) |
| UI-WIDTH-webkit-vendor-360 | vendor | Responsive viewport 360px in webkit | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-vendor-360.png) |
| UI-WIDTH-webkit-vendor-390 | vendor | Responsive viewport 390px in webkit | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-vendor-390.png) |
| UI-WIDTH-webkit-vendor-768 | vendor | Responsive viewport 768px in webkit | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-vendor-768.png) |
| UI-WIDTH-webkit-vendor-1024 | vendor | Responsive viewport 1024px in webkit | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-vendor-1024.png) |
| UI-WIDTH-webkit-vendor-1440 | vendor | Responsive viewport 1440px in webkit | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-vendor-1440.png) |
| UI-WIDTH-webkit-vendor-1920 | vendor | Responsive viewport 1920px in webkit | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-vendor-1920.png) |
| UI-REFRESH-webkit-vendor | vendor | Authenticated dashboard refresh retains session | PASS | [record](evidence/test-cases.json) |
| SUP-NEGATIVE-PRODUCT-EDIT | vendor | Product editing rejects negative prices and stock | FAIL | [record](evidence/test-cases.json) |
| SUP-INVENTORY-CSV | vendor | CSV export uses persisted product name and SKU | FAIL | [record](evidence/test-cases.json) |
| SUP-OFFER | vendor | Offer creation and coupon validation | PASS | [record](evidence/test-cases.json) |
| SUP-UI-vendor-_vendor_products | vendor | Retest resource loading after audit image fixture correction /vendor/products | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/supplemental-vendor-_vendor_products.png) |
| CHECK-vendor-dependencies | vendor | dependencies | PASS | [record](evidence/test-cases.json) |
| CHECK-vendor-audit | vendor | audit | FAIL | [record](evidence/test-cases.json) |
| CHECK-vendor-build | vendor | build | PASS | [record](evidence/test-cases.json) |
| CHECK-vendor-lint | vendor | lint | PASS | [record](evidence/test-cases.json) |
| STATIC-SETTLEMENTS | vendor | Vendor settlements display fixed sample financial figures | FAIL | [record](evidence/test-cases.json) |

## Unverified behavior

All control-specific cases and full workflow cases retain NOT TESTED/BLOCKED status in the master ledger. Real checkout, uploaded KYC, external map interactions, all dialog paths, full accessibility and every responsive page combination are not verified. See [end-to-end report](08_END_TO_END_TEST_REPORT.md) and [UI report](11_UI_RESPONSIVE_TEST_REPORT.md).
