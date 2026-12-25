/* global hexo */
'use strict';
// ```mermaid blocks become diagrams, drawn while the site is built: the page holds a finished SVG, readers load no script.
// Posts, feed and search index keep the source text. A diagram with a mistake stays a code block, and the build says why.
const {createRequire} = require('module');
const draw = require('../lib/mermaid/draw');
const {decode} = require('../lib/text');

const BLOCK = /<figure class="highlight mermaid">[\s\S]*?<\/figure>/g;
const drawn = new Map(); // code block as Hexo made it -> what the page shows instead

// Hexo's highlighter calls a language it does not know "plaintext". Tell it this one, so the blocks can be found.
const util = createRequire(createRequire(require.resolve('hexo')).resolve('hexo-util'));
util('highlight.js').registerLanguage('mermaid', () => ({contains: []}));
util('../highlight_alias.json').aliases.mermaid = 'mermaid';

const attr = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

async function figure(block) {
  const code = block.match(/<td class="code"><pre>([\s\S]*?)<\/pre>/)[1];
  const caption = (block.match(/<figcaption>[\s\S]*?<\/figcaption>/) || [''])[0]; // ```mermaid with words after it
  let {svg, name, words, width} = await draw(decode(code.replace(/<br>/g, '\n').replace(/<[^>]+>/g, '')));
  // accTitle and accDescr in the source win; without them a screen reader hears the kind of diagram and its labels
  if (!/ aria-labelledby=/.test(svg)) svg = svg.replace('<svg ', () => `<svg aria-label="${attr(name + (words.length ? '：' + words.join('、') : ''))}" `);
  // role="img" hides everything inside from screen readers, so a diagram with links (click B "https://…") is a group instead
  if (/<a [^>]*href=/.test(svg)) svg = svg.replace(' role="img"', ' role="group"');
  // wider than the column even on a large screen: let the keyboard reach it, to scroll
  const wide = width * .8 > 768 ? ` tabindex="0" role="group" aria-label="${name}，可左右捲動"` : '';
  // "$" is escaped: scripts/mathjax-inline.js reads every "$…$" in the finished page as a formula
  return `<figure class="diagram tex2jax_ignore" style="--w:${Math.ceil(width)}px"${wide}>${svg}${caption}</figure>`.replace(/\$/g, '&#36;');
}

// After Hexo's own filter (10) has turned the posts into HTML.
hexo.extend.filter.register('before_generate', async () => {
  const found = new Map();
  for (const p of ['Post', 'Page'].flatMap(m => hexo.model(m).toArray())) for (const b of (p.content || '').match(BLOCK) || []) found.set(b, p.source);
  for (const b of drawn.keys()) if (!found.has(b)) drawn.delete(b);
  for (const [b, source] of found) if (!drawn.has(b)) {
    try { drawn.set(b, await figure(b)); } catch (e) {
      const text = `${source} 有一張 mermaid 圖畫不出來，頁面上會顯示原始碼。${e.message}`;
      hexo.log.warn('圖：%s', text);
      if (process.env.GITHUB_ACTIONS) console.log('::warning title=mermaid::' + text.replace(/\s+/g, ' '));
    }
  }
}, 20);

// Before the formula scripts (4 and later) look at the page. The style sheet goes only to pages that have a diagram.
hexo.extend.filter.register('after_render:html', html => {
  if (!html || !drawn.size) return html;
  html = html.replace(BLOCK, b => drawn.get(b) || b);
  if (!html.includes('<figure class="diagram ')) return html;
  const href = hexo.extend.helper.get('asset').call({url_for: hexo.extend.helper.get('url_for').bind(hexo)}, 'css/mermaid.css');
  return html.replace('</head>', () => `<link rel="stylesheet" href="${href}">\n</head>`);
}, 1);
