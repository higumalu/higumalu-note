'use strict';
// 用真的瀏覽器檢查每一頁：每個字實際用哪個字型畫出來。改過 css 或字型以後可以跑一次。
// 先建置網站，再執行： node tools/check-fonts.js <playwright 的位置> [網址路徑裡要有的字]
// 正常的話只會列出 emoji 和建置時說過「字型裡沒有」的字。連這台電腦也沒有的字會畫成方框，不會列出來。
const fs = require('fs'), path = require('path'), http = require('http');
const {chromium} = require(path.resolve(process.argv[2] || 'node_modules/playwright'));
const only = process.argv[3] || '', dir = path.resolve(__dirname, '../public'), root = '/higumalu-note/';
const walk = d => fs.readdirSync(d, {withFileTypes: true}).flatMap(e => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const pages = walk(dir).filter(f => f.endsWith('.html') && fs.readFileSync(f, 'utf8').includes('css/style.css')).map(f => path.relative(dir, f)).filter(f => f.includes(only)).sort();
const types = {html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', woff2: 'font/woff2', xml: 'application/xml'};
const server = http.createServer((q, r) => {
  const file = path.join(dir, decodeURIComponent(q.url.split('?')[0]).slice(root.length));
  if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, {'content-type': types[path.extname(file).slice(1)] || 'application/octet-stream'}); fs.createReadStream(file).pipe(r);
});

// Every character of the page once per font setting, each in an element of its own, so the browser can be asked about it.
function spread() {
  const seen = new Map(), add = (s, text) => { for (const c of text) if (!/[\s\p{Cc}\p{Cf}\p{M}]/u.test(c)) seen.set([s.fontFamily, s.fontWeight, s.fontStyle, c].join('\n'), 1); };
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) if (!/^(?:SCRIPT|STYLE|NOSCRIPT)$/.test(n.parentElement.tagName) && !n.parentElement.closest('.MathJax_CHTML,.MathJax_Preview')) add(getComputedStyle(n.parentElement), n.data);
  for (const e of document.querySelectorAll('body *')) {
    for (const p of ['::before', '::after']) { const s = getComputedStyle(e, p); if (s.content[0] === '"') add(s, s.content.slice(1, -1)); }
    if (e.placeholder) add(getComputedStyle(e), e.placeholder);
  }
  const box = document.createElement('div'); box.id = 'spread'; box.lang = document.documentElement.lang;
  for (const k of seen.keys()) { const [f, b, i, c] = k.split('\n'), s = document.createElement('span'); s.style.cssText = `font-family:${f};font-weight:${b};font-style:${i};display:inline-block`; s.textContent = c; box.append(s); }
  document.body.replaceChildren(box);
  return document.fonts.ready.then(() => seen.size);
}

server.listen(0, '127.0.0.1', async () => {
  const browser = await chromium.launch(), odd = new Map(), jobs = pages.flatMap(p => [[p, 1280], [p, 390]]);
  let asked = 0, google = 0;
  await Promise.all([1, 2, 3].map(async () => {
    const context = await browser.newContext();
    for (let job; (job = jobs.shift());) {
      const [page, width] = job, tab = await context.newPage(), cdp = await context.newCDPSession(tab);
      await tab.setViewportSize({width, height: 800});
      await tab.route(/\.(?:webp|png|jpe?g|gif|svg)|MathJax/, r => r.abort());
      tab.on('request', r => { if (r.frame() === tab.mainFrame() && /\/\/[^/]*\.g(?:oogleapis|static)\.com\//.test(r.url())) google++; });
      await tab.goto(`http://127.0.0.1:${server.address().port}${root}${encodeURI(page)}`);
      asked += await tab.evaluate(spread);
      await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
      const {root: doc} = await cdp.send('DOM.getDocument', {depth: 0}), {nodeIds} = await cdp.send('DOM.querySelectorAll', {nodeId: doc.nodeId, selector: '#spread>span'});
      const text = await tab.evaluate(() => [...document.querySelectorAll('#spread>span')].map(s => s.textContent));
      const fonts = await Promise.all(nodeIds.map(nodeId => cdp.send('CSS.getPlatformFontsForNode', {nodeId})));
      fonts.forEach(({fonts: f}, i) => { if (!f.length || f.some(x => !x.isCustomFont)) odd.set(text[i], (odd.get(text[i]) || new Set()).add(page)); });
      await tab.close();
    }
  }));
  console.log(`${pages.length} 頁，各看 1280 和 390 兩種寬度，共問了 ${asked} 個字；對 Google 的要求 ${google} 次`);
  const list = [...odd.keys()].sort(), emoji = list.filter(c => /\p{Extended_Pictographic}/u.test(c)), rest = list.filter(c => !emoji.includes(c));
  console.log('用系統字畫的 emoji：' + emoji.join(' '));
  console.log('用系統字畫的其他字：' + rest.join(' '));
  for (const c of rest) console.log('  ' + c + ' U+' + c.codePointAt(0).toString(16) + '  ' + [...odd.get(c)].slice(0, 3).join('  '));
  await browser.close(); server.close();
});
