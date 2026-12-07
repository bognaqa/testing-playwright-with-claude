# testing-playwright-with-claude

End-to-end tests for [Automation Exercise](https://automationexercise.com), a practice e-commerce site,
written with [Playwright](https://playwright.dev) and TypeScript using the Page Object Model.

## Project structure

```
pages/        Page objects (one class per page, shared Header component)
fixtures/     Playwright fixtures that provide page objects to tests
utils/        Helpers and test data builders
tests/e2e/    UI tests
tests/api/    (planned) API tests
```

Conventions:

- Page objects expose locators and actions; assertions live in the tests.
- Each test creates its own data (unique e-mail) and cleans up after itself.
- Ad networks are blocked in the shared `page` fixture to keep tests stable.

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
