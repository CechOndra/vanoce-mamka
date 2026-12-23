// Čistá herní logika bez DOM, testuje ji test.mjs.

export const UROVNE = [
  { nazev: 'Fakt těžká', paru: 12, sloupcu: 4, zivotu: 8 },
  { nazev: 'Střední', paru: 10, sloupcu: 4, zivotu: 8, pin: '0000' },
  { nazev: 'Lehká', paru: 6, sloupcu: 3, zivotu: 5, pin: '1111' },
];
// V poslední úrovni už není co ulehčit, PIN přidá životy do rozehrané hry.
export const NAVIC = { pin: '2222', zivotu: 5 };

export function michej(pole) {
  const a = [...pole];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const nahodne = n => Math.floor(Math.random() * n);

// ---- Dům podle přání: zahrada, půda a cena do rozpočtu ----
export const ROZPOCET = 3000000;
export const DOMY = [
  { id: 'cerveny', nazev: 'Červený', cena: 2400000, popis: 'Velká zahrada. Půda žádná, má rovnou střechu.', zahrada: true, puda: false },
  { id: 'zeleny', nazev: 'Zelený', cena: 3400000, popis: 'Krásná zahrada i prostorná půda.', zahrada: true, puda: true },
  { id: 'modry', nazev: 'Modrý', cena: 2900000, popis: 'Zarostlá zahrada, půda plná krámů. Chce opravit.', zahrada: true, puda: true },
  { id: 'zluty', nazev: 'Žlutý', cena: 2700000, popis: 'Suchá půda. Místo zahrady parkoviště.', zahrada: false, puda: true },
];
export const vada = d => !d.zahrada ? 'Tady není zahrada.' : !d.puda ? 'Tady chybí půda.' : d.cena > ROZPOCET ? 'Tenhle je moc drahý.' : '';

// ---- Nábytek: každý kus jde vynést jen svým směrem ----
export const SMERY = [[0, -1], [1, 0], [0, 1], [-1, 0]];
export const POKOJ = { w: 6, h: 7 };
const prekryv = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
function cesta(k) {
  const [dx, dy] = SMERY[k.smer];
  if (dx) return { y: k.y, h: k.h, x: dx > 0 ? k.x + k.w : 0, w: dx > 0 ? POKOJ.w - k.x - k.w : k.x };
  return { x: k.x, w: k.w, y: dy > 0 ? k.y + k.h : 0, h: dy > 0 ? POKOJ.h - k.y - k.h : k.y };
}
export function prekazka(kusy, k) {
  const c = cesta(k);
  return c.w && c.h ? kusy.find(j => j !== k && prekryv(c, j)) : undefined;
}
const VELIKOSTI = [[2, 2, 'postel'], [3, 1, 'skrin'], [1, 3, 'skrin'], [2, 1, 'gauc'], [1, 2, 'gauc'], [2, 1, 'stul'], [1, 2, 'stul'], [1, 1, 'kreslo'], [1, 1, 'kytka'], [1, 1, 'krabice']];
export function vygenerujNabytek() {
  let nej, nejVolnych = Infinity;
  for (let pokus = 0; pokus < 150; pokus++) {
    // Kus přidaný později se vynáší dřív, takže řešení vždy existuje (pozpátku).
    const kusy = [];
    for (let i = 0; i < 250; i++) {
      const [w, h, typ] = VELIKOSTI[i < 60 ? nahodne(7) : nahodne(VELIKOSTI.length)];
      const k = { x: nahodne(POKOJ.w - w + 1), y: nahodne(POKOJ.h - h + 1), w, h, typ, smer: nahodne(4) };
      if (!kusy.some(j => prekryv(j, k)) && !prekazka(kusy, k)) kusy.push(k);
    }
    const volnych = kusy.filter(k => !prekazka(kusy, k)).length;
    if (kusy.length >= 14 && volnych < nejVolnych) { nej = kusy; nejVolnych = volnych; }
  }
  return nej ?? vygenerujNabytek();
}

// ---- Zahrada: posekat jedním tahem ----
// Vznikne z náhodné procházky, zbytek jsou překážky. Proto má vždy řešení.
export function vygenerujZahradu(w, h, minimum) {
  for (;;) {
    const videno = new Set(), tah = [];
    let p = [nahodne(w), nahodne(h)];
    const volni = ([x, y]) => SMERY.map(([a, b]) => [x + a, y + b])
      .filter(([a, b]) => a >= 0 && b >= 0 && a < w && b < h && !videno.has(a + ',' + b));
    while (p) {
      videno.add(p + '');
      tah.push(p);
      const dalsi = michej(volni(p)).map(q => [volni(q).length, q]).sort((a, b) => a[0] - b[0]);
      p = (Math.random() < 0.8 ? dalsi[0] : dalsi.at(-1))?.[1];
    }
    if (tah.length >= minimum && tah.length <= w * h - 3) return { w, h, tah };
  }
}

// ---- Trubky: bity 1 nahoru, 2 doprava, 4 dolů, 8 doleva ----
export const otoc = m => ((m << 1) & 15) | (m >> 3);
export function vygenerujTrubky(w, h) {
  const m = Array(w * h).fill(0), zdroj = Math.floor(h / 2) * w + Math.floor(w / 2);
  const hotovo = [zdroj];
  while (hotovo.length < w * h) {
    const i = hotovo[nahodne(hotovo.length)], s = nahodne(4);
    const x = i % w + SMERY[s][0], y = Math.floor(i / w) + SMERY[s][1], j = y * w + x;
    if (x < 0 || y < 0 || x >= w || y >= h || m[j] || j === zdroj) continue;
    m[i] |= 1 << s;
    m[j] |= 1 << (s + 2) % 4;
    hotovo.push(j);
  }
  const reseni = [...m];
  do for (let i = 0; i < m.length; i++) for (let n = nahodne(4); n--;) m[i] = otoc(m[i]);
  while (zapojeno({ w, h, m, zdroj }).size === m.length);
  return { w, h, m, zdroj, reseni };
}
export function zapojeno({ w, h, m, zdroj }) {
  const mokre = new Set([zdroj]);
  for (const i of mokre) SMERY.forEach(([dx, dy], s) => {
    const x = i % w + dx, y = Math.floor(i / w) + dy, j = y * w + x;
    if (x >= 0 && y >= 0 && x < w && y < h && m[i] & 1 << s && m[j] & 1 << (s + 2) % 4) mokre.add(j);
  });
  return mokre;
}

// ---- Malování: sousední místnosti nesmí mít stejnou barvu ----
export const MISTNOSTI = [
  { nazev: 'Ložnice', x: 0, y: 0, w: 3, h: 2, prani: 'modra' },
  { nazev: 'Koupelna', x: 3, y: 0, w: 3, h: 1 },
  { nazev: 'Chodba', x: 3, y: 1, w: 1, h: 3 },
  { nazev: 'Pracovna', x: 4, y: 1, w: 2, h: 2 },
  { nazev: 'Pro hosty', x: 0, y: 2, w: 3, h: 2 },
  { nazev: 'Dílna', x: 4, y: 3, w: 2, h: 2 },
  { nazev: 'Šatna', x: 0, y: 4, w: 2, h: 1, prani: 'zluta' },
  { nazev: 'Schodiště', x: 2, y: 4, w: 2, h: 1 },
];
export const sousedi = (a, b) => {
  const px = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const py = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return a !== b && (px === 0 && py > 0 || py === 0 && px > 0);
};
export const kolize = barvy => MISTNOSTI.flatMap((a, i) => MISTNOSTI.slice(i + 1)
  .map((b, k) => [i, i + 1 + k]).filter(([, j]) => barvy[i] && barvy[i] === barvy[j] && sousedi(a, MISTNOSTI[j])));
export const vymalovano = barvy => MISTNOSTI.every((m, i) => barvy[i] && (!m.prani || m.prani === barvy[i])) && !kolize(barvy).length;

// ---- Půda: izolace do štítu střechy ----
export const STIT = [[3, 0], [4, 0], [2, 1], [3, 1], [4, 1], [5, 1], ...[1, 2, 3, 4, 5, 6].map(x => [x, 2]), ...[0, 1, 2, 3, 4, 5, 6, 7].map(x => [x, 3])];
export const IZOLACE = [
  { tvar: [[0, 0], [1, 0], [1, 1], [2, 1]], cil: [3, 0] },
  { tvar: [[0, 0], [1, 0], [0, 1], [1, 1]], cil: [2, 1] },
  { tvar: [[1, 0], [0, 1], [1, 1], [2, 1]], cil: [0, 2] },
  { tvar: [[1, 0], [0, 1], [1, 1], [2, 1]], cil: [3, 2] },
  { tvar: [[0, 0], [1, 0], [1, 1], [2, 1]], cil: [5, 2] },
];
export function sedi(polohy, i, [x, y]) {
  const obsazeno = new Set(polohy.flatMap((p, j) => p && j !== i ? IZOLACE[j].tvar.map(([a, b]) => `${a + p[0]},${b + p[1]}`) : []));
  return IZOLACE[i].tvar.every(([a, b]) => STIT.some(([c, d]) => c === a + x && d === b + y) && !obsazeno.has(`${a + x},${b + y}`));
}

// ---- Prodej bytu: kolik mamce opravdu zbude ----
export const KUPCI = [
  { kdo: 'dvorak', jmeno: 'Pan Dvořák', nabidka: 4200000, text: 'Dávám 4 200 000. Ale chci slevu deset procent, ta kuchyň je z roku raz dva.', srazka: 0.10 },
  { kdo: 'investor', jmeno: 'Investor Kocourek', nabidka: 4500000, text: 'Čtyři a půl milionu! Moje provize je jen patnáct procent, to je detail.', srazka: 0.15 },
  { kdo: 'par', jmeno: 'Eliška a Tomáš', nabidka: 3900000, text: 'Máme 3 900 000, bez slev a bez háčků. V létě se nám narodí miminko.', srazka: 0 },
];
export const cisty = k => Math.round(k.nabidka * (1 - k.srazka));
