import { FOTKY, POUKAZ } from './config.js';
import { UROVNE, michej } from './logika.js';
import { barak } from './barak.js';

const app = document.getElementById('app');
const okno = document.getElementById('okno');
const KLIC = 'vanoce-mamka';
// Adresa s ?reset začne úplně od začátku (na zkoušení).
if (new URLSearchParams(location.search).has('reset')) {
  localStorage.removeItem(KLIC);
  history.replaceState(null, '', location.pathname);
}
const stav = { uroven: 0, vyhra: false, barak: 0, ...JSON.parse(localStorage.getItem(KLIC) ?? '{}') };
const uloz = zmena => localStorage.setItem(KLIC, JSON.stringify(Object.assign(stav, zmena)));
const $ = (s, kde = app) => kde.querySelector(s);
const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`);

const NAHRADNI = [['🎄', 'Stromeček'], ['🧣', 'Šála'], ['☕', 'Hrnek'], ['🕯️', 'Svíčka'], ['📚', 'Knížka'], ['🧦', 'Ponožky'], ['🍪', 'Cukroví'], ['💐', 'Kytka'], ['🫖', 'Konvička'], ['🧤', 'Rukavice'], ['💍', 'Prstýnek'], ['🍷', 'Víno']];
const obrazky = [...FOTKY, ...NAHRADNI.map(([znak, popis]) => ({ znak, popis }))];

function obrazovka(html) {
  app.innerHTML = html;
  scrollTo(0, 0);
}
const snih = () => `<div class="snih" aria-hidden="true">${Array.from({ length: 22 }, () => {
  const t = 7 + Math.random() * 8;
  return `<i style="left:${Math.random() * 100}%;scale:${0.4 + Math.random()};animation-duration:${t}s;animation-delay:-${Math.random() * t}s"></i>`;
}).join('')}</div>`;

function uvod() {
  obrazovka(`${snih()}<section class="uvod">
    <h1>Veselé Vánoce, mami!</h1>
    <div class="darek" aria-hidden="true"><svg viewBox="0 0 100 60"><g fill="#d42f3d" stroke="#8f1823" stroke-width="2"><path d="M50 38C20 0 0 12 6 28s28 14 44 10zM50 38C80 0 100 12 94 28s-28 14-44 10z"/><rect x="42" y="28" width="16" height="17" rx="5"/></g></svg></div>
    ${stav.vyhra
      ? `<p>Poukaz už je tvůj. Můžeš se k němu kdykoliv vrátit, nebo hrát dál.</p>
         <div class="sloupec"><button id="poukaz">Můj poukaz</button><button id="barak">${stav.barak ? 'Pokračovat ve hře' : 'Další úroveň'}</button><button id="hrat" class="tiche">Pexeso znovu</button></div>`
      : `<p>Uvnitř je dárek, ale nedá se zadarmo. Najdi v pexesu všechny dvojice dřív, než ti dojdou životy.</p>
         <button id="hrat">Rozbalit</button>`}
  </section>`);
  $('#hrat').onclick = pexeso;
  if (stav.vyhra) { $('#poukaz').onclick = poukaz; $('#barak').onclick = hrajBarak; }
}

function pexeso() {
  const u = UROVNE[stav.uroven];
  const karty = michej(michej(obrazky.slice(0, Math.max(u.paru, FOTKY.length))).slice(0, u.paru).flatMap(o => [o, o]));
  let zivoty = u.zivotu, nalezeno = 0, prvni = null, zamek = false;
  obrazovka(`<div class="rada"><h2>Najdi dvojice</h2><button id="pomoc" class="tiche">Pomoc</button></div>
    <div class="rada"><div class="zivoty" role="img"></div><span id="pocet"></span></div>
    <div class="karty" style="--s:${u.sloupcu};--r:${karty.length / u.sloupcu}">${karty.map((k, i) =>
      `<button class="karta" aria-label="Karta ${i + 1}, zakrytá"><span class="rub"></span>${k.soubor
        ? `<img class="licni" src="${esc(k.soubor)}" alt="" draggable="false">` : `<span class="licni">${k.znak}</span>`}</button>`).join('')}</div>
    <p class="hlaska" role="status">Obtížnost: ${u.nazev}</p>`);
  const prekresli = () => {
    $('.zivoty').innerHTML = Array.from({ length: u.zivotu }, (_, i) => `<i class="${i < zivoty ? '' : 'pryc'}"></i>`).join('');
    $('.zivoty').ariaLabel = `Zbývá životů: ${zivoty}`;
    $('#pocet').textContent = `${nalezeno} z ${u.paru}`;
  };
  prekresli();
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
      if (nalezeno === u.paru) { zamek = true; uloz({ vyhra: true }); setTimeout(() => deska.isConnected && poukaz(), 1400); }
      return;
    }
    zamek = true;
    zivoty--;
    navigator.vibrate?.(80);
    prekresli();
    setTimeout(() => [a, i].forEach(j => prvky[j].classList.add('vedle')), 350);
    setTimeout(() => {
      if (!deska.isConnected) return;
      if (!zivoty) return prohra();
      [a, i].forEach(j => { otoc(j, false); prvky[j].classList.remove('vedle'); });
      zamek = false;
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
    ${dalsi ? '<button id="zmenit">Změnit obtížnost</button>' : '<p>Lehčí už to nebude. Tohle zvládneš!</p>'}
    <button id="zpet" class="tiche">Zpátky ke hře</button>`);
  okno.oncancel = e => { e.preventDefault(); zpet(); };
  $('#zpet', okno).onclick = zpet;
  if (!dalsi) return;
  $('#zmenit', okno).onclick = () => {
    otevri(`<h2 id="okno-nadpis">Zadej PIN</h2><p>Lehčí úroveň je zamčená. PIN ví ten, od koho máš dárek.</p>
      <input class="pin" inputmode="numeric" maxlength="4" autocomplete="off" aria-label="Čtyřmístný PIN">
      <p class="chyba" role="alert"></p><button id="zpet" class="tiche">Zpátky ke hře</button>`);
    $('#zpet', okno).onclick = zpet;
    const pin = $('.pin', okno);
    pin.focus();
    pin.oninput = () => {
      if (pin.value.length < 4) return;
      if (pin.value !== dalsi.pin) {
        pin.value = '';
        $('.chyba', okno).textContent = 'Tenhle PIN nesedí. Zkus to znovu.';
        return;
      }
      uloz({ uroven: stav.uroven + 1 });
      okno.close();
      pexeso();
    };
  };
}

function poukaz() {
  const jmeno = 'vanocni-poukaz.' + POUKAZ.split('.').pop();
  obrazovka(`${snih()}<h1>Máš to! Tady je tvůj dárek.</h1>
    <img class="poukaz" src="${POUKAZ}" alt="Vánoční poukaz">
    <div class="sloupec dole"><div class="rada"><a class="tlacitko" style="flex:1" href="${POUKAZ}" download="${jmeno}">Stáhnout</a><button id="poslat" style="flex:1">Poslat e-mailem</button></div>
    <p class="hlaska" role="status"></p>
    <button id="dal" class="tiche">${stav.barak ? 'Pokračovat ve hře' : 'Další úroveň'}</button></div>`);
  // Soubor se načte předem, sdílení se musí spustit hned po klepnutí.
  let soubor;
  fetch(POUKAZ).then(r => r.ok && r.blob()).then(b => { if (b) soubor = new File([b], jmeno, { type: b.type }); }).catch(() => {});
  $('#poslat').onclick = async () => {
    if (soubor && navigator.canShare?.({ files: [soubor] })) {
      $('.hlaska').textContent = 'V nabídce vyber Gmail nebo jinou poštu.';
      try { await navigator.share({ files: [soubor], title: 'Vánoční poukaz' }); return; }
      catch (e) { if (e.name === 'AbortError') return; }
    }
    location.href = `mailto:?subject=${encodeURIComponent('Vánoční poukaz')}&body=${encodeURIComponent('Můj poukaz: ' + new URL(POUKAZ, location.href))}`;
  };
  $('#dal').onclick = hrajBarak;
}

function hrajBarak() {
  obrazovka('<div class="sloupec" id="hra" style="flex:1"></div>');
  barak($('#hra'), {
    od: stav.barak, uloz: n => uloz({ barak: n }), snih, poukaz,
    znovu: () => { uloz({ barak: 0 }); hrajBarak(); },
  });
}
uvod();
