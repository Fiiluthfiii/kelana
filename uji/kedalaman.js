// Alat uji (mode dev): cocokkan kedalaman tiap bangkai dengan catatan, dan periksa pasirnya rata di sepanjang badan.
export async function ukurBangkai() {
  const g = window.__selam.game, { tinggi } = await import("/src/dunia.ts"), { meter } = await import("/src/kedalaman.ts"), { BANGKAI } = await import("/src/bangkai.ts"), { ALAM } = await import("/src/letak-bangkai.ts"), out = [];
  for (let i = 0; i < 200 && g.karam.siap < g.karam.isi.length; i++) { g.karam.perbarui(g.kam.position, g.pos, false); await new Promise((r) => setTimeout(r, 100)); }
  for (const { l } of g.karam.isi) {
    if (l.alam) continue; const s = Math.sin(l.arah), c = Math.cos(l.arah); let a = -999, lo = 0, hi = -999;
    for (let u = -l.P / 2; u <= l.P / 2; u++) for (let v = -l.L / 2; v <= l.L / 2; v++) { const x = l.x + s * u + c * v, z = l.z + c * u - s * v; a = Math.max(a, g.karam.atap(x, z)); if (Math.abs(u) < (l.P - l.L) / 2) { const t = tinggi(x, z); lo = Math.min(lo, t); hi = Math.max(hi, t); } }
    out.push(`${l.id} | ${BANGKAI.find((b) => b.id === l.id).dalam} | patokan ${l.meter} pasir ${meter(tinggi(l.x, l.z)).toFixed(0)} atap ${meter(a).toFixed(0)} | ${hi - lo > 1.6 ? "TIDAK RATA" : "rata"} ${(hi - lo).toFixed(1)} | y ${l.y.toFixed(1)}`);
  }
  const alam = ALAM.map((l) => { const r = (l.id === "gerbang" ? 11 : 6) * l.skala, a = [0, Math.PI].map((w) => tinggi(l.x + Math.cos(w - l.arah) * r, l.z + Math.sin(w - l.arah) * r)); return `${l.id} ${l.x},${l.z}: ${Math.min(...a).toFixed(0)} beda ${Math.abs(a[0] - a[1]).toFixed(1)}`; });
  return [out.join("\n"), alam.join("\n")];
}
