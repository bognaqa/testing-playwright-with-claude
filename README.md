# testing-playwright-with-claude

End-to-end tests for [Practice Software Testing – Toolshop](https://practicesoftwaretesting.com), a practice
e-commerce site for testers, written with [Playwright](https://playwright.dev) and TypeScript using the Page Object Model.

## Project structure

```
pages/        Page objects (one class per page, shared Header component)
fixtures/     Playwright fixtures that provide page objects to tests
utils/        Helpers and test data builders
tests/setup/  Registers a user and saves the logged-in session before the e2e tests
tests/e2e/    UI tests
tests/api/    (planned) API tests
```

Conventions:

- Page objects expose locators and actions; assertions live in the tests.
- Locators use the site's `data-test` attributes wherever possible.
- Each test that needs its own account creates it with a unique e-mail.
- Most tests start already logged in, using the session saved by `tests/setup/auth.setup.ts`.

## Getting started

```bash
npm install
npx playwright install chromium
```

## Commands

| Command             | Description                         |
| ------------------- | ----------------------------------- |
| `npm test`          | Run all tests                       |
| `npm run test:ui`   | Run tests in Playwright UI mode     |
| `npm run report`    | Open the last HTML report           |
| `npm run lint`      | Lint with ESLint (+ Playwright rules) |
| `npm run lint:fix`  | Lint and auto-fix                   |
| `npm run typecheck` | Type-check with `tsc`               |
