// Which shop does a language keep?  Contributions welcome: add a row, and draw
// a prop for it in props.js (or reuse one).
//   sign  the shop sign, traditional characters
//   en    the shop in English
//   why   the pun, in Chinese and in English
const T = (langs, sign, zh, en, prop, whyZh, whyEn) => ({ langs, sign, zh, en, prop, whyZh, whyEn });

export const trades = [
  T(['JavaScript', 'CoffeeScript', 'JSX'], '脚店', '脚店', 'Tavern', 'tavern', '宋代的小酒肆就叫「脚店」，脚本的脚。', 'Song taverns were called “jiao dian”; the same “jiao” opens the Chinese word for script.'),
  T(['TypeScript'], '正店', '正店', 'Licensed wine house', 'winehouse', '脚店要从正店进酒：有官府执照的 JavaScript。', 'Taverns had to buy wine from a licensed house. TypeScript is JavaScript with a licence.'),
  T(['Python', 'Cython', 'Starlark'], '生藥鋪', '生药铺', 'Apothecary', 'herbs', '蛇胆、蛇酒、蛇蜕，一条蛇全身都是药。', 'Snake wine, snake bile, shed skin: a python is a whole pharmacy.'),
  T(['Rust'], '鐵匠鋪', '铁匠铺', 'Blacksmith', 'smith', '炉火不熄，铁就不锈。', 'Keep the forge hot and nothing rusts.'),
  T(['Go', 'Go Template', 'Templ'], '棋館', '棋馆', 'Go parlour', 'weiqi', '围棋的英文就叫 Go。', 'The board game. It was always here.'),
  T(['Java', 'Groovy', 'JSP'], '茶坊', '茶坊', 'Teahouse', 'tea', '汴京还没有咖啡，先喝茶。', 'No coffee in the capital yet, so it is tea.'),
  T(['Kotlin'], '渡口', '渡口', 'Ferry landing', 'ferry', 'Kotlin 是一座岛，去岛上要坐船。', 'Kotlin is an island. You take the boat.'),
  T(['C', 'Objective-C', 'Objective-C++'], '磚瓦行', '砖瓦行', 'Brick and tile yard', 'bricks', '全城的房子都是用它盖的。', 'The whole city is built out of it.'),
  T(['C++', 'CMake', 'Cuda'], '營造行', '营造行', 'Builders', 'scaffold', '加了又加，脚手架从来没拆过。', 'Plus, and plus again. The scaffolding never came down.'),
  T(['C#', 'ASP.NET', 'Visual Basic .NET'], '磨刀鋪', '磨刀铺', 'Knife grinder', 'knives', 'Sharp，磨过的。', 'C, sharpened.'),
  T(['Ruby', 'Perl', 'Raku', 'Crystal'], '珠寶鋪', '珠宝铺', 'Jeweller', 'jewels', '红宝石、珍珠、水晶，都在这一家。', 'Ruby, pearl and crystal, all on one counter.'),
  T(['PHP', 'Hack', 'Blade'], '象棚', '象棚', 'Elephant theatre', 'elephant', '东京最大的戏棚真叫「象棚」，PHP 的吉祥物也真是大象。', 'The largest theatre in the Song capital really was the Elephant Tent. PHP’s mascot really is an elephant.'),
  T(['Swift'], '急遞鋪', '急递铺', 'Express post', 'courier', '雨燕一样快的宋代快递。', 'The Song express post: swift by name.'),
  T(['Dart'], '弓箭鋪', '弓箭铺', 'Bowyer', 'archery', 'Dart 就是镖，隔壁还卖箭。', 'Darts, and arrows next to them.'),
  T(['Shell', 'PowerShell', 'Batchfile', 'Nushell'], '海貨鋪', '海货铺', 'Shellfish stall', 'seafood', '专卖各种壳。', 'All kinds of shells.'),
  T(['HTML', 'Astro', 'Handlebars', 'EJS', 'Pug', 'Mustache', 'Jinja', 'Liquid', 'XSLT'], '裝池鋪', '装裱铺', 'Scroll mounter', 'scrolls', '给画装框的，框里套框，再套框。', 'Frames inside frames inside frames.'),
  T(['CSS', 'SCSS', 'Less', 'Sass', 'Stylus'], '染坊', '染坊', 'Dye works', 'dye', '给全城上颜色。', 'Everything in town gets its colour here.'),
  T(['Vue'], '望樓', '望楼', 'Watchtower', 'tower', 'Vue，就是登高看风景。', 'It is pronounced “view”.'),
  T(['Svelte'], '裁縫鋪', '裁缝铺', 'Tailor', 'tailor', '收腰，修身，一两多余的料子都不要。', 'Svelte: taken in at the waist, no spare cloth.'),
  T(['Lua', 'Luau', 'MoonScript'], '燈籠鋪', '灯笼铺', 'Lantern maker', 'lanterns', 'Lua 在葡萄牙语里是月亮。', 'Lua is Portuguese for moon.'),
  T(['Haskell', 'PureScript', 'Elm', 'Idris', 'Agda'], '香藥鋪', '香药铺', 'Spice merchant', 'spice', '老板姓柯里（Curry），咖喱管够。', 'The owner is a Mr Curry.'),
  T(['R', 'Stan', 'SAS', 'Stata'], '卜卦', '卜卦摊', 'Fortune teller', 'fortune', '统计学家，宋代叫算命先生。', 'What the Song called a statistician.'),
  T(['Jupyter Notebook', 'Julia', 'Roc'], '觀星臺', '观星台', 'Observatory', 'observatory', '看的是木星。', 'Tonight: Jupiter.'),
  T(['Scala'], '勾欄', '勾栏', 'Opera stage', 'stage', 'La Scala，汴京分院。', 'La Scala, Kaifeng branch.'),
  T(['Elixir', 'Erlang', 'Gleam'], '丹房', '丹房', 'Alchemist', 'elixir', '真的在炼丹，而且永不宕机。', 'Brewing actual elixir. It never goes down.'),
  T(['Clojure', 'Common Lisp', 'Emacs Lisp', 'Scheme', 'Racket', 'Fennel'], '箍桶鋪', '箍桶铺', 'Cooper', 'cooper', '什么东西都要用圈圈套起来。', 'Everything goes inside a pair of hoops.'),
  T(['Dockerfile', 'HCL'], '貨棧', '货栈', 'Container wharf', 'crates', '货都装在箱子里，搬到哪儿都一样。', 'It worked on the other wharf too.'),
  T(['MATLAB', 'Fortran', 'COBOL', 'Mathematica', 'Wolfram Language'], '算學館', '算学馆', 'School of reckoning', 'abacus', '算盘噼啪响，老先生还在。', 'The abacus still works. So does the old master.'),
  T(['Solidity', 'Vyper', 'Move', 'Cairo'], '交子鋪', '交子铺', 'Paper money house', 'jiaozi', '世界上最早的纸币就是宋代的交子，也算链上祖宗。', 'The Song printed the first paper money. Consider it block zero.'),
  T(['Nix'], '冰鋪', '冰铺', 'Ice house', 'ice', '一片雪花，永远一模一样。', 'One snowflake, reproducible every time.'),
  T(['GDScript', 'ShaderLab', 'GLSL', 'HLSL', 'WGSL', 'Pascal', 'ActionScript', 'Haxe'], '影戲', '皮影戏', 'Shadow puppets', 'puppets', '宋代的游戏引擎，光和影都是现成的。', 'A Song game engine: real-time light and shadow.'),
  T(['TeX', 'Typst', 'BibTeX Style', 'PostScript'], '印書坊', '印书坊', 'Movable type press', 'press', '活字排版，毕昇亲自维护。', 'Movable type, a Song invention, still being kerned.'),
  T(['OCaml', 'Reason', 'ReScript'], '駱駝行', '骆驼行', 'Camel caravan', 'camels', '画里真的有骆驼出城。', 'There really are camels in the old painting.'),
  T(['F#'], '琴行', '琴行', 'Zither shop', 'zither', '升 F，正好是一个琴音。', 'It is a note.'),
  T(['Zig', 'Nim', 'V', 'D', 'Odin'], '木作', '木作', 'Joinery', 'joinery', '不用一颗钉子，自己掌控每一处榫卯。', 'No nails, no hidden control flow.'),
  T(['Assembly', 'LLVM', 'WebAssembly', 'Verilog', 'VHDL', 'SystemVerilog'], '石作', '石作', 'Stonecutter', 'stone', '一凿一凿，亲手刻。', 'One chisel mark at a time, by hand.'),
  T(['Makefile', 'Just', 'Gherkin', 'Vim Script', 'AutoHotkey', 'Tcl'], '作坊', '作坊', 'Workshop', 'joinery', '一声令下，全都开工。', 'Say the word and everything starts moving.'),
  T(['Markdown', 'MDX', 'Rich Text Format', 'Org'], '書肆', '书肆', 'Bookshop', 'books', '只卖字。', 'Words only.'),
];

// The silhouette of each house: see `forms` in house.js. Anything not listed is a plain town house.
const form = {
  smith: 'forge', bricks: 'forge', elixir: 'forge', cooper: 'forge', joinery: 'forge', stone: 'forge', knives: 'forge',
  weiqi: 'pavilion', tea: 'pavilion', zither: 'pavilion', observatory: 'lou', ferry: 'pavilion',
  herbs: 'gable', spice: 'gable', press: 'gable', books: 'gable', scrolls: 'gable', abacus: 'gable', tailor: 'gable', archery: 'gable',
  crates: 'twin', goods: 'twin', seafood: 'twin', camels: 'twin', dye: 'twin',
  elephant: 'tent', stage: 'tent',
};
export const formOf = (trade) => form[trade.prop] || 'lou';

const other = T([], '雜貨鋪', '杂货铺', 'General store', 'goods', '汴京还没见过这门手艺，先开个杂货铺。', 'The capital has not met this trade yet, so it sells a bit of everything.');
const plain = T([], '人家', '寻常人家', 'Private house', 'home', '没有写明行当的人家。', 'No language given, just someone living by the river.');

const byLang = new Map();
trades.forEach((t) => t.langs.forEach((l) => byLang.set(l.toLowerCase(), t)));

export const tradeOf = (lang) => (lang ? byLang.get(String(lang).toLowerCase()) || other : plain);
export const allTrades = [...trades, other, plain];
