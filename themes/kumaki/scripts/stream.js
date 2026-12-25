/* global hexo */
'use strict';
// The list under the first screen: every topic in one stream, newest first, cut into pages (/ , /page/2/ , /page/3/ ...).
// Takes the place of hexo-generator-index, which counts posts; here a series is one entry and a short note weighs less than a long read.

hexo.extend.generator.register('index', () => {
  const k = hexo.extend.helper.get('kuma')();
  const {per_page: size = 8, notes_per_entry: notes = 3} = hexo.theme.config.home || {};
  const isNote = e => e.group.show === 'log' || e.group.show === 'notes';

  // The newest post has the first screen to itself. If it belongs to a series, the series stays in the list with all its parts.
  const all = k.entries(k.views.filter(v => v.group.show !== 'none')).filter(e => e.series || e.view !== k.lead);

  const pages = [[]];
  let room = size * notes; // counted in notes, so there are no fractions
  for (const e of all) {
    const weight = isNote(e) ? 1 : notes;
    if (weight > room) { pages.push([]); room = size * notes; }
    pages[pages.length - 1].push(Object.assign({note: isNote(e)}, e));
    room -= weight;
  }

  const total = pages.length;
  const out = pages.map((entries, i) => ({
    path: i ? `page/${i + 1}/` : '',
    layout: [i ? 'stream' : 'index'],
    data: Object.assign({stream: {n: i + 1, total, entries}}, i ? {type: 'stream', title: `較早的文章，第 ${i + 1} 頁`} : {__index: true})
  }));

  // Page numbers of the old site (ten posts each) that this list does not reach lead to its last page, /page/1/ leads to the list. See layout.ejs.
  const old = Math.ceil(k.views.length / ((hexo.config.index_generator || {}).per_page || 10));
  for (let n = 1; n <= old; n++) {
    if (n === 1 || n > total) out.push({path: `page/${n}/`, layout: ['moved'], data: {moved: n === 1 || total === 1 ? '' : `page/${total}/`}});
  }
  return out;
});
