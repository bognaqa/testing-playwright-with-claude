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

Before finishing any change, run `npm run lint` and `npm run typecheck`, then the affected spec(s).

## Layout

- `pages/` – page objects extending `BasePage` (gives every page a `header: Header`):
  `HomePage` (product listing + search – there is no separate products page), `ProductPage`
  (`/product/<id>`), `CartPage` (`/checkout`, step 1 = cart contents), `LoginPage`, `RegisterPage`,
  `AccountPage` (`/account`). `pages/components/Header.ts` is the shared top navigation.
- `fixtures/pages.ts` – extended `test`/`expect` with page-object fixtures and `currentUser`.
- `utils/userData.ts` – `UserData`, `createUser()` (unique e-mail per call), `fullName()`.
- `utils/authPaths.ts` – paths of the saved session (`playwright/.auth/`, git-ignored).
- `tests/setup/auth.setup.ts` – registers a fresh account, logs in and saves the session.
- `tests/e2e/` – UI specs (project `e2e-chromium`, depends on `setup`).
- `tests/api/` – planned, not created yet (would be a separate project in `playwright.config.ts`).

## Conventions

- **Always import `test` and `expect` from `fixtures/pages`**, never from `@playwright/test`,
  so page-object fixtures and `currentUser` are available.
- Page objects hold locators (`readonly` fields initialised in the constructor) and actions
  (`async` methods). **No assertions in page objects** – assertions live in specs.
- Don't name page-object methods `fill`/`click`/`goto` etc. – `playwright/prefer-locator` mistakes
  them for `page.*` calls (hence `RegisterPage.fillForm`).
- New page object → extend `BasePage`, add `open()` with a relative URL (`baseURL` is set in config),
  register it as a fixture in `fixtures/pages.ts`.
- Locator priority: `data-test` attributes (`page.locator('[data-test="..."]')`) – almost every
  element has one – → `getByRole` / `getByText` → CSS as a last resort. Product cards are
  `a[data-test^="product-"]` (id suffix); category/brand filters also have id-suffixed `data-test`s,
  so don't hard-code those ids.
- Use web-first assertions only (`await expect(locator).toBeVisible()` etc.); ESLint enforces
  `playwright/prefer-web-first-assertions`. No `waitForTimeout`.
- Use `test.describe` per feature and `test.step` for multi-stage flows.
- Test data: generate users with `createUser()`; never hard-code e-mails of real accounts and don't
  use the site's public demo accounts (`customer@practicesoftwaretesting.com` etc.) – anyone can
  lock or change them.

## Authentication / session – gotchas

- Login stores a JWT in `localStorage` (`auth-token`); `storageState` captures it. **The token
  expires after 300 s**, so the saved session is only valid for ~5 minutes after `setup` ran.
  If the suite grows beyond that, switch to logging in per test (e.g. via the API) instead.
- All `e2e-chromium` tests start logged in as **one shared account** created by `auth.setup.ts`
  (data via the `currentUser` fixture). Don't change its password/profile in such tests.
  Signing out is client-side only (no API call), so it doesn't affect other tests.
- Tests that exercise login/registration themselves opt out of the session:
  `test.use({ storageState: { cookies: [], origins: [] } });` and create their own user
  (see `tests/e2e/auth.spec.ts`).
- Registration redirects to the login page – it does **not** log the user in.
- Users cannot delete their own account, so there is no teardown; every run leaves accounts behind.
  Keep the number of registrations low.
- The cart lives in `sessionStorage` (`cart_id`), which `storageState` does not save, so every test
  starts with an empty cart. The cart link in the header appears only once the cart is non-empty.
- Only Chromium is enabled; Firefox/WebKit projects are commented out until the suite is stable.

## Site quirks

- Registration form: last name max 20 characters; password needs 8+ chars, upper + lower case,
  a digit and a symbol; date of birth is a text input in `YYYY-MM-DD` (user must be 18+).
- Choosing some countries (e.g. Poland) triggers an async postcode lookup that overwrites
  street/city while the form is being filled. `createUser()` uses Germany, which has no lookup.
- Out-of-stock products show `[data-test="out-of-stock"]` and can't be added to the cart – use
  `HomePage.inStockProductCards` when a test needs to buy something.
- "Added to cart" feedback is a toast (`role="alert"`) that disappears after a few seconds.
- Negative login tests use a non-existent e-mail, so repeated failed attempts can't lock out a
  real account.
