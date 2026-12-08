# CLAUDE.md

Playwright + TypeScript E2E tests for https://practicesoftwaretesting.com ("Toolshop", a public
practice e-commerce site, Angular front end + REST API at `api.practicesoftwaretesting.com`).
Page Object Model, custom fixtures, one shared logged-in session.

## Commands

```bash
npm test                                   # all tests (forced --workers=1)
npx playwright test tests/e2e/cart.spec.ts # single file (setup runs automatically)
npx playwright test -g "searches for"      # by test title
npm run lint                               # ESLint + eslint-plugin-playwright
npm run typecheck                          # tsc --noEmit
```

Local setup: copy `.env.example` to `.env` and fill in `TEST_USER_EMAIL` / `TEST_USER_PASSWORD`
(loaded by `playwright.config.ts`; `.env` is git-ignored – never commit it; avoid `#` in values,
it starts a comment).

Before finishing any change, run `npm run lint` and `npm run typecheck`, then the affected spec(s).

CI: `.github/workflows/playwright.yml` runs lint → typecheck → `npm test` (Chromium) on every PR to
`main` and on pushes to `main`. **CI does not use the public site** – it is behind a Cloudflare
bot check that blocks GitHub runners. Instead CI starts the app from Docker images
(`docker/toolshop.compose.yml`, UI `:4200`, API `:8091`), seeds a fresh database and sets
`BASE_URL` / `API_URL` to it; the test account there is throwaway (plain env vars in the
workflow, no secrets). With `CI=true` the config enables 2 retries, `forbidOnly` and the `github`
reporter. The HTML report is uploaded as the `playwright-report` artifact; container logs are
printed when the job fails.

`BASE_URL` (UI) and `API_URL` (API, used by `ensureTestAccount` and API mocks) must always point at
the same instance; both default to the public site.

## Layout

- `pages/` – page objects extending `BasePage` (gives every page a `header: Header`):
  `HomePage` (product listing + search – there is no separate products page), `ProductPage`
  (`/product/<id>`), `CartPage` (`/checkout`, step 1 = cart contents), `LoginPage`, `RegisterPage`,
  `AccountPage` (`/account`). `pages/components/Header.ts` is the shared top navigation.
- `fixtures/pages.ts` – extended `test`/`expect` with page-object fixtures, `testAccount`
  (credentials from env) and `currentUser` (profile of the logged-in account).
- `utils/userData.ts` – `UserData`, `createUser()` (unique e-mail per call), `fullName()`.
- `utils/testAccount.ts` – `API_URL`, `getTestAccount()` (reads env), `ensureTestAccount()`
  (API login; registers the account only if it doesn't exist yet).
- `utils/authPaths.ts` – paths of the saved session (`playwright/.auth/`, git-ignored).
- `tests/setup/auth.setup.ts` – ensures the test account exists, logs in via UI, saves the session.
- `tests/e2e/` – UI specs (project `e2e-chromium`, depends on `setup`).
- `tests/api/` – planned, not created yet (would be a separate project in `playwright.config.ts`).

## Conventions

- **Always import `test` and `expect` from `fixtures/pages`**, never from `@playwright/test`,
  so page-object fixtures, `testAccount` and `currentUser` are available.
- Page objects hold locators (`readonly` fields initialised in the constructor) and actions
  (`async` methods). **No assertions in page objects** – assertions live in specs.
- Don't name page-object methods `fill`/`click`/`goto` etc. – `playwright/prefer-locator` mistakes
  them for `page.*` calls (hence `RegisterPage.fillForm`).
- New page object → extend `BasePage`, add `open()` with a relative URL (`baseURL` is set in config),
  register it as a fixture in `fixtures/pages.ts`.
- The Docker images are the `sprint5` build of the app, the public site may be newer. When adding
  selectors or expected texts, check they exist in `sprint5/UI` of testsmith-io/practice-software-testing
  (texts live in `sprint5/UI/src/assets/i18n/en.json`).
- Locator priority: `data-test` attributes (`page.locator('[data-test="..."]')`) – almost every
  element has one – → `getByRole` / `getByText` → CSS as a last resort. Product cards are
  `a[data-test^="product-"]` (id suffix); category/brand filters also have id-suffixed `data-test`s,
  so don't hard-code those ids.
- Use web-first assertions only (`await expect(locator).toBeVisible()` etc.); ESLint enforces
  `playwright/prefer-web-first-assertions`. No `waitForTimeout`.
- Use `test.describe` per feature and `test.step` for multi-stage flows.
- **Never create real accounts in tests.** Users can't delete their accounts on this site, so every
  real registration stays there forever. Log in with the `testAccount` fixture; for registration
  flows mock `POST /users/register` with `page.route` (see `tests/e2e/auth.spec.ts`).
- Never hard-code credentials, and don't use the site's public demo accounts
  (`customer@practicesoftwaretesting.com` etc.) – anyone can change their password via
  `forgot-password`.

## Authentication / session – gotchas

- Login stores a JWT in `localStorage` (`auth-token`); `storageState` captures it. **The token
  expires after 300 s**, so the saved session is only valid for ~5 minutes after `setup` ran.
  If the suite grows beyond that, switch to logging in per test (e.g. via the API) instead.
- All `e2e-chromium` tests start logged in as **the dedicated test account** (profile via the
  `currentUser` fixture). Don't change its password/profile in tests – it's shared by every run,
  locally and on CI.
  Signing out is client-side only (no API call), so it doesn't affect other tests.
- Tests that exercise login/registration themselves opt out of the session:
  `test.use({ storageState: { cookies: [], origins: [] } });` (see `tests/e2e/auth.spec.ts`).
- Registration redirects to the login page – it does **not** log the user in.
- There is no teardown: regular runs create no accounts. `ensureTestAccount()` registers the test
  account via the API only when login returns 401 (first run, or the public DB was reset).
- The cart lives in `sessionStorage` (`cart_id`), which `storageState` does not save, so every test
  starts with an empty cart. The cart link in the header appears only once the cart is non-empty.
- Only Chromium is enabled; Firefox/WebKit projects are commented out until the suite is stable.

## Site quirks

- Registration form: last name max 20 characters; password needs 8+ chars, upper + lower case,
  a digit and a symbol; date of birth is a text input in `YYYY-MM-DD` (user must be 18+).
- An async postcode lookup (country + postal code + house number) may overwrite street/city after
  they were filled – don't assert on address fields.
- Out-of-stock products show `[data-test="out-of-stock"]` and can't be added to the cart – use
  `HomePage.inStockProductCards` when a test needs to buy something.
- "Added to cart" feedback is a toast (`role="alert"`) that disappears after a few seconds.
- Negative login tests use a non-existent e-mail, so repeated failed attempts can't lock out a
  real account.
