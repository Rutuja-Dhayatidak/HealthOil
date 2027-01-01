# 02 — Form Validation Matrix

- **Total `<form>` Handlers Discovered:** 37
- **Machine-Readable Matrix:** [form-inventory.json](evidence/form-inventory.json)

| Form ID | App | Component File | Submit Handler |
| --- | --- | --- | --- |
| FRM-001 | frontend | frontend/src/components/AddressMapPicker.jsx | `handleSave` |
| FRM-002 | frontend | frontend/src/components/Footer.jsx | `handleSubscribe` |
| FRM-003 | frontend | frontend/src/components/ProductDetailsDrawer.jsx | `handlePincodeCheck` |
| FRM-004 | frontend | frontend/src/pages/Cart.jsx | `handleApplyCoupon` |
| FRM-005 | frontend | frontend/src/pages/ForgotPassword.jsx | `handleSendOtp` |
| FRM-006 | frontend | frontend/src/pages/ForgotPassword.jsx | `handleVerifyOtp` |
| FRM-007 | frontend | frontend/src/pages/ForgotPassword.jsx | `handleResetPassword` |
| FRM-008 | frontend | frontend/src/pages/InfoPage.jsx | `handleContactSubmit` |
| FRM-009 | frontend | frontend/src/pages/Login.jsx | `handleLogin` |
| FRM-010 | frontend | frontend/src/pages/Profile.jsx | `handleProfileSave` |
| FRM-011 | frontend | frontend/src/pages/Profile.jsx | `handleTrackOrder` |
| FRM-012 | frontend | frontend/src/pages/Profile.jsx | `handleSubmitReview` |
| FRM-013 | frontend | frontend/src/pages/Profile.jsx | `handleSubmitReturn` |
| FRM-014 | frontend | frontend/src/pages/Profile.jsx | `handleConfirmCancelOrder` |
| FRM-015 | frontend | frontend/src/pages/Register.jsx | `handleContinue` |
| FRM-016 | frontend | frontend/src/pages/Register.jsx | `handleRegister` |
| FRM-017 | admin | admin/src/admin/AreaManagementModal.jsx | `handleFormSubmit` |
| FRM-018 | admin | admin/src/admin/CityModal.jsx | `handleSubmit` |
| FRM-019 | admin | admin/src/admin/ProductEditDrawer.jsx | `handleSubmit` |
| FRM-020 | admin | admin/src/admin/Products.jsx | `(e) => {
              e.preventDefault()
              if (!rejectReasonInput.trim()) {
                toast.error('Please enter a rejection reason')
                return` |
| FRM-021 | admin | admin/src/admin/RightSidebarNews.jsx | `handleSubmit` |
| FRM-022 | admin | admin/src/admin/Shops.jsx | `handleConfirmReject` |
| FRM-023 | admin | admin/src/admin/StateModal.jsx | `handleSubmit` |
| FRM-024 | admin | admin/src/admin/Support.jsx | `handleTicketSubmit` |
| FRM-025 | admin | admin/src/admin/Users.jsx | `handleSaveUser` |
| FRM-026 | admin | admin/src/admin/VendorVerification.jsx | `confirmReject` |
| FRM-027 | admin | admin/src/pages/Login.jsx | `handleLogin` |
| FRM-028 | vendor | vendor/src/features/vendor/inventory/components/AdjustStockDrawer.jsx | `handleSubmit` |
| FRM-029 | vendor | vendor/src/features/vendor/inventory/components/AdjustStockPopover.jsx | `handleSubmit` |
| FRM-030 | vendor | vendor/src/features/vendor/products/AddProductWizard.jsx | `handleSubmit(onSubmit)` |
| FRM-031 | vendor | vendor/src/vendor/pages/AdditionalPages.jsx | `handleCreateTicket` |
| FRM-032 | vendor | vendor/src/vendor/pages/ForgotPassword.jsx | `handleSubmit` |
| FRM-033 | vendor | vendor/src/vendor/pages/Login.jsx | `handleLogin` |
| FRM-034 | vendor | vendor/src/vendor/pages/OffersPage.jsx | `handleSubmitOffer` |
| FRM-035 | vendor | vendor/src/vendor/pages/ResetPassword.jsx | `handleSubmit` |
| FRM-036 | vendor | vendor/src/vendor/pages/Shop.jsx | `handleSave` |
| FRM-037 | vendor | vendor/src/vendor/pages/VendorRegistrationDetails.jsx | `handleSave` |
