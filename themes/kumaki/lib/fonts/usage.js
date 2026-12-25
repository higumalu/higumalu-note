'use strict';
// Which characters does a finished page draw in which typeface? Answered from the theme's own CSS, so a change to the
// design needs no change here. Where the exact cascade would matter (several rules set the font of one element, a rule
// only counts on phones or on hover) every possibility is kept: a few characters too many, never one too few.
const postcss = require('postcss');
const {compile} = require('css-select');
const {parseDocument} = require('htmlparser2');

const BROWSER = 'h1,h2,h3,h4,h5,h6,th,strong,b{font-weight:bold}'; // what browsers do without being told
const SILENT = new Set(['script', 'style', 'template', 'head', 'svg', 'iframe']);
// States and attributes that only exist while the page is in use: leave them out, so the rule always counts.
const LIVE = /:(?:hover|active|focus(?:-visible|-within)?|visited|link|target|checked|disabled|enabled|open|modal)\b|\[(?:data-|aria-|open|hidden)[^\]]*\]/g;
const MADE = /:(?:before|after|marker)\b/; // text that is not in the page: its characters are in `generated`
const PSEUDO = /::[\w-]+(?:\([^)]*\))?|:first-(?:line|letter)\b/g;

/**
 * css: the theme's style sheets, families: names of the typefaces we ship. Returns
 *   read(html): Map of "family/next family|bold or nothing" -> Set of characters
 *   generated: characters that css puts on the page, stacks: css variables that name one of the families
 */
module.exports = function(css, families) {
  const vars = {}, stacks = {}, rules = [], generated = new Set('0123456789.•…“”‘’「」『』'); // list numbers, cut-off lines, <q>
  const recased = css.some(s => /text-transform/.test(s));
  const sheets = [BROWSER, ...css].map(s => postcss.parse(s));
  sheets.forEach(s => s.walkDecls(/^--/, d => { vars[d.prop] = vars[d.prop] ? vars[d.prop] + ',' + d.value : d.value; }));
  const flat = (v, depth = 0) => (depth > 5 ? v : v.replace(/var\(\s*(--[\w-]+)\s*(?:,([^()]*))?\)/g, (m, n, other) => flat(vars[n] || other || '', depth + 1)));
  const chain = v => (/\binherit\b/.test(v) ? 'inherit' : families.map(f => [v.toLowerCase().indexOf(f.toLowerCase()), f]).filter(x => x[0] >= 0).sort((a, b) => a[0] - b[0]).map(x => x[1]).join('/'));
  const bold = v => (/\binherit\b/.test(v) ? 'inherit' : /\b(?:bold|bolder)\b|\b[6-9]\d\d\b|\b5[1-9]\d\b/.test(v));
  for (const [name, v] of Object.entries(vars)) if (chain(v) && chain(v) !== 'inherit') stacks[name] = v;

  sheets.forEach(s => s.walkRules(rule => {
    for (let p = rule.parent; p; p = p.parent) if (/keyframes$/.test(p.name || '')) return;
    const set = {};
    rule.each(d => {
      if (d.type !== 'decl') return;
      const v = flat(d.value);
      if (d.prop === 'font-family') set.chain = chain(v);
      if (d.prop === 'font') { set.chain = chain(v); set.bold = bold(v.split(/\d(?:px|em|rem|%|vw)|\)/)[0]); }
      if (d.prop === 'font-weight') set.bold = bold(v);
      if (d.prop === 'content') for (const c of v.replace(/\\[\da-f]+\s?/gi, m => String.fromCodePoint(parseInt(m.slice(1), 16)))) generated.add(c);
    });
    if (set.chain === undefined && set.bold === undefined) return;
    for (const selector of rule.selectors) {
      if (MADE.test(selector)) continue;
      const plain = selector.replace(PSEUDO, '').replace(LIVE, ':not(#_)').trim().replace(/(^|[\s>+~(,])$/, '$1*');
      // in doubt: the value may also be the inherited one
      const sure = plain === selector && (rule.parent.type === 'root');
      let test;
      for (const s of [plain, plain.replace(/:[a-z-]+(?:\((?:[^()]|\([^()]*\))*\))?/g, '') || '*']) {
        try { test = compile(s); break; } catch (e) { /* a selector newer than this library: try without its ":…" parts */ }
      }
      if (test) rules.push(Object.assign({test, sure}, set));
    }
  }));

  function read(html) {
    const found = new Map();
    const put = (now, text) => {
      for (const c of now.chain) for (const b of now.bold) {
        const key = c + '|' + (b ? 'bold' : '');
        if (!found.has(key)) found.set(key, new Set());
        for (const x of recased ? text + text.toUpperCase() + text.toLowerCase() : text) found.get(key).add(x);
      }
    };
    const settle = (hits, prop, up) => {
      const out = new Set();
      let sure = false;
      for (const r of hits) if (r[prop] !== undefined) {
        sure = sure || r.sure;
        if (r[prop] === 'inherit') up.forEach(x => out.add(x)); else out.add(r[prop]);
      }
      if (!sure) up.forEach(x => out.add(x));
      return out;
    };
    const walk = (node, up) => {
      if (SILENT.has(node.name)) return;
      const hits = rules.filter(r => r.test(node));
      const now = hits.length ? {chain: settle(hits, 'chain', up.chain), bold: settle(hits, 'bold', up.bold)} : up;
      const {placeholder, value} = node.attribs;
      if (placeholder) put(now, placeholder);
      if (value && /^(?:input|button)$/.test(node.name)) put(now, value);
      if (node.name === 'ol') put(now, '0123456789.');
      for (const child of node.children) {
        if (child.type === 'text') put(now, child.data);
        else if (child.children && child.attribs) walk(child, now);
      }
    };
    const root = parseDocument(html).children.find(n => n.name === 'html');
    if (root) walk(root, {chain: new Set(['']), bold: new Set([false])});
    return found;
  }
  return {read, generated, stacks};
};
