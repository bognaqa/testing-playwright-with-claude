# testing-playwright-with-claude

End-to-end tests for [Practice Software Testing – Toolshop](https://practicesoftwaretesting.com), a practice
e-commerce site for testers, written with [Playwright](https://playwright.dev) and TypeScript using the Page Object Model.

## Project structure

```
pages/        Page objects (one class per page, shared Header component)
fixtures/     Playwright fixtures that provide page objects to tests
utils/        Helpers and test data builders
tests/setup/  Logs in as the test account and saves the session before the e2e tests
tests/e2e/    UI tests
tests/api/    (planned) API tests
```

Conventions:

- Page objects expose locators and actions; assertions live in the tests.
- Locators use the site's `data-test` attributes wherever possible.
- Tests never create real accounts (the site doesn't allow deleting them): they use one dedicated
  test account, and the registration test mocks the register API.
- Most tests start already logged in, using the session saved by `tests/setup/auth.setup.ts`.

## Getting started

```bash
npm install
npx playwright install chromium
cp .env.example .env   # then fill in TEST_USER_EMAIL and TEST_USER_PASSWORD
```

The test account is created automatically on the first run if it doesn't exist yet.

## Commands

| Command             | Description                         |
| ------------------- | ----------------------------------- |
| `npm test`          | Run all tests                       |
| `npm run test:ui`   | Run tests in Playwright UI mode     |
| `npm run report`    | Open the last HTML report           |
| `npm run lint`      | Lint with ESLint (+ Playwright rules) |
| `npm run lint:fix`  | Lint and auto-fix                   |
| `npm run typecheck` | Type-check with `tsc`               |

## CI

[`.github/workflows/playwright.yml`](.github/workflows/playwright.yml) runs lint, type-check and the
Playwright tests on every pull request to `main` (and on pushes to `main`). The HTML report is
available as the `playwright-report` artifact of each run.

The public site blocks CI runners with a Cloudflare bot check, so on CI the tests run against a local
instance of the app started from Docker images ([`docker/toolshop.compose.yml`](docker/toolshop.compose.yml))
with a freshly seeded database. No secrets are needed.
