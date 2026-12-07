export interface UserData {
  name: string;
  email: string;
  password: string;
  title: 'Mr' | 'Mrs';
  birthDay: string;
  birthMonth: string;
  birthYear: string;
  firstName: string;
  lastName: string;
  address: string;
  country: string;
  state: string;
  city: string;
  zipcode: string;
  mobile: string;
}

/** Builds a user with a unique e-mail, so tests never collide with each other. */
export function createUser(): UserData {
  const unique = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
  return {
    name: `QA Tester ${unique}`,
    email: `qa.tester.${unique}@example.com`,
    password: 'Test1234!',
    title: 'Mrs',
    birthDay: '15',
    birthMonth: 'June',
    birthYear: '1990',
    firstName: 'Anna',
    lastName: 'Tester',
    address: 'Testowa 1',
    country: 'Canada',
    state: 'Ontario',
    city: 'Toronto',
    zipcode: '00-001',
    mobile: '500100200',
  };
}
