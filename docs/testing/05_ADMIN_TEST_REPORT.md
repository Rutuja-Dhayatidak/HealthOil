# Admin test report

Audit date: 31 December 2026 (Asia/Kolkata). Scope: local isolated test environment; no deployment or application business-logic changes.

Scope includes executed API behavior and browser smoke assertions listed below. A rendered page, redirect or 4xx validation response does not prove every feature on that page. Exact preconditions, steps, expected/actual, severity, source and recommended fix for each ID are in [test-cases.json](evidence/test-cases.json).

| Test ID | Application | Feature / assertion | Status | Evidence |
| --- | --- | --- | --- | --- |
| ORDER-RETURN | backend | Return within seven days; admin refund and restock; duplicate approval | PASS | [record](evidence/test-cases.json) |
| ORDER-RETURN-EXPIRED | backend | Return after seven days | PASS | [record](evidence/test-cases.json) |
| NEWS-TOGGLE | backend | Admin sidebar setting synchronizes to public endpoint | PASS | [record](evidence/test-cases.json) |
| NEWS-TOGGLE-CONTRACT | admin | Sidebar global setting uses enabled contract | PASS | [record](evidence/test-cases.json) |
| ADMIN-COUNTS | admin | Dashboard counts match isolated database | PASS | [record](evidence/test-cases.json) |
| NEWS-CREATE | admin | Admin creates news visible to public, edits and disables it | PASS | [record](evidence/test-cases.json) |
| BROWSER-LOGIN-chromium-admin | admin | Browser login in chromium | PASS | [record](evidence/test-cases.json) |
| UI-ROUTE-chromium-admin-_admin | admin | Route render and local resources /admin | FAIL | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-admin-_admin-1440.png) |
| UI-ROUTE-chromium-admin-_ | admin | Route render and local resources / | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-admin-_-1440.png) |
| UI-ROUTE-chromium-admin-_admin_dashboard | admin | Route render and local resources /admin/dashboard | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-admin-_admin_dashboard-1440.png) |
| UI-ROUTE-chromium-admin-_admin_products | admin | Route render and local resources /admin/products | BLOCKED | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-admin-_admin_products-1440.png) |
| UI-ROUTE-chromium-admin-_admin_orders | admin | Route render and local resources /admin/orders | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-admin-_admin_orders-1440.png) |
| UI-ROUTE-chromium-admin-_admin_users | admin | Route render and local resources /admin/users | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-admin-_admin_users-1440.png) |
| UI-ROUTE-chromium-admin-_admin_shops | admin | Route render and local resources /admin/shops | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-admin-_admin_shops-1440.png) |
| UI-ROUTE-chromium-admin-_admin_right_sidebar_news | admin | Route render and local resources /admin/right-sidebar-news | BLOCKED | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-admin-_admin_right_sidebar_news-1440.png) |
| UI-ROUTE-chromium-admin-_admin_cities | admin | Route render and local resources /admin/cities | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-admin-_admin_cities-1440.png) |
| UI-ROUTE-chromium-admin-_admin_verification | admin | Route render and local resources /admin/verification | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-admin-_admin_verification-1440.png) |
| UI-ROUTE-chromium-admin-_admin_approval | admin | Route render and local resources /admin/approval | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-admin-_admin_approval-1440.png) |
| UI-ROUTE-chromium-admin-_admin_returns | admin | Route render and local resources /admin/returns | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-admin-_admin_returns-1440.png) |
| UI-ROUTE-chromium-admin-_admin_payments | admin | Route render and local resources /admin/payments | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-admin-_admin_payments-1440.png) |
| UI-ROUTE-chromium-admin-_admin_support | admin | Route render and local resources /admin/support | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-admin-_admin_support-1440.png) |
| UI-ROUTE-chromium-admin-_admin_settings | admin | Route render and local resources /admin/settings | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-admin-_admin_settings-1440.png) |
| UI-WIDTH-chromium-admin-360 | admin | Responsive viewport 360px in chromium | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-admin-360.png) |
| UI-WIDTH-chromium-admin-390 | admin | Responsive viewport 390px in chromium | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-admin-390.png) |
| UI-WIDTH-chromium-admin-768 | admin | Responsive viewport 768px in chromium | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-admin-768.png) |
| UI-WIDTH-chromium-admin-1024 | admin | Responsive viewport 1024px in chromium | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-admin-1024.png) |
| UI-WIDTH-chromium-admin-1440 | admin | Responsive viewport 1440px in chromium | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-admin-1440.png) |
| UI-WIDTH-chromium-admin-1920 | admin | Responsive viewport 1920px in chromium | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/chromium-admin-1920.png) |
| UI-REFRESH-chromium-admin | admin | Authenticated dashboard refresh retains session | PASS | [record](evidence/test-cases.json) |
| BROWSER-LOGIN-firefox-admin | admin | Browser login in firefox | PASS | [record](evidence/test-cases.json) |
| UI-ROUTE-firefox-admin-_admin_dashboard | admin | Route render and local resources /admin/dashboard | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-admin-_admin_dashboard-1440.png) |
| UI-WIDTH-firefox-admin-360 | admin | Responsive viewport 360px in firefox | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-admin-360.png) |
| UI-WIDTH-firefox-admin-390 | admin | Responsive viewport 390px in firefox | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-admin-390.png) |
| UI-WIDTH-firefox-admin-768 | admin | Responsive viewport 768px in firefox | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-admin-768.png) |
| UI-WIDTH-firefox-admin-1024 | admin | Responsive viewport 1024px in firefox | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-admin-1024.png) |
| UI-WIDTH-firefox-admin-1440 | admin | Responsive viewport 1440px in firefox | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-admin-1440.png) |
| UI-WIDTH-firefox-admin-1920 | admin | Responsive viewport 1920px in firefox | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-admin-1920.png) |
| UI-REFRESH-firefox-admin | admin | Authenticated dashboard refresh retains session | PASS | [record](evidence/test-cases.json) |
| BROWSER-LOGIN-webkit-admin | admin | Browser login in webkit | PASS | [record](evidence/test-cases.json) |
| UI-ROUTE-webkit-admin-_admin_dashboard | admin | Route render and local resources /admin/dashboard | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-admin-_admin_dashboard-1440.png) |
| UI-WIDTH-webkit-admin-360 | admin | Responsive viewport 360px in webkit | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-admin-360.png) |
| UI-WIDTH-webkit-admin-390 | admin | Responsive viewport 390px in webkit | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-admin-390.png) |
| UI-WIDTH-webkit-admin-768 | admin | Responsive viewport 768px in webkit | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-admin-768.png) |
| UI-WIDTH-webkit-admin-1024 | admin | Responsive viewport 1024px in webkit | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-admin-1024.png) |
| UI-WIDTH-webkit-admin-1440 | admin | Responsive viewport 1440px in webkit | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-admin-1440.png) |
| UI-WIDTH-webkit-admin-1920 | admin | Responsive viewport 1920px in webkit | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-admin-1920.png) |
| UI-REFRESH-webkit-admin | admin | Authenticated dashboard refresh retains session | PASS | [record](evidence/test-cases.json) |
| SUP-CITY | admin | City area and pincode management | PASS | [record](evidence/test-cases.json) |
| SUP-PAYMENT-STATUS | admin | Payment view reflects successful paid orders | FAIL | [record](evidence/test-cases.json) |
| SUP-UI-admin-_admin_products | admin | Retest resource loading after audit image fixture correction /admin/products | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/supplemental-admin-_admin_products.png) |
| SUP-UI-admin-_admin_right_sidebar_news | admin | Retest resource loading after audit image fixture correction /admin/right-sidebar-news | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/supplemental-admin-_admin_right_sidebar_news.png) |
| CHECK-admin-dependencies | admin | dependencies | PASS | [record](evidence/test-cases.json) |
| CHECK-admin-audit | admin | audit | FAIL | [record](evidence/test-cases.json) |
| CHECK-admin-build | admin | build | PASS | [record](evidence/test-cases.json) |
| CHECK-admin-lint | admin | lint | FAIL | [record](evidence/test-cases.json) |

## Unverified behavior

All control-specific cases and full workflow cases retain NOT TESTED/BLOCKED status in the master ledger. Real checkout, uploaded KYC, external map interactions, all dialog paths, full accessibility and every responsive page combination are not verified. See [end-to-end report](08_END_TO_END_TEST_REPORT.md) and [UI report](11_UI_RESPONSIVE_TEST_REPORT.md).
