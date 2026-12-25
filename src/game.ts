// Aturan main: nyetir, memindai, misi, kemampuan, dan tingkah laku biota.
import * as THREE from "three";
import { BANGKAI, cariBangkai, type IdBangkai } from "./bangkai";
import { BIOTA, cariBiota, type IdBiota, type Zona } from "./biota";
import { ALUR, DIALOG, MISI, SALAH_POLA, SKILL, type IdSkill, type Tahap } from "./cerita";
import type { Cakrawala } from "./hd";
import { KAPAL, WAKTU, bahan } from "./bentuk";
import { DASAR, DASAR_PALUNG, Dunia, JEJAK, LANGKAN, RUMAH, tinggi } from "./dunia";
import { Ekspedisi } from "./ekspedisi";
import { Karam } from "./karam";
import { meter } from "./kedalaman";
import { LAYAR, titik } from "./layar";
import { LETAK, batasPindai, jarakBangkai, kataDalam, letak, wilayahDi, type IdWilayah } from "./letak-bangkai";
import { Nelayan } from "./nelayan";
import { busa, keliling, ombak, tembusAir } from "./permukaan";
import { Pagar } from "./pagar";
import { STIK } from "./stik";
import { HABITAT, TETANGGA, type Cara, type Rumah } from "./habitat";
import { Kapal, kapalDipakai, pakaiKapal, sifatKapal, type IdKapal } from "./armada";
import { SKALA_TITIK, Tubuh, buatStasiun, geoBiota, modelAnemon, modelJejak, modelKapalTua, modelPlastik, modelKarang, modelRangka, modelSpons } from "./model";
import { progresBaru, punyaSkill, simpan, sudahLewat, type Progres } from "./progres";
import { mulaiDariAwal } from "./akun";
import { aturKedalaman, bunyi, gantiSuara, mulaiSuara, pelankan, putarLagu } from "./suara";
import { jepitTepi, sisaTepi } from "./tepi";
import { UI } from "./ui";

const { sin, cos, PI, max, min, hypot, abs } = Math;
const lerp = THREE.MathUtils.lerp, clamp = THREE.MathUtils.clamp;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const sudut = (d: number) => { d %= 2 * PI; return d > PI ? d - 2 * PI : d < -PI ? d + 2 * PI : d; };

type Benda = "spons" | "karang" | "anemon" | "rangka" | "plastik" | "kapalTua" | "jejak";
/** nama: tulisan di lingkaran bidik untuk benda ekspedisi (jenis "eks"). */
export type Sasaran = { p: THREE.Vector3; jenis: IdBiota | Benda | "bangkai" | "eks"; nama?: string; jangkau: number; hewan?: Hewan; ke?: number; m?: THREE.Object3D; karam?: IdBangkai };
const LABEL: Record<Benda, string> = { spons: "Rumahnya di sini?", karang: "Rumahnya di sini?", anemon: "Rumahnya di sini?", rangka: "Amati jamuan", plastik: "Ambil plastik", kapalTua: "Periksa kapal tua", jejak: "Amati jejak" };
const TENANG = matchMedia("(prefers-reduced-motion: reduce)");
const bukanBiota = (j: Sasaran["jenis"]): j is Benda | "bangkai" | "eks" => j === "bangkai" || j === "eks" || j in LABEL;
/** Badannya tetap tegak, tidak ikut menukik. */
const TEGAK = new Set<IdBiota>(["dumbo", "kudalaut", "uburbulan", "mahkota", "atolla", "phantom", "sisir", "bloody", "guritakaca", "bigfin", "nautilus"]);
const MELOMPAT = new Set<IdBiota>(["terbang", "lumba"]);
interface Hewan { t: Tubuh; id: IdBiota; cara: Cara; rumah: THREE.Vector3; r: THREE.Vector3; cepat: number; p: number; ikut: THREE.Vector3; lari: THREE.Vector3; tarik: number; pos: THREE.Vector3; R: number; bawah: number; dasar: number; peran?: "hilang" | "keluarga" }
/** tempat: tujuannya sebuah lokasi, bukan sesuatu yang harus dipindai. */
export interface Tuju { p: THREE.Vector3; nama: string; henti: number; id?: IdBiota; karam?: IdBangkai; tempat?: number }

export class Game {
  readonly dunia = new Dunia();
  readonly kam = new THREE.PerspectiveCamera(58, 1, 0.1, 1200);
  readonly ui: UI; progres: Progres = progresBaru();
  readonly kapal = new Kapal(false, kapalDipakai().id); private sifat = sifatKapal();
  readonly pos = V(-30, -6, 0); readonly vel = V(0, 0, 0); yaw = -PI / 2; private belok = 0; private pitch = 0;
  oksigen = 100; lampu: "putih" | "merah" | "mati" = "putih"; mode: "judul" | "main" | "akhir" = "judul";
  /** Tinggi gambar dalam piksel, diisi dari main.ts. */
  tinggiPx = 800;
  readonly hewan: Hewan[] = [];
  readonly karam = new Karam(this.dunia); readonly bangkai: Sasaran[] = LETAK.map((l) => ({ p: V(l.x, l.y + 5, l.z), jenis: "bangkai", jangkau: 15 + l.L * 0.6, karam: l.id })); private buruKaram: IdBangkai | null = null; private wilayah: IdWilayah | null = null;
  private nelayan = new Nelayan(this.dunia); private pagar = new Pagar(this.dunia.scene); private awas: { jenis: "dekat" | "tepi" | "dalam"; sisa: number } | null = null;
  /** Mutu gambar sedang diturunkan supaya lancar. Diisi dari main.ts. */
  hemat = false;
  readonly spot: Sasaran[] = []; readonly rangka = V(115, 0, -20);
  private tombol = new Set<string>(); private pindaiAktif = false; private isiPindai = 0; dipindai: Sasaran | null = null; private lepasT = 0; sibuk = false;
  private penunjuk: { id: number; x: number; y: number; t: number; px: number; py: number; geser: boolean } | null = null;
  private senter = new THREE.SpotLight(0xfff2cf, 0, 75, 0.5, 0.7, 0.7); private dekat = new THREE.PointLight(0xffdca0, 12, 16, 1.6); private berkas: THREE.Mesh;
  readonly stasiun = [V(8, -82, -16), V(74, -204, 22), V(90, -307, 4), V(166, -120, -6), V(194, -306, 6), V(260, -392, -16)]; private kapalNenek: Cakrawala | null = null;
  private gelembung: { s: THREE.Sprite; h: number }[] = []; private zona: Zona | null = null; private pernah = new Set<string>(); private akhirT = 0;
  private naikKam = 0; private fokus = 0; private kunci = 0; private lurus = 0; private sonarT = -9; private gema: THREE.Mesh; private gemaKe: { p: THREE.Vector3; nama: string }[] = [];
  private turboT = -99; private umpanT = -99; private umpanKe: Hewan[] = []; antar = false; private buru: IdBiota | null = null; private incar: IdBiota | null = null; private lamaTahap = 0; private bingkai = 0;
  /** Adegan ekspedisi: kamera lepas dari kapal, dan kendali berhenti sebentar. */
  bioskop: { dari: THREE.Vector3; lihat: THREE.Vector3 } | null = null; readonly eks: Ekspedisi;
  private lihat = V(0, 0, 0); private lagu: Zona = "terang"; private besar: THREE.Object3D[] = [];

  constructor(private kanvas: HTMLCanvasElement) {
    this.ui = new UI({
      pindai: () => this.mulaiPindai(), lampu: () => this.gantiLampu(), sonar: () => this.sonar(), turbo: () => this.turbo(), umpan: () => this.umpan(), antar: () => this.gantiAntar(),
      jurnal: () => this.bukaJurnal(), kemampuan: () => void this.ui.kemampuan(SKILL.filter((k) => this.punya(k.id)).map((k) => k.id)), suara: gantiSuara, kapal: () => void this.pilihKapal(), ekspedisi: () => void this.bukaEkspedisi(),
    });
    const s = this.dunia.scene;
    s.add(this.kapal, this.kam);
    this.senter.position.copy(this.kapal.moncong); this.senter.target.position.set(0, -6.5, 30); this.dekat.position.set(0, 2.2, 1);
    this.kapal.add(this.senter, this.senter.target, this.dekat);
    const g = new THREE.ConeGeometry(12, 27, 40, 1, true).translate(0, -13.5, 0).rotateX(-PI / 2);
    this.berkas = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uW: { value: new THREE.Color(0xfff0c8) }, uK: { value: 0 } },
      vertexShader: "varying float z; varying vec3 n, e; void main(){ z = position.z / 27.; vec4 m = modelViewMatrix*vec4(position,1.); n = normalize(normalMatrix*normal); e = normalize(-m.xyz); gl_Position = projectionMatrix*m; }",
      fragmentShader: "uniform vec3 uW; uniform float uK; varying float z; varying vec3 n, e; void main(){ gl_FragColor = vec4(uW * pow(max(1.-z, 0.), 2.) * pow(abs(dot(normalize(n), normalize(e))), 1.6) * uK, 1.); }",
    }));
    this.berkas.position.copy(this.kapal.moncong); this.berkas.rotation.x = 0.2; this.kapal.add(this.berkas);

    this.gema = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uK: { value: 0 } },
      vertexShader: "varying vec3 n, e; void main(){ vec4 m = modelViewMatrix*vec4(position,1.); n = normalize(normalMatrix*normal); e = normalize(-m.xyz); gl_Position = projectionMatrix*m; }",
      fragmentShader: "uniform float uK; varying vec3 n, e; void main(){ gl_FragColor = vec4(vec3(.3,1.,.85) * pow(max(1.-abs(dot(normalize(n), normalize(e))), 0.), 5.) * uK, 1.); }",
    })); this.gema.visible = false; s.add(this.gema);
    this.stasiun.forEach((p) => { const m = buatStasiun(); m.position.copy(p); s.add(m); this.besar.push(m); });
    this.benda(); this.isiHewan(); this.kendali();
    for (let i = 0; i < 36; i++) {
      const b = new THREE.Sprite(new THREE.SpriteMaterial({ map: teksturGelembung(), transparent: true, depthWrite: false, opacity: 0 })); this.gelembung.push({ s: b, h: 0 }); s.add(b);
    }
    this.eks = new Ekspedisi(this);
  }

  punya(id: IdSkill) { return punyaSkill(this.progres, id); }
  private get tahap() { return this.progres.tahap; }
  /** Sudah sampai atau melewati tahap t. */
  private sampai(t: Tahap) { return this.tahap === t || sudahLewat(this.progres, t); }
  kenal(id: IdBiota) { return this.progres.ditemukan.includes(id); }
  private kenalKaram(id: IdBangkai) { return this.progres.bangkai.includes(id); }

  private benda() {
    const taruh = (geo: THREE.BufferGeometry, x: number, z: number, skala: number, jenis: Benda, goyang = 0, tengah = 1.4) => {
      const m = new THREE.Mesh(geo, bahan({ goyang, teduh: 0.7 })), y = tinggi(x, z); m.position.set(x, y - 0.2, z); m.scale.setScalar(skala); this.dunia.scene.add(m); this.besar.push(m); this.dunia.bayangi(x, z, 1.5 * skala, 0.4 * skala);
      this.spot.push({ p: V(x, y + tengah * skala, z), jenis, jangkau: 15 }); return m;
    };
    taruh(modelSpons(), ...RUMAH.spons, 1.7, "spons"); taruh(modelKarang(), ...RUMAH.karang, 1.9, "karang"); taruh(modelAnemon(), ...RUMAH.anemon, 1.9, "anemon", 0.07);
    const r = taruh(modelRangka(), this.rangka.x, this.rangka.z, 1.5, "rangka", 0, 1.6); r.rotation.y = 0.7; this.rangka.y = r.position.y + 2;
    this.spot[3].jangkau = 26;
    const tua = taruh(modelKapalTua(), LANGKAN.x, LANGKAN.z, 1.25, "kapalTua", 0, 2); tua.rotation.set(0.12, 2.1, 0.22); this.spot[4].jangkau = 20;
    JEJAK.forEach(([x, z], i) => { const m = taruh(modelJejak(i), x, z, 1.5, "jejak", 0, 0.8); m.rotation.y = i * 1.9; this.spot.at(-1)!.ke = i; });
    const geo = modelPlastik();
    [[-48, -14, 22], [-70, -11, 48], [-96, -16, 12], [-88, -13, -34], [-60, -18, -30]].forEach(([x, y, z], i) => {
      const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.62, side: THREE.DoubleSide, depthWrite: false })); m.position.set(x, y, z); m.visible = false; this.dunia.scene.add(m);
      this.spot.push({ p: m.position, jenis: "plastik", jangkau: 17, ke: i, m });
    });
  }

  private tambah(id: IdBiota, cara: Cara, rumah: THREE.Vector3, r: THREE.Vector3, cepat: number, skala = 1, peran?: Hewan["peran"]) {
    const t = new Tubuh(id); t.scale.setScalar(skala); this.dunia.scene.add(t); const g = geoBiota(id); if (!g.boundingBox) g.computeBoundingBox();
    const h: Hewan = { t, id, cara, rumah, r, cepat, p: Math.random() * 6.28, ikut: V(0, 0, 0), lari: V(0, 0, 0), tarik: 0, pos: rumah.clone(), R: t.jari * skala, bawah: -g.boundingBox!.min.y * skala, dasar: -999, peran }; this.hewan.push(h); return h;
  }

  private isiHewan() {
    const a = this.spot[2].p;
    this.tambah("badut", "renang", V(-64, tinggi(-64, 60) + 4, 60), V(2.2, 0.6, 2.2), 0.9, 1.15, "hilang");
    this.tambah("badut", "renang", a.clone().add(V(0, 1.6, 0)), V(3.2, 0.7, 3), 0.8, 1.3, "keluarga"); this.tambah("badut", "renang", a.clone().add(V(0, 0.9, 0)), V(2.6, 0.6, 3.4), -0.7, 0.95, "keluarga");
    this.tambah("paus", "renang", V(90, -150, 0), V(40, 52, 38), 0.11, 0.85).p = 0.3;
    for (const [id, h] of [...(Object.entries(HABITAT) as [IdBiota, Rumah][]), ...TETANGGA]) for (let i = 0; i < h.n; i++) {
      const w = i * 2.4, u = Math.sqrt((i + 0.3) / h.n), k = h.skala * (i ? 0.82 + ((i * 7) % 5) * 0.06 : 1);
      if (h.cara === "diam") {
        const x = h.x + cos(w) * h.r * u * (i ? 1 : 0), z = h.z + sin(w) * h.r * u * (i ? 1 : 0), m = this.tambah(id, "diam", V(x, 0, z), V(0, 0, 0), 0, k); m.pos.y = m.rumah.y = tinggi(x, z) + m.bawah - 0.12 * k; m.t.rotation.y = w; continue;
      }
      const m = this.tambah(id, h.cara, V(h.x, h.y, h.z), V(h.r, h.naik, h.r * 0.9), h.cepat * (h.n > 3 ? 1 : 1 - i * 0.12), k);
      // Banyak ekor: berombongan dengan jarak tetap. Sedikit: menyebar di jalurnya.
      if (h.n > 3) { m.p = 0; const j = (m.R * 1.7 + 0.5) * Math.cbrt(h.n) * 0.85; m.ikut.set(cos(w) * u * j, h.cara === "renang" ? (((i * 5) % h.n) / h.n - 0.5) * j * 1.1 : 0, sin(w) * u * j); } else m.p = (i / h.n) * 6.28 + 0.4;
    }
  }

  private kendali() {
    const pakai = new Set(["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "KeyE", "Space", "KeyC"]);
    addEventListener("keydown", (e) => {
      if (this.mode !== "main" || this.ui.terbuka || this.sibuk || this.bioskop || e.ctrlKey || e.metaKey || e.altKey) return;
      if (pakai.has(e.code)) { e.preventDefault(); this.tombol.add(e.code); }
      if (e.repeat) return;
      const aksi: Record<string, () => void> = { KeyE: () => this.mulaiPindai(), KeyQ: () => this.gantiLampu(), KeyR: () => this.sonar(), KeyF: () => this.umpan(), KeyG: () => this.gantiAntar(), ShiftLeft: () => this.turbo(), ShiftRight: () => this.turbo(), KeyJ: () => this.bukaJurnal(), KeyK: () => void this.pilihKapal(), KeyX: () => void this.bukaEkspedisi() };
      aksi[e.code]?.();
    });
    addEventListener("keyup", (e) => this.tombol.delete(e.code));
    addEventListener("blur", () => { this.tombol.clear(); this.penunjuk = null; });
    const k = this.kanvas, letak = (e: PointerEvent) => { const p = titik(e); return { x: (p.x / LAYAR.l) * 2 - 1, y: (p.y / LAYAR.t) * 2 - 1 }; };
    k.addEventListener("pointerdown", (e) => { if (this.penunjuk) return; try { k.setPointerCapture(e.pointerId); } catch { /* penunjuk sudah lepas */ } this.penunjuk = { id: e.pointerId, ...letak(e), t: performance.now(), px: e.clientX, py: e.clientY, geser: false }; });
    k.addEventListener("pointermove", (e) => { const p = this.penunjuk; if (p?.id === e.pointerId) { Object.assign(p, letak(e)); if (hypot(e.clientX - p.px, e.clientY - p.py) > 14) p.geser = true; } });
    k.addEventListener("pointerup", (e) => {
      const p = this.penunjuk; if (p?.id !== e.pointerId) return; this.penunjuk = null;
      // Ketukan singkat tepat di hewannya sama dengan tombol Pindai.
      // Benda ekspedisi boleh diketuk langsung, walau lingkarannya sedang di benda lain (misalnya memilih satu dari empat batu).
      const E = this.eks.kini; if (E && !E.aksi && !p.geser && performance.now() - p.t < 350 && this.mode === "main" && !this.ui.terbuka && !this.sibuk && !this.bioskop) { const j = titik(e), dekat = E.spot.filter((s) => s.p.distanceTo(this.pos) < s.jangkau).map((s) => { const l = this.layar(s.p); return { s, d: hypot(l.x - j.x, l.y - j.y) }; }).sort((a, b) => a.d - b.d)[0]; if (dekat && dekat.d < 80 && dekat.s.p !== this.dipindai?.p) { this.dipindai = dekat.s; this.isiPindai = 0; this.pindaiAktif = true; return; } }
      const kena = this.eks.kini?.bidik?.p ?? this.dipindai?.p; if (!p.geser && performance.now() - p.t < 350 && kena) { const l = this.layar(kena), j = titik(e); if (hypot(l.x - j.x, l.y - j.y) < 95) this.mulaiPindai(); }
    });
    k.addEventListener("pointercancel", (e) => { if (this.penunjuk?.id === e.pointerId) this.penunjuk = null; });
  }

  pasangKapal(k: Cakrawala) { this.kapalNenek = k; k.position.set(-26, 0, -15); k.rotation.set(0, 0.75, 0); this.dunia.scene.add(k);
    // Digambar setelah permukaan air, dan bagian di atas air tampak menembus ombak.
    k.traverse((o) => { const m = o as THREE.Mesh; if (!m.material) return; for (const b of Array.isArray(m.material) ? m.material : [m.material]) { o.renderOrder = max(o.renderOrder, b.transparent && !b.userData.tembusAir ? 3 : 2); tembusAir(b); } });
    k.add(busa([keliling(-8.1, 7.6, (z) => k.lebar(z) * 0.72)], 1.2));
  }

  /** Kapal boleh diganti kapan saja, di layar judul maupun saat menyelam. */
  private async pilihKapal() {
    if (this.sibuk) return; const lama = this.kapal.jenis; this.tombol.clear(); this.penunjuk = null;
    const id = await this.ui.pilihKapal(lama); if (id === lama) return;
    this.pakai(id); if (this.mode === "judul") return;
    bunyi.temu(); this.dandani(); this.tampilMisi(); const k = kapalDipakai(); this.ui.pesan(`Sekarang kamu naik ${k.nama}. ${k.lebih}!`);
  }
  private pakai(id: IdKapal) { pakaiKapal(id); this.sifat = sifatKapal(); this.kapal.ganti(id); }

  // ---------- ekspedisi ----------
  private async bukaEkspedisi() { if (this.mode !== "main" || this.sibuk || this.bioskop) return; this.tombol.clear(); this.penunjuk = null; await this.eks.pilih(); }
  mulaiEkspedisi() { this.buru = this.incar = null; this.buruKaram = null; this.antar = false; this.gemaKe = []; this.pindaiAktif = false; }
  selesaiEkspedisi() { this.antar = false; this.lamaTahap = 0; if (this.mode === "main") this.tampilMisi(); }
  /** Catat satu biota: halaman baru, kartunya, dan kemampuan yang didapat dari jumlah halaman. */
  async catatBiota(j: IdBiota, bukaLagi = false) {
    const baru = !this.kenal(j); if (!baru && !bukaLagi) return false;
    if (baru) { this.progres.ditemukan.push(j); simpan(this.progres); bunyi.temu(); if (this.buru === j) this.buru = null; this.tampilMisi(); } else bunyi.klik();
    await this.ui.kartu(j, baru, this.progres.ditemukan.length);
    if (baru) for (const k of SKILL) if (k.halaman === this.progres.ditemukan.length) { this.dandani(); bunyi.misi(); await this.ui.skillBaru(k); } return baru;
  }
  async catatBangkai(id: IdBangkai) {
    const baru = !this.kenalKaram(id); if (this.buruKaram === id) this.buruKaram = null;
    if (baru) { this.progres.bangkai.push(id); simpan(this.progres); bunyi.temu(); this.tampilMisi(); } else bunyi.klik(); await this.ui.kartuBangkai(id, baru, this.progres.bangkai.length);
    if (baru && this.progres.bangkai.length === BANGKAI.length) { bunyi.misi(); this.ui.pesan("Semua 36 bangkai sudah kamu kenal. Kamu penjaga sejarah laut Indonesia!", 9000); }
  }

  // ---------- alur cerita ----------
  async mulai(lama: Progres | null) {
    const pilih = await this.ui.judul(!!lama && (lama.tahap !== "cariBadut" || lama.ditemukan.length > 0 || lama.bangkai.length > 0), (lama?.ditemukan.length ?? 0) + (lama?.bangkai.length ?? 0), () => void this.pilihKapal());
    mulaiSuara(); bunyi.klik(); this.sibuk = true; await this.ui.gelapkan(true);
    this.progres = pilih === "lanjut" && lama ? lama : progresBaru(); if (pilih === "baru") mulaiDariAwal(this.progres);
    if (this.tahap === "jamuan") { this.progres.tahap = "jejak"; this.progres.langkah = 3; } simpan(this.progres); this.eks.hias();
    this.taruhDiPangkalan(); this.kam.position.copy(this.pos).add(this.pos.y > -20 && this.pos.x < 0 ? V(13, 4, 0) : V(0, 4, -13)); this.lihat.copy(this.pos);
    if (["polaLentera", "polaKapak", "polaVampir"].includes(this.tahap)) this.lampu = "mati";
    this.mode = "main"; this.ui.tampilHud(true); this.ui.lampu(this.lampu); this.dandani(); this.tampilMisi();
    await new Promise((r) => setTimeout(r, 60)); await this.ui.gelapkan(false); this.sibuk = false;
    if (pilih === "baru") { await this.ui.dialog(DIALOG.pembuka); await this.ui.cara(true); this.eks.tombol(); } else if (!(await this.eks.lanjutkan())) await this.cekMisi();
  }

  /** Titik mulai saat permainan dibuka lagi, dekat dengan misinya. */
  private taruhDiPangkalan(terdekat = false) {
    const s = this.stasiun, l = this.progres.langkah; this.vel.set(0, 0, 0); this.oksigen = 100; this.antar = false; this.yaw = 0;
    const di = (p: THREE.Vector3) => this.pos.copy(p).add(V(12, 0, 4));
    if (terdekat) {
      const bisa = s.filter((p) => p.y > this.batas()).sort((a, b) => a.distanceTo(this.pos) - b.distanceTo(this.pos))[0];
      if (bisa && bisa.distanceTo(this.pos) < -this.pos.y + 40) { di(bisa); return; }
      this.pos.y = -5; return;
    }
    const T = this.tahap;
    if (T === "palung") di(s[5]); else if (T === "cerobong") di(s[4]); else if (T === "jejak") di(s[l > 0 ? 2 : 1]);
    else if (["kapalTua", "lampuPancing", "mataRaksasa"].includes(T)) di(s[1]); else if (this.sampai("polaLentera") && T !== "tamat") di(s[0]);
    else if (["lumba", "balap", "raksasa", "keSenja"].includes(T)) this.pos.set(4, -7, 0);
    else { this.pos.set(-30, -6, 0); this.yaw = -PI / 2; }
  }

  tampilMisi() {
    const e = this.eks?.kini; if (e) { const j = this.eks.judul; this.ui.misi(j.bab, j.judul, e.tugas, e.isi, e.dari); return; }
    const l = this.progres.langkah, T = this.tahap, m = MISI[T]; let isi = 0, dari = 0, tugas = m.tugas;
    if (T === "plastik") { isi = this.jumlahPlastik(); dari = 5; }
    else if (T === "jejak" && l > 0) { isi = l; dari = 3; tugas = l < 3 ? "Ikuti panah ke jejak berikutnya." : "Cari rangka paus, lalu amati."; }
    else if (T === "tamat") { isi = this.progres.ditemukan.length + this.progres.bangkai.length; dari = BIOTA.length + BANGKAI.length; if (isi === dari) tugas = "Jurnal lengkap! Kunjungi lagi teman-temanmu di laut."; else if (this.progres.ditemukan.length === BIOTA.length) tugas = "Semua biota sudah dikenal. Sekarang temukan bangkai kapal dan pesawat bersejarah."; }
    else if (m.pindai) { dari = m.butuh ?? m.pindai.length; isi = min(dari, m.pindai.filter((x) => this.kenal(x)).length); }
    this.ui.misi(m.bab, m.judul, tugas, isi, dari);
  }
  /** langkah menyimpan plastik yang sudah diambil sebagai bit. */
  private jumlahPlastik() { return [0, 1, 2, 3, 4].filter((i) => this.progres.langkah & (1 << i)).length; }

  private ke(t: Tahap) { this.progres.tahap = t; this.progres.langkah = 0; this.gemaKe = []; this.sonarT = -9; this.incar = this.buru = null; this.buruKaram = null; this.antar = false; this.lamaTahap = 0; simpan(this.progres); this.dandani(); this.tampilMisi(); }
  /** Tutup tahap sekarang: dialog, kemampuan baru, lalu pembuka tahap berikutnya. */
  private async lanjut(dialog: string[]) {
    const dari = this.tahap; this.ke(ALUR[ALUR.indexOf(dari) + 1]); bunyi.misi(); await this.ui.dialog(dialog);
    for (const k of SKILL) if (k.tahap === dari) await this.ui.skillBaru(k);
    if (dari === "antarBadut") await this.eks.undang();
    if (this.tahap === "plastik") await this.ui.dialog(DIALOG.plastikMulai);
    if (this.tahap === "tamat") await this.ui.tamat(this.progres.ditemukan.length, this.progres.bangkai.length);
  }
  /** Misi mencatat biota bisa selesai kapan saja, termasuk kalau semuanya sudah pernah ditemukan. */
  async cekMisi() {
    for (;;) {
      if (this.eks.kini) return; // ceritanya menunggu sampai ekspedisi selesai
      const m = MISI[this.tahap]; if (!m.pindai || m.pindai.filter((x) => this.kenal(x)).length < (m.butuh ?? m.pindai.length)) return;
      if (this.tahap === "palung") await this.lanjut([...m.selesai!, ...DIALOG.tamat]); else await this.lanjut(m.selesai!);
    }
  }
  private dandani() {
    this.ui.alat({ sonar: this.punya("sonar"), lampu: this.punya("merah") || this.lampu === "mati", turbo: this.punya("turbo"), umpan: this.punya("umpan") });
    if (this.punya("emas")) this.kapal.emaskan();
  }
  private sekali(k: string, teks: string) { if (!this.pernah.has(k)) { this.pernah.add(k); this.ui.pesan(teks, 7500); } }

  // ---------- kemampuan ----------
  private bukaJurnal() {
    if (this.mode === "main") void this.ui.jurnal(this.progres, { x: this.pos.x, z: this.pos.z, yaw: this.yaw }, (id) => {
      const h = this.terdekat(id); if (!h) return;
      if (h.rumah.y < this.batas() - 6 && h.cara === "renang" || h.pos.y < this.batas() - 14) { this.ui.pesan("Tempat tinggalnya terlalu dalam untuk Kunang sekarang. Lanjutkan misinya dulu, ya."); return; }
      this.buru = id; this.buruKaram = null; this.ui.pesan("Panah sekarang menunjuk ke sana. Tekan Antar aku kalau mau disetirkan.");
    }, (id) => {
      if (letak(id).y < this.batas() - 4) { this.ui.pesan(`Bangkai ini ada di kedalaman ${kataDalam(id)}, terlalu dalam untuk Kunang sekarang. Lanjutkan misinya dulu, ya.`); return; }
      this.buruKaram = id; this.buru = null; this.ui.pesan("Panah sekarang menunjuk ke sana. Tekan Antar aku kalau mau disetirkan.");
    });
  }
  sonar() {
    const t = WAKTU.value; if (this.mode !== "main") return;
    if (!this.punya("sonar")) { this.ui.pesan("Kunang belum punya sonar. Kemampuan ini dipelajari dari lumba-lumba."); return; }
    if (t - this.sonarT < 3) return; this.sonarT = t; bunyi.sonar(); this.gema.position.copy(this.pos);
    const c: { p: THREE.Vector3; nama: string }[] = [], sudah = new Set<IdBiota>();
    for (const h of [...this.hewan].sort((a, b) => a.pos.distanceTo(this.pos) - b.pos.distanceTo(this.pos))) if (!this.kenal(h.id) && !sudah.has(h.id) && h.pos.y > this.batas() - 12) { sudah.add(h.id); c.push({ p: h.pos, nama: "Belum dikenal" }); }
    // Bangkai memantulkan bunyi lebih kuat, jadi terdengar dari jauh.
    for (const b of this.bangkai) if (!this.kenalKaram(b.karam!) && b.p.y > this.batas() - 4) c.push({ p: b.p, nama: ["Benda besar", kataDalam(b.karam!)].filter(Boolean).join(" di ") }); c.sort((a, b) => a.p.distanceTo(this.pos) - b.p.distanceTo(this.pos));
    if (!c.length) { this.gemaKe = []; this.ui.pesan("Sonar sunyi. Semua yang bisa dijangkau Kunang sudah kamu kenal."); return; }
    const besar = c.find((x) => x.nama.startsWith("Benda besar")); this.gemaKe = c.slice(0, this.punya("telinga") ? 3 : 1); if (besar && !this.gemaKe.includes(besar)) this.gemaKe.push(besar);
  }
  private turbo() { const u = WAKTU.value - this.turboT; if (this.mode !== "main" || !this.punya("turbo") || u < 6) return; this.turboT = WAKTU.value; bunyi.turbo(); }
  private umpan() {
    if (this.mode !== "main" || !this.punya("umpan") || WAKTU.value - this.umpanT < 14) return;
    const c = this.hewan.filter((h) => h.cara === "renang" && !h.peran && h.pos.distanceTo(this.pos) < 75).sort((a, b) => (this.kenal(a.id) ? 60 : 0) + a.pos.distanceTo(this.pos) - (this.kenal(b.id) ? 60 : 0) - b.pos.distanceTo(this.pos)), id = new Set<IdBiota>();
    this.umpanKe = c.filter((h) => !id.has(h.id) && !!id.add(h.id)).slice(0, 4); this.umpanT = WAKTU.value; bunyi.umpan();
    this.ui.pesan(this.umpanKe.length ? "Cahaya kecil menyala. Tunggu sebentar, ada yang penasaran!" : "Belum ada yang dekat. Coba di tempat lain.");
  }
  private gantiAntar() {
    if (this.mode !== "main") return; if (this.antar) { this.antar = false; return; }
    if (!this.tujuan()) { this.ui.pesan("Belum ada tujuan. Pilih satu halaman di jurnal."); return; } this.antar = true; bunyi.lampu();
  }
  private gantiLampu() {
    if (this.mode !== "main") return;
    if (this.lampu === "mati") { this.ui.pesan("Lampunya masih rusak. Cari cahaya dari makhluk di sekitarmu."); return; }
    if (!this.punya("merah")) { this.ui.pesan("Kunang baru punya lampu putih."); return; }
    this.lampu = this.lampu === "putih" ? "merah" : "putih"; bunyi.lampu(); this.ui.lampu(this.lampu);
  }
  private mulaiPindai() { if (this.mode !== "main" || this.ui.terbuka || this.sibuk || this.bioskop) return; if (this.eks.tekan()) return; if (this.dipindai) { this.pindaiAktif = true; this.antar = false; } else this.sekali("kosong", "Dekati hewannya dulu sampai muncul lingkaran, lalu tekan Pindai."); }

  private async selesaiPindai(s: Sasaran) {
    this.sibuk = true;
    try { await this.prosesPindai(s); } finally { this.sibuk = false; this.pindaiAktif = false; this.tombol.clear(); this.penunjuk = null; }
  }
  private async prosesPindai(s: Sasaran) {
    const T = this.tahap, j = s.jenis, E = this.eks.kini;
    if (j === "eks") { bunyi.ambil(); E?.terpindai(s); return; }
    if (j === "rangka") { if (T === "jejak" && this.progres.langkah >= 3) await this.jamuan(); return; }
    if (j === "plastik") {
      if (T !== "plastik") return; this.progres.langkah |= 1 << s.ke!; simpan(this.progres); bunyi.ambil(); this.tampilMisi(); const n = this.jumlahPlastik();
      if (n < 5) { this.ui.pesan(n === 1 ? "Dapat satu! Dari jauh memang mirip ubur-ubur, ya." : `Tinggal ${5 - n} kantong lagi.`); return; }
      await this.lanjut(DIALOG.plastikBeres); await this.cekMisi(); return;
    }
    if (j === "bangkai") {
      await this.catatBangkai(s.karam!); E?.bangkai(s.karam!); return;
    }
    if (j === "kapalTua") { if (T !== "kapalTua") return; bunyi.lampu(); await this.ui.dialog(DIALOG.rekaman, "Rekaman kapal Senja"); await this.lanjut(DIALOG.kapalTua); await this.cekMisi(); return; }
    if (j === "jejak") { if (T !== "jejak" || s.ke !== this.progres.langkah) return; bunyi.temu(); await this.ui.dialog(DIALOG.jejak[s.ke!]); this.progres.langkah++; simpan(this.progres); this.tampilMisi(); return; }
    if (j === "spons" || j === "karang" || j === "anemon") {
      if (T !== "antarBadut") return;
      if (j !== "anemon") { bunyi.salah(); this.ui.pesan(j === "spons" ? "Spons ini tidak punya tentakel. Ikan badut tidak akan aman di sini. Coba yang lain, ya." : "Karang ini keras dan tentakelnya kecil sekali. Cari yang tentakelnya panjang."); return; }
      await this.lanjut(DIALOG.misi1); await this.cekMisi(); return;
    }
    await this.catatBiota(j, E?.cari !== j); if (E) { E.biota(j); return; } // saksi yang sudah dikenal langsung bicara, tanpa kartunya dibuka lagi

    const pola = ({ polaLentera: "lentera", polaKapak: "kapak", polaVampir: "vampir" } as Partial<Record<Tahap, IdBiota>>)[T];
    if (T === "cariBadut" && j === "badut") {
      if (s.hewan?.peran === "hilang") await this.lanjut(DIALOG.badutKetemu); else this.ui.pesan("Ini keluarganya! Yang tersesat masih menunggu di tempat lain. Ikuti panah, ya."); return;
    }
    if (pola) {
      if (j !== pola) { if (SALAH_POLA[j]) this.ui.pesan(SALAH_POLA[j]!, 6500); return; }
      if (j === "vampir") { this.lampu = "putih"; this.ui.lampu("putih"); }
      await this.lanjut(j === "lentera" ? DIALOG.polaKapak : j === "kapak" ? DIALOG.polaVampir : DIALOG.misi2);
    }
    await this.cekMisi();
  }

  private async jamuan() {
    this.ke("jamuan"); await this.ui.dialog(DIALOG.jamuanKetemu); await this.ui.rantai(); bunyi.misi();
    this.mode = "akhir"; this.akhirT = 0; this.ui.tampilHud(false); setTimeout(bunyi.paus, 1200);
    await new Promise<void>((r) => { const cek = () => (this.akhirT > 11 ? r() : void setTimeout(cek, 100)); cek(); });
    this.mode = "main"; this.oksigen = 100; this.ui.tampilHud(true); await this.lanjut(DIALOG.jamuanBeres); await this.cekMisi();
  }

  private async tarikNaik() {
    this.sibuk = true; await this.ui.gelapkan(true); this.taruhDiPangkalan(true); this.umpanT = -99; for (const h of this.hewan) h.tarik = 0; this.kam.position.copy(this.pos).add(V(0, 4, -13)); await this.ui.gelapkan(false); this.sibuk = false;
    this.ui.pesan("Oksigen habis, jadi Kunang diantar ke tempat isi oksigen. Jurnalmu tetap aman.");
  }

  // ---------- tiap bingkai ----------
  perbarui(dt: number) {
    WAKTU.value += dt; this.bingkai++; const t = WAKTU.value, y = this.pos.y;
    const bebas = this.mode === "main" && !this.ui.terbuka && !this.sibuk && !this.bioskop; if (bebas) this.lamaTahap += dt;
    this.setir(dt, bebas); this.gerakHewan(dt, t); this.pagar.perbarui(this.pos, this.mode === "main"); if (this.awas && (!bebas || (this.awas.sisa -= dt) <= 0)) { this.awas = null; this.ui.awas(null); }
    if (this.mode === "main") { this.eks.perbarui(dt, bebas); this.periksa(dt, this.mode === "main" && !this.ui.terbuka && !this.sibuk && !this.bioskop); this.kamera(dt); } else if (this.mode === "akhir") this.kameraAkhir(dt);
    this.cahaya(t); this.buih(dt); aturKedalaman(meter(y));
    if (this.mode !== "judul") { const l = this.lagu, g = 5; // selisih kecil supaya lagu tidak bolak-balik di perbatasan zona
      this.lagu = y > -90 + (l === "senja" ? g : l === "terang" ? -g : 0) ? "terang" : y > -210 + (l === "gelap" ? g : -g) ? "senja" : "gelap"; putarLagu(this.eks.kini?.tegang ? "tegang" : this.lagu); pelankan(this.ui.terbuka > 0 || this.mode === "akhir"); }
    const kn = this.kapalNenek; if (kn) { kn.visible = y > -60 && kn.position.distanceTo(this.kam.position) < 85; if (kn.visible) { kn.position.y = ombak(kn.position.x, kn.position.z, t); kn.rotation.z = sin(t * 0.7) * 0.03; kn.gerakkan(t); } }
    this.nelayan.perbarui(this.kam.position); if (bebas && !this.eks.kini && this.bingkai % 20 === 0 && this.nelayan.dekat(this.pos) < 24) this.sekali("nelayan", "Ada nelayan memancing di atas! Ikannya diambil satu per satu, jadi karang tidak rusak.");
    this.karam.perbarui(this.kam.position, this.pos, this.hemat); for (const m of this.besar) m.visible = m.position.distanceTo(this.kam.position) < this.dunia.jarakPandang() + 12;
    SKALA_TITIK.value = this.tinggiPx / 2 / Math.tan(THREE.MathUtils.degToRad(this.kam.fov / 2)); this.dunia.perbarui(t, this.kam, this.tinggiPx);
  }

  batas() { return this.punya("lambung3") ? DASAR_PALUNG - 8 : this.punya("lambung2") ? DASAR - 12 : this.punya("lambung1") ? -212 : -90; }

  private setir(dt: number, bebas: boolean) {
    const k = (a: string) => (this.tombol.has(a) ? 1 : 0), t = WAKTU.value; let maju = 0, belok = 0, naik = 0;
    if (bebas) {
      maju = k("KeyW") - k("KeyS") * 0.6; belok = max(k("KeyA"), k("ArrowLeft")) - max(k("KeyD"), k("ArrowRight")); naik = max(k("ArrowUp"), k("Space")) - max(k("ArrowDown"), k("KeyC"));
      // Dengan jari, kapal disetir lewat tuas bulat dan tombol Naik/Turun. Layar hanya untuk mengetuk hewan.
      for (const s of [this.ui.setir, STIK]) if (s.x || s.y || s.naik) { belok = -Math.sign(s.x) * abs(s.x) ** 1.4; maju = s.y > 0.5 ? -s.y * 0.6 : max(-s.y, abs(s.x) * 0.5); naik = s.naik; }
      const p = LAYAR.sentuh ? null : this.penunjuk; if (p && (p.geser || performance.now() - p.t > 160)) { const { x, y } = p, mati = (v: number) => Math.sign(v) * max(0, abs(v) - 0.1) * 1.25; belok = clamp(-mati(x) * 1.2, -1, 1); naik = clamp(-mati(y) * 1.7, -1, 1); maju = 1 - abs(naik) * 0.45 - abs(belok) * 0.25; }
      if (maju || belok || naik) this.antar = false;
      if (this.antar) ({ maju, belok, naik } = this.setirOtomatis());
    }
    // Melaju: tambah cepat kalau lurus terus dan tidak sedang membidik.
    this.lurus = maju > 0.7 && abs(belok) < 0.4 && (this.antar || !this.dipindai) ? min(1, this.lurus + dt * 0.55) : max(0, this.lurus - dt * 2);
    // Bantuan bidik: selama memindai, kapal melambat dan berputar sendiri ke sasaran.
    if (bebas && this.isiPindai > 0 && this.dipindai) {
      const s = this.dipindai.p, d = sudut(Math.atan2(s.x - this.pos.x, s.z - this.pos.z) - this.yaw);
      if (abs(belok) < 0.2) belok = clamp(d * 1.5, -0.8, 0.8); maju *= 0.35; naik = naik * 0.4 + clamp((s.y - this.pos.y) * 0.05, -0.35, 0.35);
    }
    const turbo = t - this.turboT < 3 ? 1.9 : 1; if (turbo > 1 && bebas && !this.antar) maju = max(maju, 0.8);
    this.belok = lerp(this.belok, belok, 1 - Math.exp(-4 * dt)); this.yaw += this.belok * 1.45 * this.sifat.belok * dt;
    const laju = (16 + this.lurus * 11) * (this.punya("ekor") ? 1.2 : 1) * this.sifat.laju * turbo, mau = V(sin(this.yaw) * maju * laju, naik * 14 * (turbo > 1 ? 1.4 : 1), cos(this.yaw) * maju * laju); this.vel.lerp(mau, 1 - Math.exp(-1.9 * dt));
    this.pos.addScaledVector(this.vel, dt);
    // batas dunia: permukaan, lambung, tepi, dan tebing
    const atas = min(-2.2, this.nelayan.langit(this.pos.x, this.pos.z)); if (this.pos.y > atas) { this.pos.y = max(atas, lerp(this.pos.y, atas, 1 - Math.exp(-6 * dt))); if (this.pos.y > -2.2) this.pos.y = -2.2; this.vel.y = min(0, this.vel.y); }
    const b = this.batas(); if (this.pos.y < b) { this.pos.y = b; this.vel.y = max(0, this.vel.y); if (naik < 0) this.peringatkan("dalam"); }
    if (bebas) { const t = sisaTepi(this.pos.x, this.pos.z), keluar = this.vel.x * t.x + this.vel.z * t.z; if (t.jarak < 1.5) this.peringatkan("tepi"); else if (t.jarak < 34 && keluar > 3 && this.awas?.jenis !== "tepi") this.peringatkan("dekat"); }
    jepitTepi(this.pos);
    for (let i = 0; i < 3; i++) {
      const h = tinggi(this.pos.x, this.pos.z) + 2.3, masuk = h - this.pos.y; if (masuk <= 0) break;
      const n = V(tinggi(this.pos.x - 1, this.pos.z) - tinggi(this.pos.x + 1, this.pos.z), 2, tinggi(this.pos.x, this.pos.z - 1) - tinggi(this.pos.x, this.pos.z + 1)).normalize();
      this.pos.addScaledVector(n, min(masuk * n.y + 0.01, 3)); const v = this.vel.dot(n); if (v < 0) this.vel.addScaledVector(n, -v);
    }
    if (this.karam.tolak(this.pos, this.vel, 2)) { const h = tinggi(this.pos.x, this.pos.z) + 2.2; if (this.pos.y < h) this.pos.y = h; if (this.pos.y > -2.2) this.pos.y = -2.2; jepitTepi(this.pos); }
    this.pitch = lerp(this.pitch, clamp(-this.vel.y / 13, -1, 1) * 0.5, 1 - Math.exp(-3 * dt));
    KAPAL.value.copy(this.pos); this.kapal.position.copy(this.pos); this.kapal.position.y += sin(WAKTU.value * 1.3) * 0.12; this.kapal.rotation.set(this.pitch, this.yaw, -this.belok * 0.2); this.kapal.putar(dt, this.vel.length());
  }

  /** Papan peringatan batas: tetap tampil selama kapal masih di batas, lalu hilang sendiri. */
  private peringatkan(jenis: "dekat" | "tepi" | "dalam") {
    if (this.awas?.jenis !== jenis) { if (jenis === "dekat") bunyi.klik(); else bunyi.batas(); }
    this.awas = { jenis, sisa: jenis === "dekat" ? 1.2 : 2.6 };
    if (jenis === "dekat") this.ui.awas("Batas wilayah sudah dekat", "Sebentar lagi kapal tidak bisa maju ke arah ini.", false);
    else if (jenis === "tepi") this.ui.awas("Kamu sudah di batas wilayah!", "Kapal tidak bisa lewat sini. Putar balik, ya.", true);
    else this.ui.awas("Batas kedalaman!", `Lambung Kunang baru kuat sampai ${Math.round(meter(this.batas()) / 10) * 10} meter. Selesaikan misinya dulu supaya bisa turun lebih dalam.`, true);
  }

  private terbidik(g: Tuju) { const s = this.dipindai; return !!s && (s.p === g.p || (!!g.karam && s.karam === g.karam) || (!!g.id && s.hewan?.id === g.id)); }
  /** Antar: menyetir sendiri ke tujuan. Dasar laut tidak punya atap, jadi cukup naik kalau ada tebing di depan. */
  private setirOtomatis() {
    const g = this.tujuan(); if (!g) { this.antar = false; return { maju: 0, belok: 0, naik: 0 }; }
    const dx = g.p.x - this.pos.x, dy = g.p.y + 1 - this.pos.y, dz = g.p.z - this.pos.z, j = hypot(dx, dz), jarak = hypot(j, dy);
    if (g.tempat ? jarak < g.henti : this.terbidik(g)) { this.antar = false; this.vel.multiplyScalar(0.35); if (!this.eks.kini) this.ui.pesan("Sampai! Tekan Pindai kalau lingkarannya muncul.", 3500); return { maju: 0, belok: 0, naik: 0 }; }
    const a = Math.atan2(dx, dz), d = sudut(a - this.yaw);
    // Sudah dekat tapi belum terlihat: samakan tinggi, menghadap, dan mundur sedikit kalau terlalu rapat.
    if (!g.tempat && jarak < g.henti) return { maju: j < g.henti * 0.55 ? -0.35 : 0, belok: j > 1.5 ? clamp(d * 1.6, -1, 1) : 0, naik: clamp((dy - 1) / 5, -0.8, 0.8) };
    let maju = abs(d) < 1 && j > 4 ? clamp((j - g.henti * 0.6) / 24, 0.22, 1) : 0.05, naik = clamp(dy / 7, -1, 1);
    // Bangkai dan batu besar dilewati dari atas, kecuali kalau dialah tujuannya.
    for (const u of [7, 13, 20, 27]) if (u < j - 4 && max(tinggi(this.pos.x + sin(a) * u, this.pos.z + cos(a) * u), min(-7, this.karam.atap(this.pos.x + sin(a) * u, this.pos.z + cos(a) * u))) + 4.5 > this.pos.y) { naik = 1; maju = min(maju, u < 10 ? 0.25 : 0.6); break; }
    return { maju, belok: j > 3 ? clamp(d * 1.6, -1, 1) : 0, naik };
  }

  private gerakHewan(dt: number, t: number) {
    const depan = V(sin(this.yaw) * cos(this.pitch), -sin(this.pitch), cos(this.yaw) * cos(this.pitch)), e = V(0, 0, 0), baru = V(0, 0, 0), kam = this.kam.position, takut = this.lampu === "putih" && !this.punya("jubah") && this.pos.y < -88 && this.mode === "main", umpan = t - this.umpanT < 12, peran = this.eks.kini?.diperankan ?? null, keKapalAwal = (h: Hewan) => h.pos.distanceTo(this.pos), jarakKabut = this.dunia.jarakPandang();
    Tubuh.bingkaiBaru();
    for (let i = 0; i < this.hewan.length; i++) {
      const h = this.hewan[i], d = h.pos.distanceTo(kam), dekat = d - h.R < jarakKabut && h.R / d > 0.012; h.t.visible = dekat && d > min(h.R, 3) + 1 && !(h.id === peran && keKapalAwal(h) < 90); if (dekat) h.t.jauh(d > max(42, h.R * 30));
      if (h.cara === "diam") { if (dekat || !h.t.position.y) { h.t.position.copy(h.pos); h.t.gerakkan(dt); } continue; }
      const keKapal = h.pos.distanceTo(this.pos), pelan = this.dipindai?.hewan === h && this.isiPindai > 0 ? 0.12 : keKapal < 42 + h.R && !this.kenal(h.id) ? 0.45 : 1;
      h.p += dt * h.cepat * pelan;
      // Yang jauh cukup dihitung sesekali.
      if (!dekat && keKapal > 60 && (i + this.bingkai) % 12) continue;
      if (h.peran === "hilang" && this.tahap === "antarBadut") {
        baru.copy(this.pos).addScaledVector(depan, 2.2).add(V(cos(this.yaw) * 3, 1.1 + sin(t * 2) * 0.4, -sin(this.yaw) * 3)); h.pos.lerp(baru, 1 - Math.exp(-2.4 * dt)); this.arahkan(h, this.vel.lengthSq() > 1 ? this.vel : depan, dt);
      } else {
        const rumah = h.peran === "hilang" && sudahLewat(this.progres, "antarBadut") ? this.spot[2].p : h.rumah, c = cos(h.p), s = sin(h.p), paus = h.id === "paus";
        baru.set(rumah.x + c * h.r.x, rumah.y + sin(h.p * (paus ? 0.37 : 1.7)) * h.r.y, rumah.z + s * h.r.z).add(h.ikut);
        if (h.ikut.x || h.ikut.z) { baru.x += sin(t * 0.7 + i * 1.7) * h.R * 0.35; baru.y += h.cara === "renang" ? cos(t * 0.6 + i * 2.3) * h.R * 0.3 : 0; }
        if (paus && this.mode === "akhir") { const u = this.akhirT * 5.5 - 38; baru.set(this.rangka.x - 4 + u * 0.9, this.rangka.y + 19 + sin(u * 0.05) * 2, this.rangka.z + 4 + u * 0.45); }
        // takut cahaya putih, dan menyingkir dari kapal
        e.copy(h.pos).sub(this.pos); const j = e.length(), rapat = h.R + 3.2 - j;
        if (takut && j < 30 && e.dot(depan) > j * 0.86 && cariBiota(h.id).pemalu) { e.normalize(); e.y *= 0.4; h.lari.addScaledVector(e, dt * 17).clampLength(0, 22); this.sekali("kabur", this.punya("merah") ? "Dia kabur karena silau! Coba lampu merah: tombol Lampu." : "Dia kabur karena silau! Dekati pelan-pelan."); }
        else if (rapat > 0 && !h.peran && this.mode === "main") h.lari.addScaledVector(e.normalize(), min(rapat, 5) * dt * 2.4).clampLength(0, 22);
        else h.lari.multiplyScalar(Math.exp(-0.35 * dt));
        baru.add(h.lari);
        const ditarik = umpan && keKapal < 95 && this.umpanKe.includes(h); h.tarik = clamp(h.tarik + (ditarik ? dt * 0.28 : -dt * 0.12), 0, 1);
        if (h.tarik > 0) { const w = this.umpanKe.indexOf(h) * 1.5 - 2, q = h.tarik * h.tarik * (3 - 2 * h.tarik) * 0.96; e.copy(this.pos).addScaledVector(depan, 9 + h.R * 1.4).add(V(cos(this.yaw) * w * 3, 1.5 + w, -sin(this.yaw) * w * 3)); baru.lerp(e, q); }
        if (h.dasar < -900 || (i + this.bingkai) % 4 === 0 || h.cara === "dasar") h.dasar = tinggi(baru.x, baru.z);
        if (h.cara === "dasar") baru.y = h.dasar + max(h.rumah.y, h.bawah - 0.05); else if (!paus || this.mode !== "akhir") { baru.y = max(baru.y, h.dasar + (h.id === "badut" ? 0.8 : h.R * 0.7 + 1)); baru.y = min(baru.y, -h.R * 0.45 - 0.4); }
        if (MELOMPAT.has(h.id)) baru.y += max(0, sin(h.p * (h.id === "terbang" ? 5 : 3) + i) - 0.55) * (h.id === "terbang" ? 7 : 16);
        e.copy(baru).sub(h.pos); h.pos.copy(baru); if (e.lengthSq() > 1e-8) this.arahkan(h, e, dt);
      }
      h.t.position.copy(h.pos); if (dekat) h.t.gerakkan(dt, h.lari.lengthSq() > 9 ? 1.7 : 1);
    }
  }
  private arahkan(h: Hewan, a: THREE.Vector3, dt: number) {
    const r = h.t.rotation, d = sudut(Math.atan2(a.x, a.z) - r.y), k = 1 - Math.exp(-4 * dt), datar = hypot(a.x, a.z), miring = h.cara === "dasar" ? 0.5 : 0.9; if (datar > 1e-5) r.y += d * k;
    if (!TEGAK.has(h.id)) r.x += (clamp(-Math.atan2(a.y, datar), -miring, miring) - r.x) * k; r.z = h.cara === "dasar" ? 0 : clamp(-d, -0.35, 0.35);
  }

  /** Benda cerita yang sedang bisa dipindai. */
  private aktif(s: Sasaran) {
    const T = this.tahap, l = this.progres.langkah;
    switch (s.jenis) {
      case "spons": case "karang": case "anemon": return T === "antarBadut";
      case "plastik": return T === "plastik" && !(l & (1 << s.ke!));
      case "kapalTua": return T === "kapalTua";
      case "jejak": return T === "jejak" && s.ke === l;
      default: return s.jenis === "rangka" && T === "jejak" && l >= 3;
    }
  }

  private periksa(dt: number, bebas: boolean) {
    const T = this.tahap, m = meter(this.pos.y);
    const z: Zona = m < 200 ? "terang" : m < 1000 ? "senja" : "gelap"; if (z !== this.zona && bebas) { this.zona = z; if (!this.eks.kini?.tegang) this.ui.zona(z); } if (this.eks.kini?.tegang) this.ui.tutupWilayah(); // judul wilayah tidak menutupi adegan tegang
    const w = z === "terang" ? wilayahDi(this.pos.x, this.pos.z) : "jurang"; if (w !== this.wilayah && bebas) { const awal = this.wilayah === null; this.wilayah = w; if (!awal && z === "terang" && !this.eks.kini?.tegang) { this.ui.wilayah(w); } }
    const isi = this.pos.y > -4 || this.stasiun.some((s) => s.distanceTo(this.pos) < 18);
    const E = this.eks.kini; if (bebas) { this.oksigen = clamp(this.oksigen + (isi ? 45 : (this.punya("napas") ? -0.16 : -0.32) * this.sifat.napas * (E ? (E.tegang ? 0 : 0.5) : 1)) * dt, 0, 100); if (this.oksigen < 25 && !isi) this.sekali("oksigen", "Oksigen menipis. Ikuti panah hijau ke tempat isi oksigen, atau naik ke permukaan."); if (this.oksigen > 90) this.pernah.delete("oksigen"); if (this.oksigen <= 0) { void this.tarikNaik(); return; } }
    this.ui.ukur(m, this.pos.y / DASAR_PALUNG, this.oksigen, this.batas() / DASAR_PALUNG);
    if (T === "keSenja" && m > 300 && bebas && !E) { this.lampu = "mati"; this.ui.lampu("mati"); bunyi.mati(); this.sibuk = true; void this.lanjut(DIALOG.lampuRusak).then(() => this.cekPola()).finally(() => (this.sibuk = false)); return; }

    // cari sasaran terdekat yang ada di depan kamera; yang belum dikenal didahulukan
    let pilih: Sasaran | null = null, skor = 1e9; const v = V(0, 0, 0), jauh = (this.punya("mantis") ? 1.35 : 1) * this.sifat.jangkau, perlu = E ? undefined : MISI[T].pindai;
    const uji = (s: Sasaran, tambahan = 0) => { const d = s.p.distanceTo(this.pos); if (d > s.jangkau) return; v.copy(s.p).project(this.kam); if (v.z > 1 || abs(v.x) > 0.88 || abs(v.y) > 0.95) return; const n = d / s.jangkau + hypot(v.x, v.y) * 0.7 + tambahan - (this.dipindai?.p === s.p ? (this.pindaiAktif ? 3 : 0.35) : 0); if (n < skor) { skor = n; pilih = s; } };
    for (const h of this.hewan) {
      const j = (15 + h.R * 1.3) * jauh; if (h.pos.distanceTo(this.pos) > j || (h.id === "badut" && T === "antarBadut") || (E && (h.id === E.diperankan || E.tegang))) continue;
      const penting = h.id === E?.cari || (T === "cariBadut" && h.peran === "hilang") || h.id === this.buru || (perlu?.includes(h.id) && !this.kenal(h.id)) || (T === "polaLentera" && h.id === "lentera") || (T === "polaKapak" && h.id === "kapak") || (T === "polaVampir" && h.id === "vampir");
      uji({ p: h.pos, jenis: h.id, jangkau: j, hewan: h }, penting ? -0.8 : this.kenal(h.id) ? 0.7 : 0);
    }
    if (E) { for (const s of E.spot) uji(s, -1.1 - (0.45 * s.p.distanceTo(this.pos)) / s.jangkau); /* arah pandang lebih menentukan daripada jarak */ } else for (const s of this.spot) if (this.aktif(s)) uji(s, -0.9);
    // Bangkai itu panjang: yang dibidik bagian yang paling dekat dengan kapal.
    for (const s of this.bangkai) {
      const l = letak(s.karam!); if (E?.rahasia === l.id || E?.tegang) continue; if (hypot(l.x - this.pos.x, l.z - this.pos.z) > l.P / 2 + 60) { s.p.set(l.x, l.y + 5, l.z); continue; }
      const a = sin(l.arah), c = cos(l.arah), u = clamp((this.pos.x - l.x) * a + (this.pos.z - l.z) * c, -l.P * 0.36, l.P * 0.36); s.p.set(l.x + a * u, l.y + (l.id === "nanggala" ? 2.5 : min(5, l.L * 0.35)), l.z + c * u);
      if (this.pos.y > batasPindai(l)) {
        if (bebas && !this.antar && !this.kenalKaram(l.id) && jarakBangkai(l, this.pos.x, this.pos.z) < 8) { const d = kataDalam(l.id), di = d ? ` di kedalaman ${d}` : ""; this.sekali("turun" + l.id, l.y < this.batas() - 4 ? `Ada bangkai${di} di bawahmu. Itu terlalu dalam untuk Kunang sekarang.` : `Ada bangkai${di} di bawahmu. Turun lagi supaya bisa memindainya.`); }
        continue;
      }
      uji(s, this.buruKaram === s.karam ? -0.8 : this.kenalKaram(s.karam!) ? 0.75 : 0.1);
    }
    let s = pilih as Sasaran | null; if (E?.aksi) { s = null; this.pindaiAktif = false; this.isiPindai = 0; } // tombol Pindai sedang dipinjam
    // Sasaran yang lepas sebentar dari pandangan tetap diingat selama pemindaian.
    if (this.pindaiAktif && this.dipindai && s?.p !== this.dipindai.p) { this.lepasT += dt; if (this.lepasT < 0.8) s = this.dipindai; } else this.lepasT = 0;
    if (s?.p !== this.dipindai?.p) { this.isiPindai = 0; this.pindaiAktif = this.tombol.has("KeyE"); } this.dipindai = s;
    if (s && bebas) {
      if (this.pindaiAktif) { const l = this.isiPindai; this.isiPindai += (dt * this.sifat.pindai) / (this.punya("mantis") ? 0.45 : 0.8); if (Math.floor(l * 4) !== Math.floor(this.isiPindai * 4)) bunyi.pindai(); }
      const nama = s.jenis === "eks" ? s.nama! : s.jenis === "bangkai" ? (this.kenalKaram(s.karam!) ? cariBangkai(s.karam!).nama : ["Ada bangkai di sini", kataDalam(s.karam!)].filter(Boolean).join(", ")) : bukanBiota(s.jenis) ? LABEL[s.jenis] : this.kenal(s.jenis) ? cariBiota(s.jenis).nama : "Belum dikenal";
      this.ui.sasaran({ ...this.layar(s.p), nama, isi: clamp(this.isiPindai, 0, 1), baru: s.jenis === "bangkai" ? !this.kenalKaram(s.karam!) : bukanBiota(s.jenis) || !this.kenal(s.jenis) });
      if (this.isiPindai >= 1) { this.isiPindai = 0; this.ui.sasaran(null); void this.selesaiPindai(s); }
    } else if (E?.bidik && bebas) this.ui.sasaran({ ...this.layar(E.bidik.p), nama: E.bidik.nama, isi: clamp(E.bidik.isi, 0, 1), baru: E.bidik.siap, warna: E.bidik.warna }); else this.ui.sasaran(null);

    const tuju = bebas ? this.tujuan() : null; const kena = !!tuju && (tuju.tempat ? tuju.p.distanceTo(this.pos) < tuju.tempat : this.terbidik(tuju)); this.ui.antar(!!tuju && !kena, this.antar);
    if (!tuju || kena) this.ui.tujuan(null); else this.ui.tujuan({ ...this.layar(tuju.p, true), teks: `${tuju.nama}, ${this.kataJarak(tuju.p)}` });
    const u = WAKTU.value - this.sonarT; this.gema.visible = u < 2.2;
    if (u < 2.2) { this.gema.scale.setScalar(2 + u * 34); (this.gema.material as THREE.ShaderMaterial).uniforms.uK.value = (1 - u / 2.2) * 0.9; }
    const gema = bebas && u > 0.5 && u < 11 ? this.gemaKe.map((g) => ({ ...this.layar(g.p, true), teks: `${g.nama}, ${this.kataJarak(g.p, this.punya("telinga"))}` })) : []; if (bebas && E?.gema.length) gema.splice(0, 3, ...E.gema.map((g) => ({ ...this.layar(g.p, true), teks: `${g.nama}, ${this.kataJarak(g.p)}` })));
    if (bebas && this.oksigen < 25 && !isi) { const p = this.stasiun.filter((x) => x.y > this.batas()).sort((a, b) => a.distanceTo(this.pos) - b.distanceTo(this.pos))[0], atas = V(this.pos.x, 0, this.pos.z), ke = p && p.distanceTo(this.pos) < -this.pos.y ? p : atas; gema.splice(0, 3, { ...this.layar(ke, true), teks: "Isi oksigen" }); }
    this.ui.gema(gema); this.ui.jeda("turbo", clamp((WAKTU.value - this.turboT) / 6, 0, 1)); this.ui.jeda("umpan", clamp((WAKTU.value - this.umpanT) / 14, 0, 1));
    for (const s of this.spot) if (s.m) { s.m.visible = this.aktif(s) && !E; s.m.rotation.set(sin(WAKTU.value * 0.5 + s.ke!) * 0.3, WAKTU.value * 0.2 + s.ke!, sin(WAKTU.value * 0.7) * 0.25); }
    if (bebas && this.lamaTahap > 45 && tuju && !this.antar && tuju.p.distanceTo(this.pos) > 40) this.sekali("antar" + T, "Mau dibantu? Tekan Antar aku, nanti Kunang menyetir sendiri ke arah panah.");
  }
  /** Kalau pola cahayanya sudah pernah dicatat sebelum lampu rusak, tetap perlu dipindai ulang: beri tahu. */
  private cekPola() { this.ui.pesan("Ikuti panah ke kumpulan cahaya.", 5000); }
  private kataJarak(p: THREE.Vector3, tinggiJuga = false) { const d = p.distanceTo(this.pos), dy = p.y - this.pos.y, j = d < 30 ? "sangat dekat" : d < 80 ? "dekat" : "jauh"; return tinggiJuga && abs(dy) > 14 ? `${j} di ${dy > 0 ? "atas" : "bawah"}` : j; }

  private terdekat(id: IdBiota) { let r: Hewan | null = null, j = 1e9; for (const h of this.hewan) if (h.id === id) { const d = h.pos.distanceTo(this.pos); if (d < j) { j = d; r = h; } } return r; }
  keBiota(id: IdBiota, nama = "Belum dikenal"): Tuju { const h = this.terdekat(id)!, j = (15 + h.R * 1.3) * (this.punya("mantis") ? 1.35 : 1) * this.sifat.jangkau; return { p: h.pos, nama, id, henti: j * 0.62 }; }
  tujuan(): Tuju | null {
    const T = this.tahap, m = MISI[T], spot = (f: (s: Sasaran) => boolean) => this.spot.filter((s) => f(s) && this.aktif(s)).sort((a, b) => a.p.distanceTo(this.pos) - b.p.distanceTo(this.pos))[0], ke = (s: Sasaran | undefined, nama: string): Tuju | null => (s ? { p: s.p, nama, henti: s.jangkau * 0.62 } : null);
    if (this.bioskop) return null;
    if (this.buru) return this.keBiota(this.buru, this.kenal(this.buru) ? cariBiota(this.buru).nama : "Yang kamu cari");
    if (this.buruKaram) { const s = this.bangkai.find((b) => b.karam === this.buruKaram)!; return { p: s.p, karam: this.buruKaram, nama: [this.kenalKaram(this.buruKaram) ? cariBangkai(this.buruKaram).nama : "Bangkai misterius", kataDalam(this.buruKaram)].filter(Boolean).join(" di "), henti: s.jangkau * 0.72 }; }
    if (this.eks.kini) return this.eks.kini.tuju;
    switch (T) {
      case "cariBadut": return { p: this.hewan[0].pos, nama: "Ikan tersesat", henti: 9 };
      // Beri waktu mencari sendiri, lalu panah menunjuk langsung ke anemon.
      case "antarBadut": return this.lamaTahap > 50 ? ke(this.spot[2], "Coba yang ini") : { p: V(-108, -25, 22), nama: "Teras karang", tempat: 30, henti: 26 };
      case "plastik": return ke(spot((s) => s.jenis === "plastik"), "Benda melayang");
      case "keSenja": return { p: V(50, -122, -4), nama: "Turun ke sini", tempat: 6, henti: 4 };
      case "polaLentera": return this.keBiota("lentera", "Kumpulan cahaya"); case "polaKapak": return this.keBiota("kapak", "Kumpulan cahaya"); case "polaVampir": return this.keBiota("vampir", "Cahaya samar");
      case "kapalTua": return ke(this.spot[4], "Sinyal kapal Senja");
      case "jejak": return this.progres.langkah < 3 ? ke(spot((s) => s.jenis === "jejak"), "Jejak tulang") : ke(this.spot[3], "Rangka paus");
      case "jamuan": return null;
    }
    // Misi mencatat: tetap pada satu incaran supaya panah tidak melompat-lompat.
    const daftar = m.pindai ?? BIOTA.map((b) => b.id); if (this.incar && (this.kenal(this.incar) || !daftar.includes(this.incar))) this.incar = null;
    if (!this.incar || (this.bingkai % 90 === 0 && !this.antar && T !== "tamat" ? this.terdekat(this.incar)!.pos.distanceTo(this.pos) > 70 : false)) { let j = 1e9; for (const h of this.hewan) if (daftar.includes(h.id) && !this.kenal(h.id)) { const d = h.pos.distanceTo(this.pos); if (d < j) { j = d; this.incar = h.id; } } }
    // Semua biota sudah dikenal: lanjut mencari bangkai yang belum pernah dilihat.
    if (!this.incar && T === "tamat") { const s = this.bangkai.filter((b) => !this.kenalKaram(b.karam!)).sort((a, b) => a.p.distanceTo(this.pos) - b.p.distanceTo(this.pos))[0]; if (s) return { p: s.p, karam: s.karam, nama: ["Bangkai misterius", kataDalam(s.karam!)].filter(Boolean).join(" di "), henti: s.jangkau * 0.72 }; }
    if (!this.incar) return null; const sebut = m.pindai && !m.butuh; return this.keBiota(this.incar, sebut ? cariBiota(this.incar).nama : "Kenalan baru");
  }

  private layar(p: THREE.Vector3, jepit = false) {
    const c = p.clone().applyMatrix4(this.kam.matrixWorldInverse), blk = c.z > 0; const v = p.clone().project(this.kam); let x = v.x, y = -v.y;
    if (blk) { x = -x; y = -y; }
    if (jepit) { const bx = 1 - 210 / LAYAR.l, by = 1 - 280 / LAYAR.t, k = max(Math.abs(x) / max(bx, 0.3), Math.abs(y) / max(by, 0.3)); if (k > 1 || blk) { x /= k || 1; y /= k || 1; } }
    return { x: ((x + 1) / 2) * LAYAR.l, y: ((y + 1) / 2) * LAYAR.t };
  }

  // ---------- kamera ----------
  /** Kamera berputar mengelilingi kapal, jadi kapal selalu di garis tengah layar walau sedang belok atau membidik. */
  /** Guncangan adegan ekspedisi. Hanya memutar kamera sedikit, supaya tidak bikin pusing. */
  private gempa() { const g = this.eks.kini?.guncang ?? 0; if (g < 0.01 || TENANG.matches) return; const t = WAKTU.value; this.kam.rotateX(sin(t * 31) * 0.011 * g); this.kam.rotateY(sin(t * 27 + 1) * 0.011 * g); this.kam.rotateZ(sin(t * 23 + 2) * 0.014 * g); }
  private kamera(dt: number) {
    const film = this.bioskop; if (film) { this.kunci = 0; const h = 1 - Math.exp(-2.6 * dt); this.kam.position.lerp(film.dari, h); this.kam.position.y = min(max(this.kam.position.y, tinggi(this.kam.position.x, this.kam.position.z) + 1), -0.9); this.lihat.lerp(film.lihat, h * 1.2); this.kam.lookAt(this.lihat); this.gempa(); this.kam.updateMatrixWorld(); return; }
    const portrait = this.kam.aspect < 0.8 ? 1.3 : 1, naik = this.vel.y / 14, k = this.kam.position, halus = 1 - Math.exp(-3.6 * dt);
    this.fokus = lerp(this.fokus, this.dipindai ? 1 : 0, 1 - Math.exp(-2 * dt));
    const jarak = (14.5 + this.lurus * 3) * portrait, dx = this.pos.x - k.x, dz = this.pos.z - k.z;
    const lama = hypot(dx, dz) > 0.5 ? Math.atan2(dx, dz) : this.yaw, a = lama + sudut(this.yaw - lama) * (1 - Math.exp(-4.2 * dt)), r = max(8, lerp(hypot(dx, dz), jarak, halus));
    k.x = this.pos.x - sin(a) * r; k.z = this.pos.z - cos(a) * r;
    // Kalau ada yang bisa dipindai, kamera naik sedikit supaya kapal tidak menutupinya.
    const mau = min(max(this.pos.y + 5.2 + this.fokus * 1.8 - naik * 4.5, tinggi(k.x, k.z) + 1.5), -0.9);
    // Kalau kamera masuk ke badan bangkai, naik melewatinya.
    if (this.karam.didalam(k)) this.naikKam = min(1, this.naikKam + dt * 1.6); else this.naikKam = max(0, this.naikKam - dt * 0.7);
    k.y = max(lerp(k.y, mau, halus), tinggi(k.x, k.z) + 1); if (this.naikKam > 0) { const a = min(-0.9, this.karam.atap(k.x, k.z) + 1.6); if (a > k.y) k.y = lerp(k.y, a, 1 - Math.exp(-7 * this.naikKam * dt)); }
    // Awal adegan berpindah halus, setelah itu arah pandang terkunci ke kapal.
    this.kunci = min(1, this.kunci + dt / 1.5); const arah = V(this.pos.x + sin(a) * 9, this.pos.y + 1.7 + naik * 5, this.pos.z + cos(a) * 9), h = 1 - Math.exp(-4.5 * dt), mendatar = max(h, this.kunci ** 3);
    this.lihat.set(lerp(this.lihat.x, arah.x, mendatar), lerp(this.lihat.y, arah.y, h), lerp(this.lihat.z, arah.z, mendatar)); this.kam.lookAt(this.lihat); this.gempa(); this.kam.updateMatrixWorld();
  }
  private kameraAkhir(dt: number) {
    this.akhirT += dt; this.kunci = 0; const a = 0.9 + this.akhirT * 0.05, p = V(this.rangka.x + cos(a) * 34, this.rangka.y + 5, this.rangka.z + sin(a) * 34); p.y = max(p.y, tinggi(p.x, p.z) + 2);
    this.kam.position.lerp(p, 1 - Math.exp(-1.2 * dt)); this.lihat.lerp(V(this.rangka.x, this.rangka.y + 9, this.rangka.z), 1 - Math.exp(-1.5 * dt)); this.kam.lookAt(this.lihat); this.kam.updateMatrixWorld();
  }

  private cahaya(t: number) {
    const gelap = max(THREE.MathUtils.smoothstep(-this.pos.y, 35, 120), this.dunia.malam * 0.75), k = this.lampu === "mati" ? 0 : lerp(0.06, 1, gelap), merah = this.lampu === "merah", w = merah ? 0xff3a22 : 0xfff0cc;
    this.senter.color.set(w); const kuat = (this.punya("senter") ? 1.6 : 1) * this.sifat.lampu; this.senter.intensity = k * (merah ? 75 : 50) * kuat; this.senter.distance = (merah ? 50 : 80) * (kuat > 1 ? 1.35 : 1);
    const u = (this.berkas.material as THREE.ShaderMaterial).uniforms; u.uW.value.set(w); u.uK.value = this.mode === "judul" ? 0 : k * (merah ? 0.2 : 0.17);
    this.kapal.lensa.material.color.set(w); this.kapal.lensa.material.opacity = k * 0.75;
    this.dekat.distance = this.punya("kunang") ? 30 : 16; this.dekat.intensity = lerp(3, this.punya("kunang") ? 36 : 26, gelap) * (this.lampu === "mati" ? 0.55 + sin(t * 9) * 0.08 : 1);
    this.dunia.scene.userData.akhir ??= (() => { const l = new THREE.PointLight(0xffd9a0, 0, 95, 1.2); this.dunia.scene.add(l); return l; })();
    const l = this.dunia.scene.userData.akhir as THREE.PointLight; // Satu lampu dipakai bergantian: stasiun terdekat, atau adegan akhir.
    if (this.mode === "akhir") { l.color.set(0x9fd8ff); l.position.set(this.rangka.x + 6, this.rangka.y + 17, this.rangka.z + 14); l.intensity = 110 * min(1, this.akhirT / 3); }
    else { let s = this.stasiun[0]; for (const x of this.stasiun) if (x.distanceToSquared(this.pos) < s.distanceToSquared(this.pos)) s = x; l.color.set(0xffd9a0); l.position.copy(s); l.position.y -= 5; l.intensity = 60; }
  }

  private buih(dt: number) {
    const laju = this.vel.length();
    for (const g of this.gelembung) {
      g.h -= dt * 0.55; const s = g.s;
      if (g.h <= 0) { s.material.opacity = 0; if (this.mode !== "judul" && Math.random() < dt * (0.25 + laju * 0.16)) { g.h = 1; if (this.punya("pelangi")) s.material.color.setHSL((WAKTU.value * 0.23) % 1, 0.85, 0.7); s.position.copy(this.pos).add(V(-sin(this.yaw) * 2.8 + (Math.random() - 0.5), (Math.random() - 0.5) * 0.8, -cos(this.yaw) * 2.8 + (Math.random() - 0.5))); s.scale.setScalar(0.12 + Math.random() * 0.3); } continue; }
      s.position.y += dt * 2.6; s.position.x += sin(g.h * 17 + s.id) * dt * 0.8; s.material.opacity = s.position.y > -0.4 ? 0 : g.h * 0.55 * lerp(1, 0.3, THREE.MathUtils.smoothstep(-s.position.y, 90, 200));
    }
  }
}

let gb: THREE.Texture;
function teksturGelembung() {
  if (gb) return gb; const k = document.createElement("canvas"); k.width = k.height = 64; const c = k.getContext("2d")!;
  c.strokeStyle = "rgba(230,255,255,.95)"; c.lineWidth = 5; c.beginPath(); c.arc(32, 32, 26, 0, 7); c.stroke(); c.fillStyle = "rgba(220,255,255,.14)"; c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(23, 22, 6, 0, 7); c.fill();
  return (gb = new THREE.CanvasTexture(k));
}
