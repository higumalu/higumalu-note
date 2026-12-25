'use strict';
// Text helpers shared by the scripts.
const entities = {amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', emsp: '\u2003', ensp: '\u2002'};
const decode = s => s.replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (m, d, h, n) =>
  d ? String.fromCodePoint(+d) : h ? String.fromCodePoint(parseInt(h, 16)) : entities[n] || m);
// Text of rendered HTML, one space between words. Formulas and code line numbers are not reading matter.
const plain = html => decode(html
  .replace(/<script[\s\S]*?<\/script>/g, '')
  .replace(/<td class="gutter">[\s\S]*?<\/td>/g, '')
  .replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
// Same thing whatever the punctuation, spacing or emoji: used to spot a heading that only repeats the title.
const bare = s => s.replace(/[^\p{L}\p{N}]+/gu, '').toLowerCase();

function description(post) {
  const cut = s => (s.length <= 120 ? s : (s.slice(0, 120).match(/^.{40,}[。！？]/) || [s.slice(0, 110) + '…'])[0]);
  if (post.description) return cut(plain(String(post.description)));
  const paras = (post.content.match(/<p>[\s\S]*?<\/p>/g) || []).map(plain);
  return cut(paras.find(t => t.length >= 24 && !/^\S{1,8}[：:]/.test(t)) || paras.find(t => t.length >= 24) || plain(post.content));
}

module.exports = {plain, bare, decode, description};
