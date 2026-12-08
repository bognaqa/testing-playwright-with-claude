import path from 'path';

/** Everything in this folder is git-ignored (see .gitignore: /playwright/.auth/). */
export const AUTH_DIR = path.resolve(__dirname, '..', 'playwright', '.auth');

/** Browser session (cookies) of the logged-in user, created by the auth setup. */
export const STORAGE_STATE = path.join(AUTH_DIR, 'user.json');

/** Profile (name, e-mail) of the user that the session belongs to. No password. */
export const USER_DATA = path.join(AUTH_DIR, 'user-data.json');
