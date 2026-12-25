/* global hexo */
'use strict';
// Pages and files that come from the theme itself.
const fs = require('fs');
const path = require('path');

hexo.extend.generator.register('kumaki-404', () => ({path: '404.html', layout: ['404'], data: {title: '找不到這一頁', is_404: true}}));

// Files of the previous theme keep their addresses (old covers, css, js), read from its folder at build time.
hexo.extend.generator.register('kumaki-legacy-assets', () => {
  const name = hexo.theme.config.legacy_assets;
  if (!name) return [];
  const from = path.join(hexo.base_dir, 'themes', name, 'source'), to = path.join(hexo.theme_dir, 'source');
  if (!fs.existsSync(from)) return [];
  const walk = dir => fs.readdirSync(path.join(from, dir), {withFileTypes: true}).flatMap(d => (d.isDirectory() ? walk(path.join(dir, d.name)) : path.join(dir, d.name)));
  return walk('').filter(f => !fs.existsSync(path.join(to, f)))
    .map(f => ({path: f.split(path.sep).join('/'), data: () => fs.createReadStream(path.join(from, f))}));
});
