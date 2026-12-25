'use strict';
// Does the work for sync-from-mockup.sh.
const fs = require('fs');
const path = require('path');
const {spawnSync} = require('child_process');

const args = process.argv.slice(2), site = path.resolve(__dirname, '..'), theme = path.join(site, 'themes/kumaki');
const accept = args.includes('--accept');
const darkAt = args.indexOf('--dark'), dark = darkAt < 0 ? null : path.resolve(args[darkAt + 1] || '');
const mock = path.resolve(args.find((a, i) => !a.startsWith('--') && (darkAt < 0 || i !== darkAt + 1)) || path.join(site, '../../variant-slant2'));
const die = m => { console.error('停下來：' + m); process.exit(1); };
const read = f => fs.readFileSync(path.join(mock, f), 'utf8');
const put = (f, s) => { fs.mkdirSync(path.dirname(path.join(theme, f)), {recursive: true}); fs.writeFileSync(path.join(theme, f), s); console.log('寫入 ' + f); };
for (const f of ['style.css', 'covers.js', 'quotes.js', 'home.html', 'post.html', 'img']) if (!fs.existsSync(path.join(mock, f))) die('設計稿裡找不到 ' + f + '（' + mock + '）');

/* A mockup that is still being worked on gives a mix of old and new files, or half-written pictures. */
if (!args.includes('--now')) for (const d of [mock, dark].filter(Boolean)) {
  const files = [d, path.join(d, 'img')].filter(x => fs.existsSync(x)).flatMap(x => fs.readdirSync(x).map(f => path.join(x, f))).filter(f => /\.(?:html|css|js|webp|png|jpg)$/.test(f));
  const fresh = files.filter(f => Date.now() - fs.statSync(f).mtimeMs < 10 * 60e3);
  if (fresh.length) die('設計稿十分鐘內還有 ' + fresh.length + ' 個檔案在變（例如 ' + path.relative(path.dirname(d), fresh[0]) + '），可能還沒做完，什麼都沒有寫入。確定做完了就加 --now');
}

/* dark mode: check everything is there before writing anything */
let block = '', button = '';
if (dark) {
  const file = path.join(dark, 'home.html');
  if (!fs.existsSync(file)) die('暗色資料夾裡找不到 home.html（' + dark + '）');
  const page = fs.readFileSync(file, 'utf8');
  block = (page.match(/<!-- 日夜 start -->\n([\s\S]*?)<!-- 日夜 end -->/) || die('暗色 home.html 裡找不到 <!-- 日夜 start --> 到 <!-- 日夜 end -->'))[1];
  button = (page.match(/<button\b[^>]*class="dn-btn"[\s\S]*?<\/button>/) || die('暗色 home.html 裡找不到 class="dn-btn" 的按鈕'))[0];
  for (const [, f] of block.matchAll(/(?:href|src)="([\w-]+\.(?:css|js))"/g)) if (!fs.existsSync(path.join(dark, f))) die('暗色 home.html 用到 ' + f + '，但檔案還沒有，那邊可能還沒做完');
}

/* paths: css sits in /css/, so pictures are ../img/; scripts get the site root from their own <script data-root="…"> */
const ROOT = "var ROOT=(document.currentScript&&document.currentScript.getAttribute('data-root'))||'/'; // 網站根目錄，由頁面給（tools/sync-from-mockup.js 加的）\n";
function css(s, name) {
  s = s.replace(/url\((["']?)(?:\.\.\/variant-[\w-]+\/)?img\//g, 'url($1../img/').replace(/url\((["']?)\.\.\/assets\//g, 'url($1../img/');
  if (/url\(["']?(?!["']?(?:\.\.\/img\/|data:|https:|#))/.test(s)) die(name + ' 有認不得的圖片路徑');
  return s;
}
function js(s, name) {
  const before = s;
  s = s.replace(/'url\("img\//g, `'url("'+ROOT+'@img/`).replace(/(['"])img\//g, 'ROOT+$1img/').replace(/@img\//g, 'img/');
  if (s !== before) {
    if (!/\(function\s*\(\)\s*\{\n/.test(s)) die(name + ' 開頭不是 (function(){，沒辦法加上網站根目錄');
    s = s.replace(/\(function\s*\(\)\s*\{\n/, m => m + '  ' + ROOT);
  }
  if (/(['"])(?:\.\.\/)?(?:img|assets)\//.test(s.replace(/ROOT\+'img\//g, ''))) die(name + ' 還有沒改到的圖片路徑');
  const ok = spawnSync(process.execPath, ['--check', '-'], {input: s, encoding: 'utf8'});
  if (ok.status) die(name + ' 改完路徑後語法有錯\n' + ok.stderr);
  return s;
}
const inline = f => { // the page's own script, the long one at the end
  const all = [...read(f).matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1].trim()).filter(s => s.length > 400);
  if (all.length !== 1) die(f + ' 裡應該只有一段長的行內腳本，現在有 ' + all.length + ' 段');
  return '// 來自設計稿 ' + f + ' 的行內腳本\n' + js(all[0], f) + '\n';
};

put('source/css/style.css', css(read('style.css'), 'style.css'));
put('source/js/covers.js', js(read('covers.js'), 'covers.js'));
put('source/js/quotes.js', js(read('quotes.js'), 'quotes.js'));
put('source/js/home.js', inline('home.html'));
put('source/js/post.js', inline('post.html'));
const fonts = read('home.html').match(/<link [^>]*fonts\.(?:googleapis|gstatic)\.com[^>]*>/g) || die('找不到 Google Fonts 的連結');
put('layout/_partial/fonts.ejs', fonts.join('\n') + '\n');

/* pictures: replace the whole set, so nothing old stays behind */
const img = path.join(theme, 'source/img'), prepared = /^(?:hero|thumb|wash)-[\w-]+\.webp$/;
fs.mkdirSync(img, {recursive: true});
const want = fs.readdirSync(path.join(mock, 'img')).filter(f => prepared.test(f));
for (const f of fs.readdirSync(img)) if (prepared.test(f) && !want.includes(f)) { fs.unlinkSync(path.join(img, f)); console.log('刪掉 img/' + f); }
const swapped = want.filter(f => !fs.existsSync(path.join(img, f)) || !fs.readFileSync(path.join(mock, 'img', f)).equals(fs.readFileSync(path.join(img, f))));
for (const f of want) fs.copyFileSync(path.join(mock, 'img', f), path.join(img, f));
for (const f of ['logo.png', 'avatar.png']) fs.copyFileSync(path.join(mock, '../assets', f), path.join(img, f));
console.log('圖片 ' + want.length + ' 張，' + (swapped.length ? '換掉 ' + swapped.length + ' 張，請打開來看過：\n  ' + swapped.join('  ') : '都和原來一樣'));
const ids = [...read('covers.js').matchAll(/\bid:'([\w-]+)'/g)].map(m => m[1]);
for (const id of ids) for (const f of [`hero-${id}-d`, `hero-${id}-m`, `thumb-${id}`, `wash-${id}`]) if (!want.includes(f + '.webp')) die('covers.js 有 ' + id + '，但缺少 ' + f + '.webp');

/* dark mode: the files its home.html lists between the 日夜 marks, its extra pictures and its button */
if (dark) {
  const head = block.replace(/(href|src)="([\w-]+\.(css|js))"/g, (m, attr, f, kind) => {
    const s = fs.readFileSync(path.join(dark, f), 'utf8');
    put('source/' + kind + '/' + f, kind === 'css' ? css(s, f) : js(s, f));
    return `${attr}="<%- asset('${kind}/${f}') %>"` + (kind === 'js' ? ' data-root="<%- config.root %>"' : '');
  });
  put('layout/_partial/dark-head.ejs', head);
  put('layout/_partial/dark-button.ejs', button + '\n');
  const extra = fs.readdirSync(path.join(dark, 'img')).filter(f => !prepared.test(f));
  for (const f of extra) fs.copyFileSync(path.join(dark, 'img', f), path.join(img, f));
  console.log('暗色模式另外 ' + extra.length + ' 張圖。最後把 themes/kumaki/_config.yml 的 dark 改成 true。');
}

/* The page markup lives in layout/, written by hand after the mockup. Show what the designer changed since it was last matched. */
const ref = path.join(__dirname, 'mockup-ref');
const markup = f => read(f).replace(/<script>[\s\S]*?<\/script>/g, s => (s.length > 400 ? '<script>…</script>' : s)).replace(/<link [^>]*fonts\.[^>]*>\n?/g, '');
fs.mkdirSync(ref, {recursive: true});
let changed = false;
for (const f of ['home.html', 'post.html']) {
  const old = path.join(ref, f);
  if (accept || !fs.existsSync(old)) { fs.writeFileSync(old, markup(f)); continue; }
  const d = spawnSync('diff', ['-u', '--label', f + '（上次照著做的）', '--label', f + '（現在的設計稿）', old, '-'], {input: markup(f), encoding: 'utf8'});
  if (d.status) { changed = true; console.log('\n' + d.stdout.split('\n').map(l => (l.length > 400 ? l.slice(0, 400) + ' …' : l)).join('\n')); }
}
console.log(changed ? '\n上面是設計稿標記的變動，要照著改 themes/kumaki/layout/。改好後加 --accept 再跑一次。' : '標記和上次照著做的一樣，不用改 layout。');
