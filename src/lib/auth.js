// MOCK AUTH — no backend yet. Any input is accepted.
// Replace login() / signup() / logout() with real API calls later;
// the pages only depend on these functions.
const KEY = 'library.user';

export function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}

export async function login(email /*, password */) {
  // TODO(backend): POST /api/login and store the returned user/token.
  const user = { email: email || 'guest', name: (email || 'Guest').split('@')[0] };
  localStorage.setItem(KEY, JSON.stringify(user));
  return user;
}

export async function signup(name, email /*, password */) {
  // TODO(backend): POST /api/signup.
  const user = { email: email || 'guest', name: name || (email || 'Guest').split('@')[0] };
  localStorage.setItem(KEY, JSON.stringify(user));
  return user;
}

export function logout() {
  localStorage.removeItem(KEY);
}
