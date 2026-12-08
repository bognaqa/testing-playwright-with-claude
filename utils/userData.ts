export interface UserData {
  firstName: string;
  lastName: string;
  /** Format: YYYY-MM-DD. The user must be at least 18 years old. */
  dateOfBirth: string;
  /** Visible label of the country option, e.g. 'Poland'. */
  country: string;
  postalCode: string;
  houseNumber: string;
  street: string;
  city: string;
  state: string;
  phone: string;
  email: string;
  password: string;
}

/**
 * Builds a user with a unique e-mail. Used for the (mocked) registration test and as profile data
 * when the dedicated test account has to be created.
 */
export function createUser(): UserData {
  const unique = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
  return {
    firstName: 'Anna',
    // The API rejects names longer than 20 characters, so uniqueness lives in the e-mail only.
    lastName: 'Tester',
    dateOfBirth: '1990-06-15',
    // Note: the form's async postcode lookup may overwrite street/city after they are filled,
    // so tests must not assert on address fields.
    country: 'Germany',
    postalCode: '10115',
    houseNumber: '1',
    street: 'Teststrasse',
    city: 'Berlin',
    state: 'Berlin',
    phone: '030100200',
    email: `qa.tester.${unique}@example.com`,
    // The site rejects weak passwords (min. 8 chars, upper/lower case, digit, symbol).
    password: 'Str0ng!Pass#2026',
  };
}

/** Name shown in the header user menu once logged in. */
export function fullName(user: Pick<UserData, 'firstName' | 'lastName'>): string {
  return `${user.firstName} ${user.lastName}`;
}
