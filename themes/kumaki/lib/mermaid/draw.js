'use strict';
// Mermaid source -> SVG, in plain Node: mermaid 13 needs no browser, it measures text with a table of letter widths.
// Colours and fonts are CSS variables in the SVG; source/css/mermaid.css gives them the theme's values, day and night.
//
// font.json holds the widths of the theme's round font. When that font changes, make it again:
//   npx mermaid font-table themes/kumaki/fonts/chiron-goround-tc.woff2 --weight 500,700 -o themes/kumaki/lib/mermaid/font.json
const {plain} = require('../text');

const SOFT = ['#ecd2ab', '#c9d6ea', '#d3dfc0', '#e8ccd6', '#d9d2ea', '#dcd8cc']; // mindmap, timeline, git: fixed colours, soft enough for day and night
const DEEP = ['#c79a5b', '#8ba3c9', '#9db27f', '#c08fa2', '#a598c9', '#a9a28e'];
const INK = '#1d2030';
const CONFIG = {
  theme: 'base',
  fontFamily: '"Chiron GoRound TC"',
  fontTables: [require('./font.json')],
  themeVariables: {fontSize: '15px', cScale: SOFT, cScaleInv: DEEP, cScaleLabel: SOFT.map(() => INK), git: DEEP, gitBranchLabel: DEEP.map(() => INK)},
  flowchart: {minNodeWidth: 0, wrappingWidth: 200, padding: 12, nodeSpacing: 36, rankSpacing: 44},
  sequence: {width: 110, height: 44, actorMargin: 36},
  gantt: {useWidth: 760, fontSize: 13, sectionFontSize: 13, barHeight: 24, topPadding: 56, leftPadding: 90}
};
const NAMES = [
  [/^(?:flowchart|graph)/, '流程圖'], [/^sequence/, '循序圖'], [/^class/, '類別圖'], [/^state/, '狀態圖'], [/^er/, '實體關係圖'],
  [/^gantt/, '甘特圖'], [/^pie/, '圓餅圖'], [/^mindmap/, '心智圖'], [/^timeline/, '時間軸'], [/^gitGraph/i, 'Git 分支圖'], [/^journey/, '使用者旅程圖']
];
let mermaid = null;

async function load() {
  const m = (await import('mermaid')).createMermaid();
  m.initialize(CONFIG);
  return m;
}

// Every label once, the ones on arrows last. Bare numbers say nothing on their own.
function labels(svg) {
  const arrows = [], rest = svg.replace(/<g class="edgeLabels">[\s\S]*?(?=<g class="nodes")/, m => (arrows.push(m), ''));
  const texts = (rest + arrows.join('')).match(/<text\b[\s\S]*?<\/text>/g) || [];
  return [...new Set(texts.map(t => plain(t.replace(/<\/tspan>/g, ' '))).filter(t => /\p{L}/u.test(t)))];
}

/** Resolves to {svg, name, words, width}; rejects with a readable message when the source has a mistake. */
module.exports = async function(source) {
  const {prepare, renderSync} = await (mermaid = mermaid || load());
  await prepare(source);
  const {svg, diagramType, width} = renderSync(source);
  return {svg, width, words: labels(svg), name: (NAMES.find(n => n[0].test(diagramType)) || [0, '圖表'])[1]};
};
