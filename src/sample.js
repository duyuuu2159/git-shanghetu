// Invented profiles, in the shape the GitHub API returns, for trying things out offline.
const R = (name, language, stars, year, o = {}) => ({
  name, language, stargazers_count: stars, forks_count: Math.round(stars * 0.13), created_at: `${year}-03-0${1 + (name.length % 8)}T08:00:00Z`,
  pushed_at: o.pushed || '2026-11-20T08:00:00Z', archived: !!o.archived, fork: !!o.fork, description: o.d || '', html_url: '#', size: 120, open_issues_count: o.issues || 0,
});

export const samples = {
  'zhang-zeduan': {
    user: { login: 'zhang-zeduan', name: '张择端', followers: 5120, following: 24, created_at: '2011-04-05T00:00:00Z', public_repos: 24 },
    repos: [
      R('first-brush', null, 2, 2011), R('charcoal-donkeys', 'Shell', 14, 2012), R('compass.js', 'JavaScript', 890, 2013), R('mengxi-notes', 'TeX', 320, 2013),
      R('river-lock', 'C', 156, 2014), R('snake-oil', 'Python', 2310, 2015), R('tea-powder', 'Java', 74, 2015), R('gem-market', 'Ruby', 41, 2016), R('elephant-parade', 'PHP', 9, 2016, { archived: true }),
      R('rainbow-bridge', 'Rust', 18400, 2017, { d: 'A bridge without a single pier.' }), R('go-parlour', 'Go', 1260, 2018), R('indigo', 'CSS', 230, 2018), R('jiaozi', 'Solidity', 66, 2019),
      R('licensed-wine', 'TypeScript', 7420, 2019), R('swift-courier', 'Swift', 118, 2020), R('watchtower', 'Vue', 53, 2020), R('knife-grinder', 'C#', 27, 2021), R('scaffold', 'C++', 640, 2021),
      R('night-market', 'Lua', 35, 2022), R('star-chart', 'Jupyter Notebook', 480, 2023), R('spice-road', 'Haskell', 12, 2023), R('camel-train', 'OCaml', 8, 2024), R('crates', 'Dockerfile', 3, 2025), R('shadow-play', 'GDScript', 19, 2026),
      R('water-clock', 'C', 0, 2020, { fork: true }), R('astrolabe', 'C', 0, 2021, { fork: true }), R('kiln', 'Go', 0, 2022, { fork: true }),
    ],
  },
  'first-commit': {
    user: { login: 'first-commit', name: '', followers: 3, following: 12, created_at: '2025-09-01T00:00:00Z', public_repos: 4 },
    repos: [R('hello-world', 'HTML', 0, 2025), R('homework', 'Python', 0, 2025), R('my-blog', 'JavaScript', 1, 2026), R('dotfiles', 'Shell', 0, 2026)],
  },
};
