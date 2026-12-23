import * as L from './logika.js';
import { postava, jmeno, scena, domek, nabytek } from './obrazky.js';

const cekej = ms => new Promise(r => setTimeout(r, ms));
const kc = n => n.toLocaleString('cs-CZ') + ' Kč';

const KAPITOLY = [
  { nazev: 'Koupit barák', hra: hraDum,
    uvod: [['mamka', 'V paneláku už je mi těsno. Chci barák, zahradu a klid.'], ['jitka', 'Tady vedle stojí tři. Dva mají ve sklepě vodu, jeden je zdravý. Jen nesmím říct který.'], ['jitka', 'Banka vám půjčí, než prodáte byt. Tak si dobře vyberte!']],
    konec: [['jitka', 'Gratuluju! Chce to jen trochu lásky. A nové úplně všechno.'], ['mamka', 'Hlavně že je můj.']] },
  { nazev: 'Vynosit nábytek', hra: hraNabytek,
    uvod: [['vomacka', 'Zdravím, sousedko! Po dědkovi Hrubým tam zbylo nábytku, že se tam nedá hnout.'], ['vomacka', 'Každý kus projde jen jedním směrem. Když to vezmete ve špatném pořadí, schytají to záda.']],
    konec: [['vomacka', 'No teda! Prázdné jak sud po posvícení.'], ['mamka', 'Kontejner je plný. Teď ta džungle venku.']] },
  { nazev: 'Posekat zahradu', hra: hraZahrada,
    uvod: [['vomacka', 'Půjčím vám sekačku. Má ale mouchu: jak vjede na posekané, chcípne.'], ['mamka', 'Takže všechno na jeden tah. To bude jako štrikovat.']],
    konec: [['vomacka', 'Hele, trpaslík! Toho jsem neviděl od revoluce.'], ['mamka', 'Ten zůstane. A jdeme dovnitř.']] },
  { nazev: 'Opravit dolní patro', hra: hraTrubky,
    uvod: [['franta', 'Dobrej, Franta, voda, topení. Tohle potrubí zapojoval někdo po obědě.'], ['franta', 'Pootáčejte trubky, ať voda od hlavního ventilu dojde úplně všude.']],
    konec: [['franta', 'Teče to, topí to, nekape to. To se mi ještě nestalo.'], ['mamka', 'Dám vodu na kafe. Ve vlastní kuchyni!']] },
  { nazev: 'Opravit horní patro', hra: hraMalovani,
    uvod: [['bozka', 'Ahoj, já jsem Božka a mám tři barvy: žlutou, modrou a zelenou.'], ['bozka', 'Vedlejší místnosti nesmí mít stejnou, to by tloukly do očí. A dvě přání od vás už mám zapsaná.']],
    konec: [['bozka', 'Nádhera! Tohle si vyfotím do portfolia.'], ['mamka', 'V té dílně budu tvořit od rána do večera.']] },
  { nazev: 'Opravit půdu', hra: hraPuda,
    uvod: [['karel', 'Karel, tesař. Střecha bude nová, ale napřed ji zateplíme.'], ['karel', 'Mám pět kusů izolace. Musí sednout přesně, žádná díra, jinak vám tam bude fičet.']],
    konec: [['karel', 'Sedí to jak zadek na hrnci. Střechu už jsem doklepal.'], ['mamka', 'Hotovo! Zbývá prodat byt a splatit banku.']] },
  { nazev: 'Prodat byt', hra: hraProdej,
    uvod: [['jitka', `Máme tři zájemce o váš byt. Bance dlužíte ${kc(3600000)}.`], ['jitka', 'Pozor, nejvyšší číslo není vždycky nejvíc peněz. Počítejte, co vám opravdu zbude.']],
    konec: [['par', 'Děkujeme! Dětský pokoj uděláme tam, kde jste měla kytky.'], ['mamka', `Banka splacená a ještě mi zbylo ${kc(300000)}. Já snad pojedu k moři!`]] },
];

export async function barak(root, { od, uloz, snih, poukaz, znovu }) {
  const postup = n => `<div class="postup" role="img" aria-label="Hotovo ${n} ze 7">${KAPITOLY.map((_, i) => `<i class="${i < n ? 'ano' : ''}"></i>`).join('')}</div>`;
  const klik = () => new Promise(r => { root.querySelector('.dal').onclick = r; });

  async function mluv(n, radky, posledni) {
    for (const [i, [kdo, text]] of radky.entries()) {
      root.innerHTML = `${scena(n)}${postup(n)}<div class="bublina" aria-live="polite">${postava(kdo)}<div><b>${jmeno(kdo)}</b>${text}</div></div><button class="dal dole">${i === radky.length - 1 ? posledni : 'Dál'}</button>`;
      scrollTo(0, 0);
      await klik();
    }
  }
  for (let n = od; n < KAPITOLY.length; n++) {
    const k = KAPITOLY[n];
    root.innerHTML = `${scena(n)}${postup(n)}<h2>${n + 1}. ${k.nazev}</h2>${n ? '' : '<p>Mamka si jde splnit sen. Sedm úkolů a je doma.</p>'}<button class="dal dole">${n ? 'Pokračovat' : 'Začít'}</button>`;
    scrollTo(0, 0);
    await klik();
    await mluv(n, k.uvod, 'Jdu na to');
    await new Promise(hotovo => k.hra(ramecek(root, k.nazev, hotovo)));
    uloz(n + 1);
    await mluv(n + 1, k.konec, n === 6 ? 'Domů!' : 'Dál');
  }
  root.innerHTML = `${snih()}${scena(7)}<h1>Doma je doma.</h1>
    <p>Byt je prodaný, barák opravený a v kamnech praská. Mamka sedí u okna s kafem a je šťastná.</p><p>Veselé Vánoce, mami!</p>
    <div class="sloupec dole"><button class="muj">Můj poukaz</button><button class="znovu tiche">Postavit barák znovu</button></div>`;
  root.querySelector('.muj').onclick = poukaz;
  root.querySelector('.znovu').onclick = znovu;
  scrollTo(0, 0);
}

// Společný rámeček minihry. `vyhra` se dá zavolat vícekrát, počítá se jen poprvé.
function ramecek(root, nazev, hotovo) {
  root.innerHTML = `<h2>${nazev}</h2><p class="navod"></p><div class="hriste sloupec"></div><p class="hlaska" role="status"></p><button class="soused tiche dole">Zavolat sousedy na pomoc</button>`;
  scrollTo(0, 0);
  const $ = s => root.querySelector(s);
  let konec = false;
  const r = {
    hriste: $('.hriste'),
    navod: t => { $('.navod').textContent = t; },
    rekni: t => { $('.hlaska').textContent = t; },
    get konec() { return konec; },
    async vyhra(t) {
      if (konec) return;
      konec = true;
      r.rekni(t);
      await cekej(1300);
      hotovo();
    },
  };
  $('.soused').onclick = e => {
    if (e.target.dataset.jiste) return r.vyhra('Sousedi to vzali za tebe.');
    e.target.dataset.jiste = 1;
    e.target.textContent = 'Opravdu? Udělají to celé za tebe.';
  };
  return r;
}
const bod = (svg, e) => {
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  return [p.x, p.y];
};

function hraDum(r) {
  const barvy = { cerveny: '#d42f3d', modry: '#2f62b5', zeleny: '#3f8f4a' };
  r.navod('Na každém domě visí cedulka. Pravdu má jen jedna z nich. Který dům má zdravé základy?');
  r.hriste.innerHTML = L.DOMY.map(d => `<button class="volba" data-id="${d.id}">${domek(barvy[d.id])}<span><b>${d.nazev} dům</b>„${d.cedulka}“</span></button>`).join('');
  r.hriste.onclick = e => {
    const id = e.target.closest('.volba')?.dataset.id;
    if (!id || r.konec) return;
    if (L.zdravyDum().includes(id)) return r.vyhra('Sucho jako v peřince. Kupujeme!');
    const pravd = L.DOMY.filter(d => d.plati(id)).length;
    r.rekni(`Ve sklepě plavou kachny. Kdyby byl zdravý tenhle, měly by pravdu ${pravd} cedulky, ne jedna.`);
  };
}

function hraNabytek(r) {
  const rozlozeni = L.vygenerujNabytek();
  let kusy, zada;
  r.navod('Klepni na kus, který má ve směru šipky volnou cestu ven.');
  r.hriste.innerHTML = '<svg class="plocha" viewBox="-10 -10 260 300"></svg>';
  const svg = r.hriste.firstChild;
  const stav = () => r.rekni(`Zbývá kusů: ${kusy.length}. Záda vydrží ještě: ${zada}`);
  function znovu() {
    kusy = [...rozlozeni];
    zada = 4;
    svg.innerHTML = `<rect x="-6" y="-6" width="252" height="292" rx="6" fill="#d9b98a" stroke="#f5f7ff" stroke-width="5"/><g stroke="#c5a271" stroke-width="1.5">${[1, 2, 3, 4, 5, 6].map(y => `<path d="M-3 ${y * 40}h246"/>`).join('')}</g>` + rozlozeni.map((k, i) =>
      `<g class="kus" data-i="${i}"><g transform="translate(${k.x * 40} ${k.y * 40})">${nabytek(k)}<g transform="translate(${k.w * 20} ${k.h * 20}) rotate(${k.smer * 90})"><circle r="11" fill="#fff" stroke="#1a2448" stroke-width="1.5"/><path d="M0-7L5.500 0H2V6.500H-2V0H-5.500Z" fill="#1a2448"/></g></g></g>`).join('');
    stav();
  }
  znovu();
  svg.onclick = async e => {
    const el = e.target.closest('.kus');
    const k = el && rozlozeni[el.dataset.i];
    if (!k || !kusy.includes(k) || !zada || r.konec) return;
    const [dx, dy] = L.SMERY[k.smer];
    if (L.prekazka(kusy, k)) {
      zada--;
      navigator.vibrate?.(80);
      el.style.transform = `translate(${dx * 6}px, ${dy * 6}px)`;
      setTimeout(() => { el.style.transform = ''; }, 200);
      if (zada) return r.rekni(`Au, záda! Tudy to neprojde. Vydrží ještě: ${zada}`);
      r.rekni('Záda stávkují. Chvilka na lavičce a znovu.');
      await cekej(1800);
      return r.konec || znovu();
    }
    kusy = kusy.filter(j => j !== k);
    el.style.transform = `translate(${dx * 300}px, ${dy * 300}px)`;
    el.style.opacity = 0;
    stav();
    if (!kusy.length) r.vyhra('Barák je prázdný!');
  };
}

const PREKAZKY = [
  '<path d="M20 5l11 15h-6l8 11H7l8-11H9z" fill="#2f7d4d"/><rect x="17" y="31" width="6" height="6" fill="#6e4a2c"/>',
  '<path d="M20 4l8 16H12z" fill="#d42f3d"/><circle cx="20" cy="21" r="6" fill="#f3c7a5"/><path d="M12 36q0-13 8-13t8 13z" fill="#2f62b5"/><path d="M14 22q6 13 12 0z" fill="#fff"/>',
  '<g fill="#ff6b78"><circle cx="12" cy="14" r="6"/><circle cx="28" cy="12" r="6"/><circle cx="20" cy="28" r="6"/></g><g fill="#ffc857"><circle cx="12" cy="14" r="2.500"/><circle cx="28" cy="12" r="2.500"/><circle cx="20" cy="28" r="2.500"/></g>',
  '<ellipse cx="20" cy="21" rx="17" ry="13" fill="#5aa9dd"/><ellipse cx="25" cy="18" rx="5" ry="3" fill="#4c9a4a"/>',
];
function hraZahrada(r) {
  const kola = [[5, 5, 18], [5, 6, 22]];
  let kolo = 0;
  function start() {
    const { w, h, tah } = L.vygenerujZahradu(...kola[kolo]);
    const trava = new Set(tah.map(String));
    let cesta = [tah[0]];
    r.navod(`Trávník ${kolo + 1} ze 2. Projeď prstem všechnu trávu jedním tahem. Chybu vrátíš tahem zpátky.`);
    r.hriste.innerHTML = `<svg class="plocha" viewBox="-4 -4 ${w * 40 + 8} ${h * 40 + 8}"></svg><button class="tiche">Začít trávník znovu</button>`;
    const svg = r.hriste.firstChild;
    let podklad = `<rect x="-4" y="-4" width="${w * 40 + 8}" height="${h * 40 + 8}" rx="6" fill="#8a6a43"/>`;
    for (let i = 0; i < w * h; i++) {
      const x = i % w, y = Math.floor(i / w), p = `<g transform="translate(${x * 40} ${y * 40})">`;
      podklad += p + (trava.has(x + ',' + y)
        ? '<rect width="40" height="40" fill="#4d8f35" stroke="#437f2d"/><path d="M8 32q0-9-4-14M8 32q2-9 5-16M22 20q0-8-4-13M22 20q2-8 5-13M30 36q0-8-4-13M30 36q2-8 5-12" stroke="#7fc05a" stroke-width="2.500" fill="none"/>'
        : `<rect width="40" height="40" fill="#8a6a43"/>${PREKAZKY[(x * 3 + y * 5) % 4]}`) + '</g>';
    }
    const kresli = () => {
      const [x, y] = cesta.at(-1);
      svg.innerHTML = podklad + cesta.map(([a, b]) => `<rect x="${a * 40}" y="${b * 40}" width="40" height="40" fill="${(a + b) % 2 ? '#b4e08a' : '#a5d67a'}"/>`).join('')
        + `<path d="M${cesta.map(([a, b]) => `${a * 40 + 20} ${b * 40 + 20}`).join('L')}" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" opacity=".8"/>
        <g transform="translate(${x * 40} ${y * 40})"><rect x="7" y="10" width="26" height="22" rx="6" fill="#d42f3d"/><rect x="13" y="15" width="14" height="11" rx="3" fill="#1a2448"/><g fill="#1a2448"><rect x="4" y="9" width="5" height="9" rx="2"/><rect x="31" y="9" width="5" height="9" rx="2"/><rect x="4" y="24" width="5" height="9" rx="2"/><rect x="31" y="24" width="5" height="9" rx="2"/></g></g>`;
      r.rekni(`Posekáno ${cesta.length} z ${tah.length}`);
    };
    const jed = e => {
      const cil = bod(svg, e).map(v => Math.floor(v / 40));
      // Rychlý tah prstem přeskakuje políčka, proto se jede po jednom.
      while (!r.konec && cesta.length < tah.length) {
        const [x, y] = cesta.at(-1), dx = cil[0] - x, dy = cil[1] - y;
        if (dx && dy || !dx && !dy) break;
        const p = [x + Math.sign(dx), y + Math.sign(dy)];
        const zpet = cesta.findIndex(q => q + '' === p + '');
        if (zpet >= 0 && zpet === cesta.length - 2) cesta.pop();
        else if (zpet < 0 && trava.has(p + '')) cesta.push(p);
        else break;
      }
      kresli();
      if (cesta.length < tah.length || r.konec) return;
      svg.onpointerdown = svg.onpointermove = null;
      if (++kolo === kola.length) return r.vyhra('Trávník jako na golfu!');
      r.rekni('Paráda, ještě kus za barákem.');
      setTimeout(() => r.konec || start(), 1200);
    };
    svg.onpointerdown = e => { svg.setPointerCapture(e.pointerId); jed(e); };
    svg.onpointermove = e => { if (e.buttons) jed(e); };
    r.hriste.lastChild.onclick = () => { if (cesta.length < tah.length) { cesta = [tah[0]]; kresli(); } };
    kresli();
  }
  start();
}

function hraTrubky(r) {
  const t = L.vygenerujTrubky(4, 5);
  const otoceni = t.m.map(() => 0), tvary = [...t.m];
  r.navod('Klepnutím otáčej trubky. Voda teče z ventilu uprostřed a musí dojít do každého políčka.');
  r.hriste.innerHTML = `<svg class="plocha" viewBox="-3 -3 206 256">${tvary.map((m, i) => {
    const ramena = L.SMERY.map(([dx, dy], s) => m & 1 << s ? `M25 25l${dx * 25} ${dy * 25}` : '').join('');
    const konec = [1, 2, 4, 8].includes(m);
    return `<g class="trubka" data-i="${i}" transform="translate(${i % 4 * 50} ${Math.floor(i / 4) * 50})"><rect width="50" height="50" fill="#e9e2d3" stroke="#c9bfa9"/><g><rect width="50" height="50" fill="none"/><path d="${ramena}" stroke="#59617a" stroke-width="15"/><circle cx="25" cy="25" r="7.500" fill="#59617a"/><g class="voda"><path d="${ramena}" stroke-width="9"/><circle cx="25" cy="25" r="4.500" stroke="none"/></g></g>${
      i === t.zdroj ? '<circle cx="25" cy="25" r="13" fill="#d42f3d" stroke="#fff" stroke-width="2.500"/><path d="M25 16v18M16 25h18" stroke="#fff" stroke-width="3.500"/>' : konec ? '<circle class="odber" cx="25" cy="25" r="11" stroke="#59617a" stroke-width="3"/>' : ''}</g>`;
  }).join('')}</svg>`;
  const svg = r.hriste.firstChild, prvky = [...svg.children];
  const kresli = () => {
    const mokre = L.zapojeno(t);
    prvky.forEach((el, i) => {
      const barva = mokre.has(i) ? '#3aa0ea' : '#b9bfcd';
      const voda = el.querySelector('.voda');
      voda.setAttribute('stroke', barva);
      voda.setAttribute('fill', barva);
      el.querySelector('.odber')?.setAttribute('fill', barva);
      el.querySelector('g').style.transform = `rotate(${otoceni[i] * 90}deg)`;
    });
    r.rekni(`Voda teče do ${mokre.size} z ${prvky.length} políček`);
    if (mokre.size === prvky.length) r.vyhra('Teče všude!');
  };
  svg.onclick = e => {
    const i = e.target.closest('.trubka')?.dataset.i;
    if (i === undefined || r.konec) return;
    t.m[i] = L.otoc(t.m[i]);
    otoceni[i]++;
    kresli();
  };
  kresli();
}

function hraMalovani(r) {
  const BARVY = { zluta: ['Žlutá', '#ffd45c'], modra: ['Modrá', '#8dbbf2'], zelena: ['Zelená', '#9ad48a'] };
  const barvy = L.MISTNOSTI.map(() => null);
  let stetec = 'zluta';
  r.navod('Vyber barvu a klepni na místnost. Sousední místnosti nesmí mít stejnou. Ložnice má být modrá a šatna žlutá.');
  r.hriste.innerHTML = `<svg class="plocha" viewBox="-4 -4 368 308"></svg><div class="barvy">${Object.entries(BARVY).map(([id, [n, b]]) => `<button data-b="${id}" style="background:${b}">${n}</button>`).join('')}</div>`;
  const [svg, paleta] = r.hriste.children;
  const kresli = () => {
    const spatne = L.kolize(barvy);
    const kazi = new Set(spatne.flat());
    svg.innerHTML = L.MISTNOSTI.map((m, i) => `<g class="mistnost" data-i="${i}"><rect x="${m.x * 60}" y="${m.y * 60}" width="${m.w * 60}" height="${m.h * 60}" fill="${barvy[i] ? BARVY[barvy[i]][1] : '#f1ece2'}" stroke="#1a2448" stroke-width="5"/><text x="${(m.x + m.w / 2) * 60}" y="${(m.y + m.h / 2) * 60 + 5}" text-anchor="middle" font-size="14" font-weight="600" fill="${kazi.has(i) ? '#ad1c29' : '#1a2448'}">${m.nazev}</text></g>`).join('');
    for (const b of paleta.children) b.ariaPressed = b.dataset.b === stetec;
    const prani = L.MISTNOSTI.find((m, i) => m.prani && barvy[i] && barvy[i] !== m.prani);
    if (L.vymalovano(barvy)) r.vyhra('Jako z časopisu!');
    else if (spatne.length) r.rekni(`${spatne[0].map(i => L.MISTNOSTI[i].nazev).join(' a ')} sousedí a mají stejnou barvu.`);
    else if (prani) r.rekni(`${prani.nazev} měla být ${BARVY[prani.prani][0].toLowerCase()}.`);
    else r.rekni(`Vymalováno ${barvy.filter(Boolean).length} z ${barvy.length}`);
  };
  paleta.onclick = e => { if (e.target.dataset.b && !r.konec) { stetec = e.target.dataset.b; kresli(); } };
  svg.onclick = e => {
    const i = e.target.closest('.mistnost')?.dataset.i;
    if (i === undefined || r.konec) return;
    barvy[i] = barvy[i] === stetec ? null : stetec;
    kresli();
  };
  kresli();
}

function hraPuda(r) {
  const BARVY = ['#ffc857', '#ff8a93', '#8fd6a0', '#8dbbf2', '#cba6ec'];
  const DOMA = [[0, 5.3], [3.4, 5.3], [5.8, 5.3], [1, 7.8], [4.8, 7.8]];
  const polohy = L.IZOLACE.map(() => null);
  r.navod('Přetáhni všech pět kusů izolace do střechy tak, aby nezbyla žádná díra.');
  r.hriste.innerHTML = `<svg class="plocha" viewBox="-0.6 -1.2 9.200 11.300"><path d="M4-1.100L-0.500 4.150H8.500Z" fill="#8a5a35"/>${L.STIT.map(([x, y]) => `<rect x="${x}" y="${y}" width="1" height="1" fill="#2a2036" stroke="#57466b" stroke-width=".04"/>`).join('')}${L.IZOLACE.map((k, i) => `<g data-i="${i}" style="cursor:grab">${k.tvar.map(([x, y]) => `<rect x="${x + 0.03}" y="${y + 0.03}" width=".94" height=".94" rx=".12" fill="${BARVY[i]}" stroke="#0003" stroke-width=".05"/><path d="M${x + 0.2} ${y + 0.35}q.15-.15.3 0t.3 0M${x + 0.2} ${y + 0.68}q.15-.15.3 0t.3 0" stroke="#0004" stroke-width=".06" fill="none"/>`).join('')}</g>`).join('')}</svg>`;
  const svg = r.hriste.firstChild, kusy = [...svg.querySelectorAll('g')];
  const poloz = (i, [x, y]) => kusy[i].setAttribute('transform', `translate(${x} ${y})`);
  kusy.forEach((_, i) => poloz(i, DOMA[i]));
  const stav = () => r.rekni(`Usazeno ${polohy.filter(Boolean).length} z 5`);
  stav();
  let tah = null;
  svg.onpointerdown = e => {
    const el = e.target.closest('g');
    if (!el || r.konec || tah) return;
    const i = +el.dataset.i, [x, y] = bod(svg, e), [px, py] = polohy[i] ?? DOMA[i];
    polohy[i] = null;
    svg.append(el);
    svg.setPointerCapture(e.pointerId);
    // Kus se drží kousek nad prstem, aby na něj bylo vidět.
    tah = { i, id: e.pointerId, dx: px - x, dy: py - y - (e.pointerType === 'touch' ? 1.2 : 0), poloha: [px, py] };
  };
  svg.onpointermove = e => {
    if (tah?.id !== e.pointerId) return;
    const [x, y] = bod(svg, e);
    tah.poloha = [x + tah.dx, y + tah.dy];
    poloz(tah.i, tah.poloha);
  };
  svg.onpointerup = svg.onpointercancel = e => {
    if (tah?.id !== e.pointerId) return;
    const { i, poloha } = tah, p = poloha.map(Math.round);
    tah = null;
    if (L.sedi(polohy, i, p)) polohy[i] = p;
    poloz(i, polohy[i] ?? DOMA[i]);
    stav();
    if (polohy.every(Boolean)) r.vyhra('Sedí to na milimetr!');
  };
}

function hraProdej(r) {
  r.navod('Komu byt prodáš, aby ti zbylo nejvíc peněz?');
  r.hriste.innerHTML = L.KUPCI.map((k, i) => `<button class="volba" data-i="${i}">${postava(k.kdo)}<span><b>${k.jmeno}</b>„${k.text}“</span></button>`).join('');
  const nej = Math.max(...L.KUPCI.map(L.cisty));
  r.hriste.onclick = e => {
    const k = L.KUPCI[e.target.closest('.volba')?.dataset.i];
    if (!k || r.konec) return;
    if (L.cisty(k) === nej) return r.vyhra(`Plácnuto! Celých ${kc(nej)} je tvých.`);
    r.rekni(`Po srážce by zbylo jen ${kc(L.cisty(k))}. Někdo dává víc.`);
  };
}
