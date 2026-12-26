/* global hexo */
'use strict';
// One kind of address for every post: /<year>/<month>/<day>/<name>/, from source/_posts/<year>/<year>-<month>-<day>-<name>.md.
// A category has the name of a topic and its short address: /categories/<id>/ goes with /topics/<id>/.
// Addresses that changed are in source/_data/moved.yml; each one gets a small page that leads on to the new one.
process.env.TZ = hexo.config.timezone; // the day in the address is the day in Taiwan, wherever the build runs
const FILE = /^_posts\/(\d{4})\/((\d{4})-\d\d-\d\d)-([a-z0-9]+(?:-[a-z0-9]+)*)\.md$/;
const moved = () => Object.entries((hexo.locals.get('data') || {}).moved || {}).map(([from, to]) => [from, to].map(x => String(x).replace(/^\/|\/?$/g, '') + '/'));
const address = post => post.path.replace(/index\.html$/, '');
const given = Object.assign({}, hexo.config.category_map);
const categories = () => ['categories/'].concat(hexo.locals.get('categories').toArray().filter(c => c.length).map(c => c.path));

// A file in the wrong place would get another kind of address, so the build stops and says what to change. The preview server only says it.
hexo.extend.filter.register('before_generate', () => {
  hexo.locals.invalidate(); // after a clean, the list was read while the files were still coming in
  const topics = (((hexo.locals.get('data') || {}).topics || {}).groups || []).filter(g => g.show !== 'none');
  // a post that says "papers" must not take the page of 論文與模型, so a category named like an id gets another address
  hexo.config.category_map = Object.assign({}, ...topics.map(g => ({[g.id]: g.id + '-2'})), ...topics.map(g => ({[g.name]: g.id})), given);
  const wrong = [], lost = [], posts = hexo.locals.get('posts').toArray(), by = new Map();
  for (const p of posts) {
    const at = p.date.clone().tz ? p.date.clone().tz(hexo.config.timezone) : p.date, day = at.format('YYYY-MM-DD'), m = p.source.match(FILE);
    const file = 'source/' + p.source, name = p.source.split('/').pop().replace(/\.\w+$/, '').replace(/^\d{4}-\d\d-\d\d-/, '');
    if (!m || m[1] !== m[3]) {
      const good = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      wrong.push(`${file}\n    檔案要放在 source/_posts/${day.slice(0, 4)}/${day}-${/[^\x00-\x7f]/.test(name) || !good ? '英文短名' : good}.md（短名只用小寫英文、數字和 -）`);
    } else if (m[2] !== day) wrong.push(`${file}\n    檔名的日期是 ${m[2]}，文章開頭的 date 是 ${day}，兩個要一樣`);
    const a = address(p);
    if (by.has(a)) wrong.push(`${file}\n    和 source/${by.get(a)} 的網址一樣（/${a}），短名要換一個`); else by.set(a, p.source);
  }
  const cats = categories();
  for (const [from, to] of moved()) {
    if (/^categories\//.test(to)) { if (!cats.includes(to)) lost.push(`    ${from} 要轉到 ${to}`); } // categories never stop the build
    else if (!by.has(to)) wrong.push(`source/_data/moved.yml\n    ${from} 要轉到 ${to}，但是沒有這篇文章`);
    if (by.has(from)) wrong.push(`source/_data/moved.yml\n    ${from} 現在是 source/${by.get(from)} 的網址，這一行要拿掉`); // an old category that is in use again only wins over its line; topics.js says so
  }
  if (lost.length) hexo.log.warn(`source/_data/moved.yml 有 ${lost.length} 行要轉到現在沒有文章的分類，先轉到 /categories/。主題改了名字或 id 時，文章開頭的 categories 和這幾行都要跟著改：\n\n${lost.join('\n')}\n`);
  if (!wrong.length) return;
  const text = `文章的檔案或網址有 ${wrong.length} 個地方要改，改好才會發布：\n\n` + wrong.map(w => '  ' + w).join('\n\n') + '\n';
  if (/^s(?:erver)?$/.test(hexo.env.cmd)) hexo.log.warn(text); else throw Object.assign(new Error(text), {stack: text});
});

hexo.extend.generator.register('kumaki-moved', () => {
  const posts = hexo.locals.get('posts').toArray().map(address), cats = categories(), now = new Set(posts.concat(cats));
  return moved().map(([from, to]) => [from, !now.has(to) && /^categories\//.test(to) ? 'categories/' : to]).filter(([from, to]) => now.has(to) && !now.has(from)).map(([from, to]) => ({path: from + 'index.html', layout: ['moved'], data: {moved: to, post: cats.includes(to) ? 'category' : 'post'}}));
});

// The address a post had first. model.js draws its picture from this, so a new address does not change the picture.
hexo.extend.helper.register('first_address', path => (moved().find(([, to]) => to === path.replace(/index\.html$/, '')) || [path])[0]);
