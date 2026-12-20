# Testing Report — Al-Qalam School Web Portal (CLO-04, Q1)

Student: Fatima Asif — SP24-BSE-021

| Item | Value |
|:--|:--|
| Stack | Next.js 15 (App Router), React 19, Mongoose/MongoDB, Zod, JWT |
| Test tools | Jest 30 + React Testing Library, Supertest, Postman/Newman, Playwright, GitHub Actions |
| Run date | 21 Dec 2026 |

## 1. How to run

```bash
npm ci
npm run test:unit            # unit tests only
npm run test:integration     # Supertest + mocked-DB route tests (api-mongodb.test.js needs MongoDB)
npm run test:coverage        # everything under Jest + coverage report -> coverage/
npm run build && npm start -- -p 3100
npm run test:e2e             # Playwright (needs the app running + MongoDB)
npm run test:api             # Postman collection via Newman (needs the app running + MongoDB)
```

Integration, E2E and Newman use an isolated database whose name must contain `test`
(`tests/helpers/testDb.js` refuses to run against any other database).

## 2. Test inventory

| Requirement | Location | Tests | Notes |
|:--|:--|--:|:--|
| 1. Unit testing (Jest + RTL) | `tests/unit/validations.test.js`, `validations-extended.test.js` | 52 | All 13 validation modules (Zod): valid input, defaults, coercion, boundaries, unsafe URLs |
| | `tests/unit/security-utils.test.js`, `lib-helpers.test.js` | 25 | sanitiser, rate limiter (fake timers), response envelope, audit log, OpenAPI spec |
| | `tests/unit/auth-guards.test.js` | 22 | Bearer parsing, JWT tamper/expiry/wrong secret, revocation, token-version, role checks |
| | `tests/unit/email-verification.test.js` | 39 | Verification token lifecycle, single-use consumption, e-mail escaping, SMTP errors |
| | `tests/unit/components.test.js`, `components-layout.test.js` | 25 | Login, contact form, PasswordInput, SafeImage, Header, Footer, QuickAccess, CallToAction |
| 2. Integration (Supertest) | `tests/integration/api-mongodb.test.js` | 4 | HTTP server + real MongoDB: login, events CRUD, publish isolation, contact |
| | `tests/integration/routes-mocked-db.test.js` | 56 | Real route handlers + real validation/auth, only the Mongoose boundary mocked |
| 3. API testing (Postman / Swagger) | `docs/postman/alqalam-school-portal.postman_collection.json`, `docs/Al-Qalam-School-API.postman_collection.json`; Swagger UI at `/api-docs` (spec from `/api/docs`) | — | Run with `npm run test:api` or the Postman runner |
| 4. E2E (Playwright) | `tests/e2e/portal.spec.js`, `tests/e2e/mocked-api.spec.js` | 11 (4 real + 7 with mocked API) | Auth redirect, login failure/success, events create → publish → public → delete, contact form |
| 5. Coverage + CI | `jest.config.mjs`, `.github/workflows/ci.yml` | — | Lint → coverage → build → Playwright → upload reports |

**Jest total: 223 tests, 223 passed, 0 failed** (10 suites). The 4 tests in
`api-mongodb.test.js`, the 4 Playwright tests and the Newman run need MongoDB and are executed by the CI pipeline.

### Mocking strategy
- `jest.mock` for `@/lib/db`, `@/models`, `nodemailer`, `@/services/apiService`, `next/navigation`.
- A chainable Mongoose-query stub reproduces `.populate().sort().skip().limit()`.
- Fake timers for rate-limit windows and token expiry.
- Mutation check: temporarily removing the `published` filter on the public events route and the
  token-version check in `requireActiveAdmin` made 3 tests fail, so the tests do detect those regressions.

### What the API tests verify
- **Success:** 200/201 envelopes, pagination meta, published-only visibility.
- **Validation:** 400 (malformed JSON / bad ObjectId), 422 with per-field errors.
- **Authentication / authorisation:** 401 (no/invalid/revoked/stale token), 403 (password setup pending, non-admin).
- **Edge cases:** NoSQL operator injection stripped, regex-escaped search, limit capped at 50, rate limits (login 5/15 min, contact 3/10 min, verification e-mail 3), generic 500 without internals, audit-log failures never break a request.

## 3. Coverage

| Scope | Statements | Branches | Functions | Lines |
|:--|--:|--:|--:|--:|
| Files listed in `collectCoverageFrom` (curated scope, CI run with MongoDB) | 94.8 % | 87.5 % | 87.1 % | 94.9 % |
| Whole `src/` folder | 22.1 % | 19.8 % | 15.0 % | 22.0 % |

Before this work the curated scope was at 28 % (unit tests only, no database).
The curated scope was extended with Header, Footer, QuickAccess and CallToAction.

### Untested areas (analysis)

| Area | Whole-`src` coverage | Why it matters | Suggested next tests |
|:--|--:|:--|:--|
| `src/app/api/*` except events/login/me/contact | ~18 % | About, admissions, announcements, classes, faculty, gallery, messages, profile, upload, audit-logs, dashboard and the password flows share the CRUD pattern already tested for events | Parametrised CRUD suite re-using `routes-mocked-db` helpers |
| Pages (`src/app/**/page.js`) | ~6 % | Public pages and admin screens only exercised by E2E | RTL tests with mocked `apiService`; more Playwright flows |
| `src/services/apiService.js` | 0 % | Browser-side API client, token storage, error mapping | Unit tests with mocked `fetch` |
| `src/lib/db.js` | 26 % | Connection caching needs a live database | Covered by the DB integration test in CI |
| `src/lib/rate-limit.js` | 74 % | Only the 5-minute cleanup timer is untested | Fake-timer test of the interval |
| `Header.js` | 86 % | Some mobile-menu inline handlers | Additional interaction tests |

## 4. CI pipeline (`.github/workflows/ci.yml`)
Triggers on push/PR to `main`/`master`: starts a MongoDB 7 service → `npm ci` → ESLint → `npm run test:coverage`
(unit + integration + coverage) → `next build` → Playwright (Chromium) against the production build → uploads
`coverage/`, `playwright-report/` and `test-results/` as an artifact. A failing step stops the pipeline before deployment.

## 5. Evidence to attach (taken from your own machine / GitHub)
1. GitHub → Actions → a green run of "Al-Qalam School Portal CI" (summary page + expanded test step).
2. `coverage/lcov-report/index.html` opened in a browser (and the terminal table from `npm run test:coverage`).
3. Postman: the collection runner result (all green) and a screenshot of one validation error and one 401 response.
4. Swagger UI at `http://localhost:3000/api-docs` with an endpoint expanded and "Try it out" executed.
5. Playwright HTML report (`npx playwright show-report`) and `test-results/screenshots/*.png`.
