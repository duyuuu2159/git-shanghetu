// Fixed characters written on the scroll. tools/glyphs.py reads this file.
export const seals = ['開源之印', '御覽', '星標', '合流', '初版', '畫院'];
export const title = '上河圖';

const D = '〇一二三四五六七八九';
/** 1234 -> 一千二百三十四 */
export function han(v) {
  v = Math.floor(Math.max(0, v));
  if (v === 0) return '〇';
  if (v >= 1e8) return han(v / 1e8) + '億' + (v % 1e8 >= 1e7 ? han(v % 1e8) : '餘');
  if (v >= 1e4) {
    const rest = v % 1e4;
    return han(v / 1e4) + '萬' + (rest ? (rest < 1000 ? '〇' : '') + han(rest) : '');
  }
  let s = '';
  let zero = false;
  [1000, 100, 10, 1].forEach((u, i) => {
    const d = Math.floor(v / u) % 10;
    if (d) {
      if (zero && s) s += '〇';
      zero = false;
      s += (u === 10 && d === 1 && !s ? '' : D[d]) + ['千', '百', '十', ''][i];
    } else zero = true;
  });
  return s;
}
export const year = (y) => String(y).split('').map((c) => D[+c]).join('');

export function colophon(d) {
  const cols = [];
  cols.push(['右上河圖一卷寫', { latin: d.login }]);
  cols.push(['所居之市始於' + year(d.since) + '年']);
  cols.push(['凡店肆' + han(d.repoCount) + '家臨河而列']);
  if (d.topTrade) cols.push(['其業以' + d.topTrade + '為盛']);
  cols.push([d.stars ? '得星' + han(d.stars) : '星月在天']);
  cols.push(['往來者' + han(d.followers) + '人']);
  cols.push(['一提交一筆畫是為記']);
  return cols;
}
export const extra = '〇一二三四五六七八九十百千萬億餘家年月日人右左上下河圖卷寫所居之市始於凡店肆臨而列其業以為盛得星往來者在天一提交筆畫是記客棧酒川當歇業茶藥鐵冰福新詩雅正香解命卦看飲子孫羊王劉趙太丞家合通津門';
