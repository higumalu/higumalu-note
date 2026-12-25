'use strict';
// Does the work for sync-from-mockup.sh.
// Everything is read and checked first and written last, so a mockup with something missing changes nothing here.
const fs = require('fs');
const path = require('path');
const {spawnSync} = require('child_process');

const args = process.argv.slice(2), site = path.resolve(__dirname, '..'), theme = path.join(site, 'themes/kumaki');
const accept = args.includes('--accept'), sibling = d => path.resolve(site, '../..', d);
const darkAt = args.indexOf('--dark');
const dark = darkAt >= 0 ? path.resolve(args[darkAt + 1] || '') : !args.includes('--no-dark') && fs.existsSync(sibling('variant-dark/theme-dark.css')) ? sibling('variant-dark') : null;
const mock = path.resolve(args.find((a, i) => !a.startsWith('--') && (darkAt < 0 || i !== darkAt + 1)) || sibling('variant-slant2'));
const die = m => { console.error('停下來，什麼都沒有寫入：' + m); process.exit(1); };
const read = (f, dir = mock) => fs.readFileSync(path.join(dir, f), 'utf8');
const old = f => (fs.existsSync(path.join(theme, f)) ? fs.readFileSync(path.join(theme, f)) : null);
const out = new Map(), notes = []; // file in the theme -> new content; what to tell at the end
const put = (f, s) => out.set(f, Buffer.from(s));

for (const f of ['style.css', 'covers.js', 'quotes.js', 'home.html', 'post.html', 'img']) if (!fs.existsSync(path.join(mock, f))) die('設計稿裡找不到 ' + f + '（' + mock + '）');
if (dark) for (const f of ['home.html', 'theme-dark.css', 'covers-dark.js']) if (!fs.existsSync(path.join(dark, f))) die('暗色資料夾裡找不到 ' + f + '（' + dark + '）');

/* A mockup that is still being worked on gives a mix of old and new files, or half-written pictures. */
const files = () => [mock, dark].filter(Boolean).flatMap(d => [d, path.join(d, 'img')]).filter(x => fs.existsSync(x))
  .flatMap(x => fs.readdirSync(x).map(f => path.join(x, f))).filter(f => /\.(?:html|css|js|webp|png|jpg)$/.test(f));
const state = () => files().map(f => { const t = fs.statSync(f); return f + ' ' + t.mtimeMs + ' ' + t.size; }).join('\n');
const before = state();
if (args.includes('--now')) spawnSync('sleep', ['3']); // the designer says it is done: only make sure nothing is being written right now
else {
  const fresh = files().filter(f => Date.now() - fs.statSync(f).mtimeMs < 10 * 60e3);
  if (fresh.length) die('設計稿十分鐘內還有 ' + fresh.length + ' 個檔案在變（例如 ' + path.relative(path.dirname(mock), fresh[0]) + '），可能還沒做完。確定做完了就加 --now');
}

/* ================= styles and scripts ================= */
/* paths: css sits in /css/, so pictures are ../img/; scripts get the site root from their own <script data-root="…"> */
const ROOT = "var ROOT=(document.currentScript&&document.currentScript.getAttribute('data-root'))||'/'; // 網站根目錄，由頁面給（tools/sync-from-mockup.js 加的）\n";
function css(s, name) {
  s = s.replace(/url\((["']?)(?:\.\.\/variant-[\w-]+\/)?img\//g, 'url($1../img/').replace(/url\((["']?)\.\.\/assets\//g, 'url($1../img/');
  if (/url\(["']?(?!["']?(?:\.\.\/img\/|data:|https:|#))/.test(s)) die(name + ' 有認不得的圖片路徑');
  if ((s.match(/\{/g) || []).length !== (s.match(/\}/g) || []).length) die(name + ' 的大括號不成對，可能只寫了一半');
  return s;
}
function js(s, name) {
  const was = s;
  s = s.replace(/'url\("img\//g, `'url("'+ROOT+'@img/`).replace(/(['"])img\//g, 'ROOT+$1img/').replace(/@img\//g, 'img/');
  if (s !== was) {
    if (!/\(function\s*\(\)\s*\{\n/.test(s)) die(name + ' 開頭不是 (function(){，沒辦法加上網站根目錄');
    s = s.replace(/\(function\s*\(\)\s*\{\n/, m => m + '  ' + ROOT);
  }
  if (/(['"])(?:\.\.\/)?(?:img|assets)\//.test(s.replace(/ROOT\+'img\//g, ''))) die(name + ' 還有沒改到的圖片路徑');
  const ok = spawnSync(process.execPath, ['--check', '-'], {input: s, encoding: 'utf8'});
  if (ok.status) die(name + ' 語法有錯，可能只寫了一半\n' + ok.stderr);
  return s;
}
const inline = f => { // the page's own script, the long one at the end
  const all = [...read(f).matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1].trim()).filter(s => s.length > 400);
  if (all.length !== 1) die(f + ' 裡應該只有一段長的行內腳本，現在有 ' + all.length + ' 段');
  return '// 來自設計稿 ' + f + ' 的行內腳本\n' + js(all[0], f) + '\n';
};

put('source/css/style.css', css(read('style.css'), 'style.css').replace(/^\.sample\{[^}]*\}\n/m, '')); // .sample: a note that only the mockup shows
/* The first screen's picture is not shown again in the list below it: covers.js puts one fixed spare picture there.
   On the site the newest post changes and a tag page has other rows, so every row says for itself which spare suits it (model.js, spares). */
const covers = read('covers.js'), spare = 'id===cur.id?SPARE:id';
if (!covers.includes(spare)) die('covers.js 裡找不到 ' + spare + '，沒辦法讓每一列自己決定備用圖');
put('source/js/covers.js', js(covers.replace(spare, 'id===cur.id?li.dataset.spare||SPARE:id'), 'covers.js'));
put('source/js/quotes.js', js(read('quotes.js'), 'quotes.js'));
put('source/js/home.js', inline('home.html'));
put('source/js/post.js', inline('post.html'));

/* Fonts: the mockup lists the characters of its own page; here every page lists its own (helper `letters` in article.js).
   Once the partial no longer points to Google Fonts, the site brings its own fonts and this step is skipped. */
if (old('layout/_partial/fonts.ejs') && !String(old('layout/_partial/fonts.ejs')).includes('fonts.googleapis.com')) notes.push('略過 fonts.ejs（已經換成自己的字型）');
else {
  const fonts = read('home.html').match(/<link [^>]*fonts\.(?:googleapis|gstatic)\.com[^>]*>/g) || die('找不到 Google Fonts 的連結');
  put('layout/_partial/fonts.ejs', fonts.join('\n').replace(/&text=[^"&]*/, '&text=<%- letters(body) %>') + '\n');
}

/* ================= pictures ================= */
/* Size of a WebP file, or a reason why it cannot be right. The header says how long the file has to be, so a cut-off file shows. */
function webp(b) {
  if (b.length < 30 || b.toString('latin1', 0, 4) !== 'RIFF' || b.toString('latin1', 8, 12) !== 'WEBP') return '不是 WebP 檔';
  if (b.readUInt32LE(4) + 8 !== b.length) return '只寫了一半';
  const kind = b.toString('latin1', 12, 16);
  if (kind === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (kind === 'VP8L') { const n = b.readUInt32LE(21); return [1 + (n & 0x3fff), 1 + (n >>> 14 & 0x3fff)]; }
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
}
const prepared = /^(hero|thumb|wash)-([\w-]+)\.webp$/, KINDS = {'hero-d': 'hero-*-d', 'hero-s': 'hero-*-s', 'hero-m': 'hero-*-m', thumb: 'thumb-*', wash: 'wash-*'};
const ids = [...covers.matchAll(/\bid:'([\w-]+)'/g)].map(m => m[1]);
if (new Set(ids).size !== ids.length) die('covers.js 有重複的編號');
const pics = new Map();
for (const [kind, shape] of Object.entries(KINDS)) {
  const all = ids.map(id => {
    const name = shape.replace('*', id) + '.webp', file = path.join(mock, 'img', name);
    if (!fs.existsSync(file)) die('covers.js 有 ' + id + '，但缺少 img/' + name);
    const data = fs.readFileSync(file), size = webp(data);
    if (typeof size === 'string') die('img/' + name + ' ' + size);
    return {name, data, size: size.join('×')};
  });
  const middle = l => l.slice().sort((a, b) => a - b)[l.length >> 1], usual = middle(all.map(p => p.data.length));
  const count = all.reduce((o, p) => (o[p.size] = (o[p.size] || 0) + 1, o), {}), common = Object.keys(count).sort((a, b) => count[b] - count[a])[0];
  for (const p of all) {
    if (p.size !== common) die('img/' + p.name + ' 是 ' + p.size + '，其他的都是 ' + common);
    if (p.data.length < usual * .22 && !args.includes('--small')) die('img/' + p.name + ' 只有 ' + Math.round(p.data.length / 1024) + ' KB，同類的圖大多是 ' + Math.round(usual / 1024) + ' KB，可能還沒畫完。打開看過沒問題就加 --small');
    pics.set(p.name, p.data);
  }
}
const present = fs.readdirSync(path.join(mock, 'img')).filter(f => prepared.test(f) && !pics.has(f));
if (present.length) die('有圖檔，但 covers.js 裡沒有這張圖：' + present.join('、'));
for (const f of ['logo.png', 'avatar.png']) {
  const data = fs.readFileSync(path.join(mock, '../assets', f));
  if (data.readUInt32BE(0) !== 0x89504e47 || data.toString('latin1', data.length - 8, data.length - 4) !== 'IEND') die('assets/' + f + ' 不完整');
  out.set('source/img/' + f, data);
}
const swapped = [...pics].filter(([f, data]) => { const o = old('source/img/' + f); return !o || !o.equals(data); }).map(([f]) => f);
const gone = fs.existsSync(path.join(theme, 'source/img')) ? fs.readdirSync(path.join(theme, 'source/img')).filter(f => prepared.test(f) && !pics.has(f)) : [];
pics.forEach((data, f) => out.set('source/img/' + f, data));

/* The day each picture arrived. New pictures go to posts written after that day; older posts keep the one they have (model.js). */
const arrived = old('lib/pictures.json') && JSON.parse(old('lib/pictures.json')), days = {};
const today = new Date().toLocaleDateString('sv-SE', {timeZone: 'Asia/Taipei'});
for (const id of [...ids].sort()) days[id] = arrived ? (id in arrived ? arrived[id] : today) : '';
put('lib/pictures.json', JSON.stringify(days, null, 1) + '\n');
const more = ids.filter(id => arrived && !(id in arrived)), less = Object.keys(arrived || {}).filter(id => !ids.includes(id));
notes.push('圖庫 ' + ids.length + ' 張圖，' + pics.size + ' 個檔案，' + (swapped.length ? '換掉 ' + swapped.length + ' 個，請打開來看過：\n  ' + swapped.join('  ') : '都和原來一樣'));
if (more.length) notes.push('新的圖 ' + more.length + ' 張：' + more.join('、') + '。舊文章的列表圖不變');
if (less.length) notes.push('拿掉的圖：' + less.join('、') + '。原本用它的文章會自動換一張，topics.yml 的 pictures 也要改');

/* ================= dark mode: the files its home.html lists between the 日夜 marks, and its button ================= */
if (dark) {
  const page = read('home.html', dark);
  const block = (page.match(/<!-- 日夜 start -->\n([\s\S]*?)<!-- 日夜 end -->/) || die('暗色 home.html 裡找不到 <!-- 日夜 start --> 到 <!-- 日夜 end -->'))[1];
  const button = (page.match(/<button\b[^>]*class="dn-btn"[\s\S]*?<\/button>/) || die('暗色 home.html 裡找不到 class="dn-btn" 的按鈕'))[0];
  const head = block.replace(/(href|src)="([\w-]+\.(css|js))"/g, (m, attr, f, kind) => {
    let s;
    if (f === 'theme-dark-nojs.css') s = '/* 自動產生，內容和 theme-dark.css 相同，給沒有 JavaScript 的讀者。 */\n' + read('theme-dark.css', dark).replace(/html\[data-theme=dark\]/g, 'html:root');
    else if (fs.existsSync(path.join(dark, f))) s = read(f, dark);
    else die('暗色 home.html 用到 ' + f + '，但檔案還沒有，那邊可能還沒做完');
    s = kind === 'css' ? css(s, f) : js(s, f);
    put('source/' + kind + '/' + f, s);
    return `${attr}="<%- asset('${kind}/${f}') %>"` + (s.includes(ROOT) ? ' data-root="<%- config.root %>"' : '');
  });
  put('layout/_partial/dark-head.ejs', head);
  put('layout/_partial/dark-button.ejs', button + '\n');
  const night = read('covers-dark.js', dark), plain = ids.filter(id => !new RegExp('[\'"]?' + id + '[\'"]?:\\{').test(night));
  if (plain.length) notes.push('covers-dark.js 還沒有這些圖的夜色，會先用預設的：' + plain.join('、'));
}

/* ================= all checks passed ================= */
if (state() !== before) die('設計稿剛剛還在寫檔案。等它停下來再跑一次');
const changed = [...out].filter(([f, data]) => { const o = old(f); return !o || !o.equals(data); });
for (const [f, data] of changed) { // next to the old file first, then swapped in one step, so a build never sees half a file
  const file = path.join(theme, f);
  fs.mkdirSync(path.dirname(file), {recursive: true});
  fs.writeFileSync(file + '.new', data);
  fs.renameSync(file + '.new', file);
}
for (const f of gone) fs.unlinkSync(path.join(theme, 'source/img', f));
const text = changed.map(([f]) => f).filter(f => !f.startsWith('source/img/'));
console.log(text.length ? '寫入 ' + text.join('、') : '樣式和腳本都沒有變');
console.log(notes.join('\n'));

/* The page markup lives in layout/, written by hand after the mockup. Show what the designer changed since it was last matched. */
const ref = path.join(__dirname, 'mockup-ref');
const markup = f => read(f).replace(/<script>[\s\S]*?<\/script>/g, s => (s.length > 400 ? '<script>…</script>' : s)).replace(/<link [^>]*fonts\.[^>]*>\n?/g, '');
fs.mkdirSync(ref, {recursive: true});
let differs = false;
for (const f of ['home.html', 'post.html']) {
  const known = path.join(ref, f);
  if (accept || !fs.existsSync(known)) { fs.writeFileSync(known, markup(f)); continue; }
  const d = spawnSync('diff', ['-u', '--label', f + '（上次照著做的）', '--label', f + '（現在的設計稿）', known, '-'], {input: markup(f), encoding: 'utf8'});
  if (d.status) { differs = true; console.log('\n' + d.stdout.split('\n').map(l => (l.length > 400 ? l.slice(0, 400) + ' …' : l)).join('\n')); }
}
console.log(differs ? '\n上面是設計稿標記的變動，要照著改 themes/kumaki/layout/。改好後加 --accept 再跑一次。' : '標記和上次照著做的一樣，不用改 layout。');
