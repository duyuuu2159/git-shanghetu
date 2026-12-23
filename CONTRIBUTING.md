# Opening a shop · 开一家新店

1. Add a row to `src/trades.js`: the languages, a sign in traditional characters, names in Chinese and English, the prop, and the pun in both languages.
   在 `src/trades.js` 里加一行：语言、繁体招牌、中英文店名、陈设、中英文的谐音。
2. Reuse a prop from `src/props.js`, or draw a new one. `(0,0)` is the front-left foot of the wall, a person is about 34 units tall, and the colours are the class names in `src/palette.js`, so night comes for free.
   陈设可以用现成的，也可以在 `src/props.js` 里画新的。`(0,0)` 是门面左下角，一个人高约 34，颜色用 `src/palette.js` 里的类名，夜景就自动有了。
3. New characters on a sign need cutting from the font: `npm pack @fontsource/yuji-boku`, unpack it, then `python3 tools/glyphs.py <folder>/files` (needs `fonttools` and `brotli`).
   招牌用了新字，就从字体里再裁一次。
4. `node --test`, then look at it: `node cli.js zhang-zeduan --sample --kind scroll`.
