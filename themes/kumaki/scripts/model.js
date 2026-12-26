/* global hexo */
'use strict';
// Turns the posts plus source/_data/topics.yml into what the pages show:
// clean titles, reading minutes, topics, series, list entries and their pictures.
// Templates get it through the helper `kuma()`.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const {plain} = require('../lib/text');
const ARRIVED = path.join(__dirname, '../lib/pictures.json'); // day each prepared picture was added; a new picture needs a line there

const FALLBACK = {id: 'misc', name: '其他', show: 'list', order: 9};
const EMOJI = '(?:\\p{Extended_Pictographic}|\\p{Emoji_Modifier}|[\\u{1F1E6}-\\u{1F1FF}\\u200d\\ufe0f\\u20e3])';
const LEADING_EMOJI = new RegExp('^(?:' + EMOJI + '\\s*)+', 'u');
const PART = /^(.+?)（([一二三四五六七八九十]+|\d+)）\s*(?:：|——|—)\s*(.+)$/;
const NUMERALS = '一二三四五六七八九十';

const list = x => (x == null ? [] : Array.isArray(x) ? x : [x]).map(String);
const hash = s => parseInt(crypto.createHash('md5').update(s).digest('hex').slice(0, 8), 16);
function numeral(s) {
  if (/^\d+$/.test(s)) return +s;
  const [tens, ones] = s.includes('十') ? s.split('十') : ['', s];
  return (s.includes('十') ? (tens ? NUMERALS.indexOf(tens) + 1 : 1) * 10 : 0) + (ones ? NUMERALS.indexOf(ones) + 1 : 0);
}

// "Main：subtitle", "Main —— subtitle" or "Main — subtitle"
function split(title) {
  const m = title.match(/^(.+?)(?:：| — |—— )(.+)$/);
  return m ? [m[1], m[2]] : [title, ''];
}

const names = c => c.toArray().map(x => x.name.toLowerCase());
function matches(rule, post) {
  if (!rule) return false;
  const any = (want, have) => list(want).some(w => have.includes(w.toLowerCase()));
  return any(rule.category, names(post.categories)) || any(rule.tag, names(post.tags)) ||
    list(rule.folder).some(f => post.source.startsWith('_posts/' + f.replace(/^\/|\/$/g, '') + '/')) ||
    list(rule.title).some(t => post.title.includes(t));
}

function build(ctx) {
  const rules = (ctx.locals.get('data') || {}).topics || {};
  const themeDir = ctx.theme_dir;
  const thumbs = fs.readdirSync(path.join(themeDir, 'source/img'))
    .map(f => (f.match(/^thumb-([\w-]+)\.webp$/) || [])[1]).filter(Boolean).sort();
  // A post only ever gets a picture that was already there when it was written, so adding pictures never changes older posts.
  const arrived = fs.existsSync(ARRIVED) ? JSON.parse(fs.readFileSync(ARRIVED, 'utf8')) : {};
  const until = day => { const known = thumbs.filter(t => !arrived[t] || arrived[t] < day); return known.length ? known : thumbs; };
  const fallback = Object.assign({}, FALLBACK, rules.fallback);
  const groups = (rules.groups || []).concat(fallback).map((g, i) => Object.assign({show: 'list', order: 10 + i, short: g.name}, g, {name: String(g.name == null ? g.id : g.name), posts: []}));
  const shells = (rules.titles || []).map(t => [new RegExp(t.from), t.to || '']);
  const pins = rules.pictures || {};

  /* ---- posts, newest first ---- */
  const posts = ctx.locals.get('posts').toArray().filter(p => p.published !== false)
    .sort((a, b) => b.date - a.date || (a.source < b.source ? -1 : 1));
  const views = posts.map(post => {
    const raw = String(post.title || '').replace(/\*\*/g, '').trim();
    let title = raw;
    for (const [from, to] of shells) title = title.replace(from, to);
    title = title.replace(LEADING_EMOJI, '').trim() || '未命名';
    const [main, sub] = split(title);
    const group = groups.find(g => post.topic === g.id) || groups.find(g => g.show !== 'none' && names(post.categories).some(c => c === g.name.toLowerCase() || c === g.id)) || groups.find(g => matches(g.match, post)) || groups[groups.length - 1];
    const chars = plain(post.content).length;
    const at = ctx.config.timezone && post.date.clone().tz ? post.date.clone().tz(ctx.config.timezone) : post.date; // the day in Taiwan, wherever the build runs
    const view = {
      post, path: post.path, title, main, sub, group,
      full: title === raw ? title : raw.replace(/["“”]/g, '').replace(new RegExp(EMOJI + '\\s*', 'gu'), '').trim(),
      slug: post.path.replace(/\/(?:index\.html)?$/, '').split('/').pop(),
      chars, minutes: Math.max(1, Math.round(chars / 450)),
      iso: at.format('YYYY-MM-DD'), day: at.format('YYYY.MM.DD'), year: at.format('YYYY'), month: at.format('MM'),
      tags: post.tags.toArray().map(t => t.name),
      labels: post.tags.toArray().map(t => 't:' + t.name).concat(post.categories.toArray().map(c => 'c:' + c._id))
    };
    group.posts.push(view);
    return view;
  });
  const byPath = new Map(views.map(v => [v.path, v]));
  const first = ctx.extend.helper.get('first_address');

  /* ---- series ---- */
  const series = [];
  const join = (name, parts) => { const s = {name, parts}; series.push(s); parts.forEach(p => { p.view.series = s; }); };
  const free = views.filter(v => v.group.show === 'list');
  const cfg = rules.series || {};
  for (const s of cfg.list || []) {
    const vs = free.filter(v => !v.series && matches(s.match, v.post)).reverse();
    if (vs.length > 1) join(s.name, vs.map((view, i) => ({view, n: NUMERALS[i] || i + 1, title: view.title})));
  }
  if (cfg.auto !== false) {
    const found = new Map();
    for (const view of free) {
      const m = !view.series && view.title.match(PART);
      if (m) found.set(m[1], (found.get(m[1]) || []).concat({view, n: m[2], title: m[3]}));
    }
    found.forEach((parts, name) => { if (parts.length > 1) join(name, parts.sort((a, b) => numeral(a.n) - numeral(b.n))); });
  }

  // A list as the reader sees it: single posts, and a series folded into one entry at the date of its newest part.
  function entries(vs) {
    const out = [], seen = new Map();
    for (const v of vs) {
      const s = v.series;
      if (s && seen.has(s)) continue;
      const parts = s ? s.parts.filter(p => vs.includes(p.view)) : [];
      if (parts.length > 1) { const e = {series: s, parts, views: parts.map(p => p.view), group: v.group}; seen.set(s, e); out.push(e); }
      else out.push({view: v, views: [v], group: v.group});
    }
    return out;
  }

  /* ---- one 16:9 picture per entry ---- */
  const main = entries(views.filter(v => v.group.show === 'list'));
  function own(v) { // cover: in the post itself, either a file or the number of a prepared picture
    const c = list(v.post.cover)[0];
    if (!c || c === 'true' || c === 'false') return null;
    const old = c.match(/nena(?:cover(\d\d)|(welcom)cover)\.jpg$/); // pictures of the old theme: some are drawn sideways, use the prepared version
    const id = old ? (old[1] || 'welcome') : c.replace(/^thumb-|\.webp$/g, '').replace(/^\d$/, '0$&'); // YAML reads an unquoted 05 as 5
    if (thumbs.includes(id)) return {id, src: '/img/thumb-' + id + '.webp'};
    return old || !/[/.]/.test(c) ? null : {src: c}; // neither a number we know nor an address: choose one
  }
  const pinned = e => { const id = String(e.views.map(v => pins[v.slug]).find(Boolean)).replace(/^\d$/, '0$&'); return thumbs.includes(id) ? {id, src: '/img/thumb-' + id + '.webp'} : null; };
  const chosen = main.map(e => e.views.map(own).find(Boolean) || pinned(e));
  const latest = new Map(); // tag, category or topic -> picture of its newest entry so far
  for (let i = main.length - 1; i >= 0; i--) { // oldest first, so a new post never changes the older ones
    const e = main[i], key = e.series ? e.series.name : first(e.view.path);
    const labels = [...new Set(e.views.flatMap(v => v.labels))].concat('g:' + e.group.id);
    if (!chosen[i] && thumbs.length) {
      const near = [chosen[i + 1], chosen[i - 1]].map(c => c && c.id);
      const cost = id => (near.includes(id) ? 1000 : 0) + (latest.get('g:' + e.group.id) === id ? 500 : 0) +
        labels.filter(l => latest.get(l) === id).length * 20 +
        chosen.slice(i + 1, i + 8).reduce((sum, c, k) => sum + (c && c.id === id ? 7 - k : 0), 0);
      const id = until(e.views.map(v => v.iso).sort()[0]).slice().sort((a, b) => cost(a) - cost(b) || hash(key + a) - hash(key + b))[0];
      chosen[i] = {id, src: '/img/thumb-' + id + '.webp'};
    }
    labels.forEach(l => { if (chosen[i]) latest.set(l, chosen[i].id); });
    e.views.forEach(v => { v.picture = chosen[i]; });
  }
  for (const v of views) { // logs and notes show no picture in lists; this one is for link previews
    if (!v.picture && thumbs.length) { const known = until(v.iso); v.picture = own(v) || {src: '/img/thumb-' + known[hash(first(v.path)) % known.length] + '.webp'}; }
  }

  /* ---- first screen ---- */
  const may = g => (g.lead == null ? g.show === 'list' : g.lead);
  const lead = views.find(v => may(v.group)) || views[0];
  const shown = groups.filter(g => g.posts.length).sort((a, b) => a.order - b.order);

  // What to read next: neighbours in the same kind of list, and the whole series when the post is part of one.
  function around(v) {
    if (v.group.show === 'log' || v.group.show === 'notes') {
      const i = v.group.posts.indexOf(v);
      return {lines: [v.group.posts[i - 1], v.group.posts[i + 1]].filter(Boolean), newer: v.group.posts[i - 1], older: v.group.posts[i + 1]};
    }
    const i = main.findIndex(e => e.views.includes(v));
    const near = i < 0 ? main.slice(0, 2) : [main[i - 1], main[i + 1]].filter(Boolean);
    if (i >= 0 && near.length < 2) near.push(...(i ? main.slice(Math.max(0, i - 2), i - 1) : main.slice(i + 2, i + 3)));
    if (v.series) return {entries: [main[i]].concat(near.slice(0, 1)), newer: main[i - 1], older: main[i + 1]};
    return {entries: near, newer: main[i - 1], older: i < 0 ? null : main[i + 1]};
  }

  // The first screen changes its picture on every visit, and covers.js does not repeat that one in the list below it.
  // For every row: the prepared picture to show then. Never one of the rows around it (lists have up to two columns),
  // rather one that is not on the page at all, and best of all the newest post's own, as in the design.
  function spares(rows) {
    const ids = rows.map(e => e.views[0].picture.id), first = (lead || {picture: {}}).picture.id;
    return ids.map((id, i) => {
      const near = [ids[i - 2], ids[i - 1], ids[i + 1], ids[i + 2]], cost = t => (near.includes(t) ? 100 : 0) + (ids.includes(t) ? 10 : 0) + (t === first ? 0 : 1);
      return id && thumbs.filter(t => t !== id).sort((a, b) => cost(a) - cost(b) || hash(id + a) - hash(id + b))[0];
    });
  }

  return {views, groups: shown, main, lead, entries, around, spares, find: p => byPath.get(p.path || p)};
}

let model = null;
hexo.extend.filter.register('before_generate', () => { model = null; }, 1);
hexo.extend.helper.register('kuma', () => model || (model = build(hexo)));
