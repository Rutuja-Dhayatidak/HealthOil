# UI, responsiveness and accessibility

Audit date: 31 December 2026 (Asia/Kolkata). Scope: local isolated test environment; no deployment or application business-logic changes.

Engines: chromium 160.0.8195.19, firefox 162.0.1, webkit 27.2. All three applications were logged in through actual browser forms in all three engines. Concrete Chromium route entries were visited at 1440px; redirects were recorded. Guest-only vendor registration/reset pages redirected for an authenticated session, so their underlying forms are NOT verified by those route checks. `/admin` without a trailing slash returned a Vite base-path 404. Parameterized edit routes and wildcard behaviors are not exhaustively tested.

At 360, 390, 768, 1024, 1440 and 1920px, representative storefront home/admin dashboard/vendor dashboard were checked in all three engines (54 viewport assertions). Scope: document horizontal overflow, local broken images, uncaught JS errors and one Tab focus observation. **This does not establish no overlaps, readable contrast, complete keyboard behavior or accessibility compliance.**

Initial synthetic `/favicon.svg` product/news images were invalid beneath admin/vendor bases. 23 affected raw assertions remain in runtime-results.json and are BLOCKED in the accepted ledger as fixture incidents. Corrected fixture retests are in supplemental-results.json; some original viewport combinations were not rerun. External images/fonts/maps were deliberately blocked; those failures are not application defects.

[Browser evidence](evidence/browser-evidence.json), [fixture correction](evidence/fixture-correction.json), [screenshots](evidence/screenshots/), [control sites](evidence/source-controls.json). Full-page home screenshots include offscreen reveal elements still hidden until scrolling; no blanket visual pass is inferred.

| Test ID | Application | Feature / assertion | Status | Evidence |
| --- | --- | --- | --- | --- |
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
| BROWSER-LOGIN-firefox-frontend | frontend | Browser login in firefox | PASS | [record](evidence/test-cases.json) |
| UI-ROUTE-firefox-frontend-_ | frontend | Route render and local resources / | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-frontend-_-1440.png) |
| UI-WIDTH-firefox-frontend-360 | frontend | Responsive viewport 360px in firefox | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-frontend-360.png) |
| UI-WIDTH-firefox-frontend-390 | frontend | Responsive viewport 390px in firefox | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-frontend-390.png) |
| UI-WIDTH-firefox-frontend-768 | frontend | Responsive viewport 768px in firefox | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-frontend-768.png) |
| UI-WIDTH-firefox-frontend-1024 | frontend | Responsive viewport 1024px in firefox | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-frontend-1024.png) |
| UI-WIDTH-firefox-frontend-1440 | frontend | Responsive viewport 1440px in firefox | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-frontend-1440.png) |
| UI-WIDTH-firefox-frontend-1920 | frontend | Responsive viewport 1920px in firefox | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-frontend-1920.png) |
| UI-REFRESH-firefox-frontend | frontend | Authenticated dashboard refresh retains session | PASS | [record](evidence/test-cases.json) |
| BROWSER-LOGIN-firefox-admin | admin | Browser login in firefox | PASS | [record](evidence/test-cases.json) |
| UI-ROUTE-firefox-admin-_admin_dashboard | admin | Route render and local resources /admin/dashboard | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-admin-_admin_dashboard-1440.png) |
| UI-WIDTH-firefox-admin-360 | admin | Responsive viewport 360px in firefox | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-admin-360.png) |
| UI-WIDTH-firefox-admin-390 | admin | Responsive viewport 390px in firefox | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-admin-390.png) |
| UI-WIDTH-firefox-admin-768 | admin | Responsive viewport 768px in firefox | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-admin-768.png) |
| UI-WIDTH-firefox-admin-1024 | admin | Responsive viewport 1024px in firefox | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-admin-1024.png) |
| UI-WIDTH-firefox-admin-1440 | admin | Responsive viewport 1440px in firefox | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-admin-1440.png) |
| UI-WIDTH-firefox-admin-1920 | admin | Responsive viewport 1920px in firefox | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-admin-1920.png) |
| UI-REFRESH-firefox-admin | admin | Authenticated dashboard refresh retains session | PASS | [record](evidence/test-cases.json) |
| BROWSER-LOGIN-firefox-vendor | vendor | Browser login in firefox | PASS | [record](evidence/test-cases.json) |
| UI-ROUTE-firefox-vendor-_vendor_dashboard | vendor | Route render and local resources /vendor/dashboard | BLOCKED | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-vendor-_vendor_dashboard-1440.png) |
| UI-WIDTH-firefox-vendor-360 | vendor | Responsive viewport 360px in firefox | BLOCKED | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-vendor-360.png) |
| UI-WIDTH-firefox-vendor-390 | vendor | Responsive viewport 390px in firefox | BLOCKED | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-vendor-390.png) |
| UI-WIDTH-firefox-vendor-768 | vendor | Responsive viewport 768px in firefox | BLOCKED | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-vendor-768.png) |
| UI-WIDTH-firefox-vendor-1024 | vendor | Responsive viewport 1024px in firefox | BLOCKED | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-vendor-1024.png) |
| UI-WIDTH-firefox-vendor-1440 | vendor | Responsive viewport 1440px in firefox | BLOCKED | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-vendor-1440.png) |
| UI-WIDTH-firefox-vendor-1920 | vendor | Responsive viewport 1920px in firefox | BLOCKED | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/firefox-vendor-1920.png) |
| UI-REFRESH-firefox-vendor | vendor | Authenticated dashboard refresh retains session | PASS | [record](evidence/test-cases.json) |
| BROWSER-LOGIN-webkit-frontend | frontend | Browser login in webkit | PASS | [record](evidence/test-cases.json) |
| UI-ROUTE-webkit-frontend-_ | frontend | Route render and local resources / | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-frontend-_-1440.png) |
| UI-WIDTH-webkit-frontend-360 | frontend | Responsive viewport 360px in webkit | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-frontend-360.png) |
| UI-WIDTH-webkit-frontend-390 | frontend | Responsive viewport 390px in webkit | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-frontend-390.png) |
| UI-WIDTH-webkit-frontend-768 | frontend | Responsive viewport 768px in webkit | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-frontend-768.png) |
| UI-WIDTH-webkit-frontend-1024 | frontend | Responsive viewport 1024px in webkit | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-frontend-1024.png) |
| UI-WIDTH-webkit-frontend-1440 | frontend | Responsive viewport 1440px in webkit | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-frontend-1440.png) |
| UI-WIDTH-webkit-frontend-1920 | frontend | Responsive viewport 1920px in webkit | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-frontend-1920.png) |
| UI-REFRESH-webkit-frontend | frontend | Authenticated dashboard refresh retains session | PASS | [record](evidence/test-cases.json) |
| BROWSER-LOGIN-webkit-admin | admin | Browser login in webkit | PASS | [record](evidence/test-cases.json) |
| UI-ROUTE-webkit-admin-_admin_dashboard | admin | Route render and local resources /admin/dashboard | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-admin-_admin_dashboard-1440.png) |
| UI-WIDTH-webkit-admin-360 | admin | Responsive viewport 360px in webkit | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-admin-360.png) |
| UI-WIDTH-webkit-admin-390 | admin | Responsive viewport 390px in webkit | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-admin-390.png) |
| UI-WIDTH-webkit-admin-768 | admin | Responsive viewport 768px in webkit | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-admin-768.png) |
| UI-WIDTH-webkit-admin-1024 | admin | Responsive viewport 1024px in webkit | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-admin-1024.png) |
| UI-WIDTH-webkit-admin-1440 | admin | Responsive viewport 1440px in webkit | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-admin-1440.png) |
| UI-WIDTH-webkit-admin-1920 | admin | Responsive viewport 1920px in webkit | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-admin-1920.png) |
| UI-REFRESH-webkit-admin | admin | Authenticated dashboard refresh retains session | PASS | [record](evidence/test-cases.json) |
| BROWSER-LOGIN-webkit-vendor | vendor | Browser login in webkit | PASS | [record](evidence/test-cases.json) |
| UI-ROUTE-webkit-vendor-_vendor_dashboard | vendor | Route render and local resources /vendor/dashboard | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-vendor-_vendor_dashboard-1440.png) |
| UI-WIDTH-webkit-vendor-360 | vendor | Responsive viewport 360px in webkit | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-vendor-360.png) |
| UI-WIDTH-webkit-vendor-390 | vendor | Responsive viewport 390px in webkit | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-vendor-390.png) |
| UI-WIDTH-webkit-vendor-768 | vendor | Responsive viewport 768px in webkit | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-vendor-768.png) |
| UI-WIDTH-webkit-vendor-1024 | vendor | Responsive viewport 1024px in webkit | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-vendor-1024.png) |
| UI-WIDTH-webkit-vendor-1440 | vendor | Responsive viewport 1440px in webkit | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-vendor-1440.png) |
| UI-WIDTH-webkit-vendor-1920 | vendor | Responsive viewport 1920px in webkit | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/webkit-vendor-1920.png) |
| UI-REFRESH-webkit-vendor | vendor | Authenticated dashboard refresh retains session | PASS | [record](evidence/test-cases.json) |
| SUP-UI-admin-_admin_products | admin | Retest resource loading after audit image fixture correction /admin/products | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/supplemental-admin-_admin_products.png) |
| SUP-UI-admin-_admin_right_sidebar_news | admin | Retest resource loading after audit image fixture correction /admin/right-sidebar-news | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/supplemental-admin-_admin_right_sidebar_news.png) |
| SUP-UI-vendor-_vendor_products | vendor | Retest resource loading after audit image fixture correction /vendor/products | PASS | [record](evidence/test-cases.json) · [screenshot](evidence/screenshots/supplemental-vendor-_vendor_products.png) |
