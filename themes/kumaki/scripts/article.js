/* global hexo */
'use strict';
// Small helpers for the templates: escaping, addresses, and the article body as the design expects it.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const {plain, bare, decode, description} = require('../lib/text');
const helper = (name, fn) => hexo.extend.helper.register(name, fn);

// "$" is escaped too: scripts/mathjax-inline.js reads every "$…$" in the finished page as a formula.
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/\$/g, '&#36;');
helper('esc', esc);
helper('describe', description);

// Headline: each run of Latin or Chinese stays in one piece, so lines break where a person would break them.
// A bracketed note is its own piece; a single character, a short "（一）" and stray punctuation stay with their neighbour.
helper('runs', t => {
  const out = [];
  for (const m of t.match(/（[^）]*）|[\u0020-\u024f]+|[^\u0020-\u024f（]+|（/g) || [t]) {
    const s = m.trim(), last = out.length - 1;
    if (!s) continue;
    if (last >= 0 && (/^（.{1,3}）$/.test(s) || !/[\p{L}\p{N}]/u.test(s))) out[last] += /^[（!?.,:;]/.test(s) ? s : ' ' + s;
    else if (last >= 0 && out[last].length === 1) out[last] += ' ' + s;
    else out.push(s);
  }
  return out.map(x => (x.length > 16 ? esc(x) : `<span class="run">${esc(x)}</span>`)).join(' ').replace(/ (?=<span class="run">（)/g, '');
});

// A number inside an English name does not start a line on its own: "Inkling 2 Mini" stays together.
helper('tied', s => s.replace(/(?<=[A-Za-z]) (\d[\d.]*) (?=[A-Za-z])/g, '\u00a0$1\u00a0'));

// The characters a page can show in the headline font, for its Google Fonts address: everything outside the article text,
// the headings and table heads inside it, and the words that scripts add later. One small file instead of a dozen large ones.
const LATER = '找到篇符合「」的文章不換個關鍵字試點圖看大程式碼表格可左右捲動連內文一起上下張閉目錄切成亮暗色正在讀取失敗這次只了標題和籤，。、：（）×＋…';
helper('letters', html => {
  const text = decode(html.replace(/<(script|style|noscript)\b[\s\S]*?<\/\1>/g, '')
    .replace(/<div class="prose">[\s\S]*<\/article>/, x => (x.match(/<(h[2-6]|th|summary)\b[\s\S]*?<\/\1>/g) || []).join(''))
    .replace(/<[^>]+>/g, '')) + LATER;
  const set = new Set(Array.from({length: 95}, (_, i) => String.fromCharCode(32 + i)));
  for (const c of text) if (c > '\u00a0' && !/[\p{Extended_Pictographic}\p{M}\p{C}]/u.test(c)) set.add(c);
  return encodeURIComponent([...set].sort().join('')).replace(/'/g, '%27');
});

// Address of a file in the theme, with a mark that changes when the file does, so browsers never mix old and new.
helper('asset', function(file) {
  const abs = path.join(hexo.theme_dir, 'source', file);
  return this.url_for('/' + file) + '?v=' + crypto.createHash('md5').update(fs.readFileSync(abs)).digest('hex').slice(0, 8);
});

helper('canonical', function(p) {
  return this.full_url_for((p == null ? this.page.path || '' : p).replace(/(^|\/)index\.html$/, '$1'));
});

// Size of a picture in source/, so the page does not jump while pictures load.
function size(address) {
  try {
    const file = path.join(hexo.source_dir, decodeURI(address)), b = fs.readFileSync(file); // decodeURI fails on a lone "%"
    if (b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)];
    if (b.readUInt16BE(0) === 0xffd8) {
      for (let i = 2; i < b.length;) {
        const m = b[i + 1];
        if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
        i += 2 + b.readUInt16BE(i + 2);
      }
    }
    if (/\.svg$/i.test(file)) {
      const box = b.toString('utf8').match(/<svg[^>]*?\bviewBox=["']\s*[\d.-]+[\s,]+[\d.-]+[\s,]+([\d.]+)[\s,]+([\d.]+)/);
      if (box) return [Math.round(box[1]), Math.round(box[2]), true];
    }
  } catch (e) { /* unknown size is fine */ }
  return null;
}

function picture(tag) {
  const src = (tag.match(/\bsrc="([^"]*)"/) || [])[1];
  if (!src) return tag;
  const root = hexo.config.root;
  const local = src.startsWith(root) ? size(src.slice(root.length)) : null;
  let extra = ' loading="lazy" decoding="async"' + (/^(?:https?:)?\/\//.test(src) ? ' referrerpolicy="no-referrer"' : ''); // some picture hosts refuse other sites (and local previews)
  if (local) extra += ` width="${local[0]}" height="${local[1]}"` + (!local[2] && local[0] < 700 ? ' class="is-small"' : '');
  if (!/\balt=/.test(tag)) extra += ' alt=""';
  return `<a href="${src}" data-zoom>${tag.replace(/\s*\/?>$/, extra + '>')}</a>`;
}

// The article body: no "#" links inside headings, no first heading that only repeats the page title,
// headings starting at h2, pictures that open large. Returns the body and its headings for the contents list.
helper('article', function(page, title) {
  let html = (page.content || '').replace(/<a href="#[^"]*" class="headerlink"[^>]*><\/a>/g, '');
  const first = html.match(/^\s*<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/);
  if (first && bare(plain(first[2])) === bare(title || '')) html = html.slice(first[0].length);
  const levels = (html.match(/<h[1-6]\b/g) || []).map(h => +h[2]);
  const shift = levels.length ? 2 - Math.min(...levels) : 0;
  if (shift) html = html.replace(/<(\/?)h([1-6])\b/g, (m, end, l) => `<${end}h${Math.min(6, +l + shift)}`);
  html = html.split(/(<a\b[\s\S]*?<\/a>|<script\b[\s\S]*?<\/script>|<pre\b[\s\S]*?<\/pre>)/).map((part, i) =>
    (i % 2 ? part : part.replace(/<img\b[^>]*>/g, picture))).join('')
    .replace(/<iframe\b(?![^>]*\btitle=)/g, '<iframe title="影片"').replace(/<iframe\b(?![^>]*\bloading=)/g, '<iframe loading="lazy"');
  const heads = [...html.matchAll(/<h([23]) id="([^"]*)"[^>]*>([\s\S]*?)<\/h\1>/g)]
    .map(m => ({level: +m[1], id: m[2], html: m[3].replace(/<\/?a\b[^>]*>|<img\b[^>]*>/g, '')}))
    .filter(h => h.id && plain(h.html)); // a picture right above "---" becomes a heading without words
  return {html: html.trim(), heads};
});

helper('contents', heads => {
  let out = '<ol>', open = false, li = false;
  for (const h of heads) {
    const link = `<a href="#${encodeURIComponent(h.id.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>'))}">${h.html}</a>`;
    if (h.level === 2 || !li) {
      out += (open ? '</ol>' : '') + (li ? '</li>' : '') + '<li>' + link;
      open = false; li = true;
    } else {
      out += (open ? '' : '<ol>') + '<li>' + link + '</li>';
      open = true;
    }
  }
  return out + (open ? '</ol>' : '') + (li ? '</li>' : '') + '</ol>';
});
