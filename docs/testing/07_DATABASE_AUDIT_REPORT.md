# Database audit

Audit date: 31 December 2026 (Asia/Kolkata). Scope: local isolated test environment; no deployment or application business-logic changes.

All 19 Mongoose models were loaded and their actual indexes inspected on the isolated database. [database-schema.json](evidence/database-schema.json) includes nested subdocument paths, defaults, enums, types and references. Required-field validation was executed for every model. Unique customer-email insertion was tested against actual indexes. No production records were read or modified.

Observed integrity failures: concurrent inventory adjustments lose writes; concurrent cancellation duplicates wallet credit and restock ledger entries; negative inventory passes model validation; vendor product edits accept negative values; vendor rejection omits refund/restock; CSV import has no ledger write (source finding). Order cancellation and admin returns use multiple saves without a transaction or atomic state claim. Checkout has transaction handling and a conditional stock decrement in source, but completed payment and final-unit purchase races were not run. **That source inspection does not establish exactly-once checkout behavior.**

[query-explain.json](evidence/query-explain.json) records actual query plans on tiny fixtures, not production performance. [test-db-orphans.json](evidence/test-db-orphans.json) records checked relationships in the test DB only; deliberately invalid fixture references are not evidence of production orphans. Mongoose refs do not enforce database foreign keys. Payment IDs on Order are nonunique because an order can split by vendor; a separate unique payment claim is needed. Review lacks a unique order/user index. Offer code and vendor SKU have no uniqueness constraint. City name is indexed but not unique. Otp has TTL cleanup, which does not replace explicit expiry checks.

| Test ID | Application | Feature / assertion | Status | Evidence |
| --- | --- | --- | --- | --- |
| VENDOR-CONCURRENT-STOCK | vendor | Concurrent additive stock adjustments | FAIL | [record](evidence/test-cases.json) |
| ORDER-CANCEL | backend | Eligible cancellation and sequential duplicate request | PASS | [record](evidence/test-cases.json) |
| ORDER-CANCEL-RACE | backend | Concurrent duplicate cancellations | FAIL | [record](evidence/test-cases.json) |
| ORDER-RETURN | backend | Return within seven days; admin refund and restock; duplicate approval | PASS | [record](evidence/test-cases.json) |
| ORDER-RETURN-EXPIRED | backend | Return after seven days | PASS | [record](evidence/test-cases.json) |
| DB-UNIQUE | backend | Database unique email constraint | PASS | [record](evidence/test-cases.json) |
| DB-NEGATIVE-STOCK | backend | Model rejects negative inventory | FAIL | [record](evidence/test-cases.json) |
| DB-REQUIRED-Admin | backend | Required fields enforced in Admin | PASS | [record](evidence/test-cases.json) |
| DB-REQUIRED-Cart | backend | Required fields enforced in Cart | PASS | [record](evidence/test-cases.json) |
| DB-REQUIRED-City | backend | Required fields enforced in City | PASS | [record](evidence/test-cases.json) |
| DB-REQUIRED-ContactMessage | backend | Required fields enforced in ContactMessage | PASS | [record](evidence/test-cases.json) |
| DB-REQUIRED-InventoryLedger | backend | Required fields enforced in InventoryLedger | PASS | [record](evidence/test-cases.json) |
| DB-REQUIRED-MobileUser | backend | Required fields enforced in MobileUser | PASS | [record](evidence/test-cases.json) |
| DB-REQUIRED-NewsletterSubscriber | backend | Required fields enforced in NewsletterSubscriber | PASS | [record](evidence/test-cases.json) |
| DB-REQUIRED-Notification | backend | Required fields enforced in Notification | PASS | [record](evidence/test-cases.json) |
| DB-REQUIRED-Offer | backend | Required fields enforced in Offer | PASS | [record](evidence/test-cases.json) |
| DB-REQUIRED-Order | backend | Required fields enforced in Order | PASS | [record](evidence/test-cases.json) |
| DB-REQUIRED-Otp | backend | Required fields enforced in Otp | PASS | [record](evidence/test-cases.json) |
| DB-REQUIRED-PaymentReconciliation | backend | Required fields enforced in PaymentReconciliation | PASS | [record](evidence/test-cases.json) |
| DB-REQUIRED-Review | backend | Required fields enforced in Review | PASS | [record](evidence/test-cases.json) |
| DB-REQUIRED-RightSidebarNews | backend | Required fields enforced in RightSidebarNews | PASS | [record](evidence/test-cases.json) |
| DB-REQUIRED-SiteSetting | backend | Required fields enforced in SiteSetting | PASS | [record](evidence/test-cases.json) |
| DB-REQUIRED-Vendor | backend | Required fields enforced in Vendor | PASS | [record](evidence/test-cases.json) |
| DB-REQUIRED-VendorProduct | backend | Required fields enforced in VendorProduct | PASS | [record](evidence/test-cases.json) |
| DB-REQUIRED-WebsiteUser | backend | Required fields enforced in WebsiteUser | PASS | [record](evidence/test-cases.json) |
| DB-REQUIRED-Wishlist | backend | Required fields enforced in Wishlist | PASS | [record](evidence/test-cases.json) |
| SUP-NEGATIVE-PRODUCT-EDIT | vendor | Product editing rejects negative prices and stock | FAIL | [record](evidence/test-cases.json) |

## Admin

Collection: `admins`. Actual test database indexes:

```json
[
  {
    "v": 2,
    "key": {
      "_id": 1
    },
    "name": "_id_"
  },
  {
    "v": 2,
    "key": {
      "email": 1
    },
    "name": "email_1",
    "unique": true
  }
]
```

| Path | Type | Required | Reference | Minimum | Default |
| --- | --- | --- | --- | --- | --- |
| name | String | True |  |  |  |
| email | String | True |  |  |  |
| password | String | True |  |  |  |
| role | String | False |  |  | ADMIN |
| _id | ObjectId | False |  |  | [function] |
| createdAt | Date | False |  |  |  |
| updatedAt | Date | False |  |  |  |
| __v | Number | False |  |  |  |

## Cart

Collection: `cart`. Actual test database indexes:

```json
[
  {
    "v": 2,
    "key": {
      "_id": 1
    },
    "name": "_id_"
  },
  {
    "v": 2,
    "key": {
      "user": 1
    },
    "name": "user_1",
    "unique": true
  }
]
```

| Path | Type | Required | Reference | Minimum | Default |
| --- | --- | --- | --- | --- | --- |
| user | ObjectId | True | WebsiteUser |  |  |
| items | Array | False |  |  | [function] |
| _id | ObjectId | False |  |  | [function] |
| createdAt | Date | False |  |  |  |
| updatedAt | Date | False |  |  |  |
| __v | Number | False |  |  |  |

## City

Collection: `cities`. Actual test database indexes:

```json
[
  {
    "v": 2,
    "key": {
      "_id": 1
    },
    "name": "_id_"
  },
  {
    "v": 2,
    "key": {
      "name": 1
    },
    "name": "name_1"
  },
  {
    "v": 2,
    "key": {
      "displayOrder": 1,
      "createdAt": -1
    },
    "name": "displayOrder_1_createdAt_-1"
  }
]
```

| Path | Type | Required | Reference | Minimum | Default |
| --- | --- | --- | --- | --- | --- |
| name | String | True |  |  |  |
| state | String | False |  |  |  |
| image | String | False |  |  |  |
| displayOrder | Number | False |  |  | 0 |
| isActive | Boolean | False |  |  | true |
| areas | Array | False |  |  | [function] |
| _id | ObjectId | False |  |  | [function] |
| createdAt | Date | False |  |  |  |
| updatedAt | Date | False |  |  |  |
| __v | Number | False |  |  |  |

## ContactMessage

Collection: `contactmessages`. Actual test database indexes:

```json
[
  {
    "v": 2,
    "key": {
      "_id": 1
    },
    "name": "_id_"
  }
]
```

| Path | Type | Required | Reference | Minimum | Default |
| --- | --- | --- | --- | --- | --- |
| user | ObjectId | False | WebsiteUser |  | null |
| name | String | True |  |  |  |
| email | String | True |  |  |  |
| subject | String | False |  |  | General Inquiry |
| message | String | True |  |  |  |
| status | String | False |  |  | NEW |
| _id | ObjectId | False |  |  | [function] |
| createdAt | Date | False |  |  |  |
| updatedAt | Date | False |  |  |  |
| __v | Number | False |  |  |  |

## InventoryLedger

Collection: `inventoryledgers`. Actual test database indexes:

```json
[
  {
    "v": 2,
    "key": {
      "_id": 1
    },
    "name": "_id_"
  },
  {
    "v": 2,
    "key": {
      "orderId": 1
    },
    "name": "orderId_1"
  }
]
```

| Path | Type | Required | Reference | Minimum | Default |
| --- | --- | --- | --- | --- | --- |
| vendorId | ObjectId | True | Vendor |  |  |
| productId | ObjectId | True | VendorProduct |  |  |
| variantId | ObjectId | True |  |  |  |
| orderId | String | False |  |  | null |
| type | String | True |  |  |  |
| delta | Number | True |  |  |  |
| before | Number | True |  |  |  |
| after | Number | True |  |  |  |
| reason | String | False |  |  |  |
| actor | String | False |  |  | System |
| _id | ObjectId | False |  |  | [function] |
| createdAt | Date | False |  |  |  |
| updatedAt | Date | False |  |  |  |
| __v | Number | False |  |  |  |

## MobileUser

Collection: `mobileUser`. Actual test database indexes:

```json
[
  {
    "v": 2,
    "key": {
      "_id": 1
    },
    "name": "_id_"
  },
  {
    "v": 2,
    "key": {
      "email": 1
    },
    "name": "email_1",
    "unique": true
  }
]
```

| Path | Type | Required | Reference | Minimum | Default |
| --- | --- | --- | --- | --- | --- |
| name | String | True |  |  |  |
| email | String | True |  |  |  |
| phone | String | False |  |  |  |
| password | String | False |  |  |  |
| googleId | String | False |  |  |  |
| avatar | String | False |  |  |  |
| status | String | False |  |  | active |
| _id | ObjectId | False |  |  | [function] |
| createdAt | Date | False |  |  |  |
| updatedAt | Date | False |  |  |  |
| __v | Number | False |  |  |  |

## NewsletterSubscriber

Collection: `newslettersubscribers`. Actual test database indexes:

```json
[
  {
    "v": 2,
    "key": {
      "_id": 1
    },
    "name": "_id_"
  },
  {
    "v": 2,
    "key": {
      "email": 1
    },
    "name": "email_1",
    "unique": true
  }
]
```

| Path | Type | Required | Reference | Minimum | Default |
| --- | --- | --- | --- | --- | --- |
| email | String | True |  |  |  |
| source | String | False |  |  | footer |
| isActive | Boolean | False |  |  | true |
| _id | ObjectId | False |  |  | [function] |
| createdAt | Date | False |  |  |  |
| updatedAt | Date | False |  |  |  |
| __v | Number | False |  |  |  |

## Notification

Collection: `notifications`. Actual test database indexes:

```json
[
  {
    "v": 2,
    "key": {
      "_id": 1
    },
    "name": "_id_"
  },
  {
    "v": 2,
    "key": {
      "recipient": 1
    },
    "name": "recipient_1"
  },
  {
    "v": 2,
    "key": {
      "unread": 1
    },
    "name": "unread_1"
  }
]
```

| Path | Type | Required | Reference | Minimum | Default |
| --- | --- | --- | --- | --- | --- |
| recipient | String | False |  |  | admin |
| type | String | False |  |  | system |
| title | String | True |  |  |  |
| message | String | True |  |  |  |
| link | String | False |  |  | /admin/dashboard |
| unread | Boolean | False |  |  | true |
| data | Mixed | False |  |  | [function] |
| _id | ObjectId | False |  |  | [function] |
| createdAt | Date | False |  |  |  |
| updatedAt | Date | False |  |  |  |
| __v | Number | False |  |  |  |

## Offer

Collection: `offers`. Actual test database indexes:

```json
[
  {
    "v": 2,
    "key": {
      "_id": 1
    },
    "name": "_id_"
  }
]
```

| Path | Type | Required | Reference | Minimum | Default |
| --- | --- | --- | --- | --- | --- |
| vendor | ObjectId | True | Vendor |  |  |
| title | String | True |  |  |  |
| code | String | True |  |  |  |
| discountType | String | False |  |  | PERCENTAGE |
| discountValue | Number | True |  |  | 0 |
| applicableTo | String | False |  |  | SPECIFIC_PRODUCTS |
| applicableProducts | Array | False |  |  | [function] |
| minOrderValue | Number | False |  |  | 0 |
| maxDiscountAmount | Number | False |  |  | null |
| startDate | Date | False |  |  | [function] |
| endDate | Date | True |  |  |  |
| usageLimit | Number | False |  |  | null |
| usedCount | Number | False |  |  | 0 |
| status | String | False |  |  | ACTIVE |
| description | String | False |  |  |  |
| _id | ObjectId | False |  |  | [function] |
| createdAt | Date | False |  |  |  |
| updatedAt | Date | False |  |  |  |
| __v | Number | False |  |  |  |

## Order

Collection: `orders`. Actual test database indexes:

```json
[
  {
    "v": 2,
    "key": {
      "_id": 1
    },
    "name": "_id_"
  },
  {
    "v": 2,
    "key": {
      "orderId": 1
    },
    "name": "orderId_1",
    "unique": true
  },
  {
    "v": 2,
    "key": {
      "razorpayOrderId": 1
    },
    "name": "razorpayOrderId_1"
  },
  {
    "v": 2,
    "key": {
      "razorpayPaymentId": 1
    },
    "name": "razorpayPaymentId_1"
  }
]
```

| Path | Type | Required | Reference | Minimum | Default |
| --- | --- | --- | --- | --- | --- |
| orderId | String | True |  |  |  |
| user | ObjectId | True | WebsiteUser |  |  |
| vendor | ObjectId | True | Vendor |  |  |
| items | Array | False |  |  | [function] |
| totalAmount | Number | True |  |  |  |
| deliveryAddress.name | String | False |  |  |  |
| deliveryAddress.phone | String | False |  |  |  |
| deliveryAddress.addressText | String | False |  |  |  |
| deliveryAddress.lat | Number | False |  |  |  |
| deliveryAddress.lng | Number | False |  |  |  |
| paymentMethod | String | False |  |  | Online |
| paymentStatus | String | False |  |  | Pending |
| status | String | False |  |  | New |
| deliveredAt | Date | False |  |  |  |
| returnRequest.status | String | False |  |  | NONE |
| returnRequest.reason | String | False |  |  |  |
| returnRequest.details | String | False |  |  |  |
| returnRequest.requestedAt | Date | False |  |  |  |
| returnRequest.resolvedAt | Date | False |  |  |  |
| returnRequest.resolvedBy | String | False |  |  |  |
| returnRequest.adminNote | String | False |  |  |  |
| returnRequest.refundAmount | Number | False |  |  | 0 |
| returnRequest.refundMethod | String | False |  |  | WALLET |
| returnRequest.refundedAt | Date | False |  |  |  |
| couponCode | String | False |  |  |  |
| discountAmount | Number | False |  |  | 0 |
| walletUsed | Number | False |  |  | 0 |
| coinsUsed | Number | False |  |  | 0 |
| coinsEarned | Number | False |  |  | 0 |
| deliveryCharge | Number | False |  |  | 0 |
| platformFee | Number | False |  |  | 0 |
| razorpayOrderId | String | False |  |  |  |
| razorpayPaymentId | String | False |  |  |  |
| razorpaySignature | String | False |  |  |  |
| _id | ObjectId | False |  |  | [function] |
| createdAt | Date | False |  |  |  |
| updatedAt | Date | False |  |  |  |
| __v | Number | False |  |  |  |

## Otp

Collection: `otps`. Actual test database indexes:

```json
[
  {
    "v": 2,
    "key": {
      "_id": 1
    },
    "name": "_id_"
  },
  {
    "v": 2,
    "key": {
      "createdAt": 1
    },
    "name": "createdAt_1",
    "expireAfterSeconds": 300
  }
]
```

| Path | Type | Required | Reference | Minimum | Default |
| --- | --- | --- | --- | --- | --- |
| email | String | True |  |  |  |
| otp | String | True |  |  |  |
| createdAt | Date | False |  |  | [function] |
| _id | ObjectId | False |  |  | [function] |
| __v | Number | False |  |  |  |

## PaymentReconciliation

Collection: `paymentreconciliations`. Actual test database indexes:

```json
[
  {
    "v": 2,
    "key": {
      "_id": 1
    },
    "name": "_id_"
  },
  {
    "v": 2,
    "key": {
      "razorpayOrderId": 1
    },
    "name": "razorpayOrderId_1"
  },
  {
    "v": 2,
    "key": {
      "razorpayPaymentId": 1
    },
    "name": "razorpayPaymentId_1",
    "unique": true
  }
]
```

| Path | Type | Required | Reference | Minimum | Default |
| --- | --- | --- | --- | --- | --- |
| userId | ObjectId | True | WebsiteUser |  |  |
| razorpayOrderId | String | True |  |  |  |
| razorpayPaymentId | String | True |  |  |  |
| amountPaise | Number | True |  |  |  |
| status | String | False |  |  | PENDING_RECONCILIATION |
| refundId | String | False |  |  |  |
| reason | String | True |  |  |  |
| cartSnapshot | Array | False |  |  | [function] |
| _id | ObjectId | False |  |  | [function] |
| createdAt | Date | False |  |  |  |
| updatedAt | Date | False |  |  |  |
| __v | Number | False |  |  |  |

## Review

Collection: `reviews`. Actual test database indexes:

```json
[
  {
    "v": 2,
    "key": {
      "_id": 1
    },
    "name": "_id_"
  }
]
```

| Path | Type | Required | Reference | Minimum | Default |
| --- | --- | --- | --- | --- | --- |
| user | ObjectId | True | WebsiteUser |  |  |
| vendor | ObjectId | True | Vendor |  |  |
| order | ObjectId | False | Order |  |  |
| productName | String | True |  |  |  |
| rating | Number | True |  | 1 |  |
| comment | String | True |  |  |  |
| isFeatured | Boolean | False |  |  | false |
| vendorReply.message | String | False |  |  |  |
| vendorReply.repliedAt | Date | False |  |  |  |
| _id | ObjectId | False |  |  | [function] |
| createdAt | Date | False |  |  |  |
| updatedAt | Date | False |  |  |  |
| __v | Number | False |  |  |  |

## RightSidebarNews

Collection: `rightsidebarnews`. Actual test database indexes:

```json
[
  {
    "v": 2,
    "key": {
      "_id": 1
    },
    "name": "_id_"
  },
  {
    "v": 2,
    "key": {
      "order": 1,
      "isActive": 1
    },
    "name": "order_1_isActive_1"
  }
]
```

| Path | Type | Required | Reference | Minimum | Default |
| --- | --- | --- | --- | --- | --- |
| title | String | True |  |  |  |
| description | String | False |  |  |  |
| badgeText | String | False |  |  |  |
| image | String | True |  |  |  |
| cloudinaryId | String | False |  |  |  |
| linkType | String | False |  |  | Product |
| productId | ObjectId | False | VendorProduct |  | null |
| blogId | String | False |  |  |  |
| customUrl | String | False |  |  |  |
| benefits | Array | False |  |  | [function] |
| order | Number | False |  |  | 0 |
| isActive | Boolean | False |  |  | true |
| startDate | Date | False |  |  | null |
| endDate | Date | False |  |  | null |
| createdBy | ObjectId | False | Admin |  | null |
| _id | ObjectId | False |  |  | [function] |
| createdAt | Date | False |  |  |  |
| updatedAt | Date | False |  |  |  |
| __v | Number | False |  |  |  |

## SiteSetting

Collection: `sitesettings`. Actual test database indexes:

```json
[
  {
    "v": 2,
    "key": {
      "_id": 1
    },
    "name": "_id_"
  },
  {
    "v": 2,
    "key": {
      "key": 1
    },
    "name": "key_1",
    "unique": true
  }
]
```

| Path | Type | Required | Reference | Minimum | Default |
| --- | --- | --- | --- | --- | --- |
| key | String | True |  |  |  |
| value | Mixed | True |  |  |  |
| _id | ObjectId | False |  |  | [function] |
| createdAt | Date | False |  |  |  |
| updatedAt | Date | False |  |  |  |
| __v | Number | False |  |  |  |

## Vendor

Collection: `vendors`. Actual test database indexes:

```json
[
  {
    "v": 2,
    "key": {
      "_id": 1
    },
    "name": "_id_"
  },
  {
    "v": 2,
    "key": {
      "email": 1
    },
    "name": "email_1",
    "unique": true
  },
  {
    "v": 2,
    "key": {
      "mobile": 1
    },
    "name": "mobile_1",
    "unique": true
  }
]
```

| Path | Type | Required | Reference | Minimum | Default |
| --- | --- | --- | --- | --- | --- |
| fullName | String | True |  |  |  |
| email | String | True |  |  |  |
| mobile | String | True |  |  |  |
| password | String | True |  |  |  |
| vendorStatus | String | False |  |  | INACTIVE |
| onboardingStatus | String | False |  |  | CONTACT_VERIFICATION_PENDING |
| business.storeName | String | False |  |  |  |
| business.legalBusinessName | String | False |  |  |  |
| business.businessType | String | False |  |  |  |
| business.gstNumber | String | False |  |  |  |
| business.panNumber | String | False |  |  |  |
| business.businessEmail | String | False |  |  |  |
| business.businessPhone | String | False |  |  |  |
| business.address.addressLine1 | String | False |  |  |  |
| business.address.addressLine2 | String | False |  |  |  |
| business.address.landmark | String | False |  |  |  |
| business.address.subCity | String | False |  |  |  |
| business.address.city | String | False |  |  |  |
| business.address.state | String | False |  |  |  |
| business.address.pincode | String | False |  |  |  |
| documents | Array | False |  |  | [function] |
| pickupAddress.contactName | String | False |  |  |  |
| pickupAddress.mobile | String | False |  |  |  |
| pickupAddress.addressLine1 | String | False |  |  |  |
| pickupAddress.addressLine2 | String | False |  |  |  |
| pickupAddress.landmark | String | False |  |  |  |
| pickupAddress.subCity | String | False |  |  |  |
| pickupAddress.city | String | False |  |  |  |
| pickupAddress.state | String | False |  |  |  |
| pickupAddress.pincode | String | False |  |  |  |
| bank.accountHolderName | String | False |  |  |  |
| bank.bankName | String | False |  |  |  |
| bank.accountNumber | String | False |  |  |  |
| bank.accountNumberLast4 | String | False |  |  |  |
| bank.ifscCode | String | False |  |  |  |
| bank.accountType | String | False |  |  |  |
| storeProfile.logo | String | False |  |  |  |
| storeProfile.banner | String | False |  |  |  |
| storeProfile.description | String | False |  |  |  |
| storeProfile.businessCategory | String | False |  |  |  |
| storeProfile.openTime | String | False |  |  |  |
| storeProfile.closeTime | String | False |  |  |  |
| storeProfile.operatingDays | Array | False |  |  | [function] |
| storeProfile.socialLinks.facebook | String | False |  |  |  |
| storeProfile.socialLinks.instagram | String | False |  |  |  |
| storeProfile.socialLinks.website | String | False |  |  |  |
| submittedAt | Date | False |  |  |  |
| approvedAt | Date | False |  |  |  |
| rejectionReason | String | False |  |  |  |
| suspendedAt | Date | False |  |  |  |
| lastLoginAt | Date | False |  |  |  |
| communicationHistory | Array | False |  |  | [function] |
| _id | ObjectId | False |  |  | [function] |
| createdAt | Date | False |  |  |  |
| updatedAt | Date | False |  |  |  |
| __v | Number | False |  |  |  |

## VendorProduct

Collection: `vendorproducts`. Actual test database indexes:

```json
[
  {
    "v": 2,
    "key": {
      "_id": 1
    },
    "name": "_id_"
  }
]
```

| Path | Type | Required | Reference | Minimum | Default |
| --- | --- | --- | --- | --- | --- |
| vendor | ObjectId | True | Vendor |  |  |
| basicDetails.name | String | True |  |  |  |
| basicDetails.brandName | String | False |  |  |  |
| basicDetails.description | String | False |  |  |  |
| basicDetails.highlights | Array | False |  |  | [function] |
| compliance.oilType | String | False |  |  |  |
| compliance.refiningType | String | False |  |  |  |
| compliance.extractionMethod | String | False |  |  |  |
| compliance.packagingType | String | False |  |  |  |
| compliance.hexCode | String | False |  |  |  |
| compliance.isOrganic | Boolean | False |  |  | false |
| compliance.fssaiLicenseNo | String | False |  |  |  |
| compliance.hsnCode | String | False |  |  |  |
| compliance.shelfLifeDays | Number | False |  |  | 180 |
| nutrition.energy | Number | False |  |  | 0 |
| nutrition.totalFat | Number | False |  |  | 0 |
| nutrition.saturatedFat | Number | False |  |  | 0 |
| nutrition.transFat | Number | False |  |  | 0 |
| nutrition.mufa | Number | False |  |  | 0 |
| nutrition.pufa | Number | False |  |  | 0 |
| nutrition.cholesterol | Number | False |  |  | 0 |
| variants | Array | False |  |  | [function] |
| images.mainImage | Mixed | False |  |  |  |
| images.gallery | Array | False |  |  | [function] |
| status | String | False |  |  | PENDING_APPROVAL |
| approvedAt | Date | False |  |  |  |
| rejectedAt | Date | False |  |  |  |
| rejectionReason | String | False |  |  |  |
| _id | ObjectId | False |  |  | [function] |
| createdAt | Date | False |  |  |  |
| updatedAt | Date | False |  |  |  |
| __v | Number | False |  |  |  |

## WebsiteUser

Collection: `websiteUser`. Actual test database indexes:

```json
[
  {
    "v": 2,
    "key": {
      "_id": 1
    },
    "name": "_id_"
  },
  {
    "v": 2,
    "key": {
      "email": 1
    },
    "name": "email_1",
    "unique": true
  }
]
```

| Path | Type | Required | Reference | Minimum | Default |
| --- | --- | --- | --- | --- | --- |
| name | String | True |  |  |  |
| email | String | True |  |  |  |
| phone | String | False |  |  |  |
| password | String | False |  |  |  |
| googleId | String | False |  |  |  |
| avatar | String | False |  |  |  |
| walletBalance | Number | False |  | 0 | 0 |
| coins | Number | False |  | 0 | 0 |
| walletTransactions | Array | False |  |  | [function] |
| savedAddresses | Array | False |  |  | [function] |
| status | String | False |  |  | active |
| _id | ObjectId | False |  |  | [function] |
| createdAt | Date | False |  |  |  |
| updatedAt | Date | False |  |  |  |
| __v | Number | False |  |  |  |

## Wishlist

Collection: `wishlists`. Actual test database indexes:

```json
[
  {
    "v": 2,
    "key": {
      "_id": 1
    },
    "name": "_id_"
  },
  {
    "v": 2,
    "key": {
      "user": 1
    },
    "name": "user_1",
    "unique": true
  }
]
```

| Path | Type | Required | Reference | Minimum | Default |
| --- | --- | --- | --- | --- | --- |
| user | ObjectId | True |  |  |  |
| items | Array | False |  |  | [function] |
| _id | ObjectId | False |  |  | [function] |
| createdAt | Date | False |  |  |  |
| updatedAt | Date | False |  |  |  |
| __v | Number | False |  |  |  |
