// Spuštění: node test.mjs
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import * as L from './logika.js';
import { zasifruj, rozsifruj } from './sifra.js';

const zkouska = 'AAECAwQFBgcICQoLDA0ODw', tajne = await zasifruj(zkouska, { a: 'ěšč' });
assert.deepEqual(await rozsifruj(zkouska, tajne), { a: 'ěšč' });
await assert.rejects(rozsifruj('BAECAwQFBgcICQoLDA0ODw', tajne));
if (existsSync('tisk/klic.txt')) {
  const { fotky, poukazy, odkazy, soubory } = await rozsifruj(readFileSync('tisk/klic.txt', 'utf8').trim(), readFileSync('balicek.bin'));
  assert.equal(poukazy.length, 2);
  const pdf = await rozsifruj(readFileSync('tisk/klic.txt', 'utf8').trim(), readFileSync('voucher.bin'));
  assert(pdf.startsWith('data:application/pdf;base64,JVBERi'));
  assert(soubory.length === 2 && soubory.every(s => !s || s.startsWith('data:image/')));
  assert(odkazy.length === 2 && odkazy.every(o => !o || (o.text && o.url.startsWith('https://'))));
  assert(fotky.every(f => f.popis && f.soubor.startsWith('data:image/')));
}
assert.deepEqual(L.DOMY.filter(d => !L.vada(d)).map(d => d.id), ['modry']);

for (let i = 0; i < 30; i++) {
  let kusy = L.vygenerujNabytek();
  while (kusy.length) {
    const k = kusy.find(k => !L.prekazka(kusy, k));
    assert(k, 'nábytek se zasekl');
    kusy = kusy.filter(j => j !== k);
  }
  for (const [w, h, min] of [[5, 5, 18], [5, 6, 22]]) {
    const { tah } = L.vygenerujZahradu(w, h, min);
    assert.equal(new Set(tah.map(String)).size, tah.length);
    tah.slice(1).forEach(([x, y], n) => assert.equal(Math.abs(x - tah[n][0]) + Math.abs(y - tah[n][1]), 1));
  }
  const t = L.vygenerujTrubky(4, 5);
  assert(L.zapojeno(t).size < 20);
  assert.equal(L.zapojeno({ ...t, m: t.reseni }).size, 20);
}

let reseni = 0;
for (let n = 0; n < 3 ** 8; n++) reseni += L.vymalovano([...Array(8)].map((_, i) => ['zluta', 'modra', 'zelena'][Math.floor(n / 3 ** i) % 3]));
assert.equal(reseni, 1);

const polohy = Array(5).fill(null);
L.IZOLACE.forEach((p, i) => { assert(L.sedi(polohy, i, p.cil), 'izolace ' + i); polohy[i] = p.cil; });
assert(!L.sedi(polohy, 0, [2, 1]));
assert.equal([...L.KUPCI].sort((a, b) => L.cisty(b) - L.cisty(a))[0].kdo, 'par');

// Jak často vyhraje hráč, který si každou viděnou kartu zapamatuje s pravděpodobností p
function pexeso({ paru, zivotu }, p) {
  const karty = L.michej([...Array(paru * 2).keys()].map(i => i >> 1)), zna = new Map(), pryc = new Set();
  const uci = i => { if (Math.random() < p) zna.set(i, karty[i]); };
  while (pryc.size < karty.length) {
    const zbyva = L.michej([...karty.keys()].filter(i => !pryc.has(i)));
    let a = zbyva.find(i => zna.has(i) && zbyva.some(j => j !== i && zna.get(j) === zna.get(i)));
    a ??= zbyva.find(i => !zna.has(i)) ?? zbyva[0];
    const b = zbyva.find(j => j !== a && zna.get(j) === karty[a]) ?? zbyva.find(j => j !== a && !zna.has(j)) ?? zbyva.find(j => j !== a);
    if (karty[a] === karty[b]) { pryc.add(a).add(b); continue; }
    uci(a); uci(b);
    if (!--zivotu) return 0;
  }
  return 1;
}
for (const u of L.UROVNE) console.log(u.nazev, [1, 0.7, 0.4].map(p => {
  let v = 0; for (let i = 0; i < 1500; i++) v += pexeso(u, p);
  return `paměť ${p * 100} %: výhra ${Math.round(v / 15)} %`;
}).join(', '));
console.log('Vše v pořádku');
