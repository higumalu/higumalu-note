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
  // Code is not a description. A line break between English words is a space. "…：" goes on with what it announces.
  const text = post.content.replace(/<figure[\s\S]*?<\/figure>|<pre[\s\S]*?<\/pre>/g, '').replace(/(?<=[\x21-\x7e])\s*<br[^>]*>\s*(?=[\x21-\x7e])/g, ' ');
  const blocks = (text.match(/<(p|li)>[\s\S]*?<\/\1>/g) || []).map(b => ({p: b.startsWith('<p>'), t: plain(b)})).filter(b => b.t), paras = blocks.filter(b => b.p);
  const first = paras.find(b => b.t.length >= 24 && !/^\S{1,8}[：:]/.test(b.t)) || paras.find(b => b.t.length >= 24);
  if (!first) return cut(paras.map(b => b.t).join(' ') || plain(text));
  const next = blocks[blocks.indexOf(first) + 1];
  return cut(first.t + (next && /[：:]$/.test(first.t) ? next.t : ''));
}

module.exports = {plain, bare, decode, description};
