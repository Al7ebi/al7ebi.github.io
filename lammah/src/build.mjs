// يولّد ٩ أقسام × ٣ مستويات × ٥٠ لغزاً. نفس البذرة = نفس الألغاز. التشغيل: node src/build.mjs
import { writeFileSync } from 'fs';
import { rng } from './util.mjs';
import { paint, dots, lines } from './gen1.mjs';
import { nums, letters, mazes, memory } from './gen2.mjs';
import { logic, cubes } from './gen3.mjs';
const S = { paint, dots, lines, nums, letters, mazes, memory, logic, cubes }, SEED = 'lammah-1';
let tot = 0;
for (const [name, G] of Object.entries(S)) {
  const seen = new Set, ks = Object.keys(G), lv = [];
  for (let L = 0; L < 3; L++) {
    const r = rng(SEED + name + L), out = []; let bag = [];
    for (let i = 0; i < 50; i++) {
      if (!bag.length) { bag = r.sh(ks); if (out.length && bag[0] === out[i - 1].k) bag.push(bag.shift()); }
      const k = bag.shift(); let p = null;
      for (let t = 0; t < 400 && !p; t++) { const q = G[k](rng([SEED, name, L, i, t].join()), L + i / 51); if (!q) continue; const { sig, ...z } = q, s = k + JSON.stringify(sig ?? z); if (seen.has(s)) continue; seen.add(s); p = { k, ...z }; }
      if (!p) throw Error(`تعذر ${name} ${L} ${i} ${k}`); out.push(p);
    }
    lv.push(out); tot += out.length;
  }
  writeFileSync(new URL(`../data/${name}.json`, import.meta.url), JSON.stringify(lv));
}
console.log('ألغاز:', tot);
