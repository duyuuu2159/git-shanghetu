// Public facts from the GitHub REST API. No sign-in; a token is only ever used by the Action and the CLI.
import { profile } from './profile.js';

export class ScrollError extends Error {
  constructor(kind, message, extra = {}) {
    super(message);
    this.kind = kind; // bad-name | not-found | limit | offline | empty
    Object.assign(this, extra);
  }
}

export const validLogin = (s) => /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(s);

export async function fetchProfile(login, { fetch: f = globalThis.fetch, token = '', api = 'https://api.github.com', max } = {}) {
  const name = String(login || '').trim().replace(/^@/, '').replace(/^https?:\/\/(www\.)?github\.com\//i, '').replace(/\/.*$/, '');
  if (!validLogin(name)) throw new ScrollError('bad-name', `Not a GitHub username: ${name}`);
  const headers = { Accept: 'application/vnd.github+json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const get = async (path) => {
    let res;
    try {
      res = await f(api + path, { headers });
    } catch (e) {
      throw new ScrollError('offline', `Could not reach GitHub: ${e.message}`);
    }
    if (res.status === 404) throw new ScrollError('not-found', `No such user: ${name}`);
    if (res.status === 403 || res.status === 429) {
      const reset = Number(res.headers?.get?.('x-ratelimit-reset') || 0);
      throw new ScrollError('limit', 'GitHub asks us to slow down', { reset: reset ? new Date(reset * 1000) : null });
    }
    if (!res.ok) throw new ScrollError('offline', `GitHub answered ${res.status}`);
    return res.json();
  };
  const user = await get(`/users/${name}`);
  const repos = [];
  // Newest pushes first; three pages are plenty for a street of thirty-six shops.
  for (let page = 1; page <= 3; page++) {
    const part = await get(`/users/${name}/repos?per_page=100&sort=pushed&page=${page}`);
    repos.push(...part);
    if (part.length < 100) break;
  }
  return profile(user, repos, { max });
}
