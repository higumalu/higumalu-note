/* global hexo */
'use strict';
// The site's own fonts, made fresh in every build. When all pages are ready, look up which characters each page draws in
// which typeface (lib/fonts/usage.js), cut the typefaces in ../fonts down to those (lib/fonts/subset.js) and put the
// result where layout/_partial/fonts.ejs left a mark. A new post needs nothing: its characters are found like all others.
//
// Which page gets which file:
//   headlines and body text   one file each for the whole site, holding what the list pages need (every title, tag and
//                             menu), so most of it is already there on the second page; an article adds what it uses beyond that
//   bold, code                one file per article, one for all list pages together
//   quotes                    one file for the whole site: any of js/quotes.js can appear in the menu of any page. Fetched by js/menu.js when the page has loaded
//   search page               can show a line from any article, so it also knows a file with everything; loaded only when needed
//
// If anything goes wrong the site is still built, and shows the system fonts named in style.css.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const FONTS = {
  round: {family: 'Chiron GoRound TC', file: 'chiron-goround-tc', weight: '400 900'}, // all weights in one; leaving some out would not make it smaller
  text: {family: 'Noto Sans TC', file: 'noto-sans-tc', weight: 400, axis: 400},
  bold: {family: 'Noto Sans TC', file: 'noto-sans-tc', weight: 700, axis: 700},
  mono: {family: 'M PLUS 1 Code', file: 'm-plus-1-code', weight: '400 700', axis: {min: 400, max: 700}},
  quote: {family: 'Alegreya', file: 'alegreya-italic', weight: 500, axis: 500, style: 'italic'}
};
const EARLY = ['round', 'text']; // seen on the first screen: fetched before the browser finds out by itself
// While a font is loading, Latin letters come from the system in the same width and on the same line,
// so nothing moves when the real one arrives. (Chinese characters are one em wide in every font.)
// [family, ascent, descent, width of regular and bold compared with Arial]
const STANDINS = [['Chiron GoRound TC', .97, .21, 1.04, 1.02], ['Noto Sans TC', 1.16, .288, 1.015, 1.015]];
const LOCAL = [['Arial', 'ArialMT', 'Roboto', 'Roboto-Regular', 'Liberation Sans'], ['Arial Bold', 'Arial-BoldMT', 'Roboto Bold', 'Roboto-Bold', 'Liberation Sans Bold']];

const MARK = '<!-- fonts -->';
const ASCII = Array.from({length: 95}, (_, i) => String.fromCharCode(32 + i)).join('');
const made = new Map(); // font and characters -> finished file; saves time in `hexo server`
let sources = null;

const add = (to, from) => { for (const c of from || []) to.add(c); return to; };
const minus = (a, b) => new Set([...a].filter(c => !b.has(c)));
const hash = x => crypto.createHash('md5').update(x).digest('hex').slice(0, 10);
const sorted = set => [...set].sort((a, b) => a.codePointAt(0) - b.codePointAt(0));

async function load() {
  const {decompress} = require('wawoff2'), {coverage} = require('../lib/fonts/subset');
  const fonts = {}, has = {};
  for (const {family, file} of Object.values(FONTS)) {
    if (fonts[file]) continue;
    const data = await decompress(fs.readFileSync(path.join(hexo.theme_dir, 'fonts', file + '.woff2')));
    fonts[file] = new SharedArrayBuffer(data.length); // one copy for all threads
    new Uint8Array(fonts[file]).set(data);
    has[family] = coverage(Buffer.from(fonts[file]));
  }
  return {fonts, has};
}

function read(file) {
  return new Promise((done, fail) => {
    const parts = [];
    hexo.route.get(file).on('data', x => parts.push(x)).on('error', fail).on('end', () => done(Buffer.concat(parts).toString('utf8')));
  });
}

// Characters scripts may write into a page: everything in the theme's js except comments and picture descriptions.
function scripted(dir) {
  const js = fs.readdirSync(dir).filter(f => f.endsWith('.js')).map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
  return new Set(js.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[\s;{}])\/\/.*$/gm, '$1').replace(/\balt\s*:\s*(['"`]).*?\1/g, ''));
}

function range(set) {
  const out = [], n = sorted(set).map(c => c.codePointAt(0));
  for (let i = 0; i < n.length; i++) {
    const from = n[i];
    while (n[i + 1] === n[i] + 1) i++;
    out.push('U+' + from.toString(16) + (n[i] > from ? '-' + n[i].toString(16) : ''));
  }
  return out.join(',');
}

function standins(stacks) {
  const pct = x => +(x * 100).toFixed(2) + '%';
  const css = STANDINS.flatMap(([family, up, down, ...widths]) => widths.map((w, bold) => `@font-face{font-family:"${family} standin";font-weight:${bold ? '600 900' : '100 500'};` +
    `src:${LOCAL[bold].map(n => `local("${n}")`).join(',')};size-adjust:${pct(w)};ascent-override:${pct(up / w)};descent-override:${pct(down / w)};line-gap-override:0%;unicode-range:U+20-24f}`));
  // --round and --text of style.css once more, with the stand-in right after the font itself
  const vars = Object.entries(stacks).map(([name, v]) => {
    const own = STANDINS.map(s => s[0]).find(f => v.replace(/^["'\s]+/, '').startsWith(f));
    return own && name + ':' + v.replace(/,|$/, m => `,"${own} standin"` + m);
  }).filter(Boolean);
  return css.concat(`html:root{${vars.join(';')}}`).join('\n');
}

async function build() {
  const start = Date.now(), usage = require('../lib/fonts/usage'), {run} = require('../lib/fonts/subset');
  const cssDir = path.join(hexo.theme_dir, 'source/css'), css = fs.readdirSync(cssDir).filter(f => f.endsWith('.css')).sort().map(f => fs.readFileSync(path.join(cssDir, f), 'utf8'));
  const {fonts, has} = sources || (sources = await load());
  const look = usage(css, Object.keys(has));
  const script = add(scripted(path.join(hexo.theme_dir, 'source/js')), look.generated);

  /* ---- what every page draws ---- */
  const own = new Set(['posts', 'pages'].flatMap(k => hexo.locals.get(k).toArray()).filter(p => !p.type).map(p => p.path.replace(/(^|\/)$/, '$1index.html')));
  const pages = [], system = new Map();
  await Promise.all(hexo.route.list().filter(f => f.endsWith('.html')).sort().map(async file => {
    const html = await read(file);
    if (!html.includes(MARK)) return;
    const page = {file, html, article: own.has(file), search: /\/js\/search\.js\b/.test(html), uses: {}};
    for (const [key, chars] of look.read(html)) {
      const [chain, bold] = key.split('|'), names = chain ? chain.split('/') : [];
      for (const c of chars) {
        const cp = c.codePointAt(0), family = names.find(f => has[f].has(cp));
        if (family) {
          const id = Object.keys(FONTS).find(k => FONTS[k].family === family && (family !== FONTS.bold.family || (k === 'bold') === !!bold));
          (page.uses[id] = page.uses[id] || new Set(' \u00a0')).add(c);
        } else if (names.length && !/[\p{Cc}\p{Cf}\p{Zs}\p{M}\s]/u.test(c)) system.set(c, (system.get(c) || new Set()).add(file));
      }
    }
    pages.push(page);
  }));
  if (!pages.length) return;
  pages.sort((a, b) => (a.file < b.file ? -1 : 1));

  /* ---- what the files hold ---- */
  const articles = pages.filter(p => p.article), lists = pages.filter(p => !p.article);
  const union = (some, id) => some.reduce((s, p) => add(s, p.uses[id]), new Set());
  const known = (set, id) => new Set([...set].filter(c => has[FONTS[id].family].has(c.codePointAt(0))));
  const always = add(new Set(ASCII), script), times = {}, shared = {};
  articles.forEach(p => (p.uses.round || new Set()).forEach(c => { times[c] = (times[c] || 0) + 1; }));
  for (const id of Object.keys(FONTS)) shared[id] = union(lists, id);
  add(shared.round, Object.keys(times).filter(c => times[c] > articles.length / 2)); // the frame around every article
  add(shared.bold, shared.round); // "找到 3 篇符合「…」的文章"
  for (const id of ['round', 'text', 'bold', 'quote']) shared[id] = known(add(shared[id], always), id);
  const anything = known(articles.reduce((s, p) => Object.values(p.uses).reduce(add, s), new Set()), 'text');
  for (const p of pages) {
    const {round, text} = p.uses, rest = (set, id) => minus(set || new Set(), shared[id]);
    // [font, characters, only for these characters]; of two files that hold a character, the later one is used
    p.faces = [['round', shared.round], ['text', shared.text]];
    if (p.article) p.faces.push(['round', rest(round, 'round'), true], ['text', rest(text, 'text'), true], ...['bold', 'mono'].filter(id => p.uses[id]).map(id => [id, p.uses[id]]));
    else p.faces.push(['bold', shared.bold], ...['mono'].filter(id => p.uses[id]).map(id => [id, shared[id]]));
    p.faces.push(['quote', shared.quote]);
    if (p.search) p.faces.push(['text', rest(anything, 'text'), true], ['bold', rest(anything, 'bold'), true]);
    p.faces = p.faces.filter(f => f[1].size).map(([id, chars, some]) => ({id, chars, some, key: id + ':' + sorted(chars).join('')}));
  }

  /* ---- make them ---- */
  const wanted = new Map(pages.flatMap(p => p.faces).map(f => [f.key, f])), jobs = [...wanted.values()].filter(f => !made.has(f.key));
  const results = jobs.length ? await run(fonts, jobs.map(f => ({font: FONTS[f.id].file, text: sorted(f.chars).join(''), axis: FONTS[f.id].axis}))) : [];
  const failed = results.filter(r => r instanceof Error);
  jobs.forEach((f, i) => { if (!(results[i] instanceof Error)) made.set(f.key, {data: results[i], path: 'fonts/' + f.id + '-' + hash(results[i]) + '.woff2'}); });
  const old = [...made.values()].map(f => f.path);
  for (const key of made.keys()) if (!wanted.has(key)) made.delete(key);
  const now = new Map([...made.values()].map(f => [f.path, f.data]));
  old.filter(f => !now.has(f)).forEach(f => hexo.route.remove(f));
  now.forEach((data, file) => hexo.route.set(file, data));

  /* ---- tell the pages ---- */
  const root = hexo.config.root, extra = standins(look.stacks);
  for (const p of pages) {
    const faces = p.faces.filter(f => made.has(f.key)).map(f => Object.assign({url: root + made.get(f.key).path}, FONTS[f.id], f));
    const early = faces.filter(f => EARLY.includes(f.id) && p.uses[f.id] && !(p.search && f.some));
    const head = early.map(f => `<link rel="preload" href="${f.url}" as="font" type="font/woff2" crossorigin>\n`).join('') + '<style>\n' +
      faces.map(f => `@font-face{font-family:"${f.family}";font-style:${f.style || 'normal'};font-weight:${f.weight};font-display:swap;src:url(${f.url}) format("woff2")${f.some ? ';unicode-range:' + range(f.chars) : ''}}\n`).join('') + extra + '\n</style>';
    hexo.route.set(p.file, p.html.replace(MARK, () => head));
  }

  const kb = n => Math.round(n / 1024) + ' KB', size = p => p.faces.reduce((n, f) => n + (made.has(f.key) ? made.get(f.key).data.length : 0), 0);
  hexo.log.info('字型：%d 頁用到 %d 個檔案，共 %s；最重的文章 %s。%s 秒', pages.length, made.size, kb([...made.values()].reduce((n, f) => n + f.data.length, 0)), kb(Math.max(0, ...articles.map(size))), ((Date.now() - start) / 1000).toFixed(1));
  const others = sorted(system.keys()).filter(c => !/\p{Extended_Pictographic}/u.test(c));
  if (others.length) hexo.log.info('字型：這些字字型裡沒有，會用讀者電腦裡的字：%s', others.join(''));
  hexo.log.debug('字型：用系統字的頁面\n%s', sorted(system.keys()).map(c => c + ' ' + [...system.get(c)].join(' ')).join('\n'));
  if (failed.length) warn(failed.length + ' 個字型檔沒有做出來，那些字會用系統字型：' + failed[0].message);
}

function warn(text) {
  hexo.log.warn('字型：%s', text);
  if (process.env.GITHUB_ACTIONS) console.log('::warning title=字型::' + text.replace(/\s+/g, ' '));
}

// `hexo server` builds again after every change and drops files no generator mentions: keep the ones made last time.
hexo.extend.generator.register('kumaki-fonts', () => [...made.values()].map(f => ({path: f.path, data: f.data})));
hexo.extend.filter.register('after_generate', () => build().catch(e => warn('沒有做出來，網站改用系統字型。' + e.stack)), 100);
