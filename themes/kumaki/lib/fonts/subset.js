'use strict';
// Cuts fonts down to a list of characters with HarfBuzz and packs them as woff2, on a few threads.
// The same file is the main side (module.exports) and the thread side (bottom).
const os = require('os');
const {Worker, isMainThread, parentPort, workerData} = require('worker_threads');

const FEATURES = ['ccmp', 'kern', 'liga', 'locl', 'mark', 'mkmk', 'rvrn', 'halt']; // the ones browsers use without being asked
const LIMIT = 60e3; // one font should take about a second; give up long before the build would hang

function tables(font) {
  const out = {};
  for (let i = 0, p = 12; i < font.readUInt16BE(4); i++, p += 16) out[font.toString('latin1', p, p + 4)] = {at: font.readUInt32BE(p + 8), size: font.readUInt32BE(p + 12)};
  return out;
}

/** Characters a font has. */
function coverage(font) {
  const at = tables(font).cmap.at, out = new Set();
  for (let i = 0; i < font.readUInt16BE(at + 2); i++) {
    const t = at + font.readUInt32BE(at + 8 + i * 8), kind = font.readUInt16BE(t);
    if (kind === 12) {
      for (let g = 0, p = t + 16; g < font.readUInt32BE(t + 12); g++, p += 12) {
        for (let c = font.readUInt32BE(p); c <= font.readUInt32BE(p + 4); c++) out.add(c);
      }
    } else if (kind === 4) {
      const n = font.readUInt16BE(t + 6);
      for (let s = 0; s < n; s += 2) {
        const end = font.readUInt16BE(t + 14 + s), start = font.readUInt16BE(t + 16 + n + s), delta = font.readUInt16BE(t + 16 + 2 * n + s), far = t + 16 + 3 * n + s, jump = font.readUInt16BE(far);
        for (let c = start; c <= end && c < 0xffff; c++) {
          const glyph = jump ? font.readUInt16BE(far + jump + 2 * (c - start)) : (c + delta) & 0xffff;
          if (glyph) out.add(c);
        }
      }
    }
  }
  return out;
}

async function cut(font, {text, axis}) {
  const subset = require('subset-font'), {compress} = require('wawoff2');
  const small = await subset(font, text, {
    targetFormat: 'truetype', keepFeatures: FEATURES, dropTables: ['vhea', 'vmtx', 'VVAR', 'DSIG'],
    preserveNameIds: [13, 14], // the licence travels inside every file
    notdefOutline: true, // the box for a character no font has
    variationAxes: axis === undefined ? undefined : {wght: axis}
  });
  // HarfBuzz runs in a fixed amount of memory and may return an incomplete font instead of an error.
  const has = coverage(small), t = tables(small), lost = [...text].filter(c => !has.has(c.codePointAt(0)));
  if (lost.length || !t.glyf || !t.glyf.size || (typeof axis !== 'number' && !t.gvar)) throw new Error('incomplete font, missing ' + (lost.slice(0, 20).join('') || 'outlines'));
  return Buffer.from(await compress(small));
}

/**
 * jobs: [{font: name in sources, text, axis: one weight, or {min, max}, or nothing to keep all}] -> Promise of [Buffer or Error], same order.
 * A job that fails is tried once more in a new thread, with clean memory.
 */
function run(sources, jobs) {
  const results = new Array(jobs.length), again = new Set(), cpus = os.availableParallelism ? os.availableParallelism() : os.cpus().length;
  const order = jobs.map((j, i) => i).sort((a, b) => jobs[b].text.length - jobs[a].text.length); // long ones first
  const thread = () => new Promise(done => {
    const worker = new Worker(__filename, {workerData: sources});
    let now, timer;
    const next = () => {
      now = order.shift();
      if (now === undefined) return worker.terminate().then(done);
      timer = setTimeout(() => fail(new Error('took too long')), LIMIT);
      worker.postMessage(jobs[now]);
    };
    const fail = e => {
      clearTimeout(timer);
      results[now] = e;
      if (!again.has(now)) order.unshift(now);
      again.add(now);
      worker.removeAllListeners('message');
      worker.terminate().then(() => (order.length ? thread() : 0)).then(done);
    };
    worker.on('message', m => {
      if (m.error) return fail(new Error(m.error));
      clearTimeout(timer);
      results[now] = Buffer.from(m.data);
      next();
    });
    worker.on('error', fail);
    next();
  });
  return Promise.all(Array.from({length: Math.max(1, Math.min(4, cpus, jobs.length))}, thread))
    .then(() => results);
}

module.exports = {run, coverage};

if (!isMainThread) {
  parentPort.on('message', job => cut(Buffer.from(workerData[job.font]), job)
    .then(data => parentPort.postMessage({data}), e => parentPort.postMessage({error: e.message})));
}
