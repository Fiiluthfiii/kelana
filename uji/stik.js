// Stik PS tiruan untuk uji di konsol: const s = await import("/uji/stik.js"); s.sambung(); await s.ketuk("silang")
const NOMOR = { silang: 0, bulat: 1, kotak: 2, segitiga: 3, L1: 4, R1: 5, L2: 6, R2: 7, share: 8, options: 9, atas: 12, bawah: 13, kiri: 14, kanan: 15, sentuh: 17 };
export const pad = { id: "Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)", index: 0, connected: true, mapping: "standard", axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })) };
const S = () => window.__selam, tidur = (ms) => new Promise((r) => setTimeout(r, ms));
/** Satu bingkai permainan. */
export const langkah = async (n = 1, dt = 1 / 30) => { for (let i = 0; i < n; i++) S().bingkai(dt); await tidur(0); };
export function sambung() { navigator.getGamepads = () => [pad]; document.hasFocus = () => true; }
export function putus() { pad.connected = false; const e = new Event("gamepaddisconnected"); e.gamepad = pad; dispatchEvent(e); }
export const atur = (n, v) => { pad.buttons[NOMOR[n]] = { pressed: v > 0.1, value: v }; };
export const stik = (x, y, kananY = 0) => { pad.axes = [x, y, 0, kananY]; };
/** Tekan lalu lepas. */
export async function ketuk(n, lama = 2) { atur(n, 1); await langkah(lama); atur(n, 0); await langkah(1); }
export const pilihan = () => document.querySelector(".pilihan-stik")?.textContent.trim().slice(0, 40) ?? null;
export { tidur };
