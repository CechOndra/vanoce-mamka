// Spuštění: node zabal.mjs. Zašifruje fotky (podle fotky/popisky.json) a oba poukazy (s odkazy z fotky/odkazy.json) do balicek.bin.
import { readFileSync, writeFileSync } from 'node:fs';
import { zasifruj } from './sifra.js';
// soubory: co se stáhne místo obrázku z apky (celý voucher ze Slevomatu)

const url = f => `data:${{ png: 'image/png', jpg: 'image/jpeg', pdf: 'application/pdf' }[f.split('.').pop()]};base64,${readFileSync('fotky/' + f, 'base64')}`;
const fotky = JSON.parse(readFileSync('fotky/popisky.json', 'utf8')).map(({ soubor, popis }) => ({ soubor: url(soubor), popis }));
const klic = readFileSync('tisk/klic.txt', 'utf8').trim();
const balicek = await zasifruj(klic, { fotky, poukazy: ['poukaz1.png', 'poukaz2.jpg'].map(url), soubory: [null, url('poukaz2-cely.jpg')], odkazy: JSON.parse(readFileSync('fotky/odkazy.json', 'utf8')) });
writeFileSync('balicek.bin', balicek);
// Originální PDF je velké, apka si ho stahuje zvlášť na pozadí.
writeFileSync('voucher.bin', await zasifruj(klic, url('poukaz2.pdf')));
console.log(`${fotky.length} fotek, ${Math.round(balicek.length / 1024)} kB`);
