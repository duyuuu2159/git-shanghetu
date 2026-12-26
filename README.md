<a href="https://duyuuu2159.github.io/git-shanghetu/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/shanghetu-night.svg">
    <img alt="An animated Song-dynasty river scroll drawn from a GitHub profile" src="docs/shanghetu.svg" width="100%">
  </picture>
</a>

# Git 上河图 · Along the Git River

[简体中文](README.zh-CN.md)　·　**[Unroll yours](https://duyuuu2159.github.io/git-shanghetu/)**　·　**[Put it on your profile](#start-here)**　·　[All projects](https://github.com/duyuuu2159/duyuuu2159/blob/main/PROJECTS.md)

**Type a GitHub username, get a Song-dynasty river scroll. Every repo is a shop on the bank.**

*Along the River During the Qingming Festival* is a five-metre painting of one busy day in the Song capital, about nine hundred years ago. This project paints that day with your repos in it. Rust is a blacksmith. Go is a Go parlour. TypeScript is a licensed wine house, and JavaScript is the tavern that has to buy from it.

- Drag along the scroll, tap a shop, switch between day (ink on silk) and night (gold on indigo, lamps lit).
- Save a poster, the whole scroll, or an animated SVG.
- The same username always gives the same painting, and a different username gives a different one.
- It all runs in your browser: no sign-in, no server, no tracking, no dependencies.

![The rainbow bridge by day and by night](docs/bridge.jpg)

<a name="start-here"></a>

## Put it on your profile

**Quick way.** Open [the page](https://duyuuu2159.github.io/git-shanghetu/), type your name, press **Add to README**, and download the two files. Add them to your profile repo (`you/you`) and paste:

```html
<a href="https://duyuuu2159.github.io/git-shanghetu/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="shanghetu-night.svg">
    <img alt="Git 上河图" src="shanghetu.svg" width="100%">
  </picture>
</a>
```

**Self-updating way.** In your profile repo, create `.github/workflows/shanghetu.yml`:

```yaml
name: shanghetu
on:
  schedule: [{ cron: "17 20 * * *" }]
  workflow_dispatch:
  push: { branches: [main] }
permissions: { contents: write }
jobs:
  paint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: duyuuu2159/git-shanghetu@main
        with: { out: shanghetu }
      - run: |
          git config user.name "github-actions[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git add shanghetu
          git diff --cached --quiet || (git commit -m "paint the river" && git push)
```

Run it once from the Actions tab, then paste the same snippet with `shanghetu/` in front of both file names.

## How to read the scroll

Handscrolls open from the right. Your oldest repo stands upstream, near the fields; the newest is at the far left, inside the city.

| In the painting | On GitHub |
|---|---|
| The trade of a shop | Main language |
| The size of a shop, and the crowd at its door | Stars |
| Your best-known shop | Always gets a tall house and a festooned gate, even with no stars yet |
| Boarded up, with a 歇業 sign | Archived |
| People on the rainbow bridge | Followers |
| Big ships on the river | Repos you forked: goods from other ports |
| Fireworks at night | Total stars |
| The text at the left end | Your numbers, in classical Chinese |

There are also a few things hidden in the crowd. One of them is a merge conflict.

## The shops

| Language | Shop | Why |
|---|---|---|
| JavaScript, CoffeeScript, JSX | 脚店 Tavern | Song taverns were called “jiao dian”; the same “jiao” opens the Chinese word for script. |
| TypeScript | 正店 Licensed wine house | Taverns had to buy wine from a licensed house. TypeScript is JavaScript with a licence. |
| Python, Cython, Starlark | 生藥鋪 Apothecary | Snake wine, snake bile, shed skin: a python is a whole pharmacy. |
| Rust | 鐵匠鋪 Blacksmith | Keep the forge hot and nothing rusts. |
| Go, Go Template, Templ | 棋館 Go parlour | The board game. It was always here. |
| Java, Groovy, JSP | 茶坊 Teahouse | No coffee in the capital yet, so it is tea. |
| Kotlin | 渡口 Ferry landing | Kotlin is an island. You take the boat. |
| C, Objective-C, Objective-C++ | 磚瓦行 Brick and tile yard | The whole city is built out of it. |
| C++, CMake, Cuda | 營造行 Builders | Plus, and plus again. The scaffolding never came down. |
| C#, ASP.NET, Visual Basic .NET | 磨刀鋪 Knife grinder | C, sharpened. |
| Ruby, Perl, Raku, Crystal | 珠寶鋪 Jeweller | Ruby, pearl and crystal, all on one counter. |
| PHP, Hack, Blade | 象棚 Elephant theatre | The largest theatre in the Song capital really was the Elephant Tent. PHP’s mascot really is an elephant. |
| Swift | 急遞鋪 Express post | The Song express post: swift by name. |
| Dart | 弓箭鋪 Bowyer | Darts, and arrows next to them. |
| Shell, PowerShell, Batchfile, Nushell | 海貨鋪 Shellfish stall | All kinds of shells. |
| HTML, Astro, Handlebars, EJS… | 裝池鋪 Scroll mounter | Frames inside frames inside frames. |
| CSS, SCSS, Less, Sass… | 染坊 Dye works | Everything in town gets its colour here. |
| Vue | 望樓 Watchtower | It is pronounced “view”. |
| Svelte | 裁縫鋪 Tailor | Svelte: taken in at the waist, no spare cloth. |
| Lua, Luau, MoonScript | 燈籠鋪 Lantern maker | Lua is Portuguese for moon. |
| Haskell, PureScript, Elm, Idris… | 香藥鋪 Spice merchant | The owner is a Mr Curry. |
| R, Stan, SAS, Stata | 卜卦 Fortune teller | What the Song called a statistician. |
| Jupyter Notebook, Julia, Roc | 觀星臺 Observatory | Tonight: Jupiter. |
| Scala | 勾欄 Opera stage | La Scala, Kaifeng branch. |
| Elixir, Erlang, Gleam | 丹房 Alchemist | Brewing actual elixir. It never goes down. |
| Clojure, Common Lisp, Emacs Lisp, Scheme… | 箍桶鋪 Cooper | Everything goes inside a pair of hoops. |
| Dockerfile, HCL | 貨棧 Container wharf | It worked on the other wharf too. |
| MATLAB, Fortran, COBOL, Mathematica… | 算學館 School of reckoning | The abacus still works. So does the old master. |
| Solidity, Vyper, Move, Cairo | 交子鋪 Paper money house | The Song printed the first paper money. Consider it block zero. |
| Nix | 冰鋪 Ice house | One snowflake, reproducible every time. |
| GDScript, ShaderLab, GLSL, HLSL… | 影戲 Shadow puppets | A Song game engine: real-time light and shadow. |
| TeX, Typst, BibTeX Style, PostScript | 印書坊 Movable type press | Movable type, a Song invention, still being kerned. |
| OCaml, Reason, ReScript | 駱駝行 Camel caravan | There really are camels in the old painting. |
| F# | 琴行 Zither shop | It is a note. |
| Zig, Nim, V, D… | 木作 Joinery | No nails, no hidden control flow. |
| Assembly, LLVM, WebAssembly, Verilog… | 石作 Stonecutter | One chisel mark at a time, by hand. |
| Makefile, Just, Gherkin, Vim Script… | 作坊 Workshop | Say the word and everything starts moving. |
| Markdown, MDX, Rich Text Format, Org | 書肆 Bookshop | Words only. |

Anything else keeps a general store. **Is your language missing, or do you have a better pun?** A shop is one line in [`src/trades.js`](src/trades.js) and, if you like drawing, one function in [`src/props.js`](src/props.js). Pull requests are welcome.

## Run it yourself

```sh
git clone https://github.com/duyuuu2159/git-shanghetu && cd git-shanghetu
npx serve .                                 # the page
node cli.js <username> --out dist           # the two README files
node cli.js <username> --kind poster        # or scroll, or banner
node --test                                 # the tests
```

Node 20 or later. There is nothing to install and nothing to build. `src/scene.js` lays out the scroll and returns one SVG string; the page, the command line and the Action all call it. The page asks GitHub for public data without signing in, which GitHub limits to 60 questions an hour for each network; one scroll takes two to four.

## Credits

- The original painting is by Zhang Zeduan (張擇端), twelfth century. Everything here is drawn by code; nothing is traced from a scan.
- Lettering: [Yuji Boku](https://github.com/Kinutafontfactory/Yuji), SIL Open Font License 1.1.
- The profile in the pictures, `zhang-zeduan`, and its repos are invented.

Code: [MIT](LICENSE).

---

Explore next　·　[LoreRail](https://github.com/duyuuu2159/duyu-offline/tree/main/apps/lorerail) — Story paths
