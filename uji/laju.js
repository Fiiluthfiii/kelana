// Alat uji (mode dev): ukur FPS sambil kapal jalan di tiga zona. Panel harus terlihat.
const TEMPAT = [["terumbu", -60, -26, -30, 1.5], ["tengah", 90, -150, 0, 1.5], ["cerobong", 140, -285, 20, 1.2]];
/** Wilayah luas yang penuh bangkai. */
export const LUAR = [["batas", -160, -14, 300, 0], ["jawa dalam", 45, -50, -250, 3.1], ["bali", -300, -14, -185, -1.6], ["rempah", -380, -16, -60, -1.2], ["timur", -330, -14, 250, 1.6], ["jawa", 40, -16, -240, 1.4]];
export async function laju(ms = 5000, mutu, tempat = TEMPAT) {
  const s = window.__selam, g = s.game, hasil = [], K = (c, v) => dispatchEvent(new KeyboardEvent(v ? "keydown" : "keyup", { code: c }));
  for (const [n, x, y, z, yaw] of tempat) {
    g.pos.set(x, y, z); g.vel.set(0, 0, 0); g.yaw = yaw; if (mutu !== undefined) s.kunciMutu(mutu); await new Promise((r) => setTimeout(r, 600)); K("KeyW", 1);
    const t = []; let l = performance.now(), js = 0; const t0 = l;
    await new Promise((ok) => { const f = () => { const k = performance.now(); t.push(k - l); l = k; g.oksigen = 100; k - t0 < ms ? requestAnimationFrame(f) : ok(); }; requestAnimationFrame(f); }); K("KeyW", 0);
    const a = performance.now(); for (let i = 0; i < 30; i++) g.perbarui(1 / 60); js = (performance.now() - a) / 30;
    t.shift(); t.sort((a, b) => a - b); hasil.push(`${n}: ${((1000 * t.length) / t.reduce((a, b) => a + b)).toFixed(0)} fps, p95 ${t[Math.floor(t.length * 0.95)].toFixed(0)}, maks ${t.at(-1).toFixed(0)}, js ${js.toFixed(1)} ms, mutu ${s.mutu[1]}/${s.mutu[2]}x`);
  }
  return [document.hidden, ...hasil];
}
