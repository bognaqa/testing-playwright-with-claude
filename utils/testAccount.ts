import { APIRequestContext } from '@playwright/test';
import { createUser } from './userData';

/** Must match the API the UI under test talks to (CI sets it for the local Docker instance). */
export const API_URL = process.env.API_URL ?? 'https://api.practicesoftwaretesting.com';

/** Credentials of the dedicated test account (from .env locally, from repository secrets on CI). */
export interface TestAccount {
  email: string;
  password: string;
}

/** What the tests need to know about the logged-in user. */
export interface AccountProfile {
  firstName: string;
  lastName: string;
  email: string;
}

export function getTestAccount(): TestAccount {
  const email = process.env.TEST_USER_EMAIL;
  const password = process.env.TEST_USER_PASSWORD;
  if (!email || !password) {
    throw new Error(
      'TEST_USER_EMAIL and TEST_USER_PASSWORD must be set: locally in .env (see .env.example), ' +
        'on CI as repository secrets.',
    );
  }
  return { email, password };
}

async function apiLogin(request: APIRequestContext, account: TestAccount) {
  return request.post(`${API_URL}/users/login`, { data: account });
}

/**
 * Makes sure the test account exists and returns its profile. The account is registered via the
 * API only when it doesn't exist yet (first run, or after the public site's database was reset),
 * so regular runs don't leave new accounts behind.
 */
export async function ensureTestAccount(
  request: APIRequestContext,
  account: TestAccount,
): Promise<AccountProfile> {
  let login = await apiLogin(request, account);

  if (login.status() === 401) {
    const user = createUser();
    const register = await request.post(`${API_URL}/users/register`, {
      data: {
        first_name: user.firstName,
        last_name: user.lastName,
        dob: user.dateOfBirth,
        phone: user.phone,
        email: account.email,
        password: account.password,
        address: {
          street: user.street,
          house_number: user.houseNumber,
          city: user.city,
          state: user.state,
          country: 'DE',
          postal_code: user.postalCode,
        },
      },
    });
    if (!register.ok()) {
      throw new Error(
        `Login failed and the test account could not be registered either ` +
          `(${register.status()}): ${await register.text()}. ` +
          `If the account exists with a different password, update TEST_USER_PASSWORD.`,
      );
    }
    login = await apiLogin(request, account);
  }

  if (!login.ok()) {
    throw new Error(`Test account login failed (${login.status()}): ${await login.text()}`);
  }

  const { access_token: token } = (await login.json()) as { access_token: string };
  const me = await request.get(`${API_URL}/users/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = (await me.json()) as { first_name: string; last_name: string; email: string };
  return { firstName: data.first_name, lastName: data.last_name, email: data.email };
}
