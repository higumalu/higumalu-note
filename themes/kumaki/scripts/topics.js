/* global hexo */
'use strict';
// The pages /topics/ and /topics/<id>/, one for every topic of source/_data/topics.yml that has posts and is not "show: none".
// Templates get the list through the helper `topics()`; each entry knows its address, note, painting and the colours that go with it.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const IMG = () => path.join(hexo.theme_dir, 'source/img');
const has = file => fs.existsSync(path.join(IMG(), file));

// Colours of the paintings, read from the two lists the browser uses, so a painting is described in one place only.
function paints() {
  const read = (file, start, end) => {
    try {
      const js = fs.readFileSync(path.join(hexo.theme_dir, 'source/js', file), 'utf8'), from = js.indexOf(start) + start.length;
      return vm.runInNewContext('(' + js.slice(from, js.indexOf(end, from) + end.length - 1) + ')');
    } catch (e) { hexo.log.warn('主題頁：讀不到 %s 的顏色，先用預設的。%s', file, e.message); return null; }
  };
  const day = read('covers.js', 'var C=', '];') || [], night = read('covers-dark.js', 'var N=', '};') || {};
  return id => {
    const c = day.find(x => x.id === id) || {}, n = night[id] || {}, white = (c.on || '#ffffff') === '#ffffff', rgb = x => String(x || '').split(' /')[0];
    // on: words; film: what lies under them. White words (night paintings) stand on the painting's own shadow, dark words on its pale film
    const vars = {
      '--on': c.on, '--film': rgb(white ? c.shade : c.f1), '--pane': rgb(c.f3),
      '--n-film': rgb(n.f1), '--n-pane': rgb(n.f3), '--far': n.far, '--near': n.near
    };
    return {alt: c.alt || '', ink: white ? 'light' : 'dark', vars: Object.keys(vars).filter(k => vars[k]).map(k => k + ':' + vars[k]).join(';')};
  };
}

// How much of hero-<id>-p.webp, seen from its right edge, is only blur because the painting ends there (tools/pane-pictures.js), in heights of the picture
const table = () => { try { return JSON.parse(fs.readFileSync(path.join(hexo.theme_dir, 'lib/panes.json'), 'utf8')); } catch (e) { return {}; } };

let made = null;
hexo.extend.filter.register('before_generate', () => { made = null; }, 1);

function build() {
  const k = hexo.extend.helper.get('kuma')(), paint = paints(), blur = table();
  return k.groups.filter(g => g.show !== 'none' && g.posts.length).map(g => {
    const newest = g.posts[0], given = String(g.cover == null ? '' : g.cover).replace(/^\d$/, '0$&'); // YAML reads an unquoted 05 as 5
    if (given && !has(`hero-${given}-d.webp`)) hexo.log.warn('主題「%s」的 cover: %s 不在圖庫裡，先用最新文章的圖。', g.name, given);
    const id = [given, newest.picture && newest.picture.id, hexo.theme.config.default_cover.id].find(x => x && has(`hero-${x}-d.webp`));
    return {
      id: g.id, name: g.name, short: g.short, show: g.show, posts: g.posts, newest, path: 'topics/' + g.id + '/',
      note: (g.note || '').replace('{n}', g.posts.length),
      // -p: cut for this page. A painting that has none yet shows its first-screen file; the css then finds the face a little further right (.is-d)
      cover: Object.assign({id, own: has(`hero-${id}-p.webp`), thumb: `/img/thumb-${id}.webp`, wash: `/img/wash-${id}.webp`, blur: (blur[id] || {}).blur || 0}, paint(id))
    };
  });
}
const topics = () => made || (made = build());
hexo.extend.helper.register('topics', topics);
// A note breaks after its own commas first, so that no line starts with a leftover such as 「的」. `esc` is the helper of article.js
hexo.extend.helper.register('clauses', function(t) {
  const parts = String(t).split(/(?<=[，；：。！？])/);
  return parts.length > 1 ? parts.map(x => `<span class="run">${this.esc(x)}</span>`).join('') : this.esc(t);
});

// Every post has one category, the name of its topic. Another name does not stop the build: the post goes to the topic its tags point to, and this says which line to write.
function odd() {
  const all = hexo.extend.helper.get('kuma')().groups.filter(g => g.show !== 'none'), own = ((hexo.locals.get('data') || {}).topics || {}).groups || [], five = own.filter(g => g.show !== 'none').map(g => String(g.name));
  const posts = all.flatMap(g => g.posts.map(v => [v.post, g.name, v.post.categories.toArray().map(c => c.name)]));
  const lines = posts.filter(([, name, own]) => own.join() !== name).map(([p, name, own]) => `  source/${p.source}\n    現在${own.length ? '是「' + own.join('、') + '」' : '沒有分類'}，文章開頭要寫 categories: ${five.includes(name) ? name : five.join(' 或 ')}`);
  if (lines.length) hexo.log.warn(`有 ${lines.length} 篇文章的分類和主題不一樣。文章照樣會發布，但是分類頁會不整齊：\n\n${lines.join('\n')}\n`);
}

hexo.extend.generator.register('kumaki-topics', () => {
  const all = topics();
  odd();
  if (!all.length) return [];
  const page = (address, layout, data) => ({path: address + 'index.html', layout: [layout], data});
  // page.topics marks the two kinds of page: 'all' on /topics/, the topic's id on /topics/<id>/. cover: the painting this page is about (head.ejs)
  return [page('topics/', 'topics', {title: '主題', topics: 'all', cover: all[0].cover.id, picture: all[0].cover.thumb,
    description: `HigumaLu 的文章分成 ${all.length} 個主題：${all.map(t => t.name).join('、')}。`})]
    .concat(all.map(t => page(t.path, 'topic', {title: t.name, topics: t.id, cover: t.cover.id, picture: t.cover.thumb,
      description: `${t.note}${/[。！？]$/.test(t.note) || !t.note ? '' : '。'}共 ${t.posts.length} 篇，最新一篇是「${t.newest.title}」。`})));
});
