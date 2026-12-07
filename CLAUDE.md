# CLAUDE.md

Playwright + TypeScript E2E tests for https://automationexercise.com (a public, ad-heavy practice
e-commerce site). Page Object Model, custom fixtures, one shared logged-in session.

## Commands

```bash
npm test                                   # all tests (forced --workers=1)
npx playwright test tests/e2e/cart.spec.ts # single file (setup/cleanup run automatically)
npx playwright test -g "searches for"      # by test title
npm run lint                               # ESLint + eslint-plugin-playwright
npm run typecheck                          # tsc --noEmit
```

Before finishing any change, run `npm run lint` and `npm run typecheck`, then the affected spec(s).

## Layout

- `pages/` – page objects extending `BasePage` (gives every page a `header: Header`).
  `pages/components/Header.ts` is the shared top navigation.
- `fixtures/pages.ts` – extended `test`/`expect`: page-object fixtures, `currentUser`, and ad blocking
  on the `page` fixture.
- `utils/userData.ts` – `UserData` + `createUser()` (unique e-mail per call).
- `utils/authPaths.ts` – paths of the saved session (`playwright/.auth/`, git-ignored).
- `tests/setup/` – `auth.setup.ts` registers a fresh account and saves the session;
  `auth.teardown.ts` deletes that account after the run.
- `tests/e2e/` – UI specs (project `e2e-chromium`, depends on `setup`).
- `tests/api/` – planned, not created yet (would be a separate project in `playwright.config.ts`).

## Conventions

- **Always import `test` and `expect` from `fixtures/pages`**, never from `@playwright/test` –
  otherwise ad blocking and page-object fixtures are missing and tests become flaky.
- Page objects hold locators (`readonly` fields initialised in the constructor) and actions
  (`async` methods). **No assertions in page objects** – assertions live in specs.
- New page object → extend `BasePage`, add `open()` with a relative URL (`baseURL` is set in config),
  register it as a fixture in `fixtures/pages.ts`.
- Locator priority: `data-qa` attributes (`page.locator('[data-qa="..."]')`) → `getByRole` /
  `getByText` → ids/CSS as a last resort. Scope header locators to `this.root`.
- Use web-first assertions only (`await expect(locator).toBeVisible()` etc.); ESLint enforces
  `playwright/prefer-web-first-assertions`. No `waitForTimeout`.
- Use `test.describe` per feature and `test.step` for multi-stage flows.
- Test data: generate users with `createUser()`; never hard-code e-mails of real accounts.

## Authentication / shared session – gotchas

- All `e2e-chromium` tests start logged in as **one shared account** created by `auth.setup.ts`
  (data available via the `currentUser` fixture). Don't log out, delete the account, or change its
  data in such tests – it would break the other tests using that session.
- Tests that exercise login/registration themselves must opt out of the session:
  `test.use({ storageState: { cookies: [], origins: [] } });` and create + delete their own user
  (see `tests/e2e/auth.spec.ts`).
- The cart belongs to the shared account, so it may already contain items – assert on a specific
  row (`cartPage.rowFor(name)`), not on row counts.
- Only Chromium is enabled; Firefox/WebKit projects are commented out until the suite is stable.

## Site quirks

- Ads (including full-page vignettes) intercept clicks; they are blocked via `page.route` in the
  `page` fixture. If a new ad domain shows up, extend that regex rather than adding workarounds
  in tests.
- Product "Add to cart" buttons appear on hover – see `ProductsPage.addToCart()`.
- The site is a shared public service: keep the number of created accounts low and always clean up.
