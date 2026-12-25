import { LOGO } from "./merek";
import "@fontsource/andika/400.css"; import "@fontsource/andika/700.css";
import "@fontsource/grandstander/700.css"; import "@fontsource/grandstander/800.css";
import "./style.css";
import * as THREE from "three";
import { Game } from "./game";
import { AdeganJudul } from "./judul";
import { aturHiasan } from "./armada";
import { INFO } from "./cerita-ekspedisi";
import { ekspedisiSelesai } from "./skor";
import { potretBenda, potretSemua } from "./potret";
import { LAYAR, ukurLayar } from "./layar";
import { selaraskan } from "./akun";
import { yakin } from "./papan";
import { Pipa } from "./pipa";
import { Stik } from "./stik";

const kanvas = document.getElementById("laut") as HTMLCanvasElement;

/** Layar tunggu selama 108 model dibuat. */
const ui = document.getElementById("ui")!;
ui.innerHTML = `<main class="judul muat">${LOGO}<p>Memanggil 108 penghuni laut...</p><div class="rel" role="progressbar" aria-label="Memuat"><i></i></div></main>`;

async function jalankan() {
  const r = new THREE.WebGLRenderer({ canvas: kanvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1;
  const batang = ui.querySelector<HTMLElement>(".muat i")!, potret = await potretSemua(r, (u) => (batang.style.transform = `scaleX(${u * 0.9})`)), fotoBenda = potretBenda(r);
  r.setClearColor(0x46c2c8, 1);
  const game = new Game(kanvas); game.ui.potret = potret; game.ui.fotoBenda = fotoBenda; ui.querySelector(".muat")!.remove(); const stik = new Stik(game.ui);

  const pipa = new Pipa(r);
  // Layar judul punya adegan sendiri yang digambar langsung ke layar supaya tajam, dibuang begitu permainan mulai.
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping;
  let adegan: AdeganJudul | null = new AdeganJudul(r); game.ui.fotoNenek = adegan.fotoNenek(r); game.ui.fotoKapal = adegan.fotoKapal(r);

  let rasio = Math.min(devicePixelRatio, 2);
  const ukur = () => {
    ukurLayar(); const { l, t } = LAYAR;
    if (adegan) { adegan.ukur(l / t, t * rasio); r.setPixelRatio(rasio); r.setSize(l, t, false); return; }
    game.kam.aspect = l / t; game.kam.fov = game.kam.aspect < 0.8 ? 72 : 58; game.kam.updateProjectionMatrix();
    r.setPixelRatio(rasio); r.setSize(l, t, false); pipa.ukur(l * rasio, t * rasio); game.tinggiPx = t * rasio;
    pipa.kuat = THREE.MathUtils.clamp(1.15 - rasio / THREE.MathUtils.clamp(devicePixelRatio, 1, 2) * 0.8, 0.3, 1);
  };
  ukur(); addEventListener("resize", ukur);

  // Mutu gambar berupa tangga: turun kalau berat, naik lagi kalau longgar.
  // Naik yang ternyata terlalu berat dibatalkan, dan jeda sebelum mencoba lagi makin panjang.
  // Turun yang tidak menolong (misalnya layar dibatasi 30 Hz) juga dibatalkan.
  // Puncaknya setajam layar aslinya (paling tinggi 2x). Tingkat 1 paling sedikit 75% dari itu di HP, atau sekitar sejuta piksel di layar besar.
  // Tingkat 0 tanpa pendar, hanya untuk perangkat yang benar-benar kewalahan.
  const asli = THREE.MathUtils.clamp(devicePixelRatio, 1, 2), dasar = THREE.MathUtils.clamp(Math.min(asli * 0.75, Math.sqrt(1e6 / (LAYAR.l * LAYAR.t))), 1, asli), TANGGA = [{ v: dasar * 0.8, p: false, halus: 2 }];
  for (let v = dasar; v < asli * 0.9; v *= 1.22) TANGGA.push({ v, p: true, halus: 2 });
  TANGGA.push({ v: asli, p: true, halus: 2 }, { v: asli, p: true, halus: 4 }); // setajam layar, lalu ditambah tepi yang lebih halus
  const puncak = () => TANGGA.length - 1;
  let lalu = performance.now(), jumlah = 0, hitung = 0, tingkat = 1, uji: "naik" | "turun" | "" = "", sebelum = 0, longgar = 0;
  let naikLagi = 0, jedaNaik = 45e3, turunLagi = 0, jedaTurun = 20e3;
  const setel = (v: number) => { rasio = v; ukur(); };
  const keTingkat = (n: number) => { tingkat = n; game.hemat = n === 0 || (n === 1 && LAYAR.sentuh); pipa.pendar = TANGGA[n].p; pipa.halus = TANGGA[n].halus; setel(TANGGA[n].v); };
  const nilai = (rata: number) => {
    if (adegan) { if (rata > 1 / 24 && rasio > 1) setel(Math.max(1, rasio * 0.8)); return; }
    const kini = performance.now(), hasil = uji; uji = "";
    if (hasil === "naik" && rata > (tingkat === 1 ? 1 / 32 : 1 / 46)) { keTingkat(tingkat - 1); naikLagi = kini + jedaNaik; jedaNaik = Math.min(jedaNaik * 2, 24e4); longgar = 0; return; }
    if (hasil === "turun" && rata > sebelum * 0.92) { keTingkat(tingkat + 1); turunLagi = kini + jedaTurun; jedaTurun = Math.min(jedaTurun * 2, 32e4); return; }
    // Dari tingkat darurat segera kembali begitu perangkatnya sanggup, supaya tidak lama tampil buram.
    if (tingkat === 0 && rata < 1 / 40 && kini > naikLagi) { longgar = 0; uji = "naik"; keTingkat(1); return; }
    if (rata > 1 / 42) { longgar = 0; if (tingkat > (rata > 1 / 28 ? 0 : 1) && kini > turunLagi) { sebelum = rata; uji = "turun"; naikLagi = Math.max(naikLagi, kini + 8e3); keTingkat(tingkat - 1); } return; }
    longgar = rata < 1 / 54 ? longgar + 1 : 0;
    if (longgar >= 3 && tingkat < puncak() && kini > naikLagi) { longgar = 0; uji = "naik"; keTingkat(tingkat + 1); }
  };
  const bingkai = (dt: number) => {
    stik.perbarui();
    if (adegan && game.mode === "judul") { if (adegan.kunang.jenis !== game.kapal.jenis) adegan.kunang.ganti(game.kapal.jenis); adegan.menyelam = game.sibuk; adegan.perbarui(dt); r.setRenderTarget(null); r.render(adegan.scene, adegan.kam); return; }
    if (adegan) { game.pasangKapal(adegan.lepasKapal()); adegan.buang(); adegan = null; r.shadowMap.enabled = false; r.toneMapping = THREE.NeutralToneMapping; pilihKetajaman(); }
    game.perbarui(dt); pipa.gambar(game.dunia.scene, game.kam);
  };
  r.setAnimationLoop((kini) => {
    const nyata = (kini - lalu) / 1000; lalu = kini; if (nyata <= 0) return;
    if (nyata < 0.25) { hitung++; jumlah += nyata; }
    if (hitung >= 120) { const rata = jumlah / hitung; hitung = jumlah = 0; nilai(rata); }
    bingkai(Math.min(nyata, 0.05));
  });
  // Ukur kecepatan GPU sebentar (layar sedang gelap), lalu pilih ketajaman awal permainan.
  const gl = r.getContext(), px = new Uint8Array(4), baca = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px), sekali = () => { game.perbarui(1 / 60); pipa.gambar(game.dunia.scene, game.kam); baca(); };
  function pilihKetajaman() {
    r.compile(game.dunia.scene, game.kam); keTingkat(1); jumlah = hitung = 0; sekali(); sekali(); const a = performance.now(); for (let i = 0; i < 3; i++) sekali();
    const b = performance.now(); for (let i = 0; i < 3; i++) { gl.clear(gl.COLOR_BUFFER_BIT); baca(); }
    // Dikurangi beban readPixels itu sendiri.
    const ms = (b - a - (performance.now() - b)) / 3; // Beban gambar naik kira-kira sebanding luas layarnya; sebagian tetap.
    const muat = TANGGA.filter((x) => (ms * (0.45 + 0.55 * (x.v / TANGGA[1].v) ** 2) * (0.7 + x.halus * 0.075)) / (0.7 + TANGGA[1].halus * 0.075) < 20).length - 1; keTingkat(Math.max(1, muat)); lalu = performance.now();
  }
  if (import.meta.env.DEV) Object.assign(window, { __selam: { game, bingkai, r, THREE, nilai, kunciMutu(n: number) { keTingkat(n); naikLagi = turunLagi = Infinity; uji = ""; }, tangga: TANGGA.map((x) => x.v), get mutu() { return [tingkat, rasio, TANGGA[tingkat].halus, pipa.pendar]; }, get adegan() { return adegan; } } });
  void selaraskan((disini, diakun) => yakin(game.ui, "Gabungkan jurnal?", `Di perangkat ini ada ${disini} halaman jurnal, dan di akunmu ada ${diakun} halaman. Kalau semuanya milikmu, gabungkan saja.`, "Ya, gabungkan", "Pakai yang di akun")).then((p) => { aturHiasan(p ? ekspedisiSelesai(p).map((id) => INFO[id].hadiah) : []); adegan?.kunang.hias(); return game.mulai(p); });
}

// Papan nama kapal digambar dengan huruf Grandstander, jadi tunggu hurufnya sebentar.
Promise.race([document.fonts.load("800 40px Grandstander"), new Promise((r) => setTimeout(r, 1500))]).catch(() => {}).then(jalankan).catch((e) => {
  console.error(e);
  document.getElementById("ui")!.innerHTML = `<main class="judul">${LOGO}<p>Game ini butuh WebGL, tapi browser ini tidak bisa menjalankannya. Coba perbarui browser atau buka di perangkat lain.</p></main>`;
});
