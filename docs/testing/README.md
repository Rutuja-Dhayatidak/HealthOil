# HealthOil audit artifacts

Start with [final summary](14_FINAL_TEST_SUMMARY.md), [bug register](13_BUG_REGISTER.md), [production readiness](15_PRODUCTION_READINESS_REPORT.md) and [phase progress](PROGRESS.md).

The numbered reports cover all requested audit areas. They deliberately distinguish executed assertions, source findings, provider blockers and unexecuted work. **This is not complete functional coverage of every control.** No fixing phase has started.

## Evidence and counts

- `evidence/test-cases.json`: authoritative normalized case ledger, with every required field and explicit coverage gaps.
- `TEST_CASE_EVIDENCE.md`: readable executed-case details.
- `evidence/runtime-results.json`: original main-run results, including initial image-fixture failures.
- `evidence/supplemental-results.json`: real Supertest checks and fixture-correction retests.
- `evidence/sandbox-results.json`: actual Razorpay Test API order creation/fetch. It is an unpaid test order; payment completion is unverified.
- `evidence/api-matrix.json`: every explicit mounted endpoint and seven scenario dimensions.
- `evidence/source-controls.json`: lexical JSX control inventory; a source site can render multiple controls or be unreachable.
- `evidence/database-schema.json`, `query-explain.json`, `test-db-orphans.json`: test DB evidence only.
- `evidence/screenshots/`: actual browser captures, including screenshots with deliberately blocked external resources.
- `evidence/source-preservation.json`: original existing-file hashes compared after the audit.

Coverage is executed applicable assertions divided by planned applicable cases. Pass rate is passes divided by executed assertions. Neither is a product-completion score. Narrow HTTP read smoke checks tolerate client validation responses by design; they are not full functionality passes.

## Test infrastructure

Application source, manifests, environment files and original lockfiles were preserved. Audit-only packages are installed under `docs/testing/tools`: MongoDB Memory Server, Supertest and Playwright. MongoDB 7.0.14 was downloaded into the user's normal binary cache and used as a temporary single-node replica set on loopback. Firefox and WebKit were installed in the normal Playwright cache; the existing Chromium executable was used.

The main runtime harness imports no project `.env` file, uses a new database, synthetic identities and a random signing secret, points SMTP to a closed loopback port, and blocks outgoing HTTP SDK requests. It does not substitute successful provider responses. External browser fonts/images/maps are blocked. App-startup code may seed news, but only into the temporary audit database. Its data is discarded after evidence is written.

`sandbox.cjs` is separate: it reads only the configured Razorpay key pair, requires an `rzp_test_` prefix, creates an unpaid INR 1.00 test order and fetches it. It does not send email, upload media, initiate a payment or use live-mode keys. Avoid rerunning it without a reason because it creates a new sandbox order.

## Reproducing checks

Run from the project root in PowerShell. These commands are separate scopes; repeat only the checks required by a change.

```powershell
python docs/testing/scripts/checks.py
node --require ./docs/testing/scripts/egress-guard.cjs docs/testing/scripts/static-checks.cjs
$env:MONGOMS_VERSION = '7.0.14'
node docs/testing/scripts/runtime.cjs
python docs/testing/scripts/reports.py
```

`runtime.cjs` requires ports 5006/5173/5174/5175 to be available. Inspect ports first; do not terminate existing user services. The script owns and stops its own subprocesses. Playwright browser binaries must be installed before running. `discover.py` creates the original source-hash baseline; do not rerun it over the initial evidence unless intentionally starting a new audit baseline.

`supplemental.cjs` was executed while the original runtime's isolated database and browser servers were still running. It uses the audit MongoDB process metadata in `evidence/audit-mongod-process.json`, requires a `mongo-mem-` path and exactly one `healthoil_audit_` database, and checks the synthetic seed identities before writing. That process metadata is historical; it is not a persistent database connection. Do not run the supplemental script after the runtime has stopped. For a new supplemental run, capture the new audit-owned MongoDB process metadata first and run it while the runtime is in its browser phase.

The scripts are reviewable audit tools, not a new production test pipeline. Missing screenshot timing assertions, control behavior, external identities, paid workflows and recovery scenarios are described in the case ledger.
