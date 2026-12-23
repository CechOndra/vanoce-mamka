// Kreslené SVG obrázky pro hru o baráku.

const LIDE = {
  mamka: { jmeno: 'Mamka', plet: '#f3c7a5', vlasy: '#7a4526', triko: '#d42f3d', styl: 'mikado' },
  jitka: { jmeno: 'Makléřka Jitka', plet: '#f0c09a', vlasy: '#e2b04a', triko: '#5b3f8c', styl: 'drdol', bryle: 1 },
  vomacka: { jmeno: 'Soused Vomáčka', plet: '#e9b08c', vlasy: '#c9ccd6', triko: '#4b7a3d', styl: 'cepice', cepice: '#6b4a2f', knir: 1 },
  franta: { jmeno: 'Instalatér Franta', plet: '#dca27c', vlasy: '#3a2a22', triko: '#2f62b5', styl: 'cepice', cepice: '#d42f3d', vousy: 1 },
  bozka: { jmeno: 'Malířka Božka', plet: '#f3c7a5', vlasy: '#c4502e', triko: '#f5f7ff', styl: 'satek' },
  karel: { jmeno: 'Tesař Karel', plet: '#d99c74', vlasy: '#5a3b26', triko: '#e07b2a', styl: 'cepice', cepice: '#ffc857', knir: 1 },
  dvorak: { jmeno: 'Pan Dvořák', plet: '#f0c09a', vlasy: '#c9ccd6', triko: '#6a7290', styl: 'ples', bryle: 1 },
  investor: { jmeno: 'Investor Kocourek', plet: '#e9b08c', vlasy: '#1c1c26', triko: '#1c1c26', styl: 'ulizany', slunecni: 1 },
  par: { jmeno: 'Eliška a Tomáš', plet: '#f3c7a5', vlasy: '#a8683a', triko: '#3f9c8f', styl: 'mikado' },
};
export const jmeno = id => LIDE[id].jmeno;

function hlava(o) {
  const v = o.vlasy;
  const vzadu = { mikado: `<path d="M17 58V36C17 14 63 14 63 36V58Z" fill="${v}"/>`, drdol: `<circle cx="40" cy="12" r="9" fill="${v}"/>`, satek: `<path d="M18 52V34C18 14 62 14 62 34V52Z" fill="${v}"/>` }[o.styl] ?? '';
  const vpredu = {
    mikado: `<path d="M21 38C20 16 60 16 59 38C54 28 46 25 36 25C30 29 25 31 21 38Z" fill="${v}"/>`,
    drdol: `<path d="M21 38C19 14 61 14 59 38C52 26 28 26 21 38Z" fill="${v}"/>`,
    ulizany: `<path d="M21 36C20 14 60 14 59 36C52 24 34 22 21 36Z" fill="${v}"/>`,
    cepice: `<path d="M21 42v-6h4v6zM55 42v-6h4v6z" fill="${v}"/><path d="M20 32C20 10 60 10 60 32Z" fill="${o.cepice}"/><rect x="17" y="29" width="50" height="5" rx="2.5" fill="${o.cepice}" stroke="#0003"/>`,
    satek: `<path d="M20 33C20 11 60 11 60 33C48 26 32 26 20 33Z" fill="#3d56ac"/><g fill="#fff"><circle cx="30" cy="23" r="1.6"/><circle cx="40" cy="20" r="1.6"/><circle cx="50" cy="23" r="1.6"/></g>`,
    ples: `<path d="M20 44c-2-6 0-11 3-12v11zM60 44c2-6 0-11-3-12v11z" fill="${v}"/>`,
  }[o.styl];
  return `${vzadu}<rect x="34" y="52" width="12" height="16" fill="${o.plet}"/><path d="M10 84C10 68 24 64 34 63Q40 70 46 63C56 64 70 68 70 84Z" fill="${o.triko}"/>
    <ellipse cx="40" cy="40" rx="19" ry="21" fill="${o.plet}"/>
    ${o.vousy ? `<path d="M22 46C24 66 56 66 58 46C52 52 28 52 22 46Z" fill="${v}"/>` : ''}
    <g fill="#e8806c55"><circle cx="28" cy="47" r="4"/><circle cx="52" cy="47" r="4"/></g>
    <g fill="#1a2448"><circle cx="32" cy="40" r="2.3"/><circle cx="48" cy="40" r="2.3"/></g>
    <path d="M33 50Q40 57 47 50" fill="none" stroke="#8f3a32" stroke-width="2.4" stroke-linecap="round"/>
    ${o.knir ? `<path d="M29 50Q35 43 40 47Q45 43 51 50Q45 51 40 49Q35 51 29 50Z" fill="${v}"/>` : ''}${vpredu}
    ${o.bryle ? '<g fill="none" stroke="#1a2448" stroke-width="1.8"><circle cx="32" cy="40" r="6"/><circle cx="48" cy="40" r="6"/><path d="M38 40h4"/></g>' : ''}
    ${o.slunecni ? '<path d="M23 36h34v3c0 7-14 7-16 0h-2c-2 7-16 7-16 0z" fill="#0c0c14"/>' : ''}`;
}
export const postava = id => `<svg viewBox="0 0 80 84" aria-hidden="true">${hlava(LIDE[id])}</svg>`;

export const domek = (barva, puda) => `<svg viewBox="0 0 80 72" aria-hidden="true"><path d="${puda ? 'M4 34L40 6L76 34Z' : 'M7 26h66v8H7z'}" fill="${barva}"/><rect x="12" y="34" width="56" height="34" fill="#e6dcc8"/><rect x="33" y="44" width="14" height="24" fill="${barva}"/><g fill="#7fa3cf" stroke="#fff" stroke-width="2"><rect x="17" y="42" width="11" height="11"/><rect x="52" y="42" width="11" height="11"/></g></svg>`;

function oknoDomu(x, y, opraveno, sviti) {
  if (!opraveno) return `<rect x="${x}" y="${y}" width="28" height="32" fill="#2d3142"/><g fill="#8a6a48"><rect x="${x - 4}" y="${y + 5}" width="36" height="6" transform="rotate(-9 ${x + 14} ${y + 8})"/><rect x="${x - 4}" y="${y + 19}" width="36" height="6" transform="rotate(7 ${x + 14} ${y + 22})"/></g>`;
  return `<rect x="${x - 9}" y="${y}" width="8" height="32" fill="#2f62b5"/><rect x="${x + 29}" y="${y}" width="8" height="32" fill="#2f62b5"/><rect x="${x}" y="${y}" width="28" height="32" fill="${sviti ? '#ffd873' : '#a9d3f2'}" stroke="#fff" stroke-width="3"/><path d="M${x + 14} ${y}v32M${x} ${y + 14}h28" stroke="#fff" stroke-width="2.5"/><path d="M${x - 2} ${y + 34}h32v5h-32z" fill="#8a5a35"/><g fill="#d42f3d"><circle cx="${x + 4}" cy="${y + 33}" r="3.5"/><circle cx="${x + 14}" cy="${y + 32}" r="3.5"/><circle cx="${x + 24}" cy="${y + 33}" r="3.5"/></g>`;
}
// n = počet hotových kapitol (0 až 7)
export function scena(n) {
  const noc = n >= 7, trava = n >= 3, dole = n >= 4, nahore = n >= 5, strecha = n >= 6;
  const zem = noc ? '#e4ebfa' : trava ? '#6fae4c' : '#93984a';
  let s = `<rect width="400" height="300" fill="${noc ? '#101a45' : n < 3 ? '#b9c6d3' : '#9fd4ef'}"/>`;
  s += noc
    ? [[30, 30], [70, 62], [110, 24], [160, 40], [300, 28], [345, 58], [380, 22], [20, 92], [262, 18]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#fff"/>`).join('') + '<circle cx="352" cy="38" r="15" fill="#fff3cf"/>'
      + [[90, 45, '#ffc857'], [300, 82, '#ff6b78']].map(([x, y, b]) => Array.from({ length: 12 }, (_, i) => `<path d="M${x} ${y}m0-8v-13" stroke="${b}" stroke-width="2.5" stroke-linecap="round" transform="rotate(${i * 30} ${x} ${y})"/>`).join('')).join('')
    : `<g fill="#fff" opacity=".8"><ellipse cx="70" cy="42" rx="30" ry="10"/><ellipse cx="92" cy="35" rx="20" ry="10"/><ellipse cx="335" cy="60" rx="30" ry="9"/></g>${n >= 3 ? '<circle cx="362" cy="32" r="17" fill="#ffd34f"/>' : ''}`;
  s += `<path d="M0 205Q90 165 200 200T400 190V300H0Z" fill="${noc ? '#a9b8e0' : trava ? '#8cc26a' : '#a4a765'}"/>`;
  // Panelák s mamčiným bytem
  s += `<rect x="12" y="118" width="62" height="134" fill="${noc ? '#5a6796' : '#c5cad6'}"/>` + Array.from({ length: 15 }, (_, i) => {
    const x = 18 + i % 3 * 18, y = 126 + Math.floor(i / 3) * 23;
    return `<rect x="${x}" y="${y}" width="13" height="13" fill="${i === 4 ? '#ffc857' : noc && i % 4 === 1 ? '#ffd873' : '#6b7ba6'}"/>`;
  }).join('');
  if (noc) s += '<g transform="rotate(-8 43 112)"><rect x="6" y="102" width="74" height="19" rx="3" fill="#d42f3d"/><text x="43" y="116" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">PRODÁNO</text></g>';
  s += `<path d="M0 250Q200 238 400 250V300H0Z" fill="${zem}"/>`;
  if (trava && !noc) s += '<g fill="#82c25c"><path d="M20 300l24-52h26l-20 52zM90 300l14-54h26l-8 54zM310 300l-8-54h26l18 54zM380 300l-26-53h26l20 38v15z"/></g>';
  // Dům
  s += `<path d="M205 256h30l12 44h-54z" fill="${noc ? '#cfd8ef' : trava ? '#d9c7a3' : '#a08f6c'}"/>
    <rect x="135" y="126" width="170" height="66" fill="${nahore ? '#fbe3a1' : '#a9a596'}"/><rect x="135" y="192" width="170" height="66" fill="${dole ? '#fbe3a1' : '#9c9788'}"/>`;
  if (!nahore) s += '<g fill="#8a4f3a"><rect x="142" y="172" width="18" height="7"/><rect x="150" y="180" width="18" height="7"/></g><path d="M250 126l-7 20 9 12-6 22" fill="none" stroke="#5d5a50" stroke-width="2.5"/>';
  if (!dole) s += '<path d="M292 192l-8 18 6 14-9 20" fill="none" stroke="#5d5a50" stroke-width="2.5"/><g fill="#8a4f3a"><rect x="138" y="238" width="18" height="7"/><rect x="146" y="246" width="18" height="7"/></g>';
  if (dole) s += '<rect x="135" y="248" width="170" height="10" fill="#8794a8"/>';
  s += oknoDomu(153, 142, nahore, noc) + oknoDomu(206, 142, nahore, noc) + oknoDomu(259, 142, nahore, noc) + oknoDomu(153, 205, dole, noc) + oknoDomu(259, 205, dole, noc);
  s += dole ? '<rect x="204" y="206" width="32" height="52" rx="3" fill="#d42f3d" stroke="#fff" stroke-width="3"/><circle cx="229" cy="234" r="2.5" fill="#ffc857"/><rect x="212" y="213" width="16" height="13" fill="#ffd873"/>'
    : '<rect x="204" y="206" width="32" height="52" fill="#2d3142"/><path d="M206 208l22 5v47l-22-3z" fill="#6e573f"/>';
  s += strecha ? '<rect x="262" y="66" width="18" height="38" fill="#b5533c"/><path d="M120 130L220 50L320 130Z" fill="#c8432f"/><g stroke="#a33122" stroke-width="2.5" stroke-dasharray="9 4"><path d="M196 72h48M172 91h96M149 110h142"/></g>'
    : '<path d="M120 130L220 50L320 130Z" fill="#7d6a5c"/><path d="M168 104l22-20 20 8-8 20zM246 84l20 14-12 16-22-6z" fill="#2d2a30"/><path d="M262 98l34 22-46 6z" fill="#3d86c4"/><g stroke="#665548" stroke-width="2.5" stroke-dasharray="8 7"><path d="M196 72h48M149 118h142"/></g>';
  s += `<circle cx="220" cy="98" r="12" fill="${strecha ? noc ? '#ffd873' : '#a9d3f2' : '#2d3142'}" stroke="${strecha ? '#fff' : '#5a4a3e'}" stroke-width="3"/>`;
  if (strecha) s += '<g fill="#fff" opacity=".65"><circle cx="272" cy="55" r="6"/><circle cx="280" cy="42" r="8"/><circle cx="292" cy="27" r="10"/></g>';
  if (noc) s += '<path d="M112 131L220 45L328 131l-9 3L220 57L121 134z" fill="#fff"/>' + Array.from({ length: 15 }, (_, i) => `<circle cx="${130 + i * 13}" cy="${135 + (i % 2) * 3}" r="3.2" fill="${['#ff5b67', '#ffc857', '#62d18b', '#6db3ff'][i % 4]}"/>`).join('');
  if (n === 1) s += '<g><rect x="190" y="238" width="24" height="16" fill="#b5834f"/><rect x="230" y="224" width="20" height="30" fill="#7a5236"/><path d="M150 252v-14q0-6 6-6h22q6 0 6 6v14z" fill="#8a4a63"/></g>';
  if (n === 2 || n === 3) s += '<path d="M318 226h70l-7 32h-56z" fill="#d99a2b"/><g><rect x="328" y="206" width="16" height="22" fill="#7a5236"/><path d="M346 227v-14h24v14z" fill="#8a4a63"/><path d="M372 227l6-22" stroke="#5a3b26" stroke-width="4"/></g><path d="M318 226h70" stroke="#a66f14" stroke-width="4"/>';
  if (n < 3) s += Array.from({ length: 34 }, (_, i) => {
    const x = 92 + i * 37 % 300, y = 264 + i * 13 % 32, v = 15 + i * 7 % 13;
    return x > 186 && x < 252 ? '' : `<path d="M${x} ${y}q-2-${v}-7-${v + 3}M${x} ${y}v-${v + 6}M${x} ${y}q2-${v} 8-${v}" stroke="${i % 3 ? '#6f7a2c' : '#858f36'}" stroke-width="2.5" fill="none"/>`;
  }).join('');
  else if (!noc) s += [[104, 262], [118, 270], [276, 272], [292, 266], [308, 274]].map(([x, y], i) => `<path d="M${x} ${y}v12" stroke="#3f7a2b" stroke-width="2.5"/><circle cx="${x}" cy="${y}" r="5" fill="${i % 2 ? '#fff' : '#ff6b78'}"/><circle cx="${x}" cy="${y}" r="2" fill="#ffc857"/>`).join('');
  if (n < 2) s += `<rect x="333" y="228" width="5" height="46" fill="#6e573f"/><g transform="rotate(-3 335 220)"><rect x="296" y="206" width="80" height="26" rx="3" fill="${n ? '#d42f3d' : '#f5f7ff'}"/><text x="336" y="224" text-anchor="middle" font-size="14" font-weight="700" fill="${n ? '#fff' : '#1a2448'}">${n ? 'PRODÁNO' : 'NA PRODEJ'}</text></g>`;
  // Mamka před domem
  if (n >= 1) s += `<g transform="translate(${noc ? 258 : 92} ${noc ? 214 : 212})"><rect x="13" y="54" width="7" height="24" fill="#2c3a70"/><rect x="24" y="54" width="7" height="24" fill="#2c3a70"/><path d="M8 60l5-30h18l5 30z" fill="#d42f3d"/><g transform="translate(2 -3) scale(.5)">${hlava(LIDE.mamka).replace(/<path d="M10 84[^>]*>/, '')}</g></g>`;
  if (noc) s += '<path d="M112 200l24 34h-12l18 26H82l18-26H88z" fill="#2f7d4d"/><path d="M112 190l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" fill="#ffc857"/><g fill="#ff5b67"><circle cx="106" cy="226" r="3.5"/><circle cx="120" cy="238" r="3.5"/><circle cx="100" cy="250" r="3.5"/><circle cx="126" cy="254" r="3.5"/></g><rect x="107" y="260" width="10" height="9" fill="#6e4a2c"/><g><rect x="306" y="258" width="26" height="22" fill="#24387f"/><path d="M317 258h5v22h-5z" fill="#fff"/><rect x="334" y="264" width="20" height="16" fill="#d42f3d"/><path d="M342 264h4v16h-4z" fill="#ffc857"/></g>';
  return `<svg class="scena" viewBox="0 0 400 300" role="img" aria-label="${noc ? 'Opravený zasněžený dům se svítícími okny' : 'Dům v průběhu oprav'}">${s}</svg>`;
}

// Nábytek shora, jednotka 40. Kreslí se naležato, na výšku se otočí.
export function nabytek({ typ, w, h }) {
  const W = Math.max(w, h) * 40, H = Math.min(w, h) * 40;
  const r = (x, y, a, b, f, o = 4) => `<rect x="${x}" y="${y}" width="${a}" height="${b}" rx="${o}" fill="${f}"/>`;
  const kresba = {
    postel: () => r(3, 3, W - 6, H - 6, '#8a5a35') + r(8, 8, W - 16, H - 16, '#f5f7ff') + r(11, 11, 17, 26, '#cfd9f5') + r(11, 43, 17, 26, '#cfd9f5') + r(33, 8, W - 41, H - 16, '#4f74c9'),
    skrin: () => r(3, 3, W - 6, H - 6, '#7a4f2f') + r(7, 7, W / 2 - 9, H - 14, '#9a683f', 2) + r(W / 2 + 2, 7, W / 2 - 9, H - 14, '#9a683f', 2),
    gauc: () => r(3, 3, W - 6, H - 6, '#8a3f5c', 9) + r(11, 13, W / 2 - 12, H - 19, '#b8607f') + r(W / 2 + 1, 13, W / 2 - 12, H - 19, '#b8607f'),
    stul: () => r(3, 5, W - 6, H - 10, '#c08a4e', 6) + r(8, 10, W - 16, H - 20, '#d6a566'),
    kreslo: () => r(4, 4, 32, 32, '#2f7d6d', 9) + r(10, 12, 20, 22, '#4fa593'),
    kytka: () => [0, 72, 144, 216, 288].map(a => `<ellipse cx="20" cy="11" rx="6" ry="9" fill="#4c9a4a" transform="rotate(${a} 20 20)"/>`).join('') + '<circle cx="20" cy="20" r="5" fill="#2f6e33"/>',
    krabice: () => r(5, 5, 30, 30, '#d1a066', 2) + r(17, 5, 6, 30, '#eed3a8', 0),
  }[typ]();
  return h > w ? `<g transform="translate(${H} 0) rotate(90)">${kresba}</g>` : kresba;
}
