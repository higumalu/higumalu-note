/* global hexo */
'use strict';
// One kind of address for every post: /<year>/<month>/<day>/<name>/, from source/_posts/<year>/<year>-<month>-<day>-<name>.md.
// Addresses that changed are in source/_data/moved.yml; each one gets a small page that leads on to the new one.
process.env.TZ = hexo.config.timezone; // the day in the address is the day in Taiwan, wherever the build runs
const FILE = /^_posts\/(\d{4})\/((\d{4})-\d\d-\d\d)-([a-z0-9]+(?:-[a-z0-9]+)*)\.md$/;
const moved = () => Object.entries((hexo.locals.get('data') || {}).moved || {}).map(([from, to]) => [from, to].map(x => String(x).replace(/^\/|\/?$/g, '') + '/'));
const address = post => post.path.replace(/index\.html$/, '');

// A file in the wrong place would get another kind of address, so the build stops and says what to change. The preview server only says it.
hexo.extend.filter.register('before_generate', () => {
  hexo.locals.invalidate(); // after a clean, the list was read while the files were still coming in
  const wrong = [], posts = hexo.locals.get('posts').toArray(), by = new Map();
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
  for (const [from, to] of moved()) {
    if (!by.has(to)) wrong.push(`source/_data/moved.yml\n    ${from} 要轉到 ${to}，但是沒有這篇文章`);
    if (by.has(from)) wrong.push(`source/_data/moved.yml\n    ${from} 現在是 source/${by.get(from)} 的網址，這一行要拿掉`);
  }
  if (!wrong.length) return;
  const text = `文章的檔案或網址有 ${wrong.length} 個地方要改，改好才會發布：\n\n` + wrong.map(w => '  ' + w).join('\n\n') + '\n';
  if (/^s(?:erver)?$/.test(hexo.env.cmd)) hexo.log.warn(text); else throw Object.assign(new Error(text), {stack: text});
});

hexo.extend.generator.register('kumaki-moved', () => {
  const by = new Map(hexo.locals.get('posts').toArray().map(p => [address(p), p]));
  return moved().filter(([from, to]) => by.has(to) && !by.has(from)).map(([from, to]) => ({path: from + 'index.html', layout: ['moved'], data: {moved: to, post: true}}));
});

// The address a post had first. model.js draws its picture from this, so a new address does not change the picture.
hexo.extend.helper.register('first_address', path => (moved().find(([, to]) => to === path.replace(/index\.html$/, '')) || [path])[0]);
