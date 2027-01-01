# 07 — File Upload & CSV Export Validation Report

- Preserved Phase 15A `secureUpload` magic-byte, extension, MIME, and size validation (`LIMIT_*` -> `413`, unsupported MIME/content -> `415`).
- Fixed `exportInventory` in `backend/controllers/vendorProductController.js` to resolve `basicDetails.name`, `basicDetails.category`, and `variants.sku` and neutralize spreadsheet formula prefixes via `escapeCsvCell()`.
- **BUG-029 Note:** Legacy KYC / Cloudinary migration remains tracked separately per Phase 15A rules.
