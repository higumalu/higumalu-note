'use strict';
// Makes hero-<id>-p.webp, the cut of a painting for the five panes of /topics/, from the prepared files that are already there:
//   the painting itself from hero-<id>-d.webp, the calm ground under the words from the lower half of hero-<id>-m.webp.
// Every painting ends up with its face at the same place and size, so topics.yml can swap one for another without touching the css.
// A painting without this file still works: the page then uses hero-<id>-d.webp (scripts/topics.js).
//
// themes/kumaki/lib/panes.json says where the face is in hero-<id>-d.webp (1680 x 1200): [centre x, centre y, width of head and hair].
// "size" (optional) draws one painting smaller (.8) or larger than that, so five panes side by side do not all show the same distance.
// "wrap": 1 (optional) goes on with the left side of the painting beyond its right edge, for a figure so close to that edge that its reflection would show as a second one.
// "blur" is written by this script: how far the made-up part reaches in from the right edge, in heights of the picture. The css hides some of it (with "wrap" less, that part looks like the room itself).
//
//   npm i --no-save sharp   (or SHARP=/path/to/node_modules/sharp)
//   node tools/pane-pictures.js [id ...]      without ids: every painting in panes.json
const fs = require('fs');
const path = require('path');
const sharp = require(process.env.SHARP || 'sharp');

const IMG = process.env.IMG || path.join(__dirname, '../themes/kumaki/source/img'), OUT = process.env.OUT || IMG;
const LIST = path.join(__dirname, '../themes/kumaki/lib/panes.json'), AT = JSON.parse(fs.readFileSync(LIST, 'utf8'));
const W = 1200, H = 960;          // the whole picture is shown at the height of the pane
const FACE = {x: 706, y: 232, w: 236}; // where a face lands, and how wide head and hair are; css: .panes img

const smooth = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const raw = async s => { const {data, info} = await s.removeAlpha().raw().toBuffer({resolveWithObject: true}); return {d: data, w: info.width, h: info.height}; };
const fold = (v, n) => { v = Math.abs(v); const q = 2 * n - 2; v %= q; return v < n ? v : q - v; }; // beyond its edge the painting goes on as its own reflection

async function make(id) {
  const {face: [fx, fy, fw], size = 1, wrap} = AT[id], s = FACE.w / fw * size;
  const big = await raw(sharp(path.join(IMG, `hero-${id}-d.webp`)).resize(Math.round(1680 * s), Math.round(1200 * s), {kernel: 'lanczos3'}));
  const X = Math.round(FACE.x - fx * s), Y = Math.min(64, Math.max(0, Math.round(FACE.y - fy * s))); // a little room above, never much: it would have to be made up
  const ground = await raw(sharp(path.join(IMG, `hero-${id}-m.webp`)).extract({left: 0, top: 1420, width: 1200, height: 1180}).resize(W, Math.round(W * 1180 / 1200)));
  const far = Buffer.alloc(W * H * 3), out = Buffer.alloc(W * H * 3);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 3, j = (fold(y - Y, big.h) * big.w + fold(x - X, big.w)) * 3;
    far[i] = big.d[j]; far[i + 1] = big.d[j + 1]; far[i + 2] = big.d[j + 2];
  }
  const blurred = async (d, r) => (await raw(sharp(await sharp(d, {raw: {width: W, height: H, channels: 3}}).png({compressionLevel: 1}).toBuffer()).blur(r))).d;
  const right = X + big.w, soft = await blurred(far, 16); // out of focus next to the painting, only light and colour further out
  if (wrap) for (let y = 0; y < H; y++) for (let x = right; x < W; x++) big.d.copy(far, (y * W + x) * 3, (fold(y - Y, big.h) * big.w + x - right) * 3, (fold(y - Y, big.h) * big.w + x - right) * 3 + 3);
  const mist = await blurred(far, 64);
  const low = Math.min(Y + big.h * .82, H * .74), G = Math.round(low - 260);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 3, sharpness = (right < W ? smooth((right - 2 - x) / 110) : 1) * (Y ? smooth((y - Y) / 34) : 1), down = smooth((y - low + 150) / 190), g = Math.max(0, y - G), away = smooth((x - right + 40) / 130);
    for (let c = 0; c < 3; c++) {
      const q = soft[i + c] + (mist[i + c] - soft[i + c]) * away, p = q + (far[i + c] - q) * sharpness;
      out[i + c] = p + (ground.d[(Math.min(ground.h - 1, g) * W + x) * 3 + c] - p) * down;
    }
  }
  const r = await sharp(out, {raw: {width: W, height: H, channels: 3}}).webp({quality: 78, effort: 6, smartSubsample: true}).toFile(path.join(OUT, `hero-${id}-p.webp`));
  AT[id].blur = +(Math.max(0, W - right) / H * (wrap ? .4 : 1)).toFixed(3);
  console.log(`hero-${id}-p.webp`, Math.round(r.size / 1024) + ' KB');
}

(async () => {
  for (const id of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(AT)) await make(id);
  fs.writeFileSync(LIST, '{\n' + Object.keys(AT).map(id => `  "${id}": {"face": [${AT[id].face.join(', ')}], ${AT[id].size ? `"size": ${AT[id].size}, ` : ''}${AT[id].wrap ? '"wrap": 1, ' : ''}"blur": ${AT[id].blur}}`).join(',\n') + '\n}\n');
})();
