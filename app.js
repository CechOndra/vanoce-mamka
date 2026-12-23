import { rozsifruj } from './sifra.js';
import { UROVNE, NAVIC, michej } from './logika.js';
import { barak } from './barak.js';
import { scena } from './obrazky.js';

const app = document.getElementById('app');
const okno = document.getElementById('okno');
const KLIC = 'vanoce-mamka';
// Adresa s ?reset začne úplně od začátku (na zkoušení).
if (new URLSearchParams(location.search).has('reset')) {
  localStorage.setItem(KLIC, JSON.stringify({ klic: JSON.parse(localStorage.getItem(KLIC) ?? '{}').klic }));
  history.replaceState(null, '', location.pathname + location.hash);
}
const stav = { uroven: 0, vyhra: false, barak: 0, otevreno: 0, utekl: false, ...JSON.parse(localStorage.getItem(KLIC) ?? '{}') };
const uloz = zmena => localStorage.setItem(KLIC, JSON.stringify(Object.assign(stav, zmena)));
const $ = (s, kde = app) => kde.querySelector(s);
const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`);

const NAHRADNI = [['🎄', 'Stromeček'], ['🧣', 'Šála'], ['☕', 'Hrnek'], ['🕯️', 'Svíčka'], ['📚', 'Knížka'], ['🧦', 'Ponožky'], ['🍪', 'Cukroví'], ['💐', 'Kytka'], ['🫖', 'Konvička'], ['🧤', 'Rukavice'], ['💍', 'Prstýnek'], ['🍷', 'Víno']];
let fotky, poukazy, obrazky;

function obrazovka(html) {
  app.innerHTML = html;
  scrollTo(0, 0);
}
const snih = () => `<div class="snih" aria-hidden="true">${Array.from({ length: 22 }, () => {
  const t = 7 + Math.random() * 8;
  return `<i style="left:${Math.random() * 100}%;scale:${0.4 + Math.random()};animation-duration:${t}s;animation-delay:-${Math.random() * t}s"></i>`;
}).join('')}</div>`;

const KRABICE = `<span class="telo"></span><span class="viko"><svg viewBox="0 0 100 48"><g fill="var(--masle)" stroke="#0004" stroke-width="2"><path d="M50 38C20 0 0 12 6 28s28 14 44 10zM50 38C80 0 100 12 94 28s-28 14-44 10z"/><rect x="42" y="28" width="16" height="17" rx="5"/></g></svg></span>`;
const darek = n => `<button class="darek zavreny ${n === 2 ? 'druhy' : ''}" aria-label="Rozbalit dárek"><img src="${poukazy[n - 1].obraz}" alt="">${KRABICE}</button>`;
function rozbalovani(n) {
  const el = $('.darek');
  el.onclick = () => {
    el.onclick = null;
    el.classList.replace('zavreny', 'otevreny');
    navigator.vibrate?.([40, 60, 120]);
    uloz({ otevreno: Math.max(stav.otevreno, n) });
    setTimeout(() => el.isConnected && poukaz(n), 2300);
  };
}

function uvod() {
  obrazovka(`${snih()}<section class="uvod">
    <h1>Veselé Vánoce, mami!</h1>
    <div class="darek" aria-hidden="true">${KRABICE}</div>
    ${stav.vyhra
      ? `<p>Poukaz už je tvůj. Můžeš se k němu kdykoliv vrátit, nebo hrát dál.</p>
         <div class="sloupec"><button id="poukaz">Můj poukaz</button>${stav.barak === 7 || stav.otevreno > 1 ? '<button id="druhy">Druhý poukaz</button>' : ''}${stav.barak === 7 ? '' : `<button id="barak">${stav.barak ? 'Pokračovat ve hře' : 'Další hry'}</button>`}<button id="hrat" class="tiche">Pexeso znovu</button></div>`
      : `<p>Uvnitř je dárek, ale nedá se zadarmo. Najdi v pexesu všechny dvojice dřív, než ti dojdou životy.</p>
         <button id="hrat">Rozbalit</button>`}
  </section>`);
  $('#hrat').onclick = pexeso;
  if (!stav.vyhra) return;
  $('#poukaz').onclick = () => poukaz(1);
  if ($('#druhy')) $('#druhy').onclick = () => poukaz(2);
  if ($('#barak')) $('#barak').onclick = hrajBarak;
}

let pridejZivoty;
function pexeso() {
  const u = UROVNE[stav.uroven];
  const karty = michej(michej(obrazky.slice(0, Math.max(u.paru, fotky.length))).slice(0, u.paru).flatMap(o => [o, o]));
  let zivoty = u.zivotu, nalezeno = 0, prvni = null, zamek = false, pokracuj = null;
  obrazovka(`<div class="rada"><h2>Najdi dvojice</h2><button id="pomoc" class="tiche">Pomoc</button></div>
    <div class="rada"><div class="zivoty" role="img"></div><span id="pocet"></span></div>
    <div class="karty" style="--s:${u.sloupcu};--r:${karty.length / u.sloupcu}">${karty.map((k, i) =>
      `<button class="karta" aria-label="Karta ${i + 1}, zakrytá"><span class="rub"></span>${k.soubor
        ? `<img class="licni" src="${esc(k.soubor)}" alt="" draggable="false">` : `<span class="licni">${k.znak}</span>`}</button>`).join('')}</div>
    <p class="hlaska" role="status">Obtížnost: ${u.nazev}</p>`);
  const prekresli = () => {
    $('.zivoty').innerHTML = Array.from({ length: Math.max(u.zivotu, zivoty) }, (_, i) => `<svg viewBox="0 0 24 22" class="${i < zivoty ? '' : 'pryc'}"><path d="M12 20C-5 9 3-2 12 5c9-7 17 4 0 15z"/></svg>`).join('');
    $('.zivoty').ariaLabel = `Zbývá životů: ${zivoty}`;
    $('#pocet').textContent = `${nalezeno} z ${u.paru}`;
  };
  prekresli();
  pridejZivoty = () => { zivoty += NAVIC.zivotu; prekresli(); pokracuj?.(); pokracuj = null; };
  $('#pomoc').onclick = pomoc;
  const prvky = [...app.querySelectorAll('.karta')];
  const deska = $('.karty');
  const otoc = (i, lic) => {
    prvky[i].classList.toggle('lic', lic);
    prvky[i].ariaLabel = `Karta ${i + 1}, ${lic ? karty[i].popis : 'zakrytá'}`;
  };
  prvky.forEach((el, i) => el.onclick = () => {
    if (zamek || el.classList.contains('lic')) return;
    otoc(i, true);
    if (prvni === null) { prvni = i; return; }
    const a = prvni;
    prvni = null;
    if (karty[a] === karty[i]) {
      nalezeno++;
      [a, i].forEach(j => prvky[j].classList.add('mam'));
      $('.hlaska').textContent = karty[i].popis;
      prekresli();
      if (nalezeno === u.paru) { zamek = true; uloz({ vyhra: true }); setTimeout(() => deska.isConnected && poukaz(1), 1400); }
      return;
    }
    zamek = true;
    zivoty--;
    navigator.vibrate?.(80);
    prekresli();
    setTimeout(() => [a, i].forEach(j => prvky[j].classList.add('vedle')), 350);
    setTimeout(() => {
      if (!deska.isConnected) return;
      const zpatky = () => { [a, i].forEach(j => { otoc(j, false); prvky[j].classList.remove('vedle'); }); zamek = false; };
      if (zivoty) return zpatky();
      pokracuj = zpatky;
      prohra();
    }, 1100);
  });
}

function otevri(html) {
  okno.innerHTML = html;
  if (!okno.open) okno.showModal();
}
function prohra() {
  otevri(`<h2 id="okno-nadpis">Došly životy</h2><p>Dárek zůstává zabalený. Karty se znovu zamíchají a jde se na to.</p>
    <button id="znovu">Zkusit znovu</button><button id="lehci" class="tiche">Potřebuju pomoc</button>`);
  okno.oncancel = e => e.preventDefault();
  $('#znovu', okno).onclick = () => { okno.close(); pexeso(); };
  $('#lehci', okno).onclick = () => pomoc(true);
}
function pomoc(poProhre = false) {
  const dalsi = UROVNE[stav.uroven + 1];
  const zpet = () => poProhre === true ? prohra() : okno.close();
  otevri(`<h2 id="okno-nadpis">Pomoc</h2><p>Obtížnost: <b>${UROVNE[stav.uroven].nazev}</b></p>
    ${dalsi ? '' : '<p>Lehčí už to nebude. Tohle zvládneš!</p>'}<button id="zmenit">${dalsi ? 'Změnit obtížnost' : 'Životy navíc'}</button>
    <button id="zpet" class="tiche">Zpátky ke hře</button>`);
  okno.oncancel = e => { e.preventDefault(); zpet(); };
  $('#zpet', okno).onclick = zpet;
  $('#zmenit', okno).onclick = () => {
    otevri(`<h2 id="okno-nadpis">Zadej PIN</h2><p>${dalsi ? 'Lehčí úroveň je zamčená' : 'Životy navíc jsou zamčené'}. PIN ví ten, od koho máš dárek.</p>
      <input class="pin" inputmode="numeric" maxlength="4" autocomplete="off" aria-label="Čtyřmístný PIN">
      <p class="chyba" role="alert"></p><button id="zpet" class="tiche">Zpátky ke hře</button>`);
    $('#zpet', okno).onclick = zpet;
    const pin = $('.pin', okno);
    pin.focus();
    pin.oninput = () => {
      if (pin.value.length < 4) return;
      if (pin.value !== (dalsi ?? NAVIC).pin) {
        pin.value = '';
        $('.chyba', okno).textContent = 'Tenhle PIN nesedí. Zkus to znovu.';
        return;
      }
      okno.close();
      if (!dalsi) return pridejZivoty();
      uloz({ uroven: stav.uroven + 1 });
      pexeso();
    };
  };
}

// n = 1 za pexeso, 2 za barák. Poprvé se poukaz musí rozbalit.
function poukaz(n) {
  if (stav.otevreno < n) {
    obrazovka(`${snih()}<h1>${n === 1 ? 'Máš to! Všechny dvojice.' : 'Druhý dárek je tvůj!'}</h1>${darek(n)}<p class="hlaska">Klepni na dárek</p>`);
    return rozbalovani(n);
  }
  const p = poukazy[n - 1], { obraz, odkaz } = p;
  const dal = stav.barak === 7 ? 'Druhý poukaz' : stav.barak ? 'Pokračovat ve hře' : 'Další hry';
  obrazovka(`${snih()}<h1>${n === 1 ? 'Tady je tvůj dárek.' : 'A tady je ten druhý!'}</h1>
    <img class="poukaz" src="${obraz}" alt="Vánoční poukaz">
    <div class="rada"><a class="tlacitko" style="flex:1" href="${p.url}" download="${p.soubor.name}">Stáhnout</a><button id="poslat" style="flex:1">Poslat mailem</button></div>
    ${odkaz ? `<a class="tlacitko tiche" href="${esc(odkaz.url)}" target="_blank" rel="noopener">${esc(odkaz.text)}</a>` : ''}
    <p class="hlaska" role="status"></p>
    <div class="dole sloupec">${n === 2
      ? '<button id="prvni" class="tiche">První poukaz</button><button id="znovu" class="tiche">Postavit barák znovu</button>'
      : stav.utekl || stav.barak ? `<button id="dal" class="velke">${dal}</button>`
      : `<div class="utek"><button class="darek druhy" aria-label="Chytit dárek">${KRABICE}<span class="nohy"></span></button><p>Co to jeee? Že by další dárek?</p></div>`}</div>`);
  // Až po klepnutí: PDF mohlo mezitím dorazit na pozadí.
  $('a[download]').onclick = e => { e.currentTarget.href = p.url; e.currentTarget.download = p.soubor.name; };
  $('#poslat').onclick = async () => {
    const { soubor } = p;
    if (navigator.canShare?.({ files: [soubor] })) {
      $('.hlaska').textContent = 'V nabídce vyber Gmail nebo jinou poštu.';
      try { await navigator.share({ files: [soubor], title: 'Vánoční poukaz', ...(odkaz && { text: odkaz.url }) }); return; }
      catch (e) { if (e.name === 'AbortError') return; }
    }
    // Odkaz mailto neumí přílohu, tak se poukaz stáhne a přiloží ručně.
    $('a[download]').click();
    $('.hlaska').textContent = 'Poukaz je stažený, přilož ho k mailu.';
    location.href = `mailto:?subject=${encodeURIComponent('Vánoční poukaz')}`;
  };
  if (n === 2) {
    $('#prvni').onclick = () => poukaz(1);
    $('#znovu').onclick = () => { uloz({ barak: 0 }); hrajBarak(); };
  } else if ($('#dal')) {
    $('#dal').onclick = () => stav.barak === 7 ? poukaz(2) : hrajBarak();
  } else {
    const utek = $('.utek');
    const zdrhej = () => {
      if (!utek.isConnected || utek.classList.contains('bezi')) return;
      utek.classList.add('bezi');
      uloz({ utekl: true });
      setTimeout(() => {
        if (!utek.isConnected) return;
        utek.outerHTML = '<p class="hlaska">Utekl! Chytíš ho, když zvládneš další hry.</p><button id="dal" class="velke">Další hry</button>';
        $('#dal').onclick = hrajBarak;
      }, 1700);
    };
    $('.utek .darek').onclick = zdrhej;
    // Kdyby na něj neklepla, uteče sám.
    setTimeout(zdrhej, 9000);
  }
}

function hrajBarak() {
  obrazovka('<div class="sloupec" id="hra" style="flex:1"></div>');
  barak($('#hra'), { od: stav.barak, uloz: n => uloz({ barak: n }), finale });
}
function finale() {
  obrazovka(`${snih()}${scena(7)}<h1>Doma je doma.</h1>
    <p>Byt je prodaný, barák opravený a mamka šťastná. A hele, kdo na ni čeká pod stromečkem!</p>${darek(2)}<p class="hlaska">Chyť ho, než zase uteče</p>`);
  rozbalovani(2);
}

async function naSoubor(data, i) {
  const b = await (await fetch(data)).blob();
  const soubor = new File([b], `vanocni-poukaz-${i + 1}.${{ 'image/png': 'png', 'application/pdf': 'pdf' }[b.type] ?? 'jpg'}`, { type: b.type });
  return { soubor, url: URL.createObjectURL(soubor) };
}
async function nactiPdf(klic) {
  const r = await fetch('voucher.bin', { cache: 'no-cache' });
  if (!r.ok) throw new Error('voucher ' + r.status);
  Object.assign(poukazy[1], await naSoubor(await rozsifruj(klic, await r.arrayBuffer()), 1));
}
async function nacti() {
  obrazovka(`${snih()}<p class="hlaska" role="status">Chystám dárek…</p>`);
  try {
    const klic = location.hash.slice(1) || stav.klic;
    const r = await fetch('balicek.bin', { cache: 'no-cache' });
    if (!r.ok) throw new Error('balíček ' + r.status);
    const obsah = await rozsifruj(klic, await r.arrayBuffer());
    fotky = obsah.fotky;
    obrazky = [...fotky, ...NAHRADNI.map(([znak, popis]) => ({ znak, popis }))];
    poukazy = await Promise.all(obsah.poukazy.map(async (obraz, i) =>
      ({ obraz, odkaz: obsah.odkazy[i], ...await naSoubor(obsah.soubory[i] ?? obraz, i) })));
    uloz({ klic });
    // Když se nepovede, zůstane ke stažení voucher jako obrázek z balíčku.
    nactiPdf(klic).catch(console.warn);
  } catch (e) {
    console.warn(e);
    obrazovka(`${snih()}<h1>Dárek se nechce otevřít</h1><p>Zkontroluj internet, nebo znovu načti QR kód z přáníčka.</p><button id="znovu">Zkusit znovu</button>`);
    $('#znovu').onclick = () => location.reload();
    onhashchange = () => location.reload();
    return;
  }
  uvod();
}
nacti();
