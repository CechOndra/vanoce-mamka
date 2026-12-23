// Balíček = 12 bajtů IV + AES-GCM. Klíč je v QR kódu za #, na server se neposílá.
const importuj = klic => crypto.subtle.importKey('raw',
  Uint8Array.from(atob(klic.replaceAll('-', '+').replaceAll('_', '/')), c => c.charCodeAt()), 'AES-GCM', false, ['encrypt', 'decrypt']);

export async function zasifruj(klic, obsah) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await importuj(klic), new TextEncoder().encode(JSON.stringify(obsah)));
  return new Uint8Array([...iv, ...new Uint8Array(data)]);
}
export async function rozsifruj(klic, balicek) {
  const b = new Uint8Array(balicek);
  const data = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, await importuj(klic), b.slice(12));
  return JSON.parse(new TextDecoder().decode(data));
}
