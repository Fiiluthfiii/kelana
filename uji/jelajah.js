// Alat uji (mode dev): masuk ke laut tanpa menyimpan apa pun, lalu melihat dari titik mana saja.
// Di konsol: const j = await import("/uji/jelajah.js"); await j.masuk(); j.lihat(x, y, z, yaw)
const S = () => window.__selam;
export async function masuk(mutu = 2) {
  const { r, game: g } = S(); document.querySelector("#ui .judul")?.closest(".tirai, main")?.remove(); g.ui.terbuka = 0; g.mode = "main"; g.ui.tampilHud(true); await new Promise((r) => setTimeout(r, 1500)); S().kunciMutu(Math.min(mutu, S().tangga.length - 1)); return [r.info.render.triangles, S().mutu];
}
/** Taruh kapal di sini, menghadap yaw (radian), lalu gambar satu kali. */
export function lihat(x, y, z, yaw = 0, naikKam = 4, jarak = 14) {
  const g = S().game; g.pos.set(x, y, z); g.vel.set(0, 0, 0); g.yaw = yaw; g.oksigen = 100; g.kunci = 1; g.kam.position.set(x - Math.sin(yaw) * jarak, y + naikKam, z - Math.cos(yaw) * jarak); g.lihat.set(x + Math.sin(yaw) * 9, y + 1.7, z + Math.cos(yaw) * 9);
  S().r.info.autoReset = false; S().r.info.reset(); S().bingkai(1 / 60); const i = S().r.info.render, h = [i.triangles, i.calls, +g.kam.position.y.toFixed(1)]; S().r.info.autoReset = true; return h;
}
