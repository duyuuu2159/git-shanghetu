<a href="https://duyuuu2159.github.io/git-shanghetu/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/shanghetu-night.svg">
    <img alt="由 GitHub 主页画成的动态清明上河图" src="docs/shanghetu.svg" width="100%">
  </picture>
</a>

# Git 上河图

[English](README.md)　·　**[现在就开卷](https://duyuuu2159.github.io/git-shanghetu/)**　·　**[放进你的 GitHub 主页](#start-here)**　·　[项目目录](https://github.com/duyuuu2159/duyuuu2159/blob/main/PROJECTS.zh-CN.md)

**输入 GitHub 用户名，得到一卷你自己的清明上河图。每个仓库都是河边的一家店。**

《清明上河图》画的是九百年前汴京热闹的一天，全长五米多。这个项目把你的仓库画进那一天：Rust 是铁匠铺，Go 是棋馆，TypeScript 是有官府执照的正店，JavaScript 是从正店进酒的脚店。

- 拖着长卷慢慢逛，点开每家店，白天是绢本淡彩，入夜是磁青纸描金、满城灯火。
- 可以存竖版海报、整卷长图和动态 SVG。
- 同一个用户名永远是同一幅画，不同的人不会一样。
- 全在你的浏览器里画完：不用登录，没有服务器，不收集数据，零依赖。

![虹桥的白天与夜晚](docs/bridge.jpg)

<a name="start-here"></a>

## 放进你的 GitHub 主页

**最快的办法。** 打开[网页](https://duyuuu2159.github.io/git-shanghetu/)，输入用户名，点「放进主页」，下载两个文件，传进你的主页仓库（`你/你`），再贴上：

```html
<a href="https://duyuuu2159.github.io/git-shanghetu/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="shanghetu-night.svg">
    <img alt="Git 上河图" src="shanghetu.svg" width="100%">
  </picture>
</a>
```

**让它自己更新。** 在主页仓库新建 `.github/workflows/shanghetu.yml`：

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

到 Actions 里手动运行一次，再贴上面那段，两个文件名前都加上 `shanghetu/`。

## 怎么看这幅画

手卷从右往左看。最早的仓库在上游，挨着田野；最新的在最左边，已经进了城。

| 画里 | GitHub 上 |
|---|---|
| 店铺的行当 | 主要语言 |
| 店有多大，门口有多少客人 | star 数 |
| 你最有名的那家店 | 一定有高楼和彩楼欢门，哪怕现在一个 star 都没有 |
| 上了门板，贴着「歇業」 | 已归档 |
| 虹桥上的行人 | 关注者 |
| 河里的大船 | 你 fork 来的仓库，外埠来的货 |
| 夜里的烟火 | star 总数 |
| 卷尾的题跋 | 你的数字，用文言写成 |

人群里还藏了几个彩蛋，其中一个是合并冲突。

## 店铺一览

| 语言 | 店铺 | 缘由 |
|---|---|---|
| JavaScript, CoffeeScript, JSX | 脚店 | 宋代的小酒肆就叫「脚店」，脚本的脚。 |
| TypeScript | 正店 | 脚店要从正店进酒：有官府执照的 JavaScript。 |
| Python, Cython, Starlark | 生藥鋪 | 蛇胆、蛇酒、蛇蜕，一条蛇全身都是药。 |
| Rust | 鐵匠鋪 | 炉火不熄，铁就不锈。 |
| Go, Go Template, Templ | 棋館 | 围棋的英文就叫 Go。 |
| Java, Groovy, JSP | 茶坊 | 汴京还没有咖啡，先喝茶。 |
| Kotlin | 渡口 | Kotlin 是一座岛，去岛上要坐船。 |
| C, Objective-C, Objective-C++ | 磚瓦行 | 全城的房子都是用它盖的。 |
| C++, CMake, Cuda | 營造行 | 加了又加，脚手架从来没拆过。 |
| C#, ASP.NET, Visual Basic .NET | 磨刀鋪 | Sharp，磨过的。 |
| Ruby, Perl, Raku, Crystal | 珠寶鋪 | 红宝石、珍珠、水晶，都在这一家。 |
| PHP, Hack, Blade | 象棚 | 东京最大的戏棚真叫「象棚」，PHP 的吉祥物也真是大象。 |
| Swift | 急遞鋪 | 雨燕一样快的宋代快递。 |
| Dart | 弓箭鋪 | Dart 就是镖，隔壁还卖箭。 |
| Shell, PowerShell, Batchfile, Nushell | 海貨鋪 | 专卖各种壳。 |
| HTML, Astro, Handlebars, EJS… | 裝池鋪 | 给画装框的，框里套框，再套框。 |
| CSS, SCSS, Less, Sass… | 染坊 | 给全城上颜色。 |
| Vue | 望樓 | Vue，就是登高看风景。 |
| Svelte | 裁縫鋪 | 收腰，修身，一两多余的料子都不要。 |
| Lua, Luau, MoonScript | 燈籠鋪 | Lua 在葡萄牙语里是月亮。 |
| Haskell, PureScript, Elm, Idris… | 香藥鋪 | 老板姓柯里（Curry），咖喱管够。 |
| R, Stan, SAS, Stata | 卜卦 | 统计学家，宋代叫算命先生。 |
| Jupyter Notebook, Julia, Roc | 觀星臺 | 看的是木星。 |
| Scala | 勾欄 | La Scala，汴京分院。 |
| Elixir, Erlang, Gleam | 丹房 | 真的在炼丹，而且永不宕机。 |
| Clojure, Common Lisp, Emacs Lisp, Scheme… | 箍桶鋪 | 什么东西都要用圈圈套起来。 |
| Dockerfile, HCL | 貨棧 | 货都装在箱子里，搬到哪儿都一样。 |
| MATLAB, Fortran, COBOL, Mathematica… | 算學館 | 算盘噼啪响，老先生还在。 |
| Solidity, Vyper, Move, Cairo | 交子鋪 | 世界上最早的纸币就是宋代的交子，也算链上祖宗。 |
| Nix | 冰鋪 | 一片雪花，永远一模一样。 |
| GDScript, ShaderLab, GLSL, HLSL… | 影戲 | 宋代的游戏引擎，光和影都是现成的。 |
| TeX, Typst, BibTeX Style, PostScript | 印書坊 | 活字排版，毕昇亲自维护。 |
| OCaml, Reason, ReScript | 駱駝行 | 画里真的有骆驼出城。 |
| F# | 琴行 | 升 F，正好是一个琴音。 |
| Zig, Nim, V, D… | 木作 | 不用一颗钉子，自己掌控每一处榫卯。 |
| Assembly, LLVM, WebAssembly, Verilog… | 石作 | 一凿一凿，亲手刻。 |
| Makefile, Just, Gherkin, Vim Script… | 作坊 | 一声令下，全都开工。 |
| Markdown, MDX, Rich Text Format, Org | 書肆 | 只卖字。 |

其他语言先开杂货铺。**没有你的语言，或者你有更妙的谐音？** 一家店就是 [`src/trades.js`](src/trades.js) 里的一行；想亲手画，就在 [`src/props.js`](src/props.js) 里加一个函数。欢迎提 PR。

## 自己运行

```sh
git clone https://github.com/duyuuu2159/git-shanghetu && cd git-shanghetu
npx serve .                                 # 网页
node cli.js <用户名> --out dist              # 放进主页的两个文件
node cli.js <用户名> --kind poster           # 也可以是 scroll 或 banner
node --test                                 # 测试
```

需要 Node 20 以上，不用安装依赖，也不用构建。`src/scene.js` 排好整幅画，返回一个 SVG 字符串，网页、命令行和 Action 用的都是它。网页不登录就向 GitHub 读公开数据，GitHub 对每个网络限制每小时 60 次，画一卷要用 2 到 4 次。

## 致谢

- 原画作者是十二世纪的张择端。这里的一笔一画都由代码生成，没有描摹任何扫描图。
- 字体：[Yuji Boku](https://github.com/Kinutafontfactory/Yuji)，SIL Open Font License 1.1。
- 图中的 `zhang-zeduan` 和这些仓库都是虚构的示例。

代码许可：[MIT](LICENSE)。

---

接着逛　·　[LoreRail](https://github.com/duyuuu2159/duyu-offline/tree/main/apps/lorerail) — 分支故事
