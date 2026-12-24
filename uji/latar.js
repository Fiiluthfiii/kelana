// Alat dev: memotret latar halaman privasi dari layar judul.
// Buka game di mode dev, atur ukuran jendela, lalu di konsol: const l = await import("/uji/latar.js"); await l.potret()
// Hasil: bersih (tanpa kapal selam), diam (dengan kapal), air (buih dan pantulannya saja), dan ukuran kamera untuk src/kapal-privasi.ts.
export async function potret(waktu = 3.6) {
  const S = window.__selam, a = S.adegan, asli = document.querySelector("#laut"), kn = a.kunang; S.kunciMutu(0); if (kn.jenis !== "kunang") kn.ganti("kunang");
  await new Promise((r) => setTimeout(r, 1500));
  const jepret = (siap) => {
    const c = document.createElement("canvas"); c.width = asli.width; c.height = asli.height;
    a.t = waktu; siap(); a.bingkai = 0; S.bingkai(0); a.t = waktu; a.bingkai = 0; S.bingkai(0); c.getContext("2d").drawImage(asli, 0, 0); return c;
  };
  const semula = a.air.onBeforeRender, perbarui = a.perbarui.bind(a);
  const diam = jepret(() => {});
  // Kapal hanya terlihat di pantulan.
  a.air.onBeforeRender = function (...x) { kn.visible = true; semula.apply(this, x); kn.visible = false; };
  const air = jepret(() => { kn.visible = false; });
  // Tanpa pantulan dan tanpa buih: penanda letak kapal untuk air dipindah jauh.
  a.air.onBeforeRender = semula; const u = a.air.material.uniforms.uKunang.value; a.perbarui = (d) => { perbarui(d); u.elements[12] = 1e5; };
  const bersih = jepret(() => { kn.visible = false; });
  a.perbarui = perbarui; kn.visible = true; a.t = waktu; perbarui(0);

  // Potongan sekitar kapal: hanya bagian yang berbeda dari latar bersih, tepinya dihaluskan.
  const W = bersih.width, H = bersih.height, p = (c) => c.getContext("2d").getImageData(0, 0, W, H).data, B = p(bersih), D = p(diam), A = p(air); let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (Math.max(Math.abs(B[i] - D[i]), Math.abs(B[i + 1] - D[i + 1]), Math.abs(B[i + 2] - D[i + 2]), Math.abs(B[i + 1] - A[i + 1])) > 9) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }
  const T = 26; x0 = Math.max(0, x0 - T); y0 = Math.max(0, y0 - T); x1 = Math.min(W, x1 + T); y1 = Math.min(H, y1 + T); const w = x1 - x0, h = y1 - y0;
  const potong = (c) => {
    const k = document.createElement("canvas"); k.width = w; k.height = h; const g = k.getContext("2d"); g.drawImage(c, -x0, -y0); const d = g.getImageData(0, 0, w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const tepi = Math.min(x0 ? x : 99, x1 < W ? w - 1 - x : 99, y0 ? y : 99, y1 < H ? h - 1 - y : 99) / 20; d.data[(y * w + x) * 4 + 3] = 255 * Math.min(1, Math.max(0, tepi)); }
    g.putImageData(d, 0, 0); return k;
  };
  const kirim = async (nama, c, mutu) => { const b = await new Promise((r) => c.toBlob(r, "image/webp", mutu)); await fetch("http://localhost:5191/" + nama, { method: "POST", body: b }); return [nama, c.width, c.height, b.size]; };
  const jenis = W > H ? "lebar" : "tegak", k = a.kam; k.updateMatrixWorld(); kn.updateMatrixWorld(true);
  const f = (v) => v.toArray().filter((x) => typeof x === "number").map((x) => +x.toFixed(4)), v = kn.position.clone().project(k);
  return { jenis, berkas: [await kirim(`${jenis}-bersih.webp`, bersih, 0.86), await kirim(`${jenis}-diam.webp`, potong(diam), 0.88), await kirim(`${jenis}-air.webp`, potong(air), 0.84)], potongan: [x0 / W, y0 / H, w / W, h / H].map((x) => +(x * 100).toFixed(3)),
    kamera: { fov: k.fov, aspek: +k.aspect.toFixed(4), p: f(k.position), q: f(k.quaternion) }, kapal: { p: f(kn.position), r: f(kn.rotation), layar: [(v.x + 1) / 2, (1 - v.y) / 2].map((x) => +x.toFixed(4)) }, waktu };
}
