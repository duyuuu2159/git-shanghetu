// GitHub API answers -> what the painter needs to know.
import { tradeOf } from './trades.js';

export const MAX_SHOPS = 36;

export function profile(user, repos, { max = MAX_SHOPS } = {}) {
  const own = repos.filter((r) => !r.fork);
  const pool = own.length ? own : repos;
  const list = pool.map((r) => ({
    name: r.name, language: r.language || null, trade: tradeOf(r.language), stars: r.stargazers_count || 0, forks: r.forks_count || 0, issues: r.open_issues_count || 0,
    archived: !!r.archived, created: r.created_at || '', pushed: r.pushed_at || r.created_at || '', about: r.description || '', url: r.html_url || '',
  }));
  const kept = list.slice().sort((a, b) => b.stars - a.stars || (a.pushed < b.pushed ? 1 : a.pushed > b.pushed ? -1 : 0)).slice(0, max);
  const tally = new Map();
  list.forEach((r) => { if (r.language) tally.set(r.trade.sign, (tally.get(r.trade.sign) || 0) + 1); });
  const top = [...tally].sort((a, b) => b[1] - a[1])[0];
  return {
    login: user.login, name: user.name || '', followers: user.followers || 0, since: Number(String(user.created_at || '2008').slice(0, 4)),
    stars: list.reduce((s, r) => s + r.stars, 0), repoTotal: list.length, forked: repos.length - own.length, topTrade: top ? top[0] : '', repos: kept,
  };
}
