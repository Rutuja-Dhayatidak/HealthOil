# 01 — Complete Field Inventory

- **Total UI Input Controls Discovered:** 289
- **By Application:** frontend (41), admin (68), vendor (163), OilFrontend (17)
- **Machine-Readable Inventory:** [field-inventory.json](evidence/field-inventory.json) & [field-validation-matrix.csv](field-validation-matrix.csv)

| Field ID | App | File | Line | Name/Binding | Type | Required |
| --- | --- | --- | --- | --- | --- | --- |
| FLD-0001 | frontend | frontend/src/components/AddressMapPicker.jsx | 259 | `fullName` | text | false |
| FLD-0002 | frontend | frontend/src/components/AddressMapPicker.jsx | 279 | `phone` | tel | false |
| FLD-0003 | frontend | frontend/src/components/AddressMapPicker.jsx | 302 | `pincode` | text | false |
| FLD-0004 | frontend | frontend/src/components/AddressMapPicker.jsx | 323 | `city` | text | false |
| FLD-0005 | frontend | frontend/src/components/AddressMapPicker.jsx | 343 | `stateName` | text | false |
| FLD-0006 | frontend | frontend/src/components/AddressMapPicker.jsx | 365 | `houseNo` | text | false |
| FLD-0007 | frontend | frontend/src/components/AddressMapPicker.jsx | 385 | `roadArea` | text | false |
| FLD-0008 | frontend | frontend/src/components/AddressMapPicker.jsx | 407 | `landmark` | text | false |
| FLD-0009 | frontend | frontend/src/components/AddressMapPicker.jsx | 421 | `alternatePhone` | tel | false |
| FLD-0010 | frontend | frontend/src/components/AddressMapPicker.jsx | 466 | `field_10` | checkbox | false |
| FLD-0011 | frontend | frontend/src/components/Footer.jsx | 184 | `email` | email | true |
| FLD-0012 | frontend | frontend/src/components/ProductDetailsDrawer.jsx | 419 | `pincode` | text | false |
| FLD-0013 | frontend | frontend/src/components/ProductSearchInput.jsx | 143 | `value` | text | false |
| FLD-0014 | frontend | frontend/src/pages/Cart.jsx | 896 | `couponCode` | text | false |
| FLD-0015 | frontend | frontend/src/pages/Cart.jsx | 988 | `field_15` | checkbox | false |
| FLD-0016 | frontend | frontend/src/pages/Cart.jsx | 1002 | `field_16` | checkbox | false |
| FLD-0017 | frontend | frontend/src/pages/ForgotPassword.jsx | 144 | `email` | email | false |
| FLD-0018 | frontend | frontend/src/pages/ForgotPassword.jsx | 168 | `digit` | text | false |
| FLD-0019 | frontend | frontend/src/pages/ForgotPassword.jsx | 199 | `newPassword` | password | false |
| FLD-0020 | frontend | frontend/src/pages/ForgotPassword.jsx | 210 | `confirmPassword` | password | false |
| FLD-0021 | frontend | frontend/src/pages/InfoPage.jsx | 331 | `contactForm.name` | text | false |
| FLD-0022 | frontend | frontend/src/pages/InfoPage.jsx | 338 | `contactForm.email` | email | false |
| FLD-0023 | frontend | frontend/src/pages/InfoPage.jsx | 346 | `contactForm.subject` | text | false |
| FLD-0024 | frontend | frontend/src/pages/InfoPage.jsx | 353 | `contactForm.message` | textarea | false |
| FLD-0025 | frontend | frontend/src/pages/Login.jsx | 91 | `email` | email | false |
| FLD-0026 | frontend | frontend/src/pages/Login.jsx | 102 | `password` | password | false |
| FLD-0027 | frontend | frontend/src/pages/Login.jsx | 114 | `field_27` | checkbox | false |
| FLD-0028 | frontend | frontend/src/pages/NearbyShops.jsx | 262 | `locationText` | text | false |
| FLD-0029 | frontend | frontend/src/pages/Products.jsx | 276 | `selectedVendor` | select | false |
| FLD-0030 | frontend | frontend/src/pages/Products.jsx | 334 | `sortBy` | select | false |
| FLD-0031 | frontend | frontend/src/pages/Profile.jsx | 566 | `tempName` | text | false |
| FLD-0032 | frontend | frontend/src/pages/Profile.jsx | 580 | `tempEmail` | email | false |
| FLD-0033 | frontend | frontend/src/pages/Profile.jsx | 594 | `tempPhone` | tel | false |
| FLD-0034 | frontend | frontend/src/pages/Profile.jsx | 906 | `trackOrderId` | text | false |
| FLD-0035 | frontend | frontend/src/pages/Profile.jsx | 1215 | `reviewComment` | textarea | false |
| FLD-0036 | frontend | frontend/src/pages/Profile.jsx | 1334 | `returnDetails` | textarea | false |
| FLD-0037 | frontend | frontend/src/pages/Register.jsx | 210 | `name` | text | true |
| FLD-0038 | frontend | frontend/src/pages/Register.jsx | 225 | `email` | email | true |
| FLD-0039 | frontend | frontend/src/pages/Register.jsx | 240 | `phone` | tel | true |
| FLD-0040 | frontend | frontend/src/pages/Register.jsx | 255 | `password` | password | true |
| FLD-0041 | frontend | frontend/src/pages/Register.jsx | 281 | `digit` | text | false |
| FLD-0042 | admin | admin/src/admin/AdminPanel.jsx | 291 | `Search orders, customers, vendors, products...` | text | false |
| FLD-0043 | admin | admin/src/admin/AreaManagementModal.jsx | 249 | `areaName` | text | false |
| FLD-0044 | admin | admin/src/admin/AreaManagementModal.jsx | 264 | `pincode` | text | false |
| FLD-0045 | admin | admin/src/admin/AreaManagementModal.jsx | 298 | `displayOrder` | number | false |
| FLD-0046 | admin | admin/src/admin/AreaManagementModal.jsx | 331 | `field_46` | checkbox | false |
| FLD-0047 | admin | admin/src/admin/AreaManagementModal.jsx | 361 | `searchQuery` | text | false |
| FLD-0048 | admin | admin/src/admin/CityManagement.jsx | 267 | `searchQuery` | text | false |
| FLD-0049 | admin | admin/src/admin/CityModal.jsx | 237 | `state` | text | false |
| FLD-0050 | admin | admin/src/admin/CityModal.jsx | 249 | `state` | select | false |
| FLD-0051 | admin | admin/src/admin/CityModal.jsx | 294 | `name` | text | false |
| FLD-0052 | admin | admin/src/admin/CityModal.jsx | 306 | `name` | select | false |
| FLD-0053 | admin | admin/src/admin/CityModal.jsx | 362 | `field_53` | file | false |
| FLD-0054 | admin | admin/src/admin/CityModal.jsx | 402 | `displayOrder` | number | false |
| FLD-0055 | admin | admin/src/admin/CityModal.jsx | 414 | `field_55` | checkbox | false |
| FLD-0056 | admin | admin/src/admin/Orders.jsx | 174 | `searchQuery` | text | false |
| FLD-0057 | admin | admin/src/admin/Orders.jsx | 516 | `returnNote` | text | false |
| FLD-0058 | admin | admin/src/admin/Orders.jsx | 560 | `newStatusValue` | select | false |
| FLD-0059 | admin | admin/src/admin/Payments.jsx | 230 | `searchQuery` | text | false |
| FLD-0060 | admin | admin/src/admin/ProductApproval.jsx | 132 | `searchTerm` | text | false |

*(Full 289-row inventory is recorded in [field-inventory.json](evidence/field-inventory.json) and [field-validation-matrix.csv](field-validation-matrix.csv).)*
