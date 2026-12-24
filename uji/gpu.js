// Alat uji (mode dev): waktu gambar per bingkai di satu titik, per tingkat mutu. Tidak bergantung pada requestAnimationFrame.
export async function siapGpu() {
  const P = await import("/uji/pilot.js"); await P.siap(); await new Promise((r) => setTimeout(r, 2500)); await P.tutup();
  const s = window.__selam; await new Promise((r) => setTimeout(r, 800)); s.r.setAnimationLoop(null);
}
export function letak(x, y, z, yaw) { const g = window.__selam.game; g.pos.set(x, y, z); g.vel.set(0, 0, 0); g.yaw = yaw; for (let i = 0; i < 90; i++) { g.oksigen = 100; g.perbarui(1 / 30); } }
export function gpu(f, n = 8) {
  const { r } = window.__selam, gl = r.getContext(), px = new Uint8Array(4), baca = () => { r.setRenderTarget(null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };
  f(); f(); baca(); const t = []; for (let i = 0; i < n; i++) { const a = performance.now(); f(); baca(); t.push(performance.now() - a); } t.sort((a, b) => a - b); return +t[n >> 1].toFixed(1);
}
