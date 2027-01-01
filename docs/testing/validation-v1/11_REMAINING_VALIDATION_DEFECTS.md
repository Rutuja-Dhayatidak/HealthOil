# 11 — Remaining Validation Defects & Limitations

1. **Git repository unavailable:** Workspace has no `.git` directory, so `implementation.diff` records the changed-file manifest rather than a `git diff`.
2. **Browser E2E / Native UI automation:** Playwright browser form automation and live native Android device UI automation were not executed in this pass (builds, `tsc`, and isolated API/DB integration tests were executed).
3. **BUG-029:** Preserved open per Phase 15A scope until live Cloudinary/legacy KYC migration is verified.
4. **Partial route-by-route schema migration:** Legacy controllers not yet wired to `validateBody` still use inline checks; central `validators.js` and `validateRequest.js` are in place for incremental adoption.
