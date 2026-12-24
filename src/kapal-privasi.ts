// Kapal selam 3D di halaman privasi. Di puncak halaman ia duduk persis di posisi pada gambar, lalu menyelam mengikuti guliran.
// Semua gerak dihitung dari posisi gulir, jadi menggulir ke atas otomatis membuatnya naik lewat jalur yang sama.
import * as THREE from "three";
import { gsap } from "gsap";
import { Kapal } from "./armada";
import airLebar from "./gambar/lebar-air.webp";
import airTegak from "./gambar/tegak-air.webp";

/** Kamera dan letak kapal saat latar dipotret. Dihasilkan oleh uji/latar.js. */
const LATAR = {
  lebar: { fov: 34, aspek: 1.7778, p: [0.3256, 3.5322, 25], q: [0.0004, 0.0065, 0, 1], kapal: [-0.6, 7.4], layar: [0.4652, 0.7813], air: airLebar },
  tegak: { fov: 42, aspek: 0.8, p: [0.3511, 3.5117, 25], q: [0.0008, -0.013, 0, 0.9999], kapal: [1, 7.4], layar: [0.5212, 0.7239], air: airTegak },
} as const;
const WAKTU_FOTO = 3.6, R = 3.8, PANJANG = 4.9; // R: setengah lebar kanvas, PANJANG: panjang kapal, dalam satuan dunia
export const TEGAK = "(max-aspect-ratio: 1/1) and (max-width: 900px)";

const { sin, tanh, min, max, exp, PI } = Math, jepit = (v: number, a = 0, b = 1) => min(b, max(a, v)), halus = (v: number) => { v = jepit(v); return v * v * (3 - 2 * v); }, antara = (a: number, b: number, k: number) => a + (b - a) * k;
const satu = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;

/** Langit senja yang sama dengan layar judul (tanpa awan), untuk pantulan di cat dan kaca. */
function langit(r: THREE.WebGLRenderer) {
  const s = new THREE.Scene(), g = new THREE.SphereGeometry(100, 32, 20), m = new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: "varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `varying vec3 d; void main(){ vec3 q = normalize(d); float h = abs(q.y), s = max(dot(vec3(q.x, h, q.z), normalize(vec3(-.05, .085, -1.))), 0.), dekat = pow(s, 5.);
      vec3 c = mix(mix(vec3(.62, .25, .2), vec3(1.25, .5, .13), dekat), mix(vec3(.3, .27, .34), vec3(.72, .42, .22), dekat), smoothstep(0., .17, h)); c = mix(c, vec3(.07, .24, .34), smoothstep(.07, .25, h)); c = mix(c, vec3(.028, .12, .24), smoothstep(.2, .55, h));
      gl_FragColor = vec4(c + vec3(1.3, .62, .2) * pow(s, 60.) * .55 + vec3(1., .5, .18) * pow(s, 9.) * .16, 1.); }` });
  s.add(new THREE.Mesh(g, m)); const pm = new THREE.PMREMGenerator(r), t = pm.fromScene(s, 0, 1, 500).texture; pm.dispose(); g.dispose(); m.dispose(); return t;
}

/** Sorot lampu depan yang memudar ke ujung. */
function sorot() {
  const g = new THREE.ConeGeometry(0.85, 2.1, 36, 1, true).translate(0, -1.05, 0).rotateX(-PI / 2), m = new THREE.ShaderMaterial({
    uniforms: { uK: { value: 0 } }, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: "varying float z, tepi; void main(){ z = position.z / 2.1; vec4 v = modelViewMatrix * vec4(position, 1.); tepi = abs(dot(normalize(normalMatrix * normal), normalize(-v.xyz))); gl_Position = projectionMatrix * v; }",
    fragmentShader: "varying float z, tepi; uniform float uK; void main(){ float a = pow(1. - clamp(z, 0., 1.), 1.7) * smoothstep(0., .75, tepi) * uK * .42; gl_FragColor = vec4(vec3(1., .93, .68) * a, 0.); }" });
  const k = new THREE.Mesh(g, m); k.position.set(0.62, -0.72, 2.02); return k;
}

/** Menyalakan kapal. Mengembalikan fungsi untuk mematikannya lagi, atau melempar galat kalau WebGL tidak tersedia. */
export async function kapalMenyelam(): Promise<() => void> {
  const kanvas = document.createElement("canvas"); kanvas.className = "kapal"; kanvas.setAttribute("aria-hidden", "true");
  const r = new THREE.WebGLRenderer({ canvas: kanvas, antialias: true, alpha: true }), s = new THREE.Scene(), kam = new THREE.PerspectiveCamera(34, 1, 1, 120), kn = new Kapal(true, "kunang"), beam = sorot();
  r.toneMapping = THREE.NeutralToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.setClearColor(0, 0);
  // Garis air: bagian lambung di bawahnya tidak digambar selama kapal masih mengapung di gambar.
  const garisAir = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0); r.clippingPlanes = [garisAir];
  s.environment = langit(r);
  const kunci = new THREE.DirectionalLight(0xffdcb4, 3.6), tepi = new THREE.DirectionalLight(0xff9a4a, 5), sekitar = new THREE.HemisphereLight(0x9cc4e0, 0x5a4a40, 0.5); kunci.castShadow = true; kunci.shadow.mapSize.set(1024, 1024); kunci.shadow.bias = -0.0004; kunci.shadow.normalBias = 0.025; kunci.shadow.radius = 4;
  const c = kunci.shadow.camera; c.left = c.bottom = -3.6; c.right = c.top = 3.6; c.near = 1; c.far = 50; s.add(kn, kunci, kunci.target, tepi, tepi.target, sekitar); kn.add(beam); kn.lensa.position.set(0.62, -0.72, 2.2);
  const WARNA = [[kunci.color, 0xffdcb4, 0xc4f1ff], [tepi.color, 0xff9a4a, 0x46c4ee], [sekitar.color, 0x9cc4e0, 0x7fc6e6], [sekitar.groundColor, 0x5a4a40, 0x123a5c]].map(([w, a, b]) => [w, new THREE.Color(a as number), new THREE.Color(b as number)] as THREE.Color[]);

  // ---------- ukuran dan jalur ----------
  const latar = satu(".latar"), diam = satu(".kapal-diam"), air = document.createElement("img"); air.className = "air-kapal"; air.alt = "";
  let L: (typeof LATAR)[keyof typeof LATAR], V = 1, W = 1, H = 1, S = 1, K = 1, lebarLatar = 1, lebarKapal = 1, jalur = 0, goyang = 0, simpul: { x: number; y: number }[] = [], dermaga = { x: 0, y: 0 }, turunAkhir = 1, mutu = 1, penyangga = 0, ombak = 60;
  const docY = (e: Element) => e.getBoundingClientRect().top + scrollY;
  function ukur() {
    L = matchMedia(TEGAK).matches ? LATAR.tegak : LATAR.lebar; if (air.getAttribute("src") !== L.air) air.src = L.air;
    V = innerHeight; W = document.documentElement.clientWidth; H = satu("header").offsetHeight; ombak = document.querySelector(".ombak")!.getBoundingClientRect().height; S = max(1, document.documentElement.scrollHeight - V); lebarLatar = latar.offsetWidth;
    const tinggi = latar.offsetHeight, jarak = L.p[2] - L.kapal[1], piksel = tinggi / (2 * jarak * Math.tan(THREE.MathUtils.degToRad(L.fov / 2))); K = 2 * R * piksel;
    kam.fov = L.fov; kam.aspect = L.aspek; kam.position.fromArray(L.p); kam.quaternion.fromArray(L.q).normalize(); kam.setViewOffset(lebarLatar, tinggi, L.layar[0] * lebarLatar - K / 2, L.layar[1] * tinggi - K / 2, K, K); kam.updateMatrixWorld();
    kunci.target.position.set(L.kapal[0], 0.7, L.kapal[1]); kunci.position.copy(kunci.target.position).add(new THREE.Vector3(-21, 13, 20)); tepi.target.position.copy(kunci.target.position); tepi.position.copy(tepi.target.position).add(new THREE.Vector3(-17, 15, -60)); penyangga = 0;
    const kaki = satu("footer"), d = satu(".dermaga").getBoundingClientRect(); dermaga = { x: d.left, y: d.top + scrollY }; turunAkhir = min(V * 0.5, kaki.offsetHeight * 0.7);
    if (W >= 1000) { const kanan = satu(".jurnal").offsetLeft + satu(".jurnal").offsetWidth + satu(".jurnal").closest("section")!.offsetLeft, l = W - kanan; lebarKapal = jepit(l * 0.86, 130, 270); jalur = kanan + l / 2; goyang = max(0, (l - lebarKapal) / 2 - 6); simpul = []; }
    // Layar sempit: kapal singgah di sela antarbagian, bergantian kanan dan kiri, dan lewat di belakang kartu.
    else { lebarKapal = jepit(W * 0.31, 104, 190); simpul = [...document.querySelectorAll("main > section")].map((e, i) => ({ x: W * (i % 2 ? 0.25 : 0.75), y: docY(e) - parseFloat(getComputedStyle(e).marginTop) / 2 })); }
  }
  /** Tempat kapal di bawah air untuk posisi gulir g: x di layar, y di dokumen, arah hadap santai. */
  function diBawah(g: number) {
    let x: number, y: number;
    if (!simpul.length) { x = jalur + sin(g / 420) * goyang; y = g + V * (0.52 + 0.06 * sin(g / 330)); }
    else {
      const p = g + V * 0.52; let i = 0; while (i < simpul.length - 1 && p > simpul[i + 1].y) i++;
      const a = simpul[i], b = simpul[i + 1] ?? a, k = b === a ? 0 : halus(((p - a.y) / (b.y - a.y) - 0.24) / 0.52); x = antara(a.x, b.x, k); y = g + jepit(antara(a.y, b.y, k) - g, V * 0.14, V * 0.88);
    }
    const k = jepit((g - (S - turunAkhir)) / turunAkhir), hadap = simpul.length ? (0.5 - x / W) * 2.3 : -0.72;
    return { x: antara(x, dermaga.x, halus(k) * k), y: antara(y, dermaga.y, halus(k ** 0.8)), hadap: antara(hadap, 0.5, halus(k)) };
  }

  // ---------- gelembung dan percikan ----------
  const buih = document.createElement("div"); buih.className = "buih"; buih.setAttribute("aria-hidden", "true");
  const kolam = document.createElement("div"); kolam.className = "percik"; kolam.setAttribute("aria-hidden", "true"); const butir = Array.from({ length: 34 }, () => kolam.appendChild(document.createElement("i"))); let ke = 0;
  const gelembung = (x: number, y: number, kuat: number) => { const b = butir[ke++ % 20], u = gsap.utils.random(5, 9 + kuat * 9); gsap.killTweensOf(b); gsap.set(b, { x, y, width: u, height: u, opacity: 0.85, scale: 0.4 }); gsap.to(b, { x: x + gsap.utils.random(-26, 26), y: y - gsap.utils.random(70, 170), scale: 1, duration: 1.5, ease: "power1.out" }); gsap.to(b, { opacity: 0, duration: 0.6, delay: 0.9 }); };
  const cipratan = (x: number, y: number) => { for (let i = 20; i < 34; i++) { const b = butir[i], u = gsap.utils.random(6, 15), a = gsap.utils.random(-1, 1), naik = gsap.utils.random(50, 135) * (1.2 - Math.abs(a) * 0.6); gsap.killTweensOf(b); gsap.set(b, { x: x + a * lebarKapal * 0.4, y, width: u, height: u, opacity: 0.95, scale: 1 });
    gsap.to(b, { x: x + a * lebarKapal * 0.95, duration: 0.95, ease: "none" }); gsap.timeline().to(b, { y: y - naik, duration: 0.42, ease: "power2.out" }).to(b, { y: y + 24, duration: 0.53, ease: "power2.in" }).to(b, { opacity: 0, duration: 0.18 }, 0.77); } };

  // ---------- tiap bingkai ----------
  const ekor = new THREE.Vector3(); let g = scrollY, xLalu = NaN, yLalu = 0, vx = 0, vy = 0, t = WAKTU_FOTO, tabungan = 0, bawah: boolean | null = null, lambat = 0, siap = false, pudar = { diam: 1 };
  function bingkai(_: number, delta: number) {
    const dt = min(delta / 1000, 0.05), y0 = scrollY; g += (y0 - g) * (1 - exp(-dt / 0.17)); if (Math.abs(y0 - g) < 0.1) g = y0; if (siap) t += dt;
    // Bilah alamat di HP mengubah tinggi layar sambil digulir, jadi tingginya disusul pelan-pelan.
    if (V !== innerHeight) { V += (innerHeight - V) * (1 - exp(-dt / 0.25)); if (Math.abs(innerHeight - V) < 0.5) V = innerHeight; S = max(1, document.documentElement.scrollHeight - V); }
    // Gerak: u 0..1 dari permukaan ke jalur menyelam. Kapal langsung menuju bawah permukaan, tidak menunggu guliran.
    const uMentah = jepit((g - H * 0.02) / (H * 0.6)), u = halus(uMentah), b = diBawah(g), k = latar.getBoundingClientRect(), besar = k.width / lebarLatar;
    const x = antara(k.left + L.layar[0] * k.width, b.x, u ** 1.6), y = antara(k.top + y0 + L.layar[1] * k.height, max(b.y, H + lebarKapal * 0.55), u);
    const skala = antara(besar, (lebarKapal / PANJANG) * (2 * R) / K, u);
    if (Number.isNaN(xLalu)) { xLalu = x; yLalu = y; } const f = 1 - exp(-dt / 0.11), maju = dt > 0 ? 1 / dt : 0; vx += (jepit((x - xLalu) * maju, -4000, 4000) - vx) * f; vy += (jepit((y - yLalu) * maju, -6000, 6000) - vy) * f; xLalu = x; yLalu = y;
    // Kapal tertinggal sedikit di belakang guliran lalu mengejar, tapi tidak pernah keluar layar.
    const batas = V * 0.3, sisa = g - y0, layarY = y - g + antara(sisa, batas * tanh(sisa / batas), u), gerak = u > 0.02 ? 1 : u / 0.02;

    const naikTurun = tanh(vy / 700) * gerak, samping = tanh(vx / 380) * gerak, laju = Math.hypot(vx, vy), judul = 1 - u;
    kn.position.set(L.kapal[0], 0.62 + sin(t * 1.15 + 1) * 0.1, L.kapal[1]);
    kn.rotation.set((sin(t * 0.9) * 0.05 - 0.05) * antara(0.6, 1, judul) + naikTurun * 0.68, antara(b.hadap + sin(t * 0.4) * 0.12, 0.42 + sin(t * 0.3) * 0.05, judul) + samping * 1.05, sin(t * 1.05) * 0.05 - samping * 0.22);
    kn.putar(dt, min(26, laju / 45)); kn.pilot?.rotation.set(-0.05 + naikTurun * 0.18, sin(t * 0.55) * 0.3 + 0.1 - samping * 0.3, sin(t * 0.8) * 0.05);
    // Selama masih di permukaan, lambung di bawah garis air tidak digambar dan ada buih di sekelilingnya. Di balik ombak depan seluruh lambung terlihat.
    const px = (K / (2 * R)) * skala, yAir = layarY + y0 + 0.62 * px, lepas = halus((yAir - (H - ombak * 0.85)) / (ombak * 0.7)), geser = halus(g / (H * 0.1)), lb = 4.3 * px * antara(1, 0.85, Math.abs(naikTurun)), tb = 0.55 * px;
    garisAir.constant = lepas < 1 ? lepas * 1.7 : 9; air.style.opacity = String(1 - geser); buih.style.opacity = (geser * (1 - lepas) * 0.8).toFixed(3); buih.style.transform = `translate3d(${x - lb / 2}px, ${yAir - tb * 0.3}px, 0) scale(${lb / 200}, ${tb / 40})`;

    // Makin dalam makin biru, dan lampunya menyala.
    const dalam = halus((y - H * 0.9) / (H * 0.7)), gelap = halus((g / S - 0.3) / 0.35); for (const [w, a, z] of WARNA) w.lerpColors(a, z, dalam);
    kunci.intensity = antara(3.6, 2.7 - gelap * 0.7, dalam); tepi.intensity = antara(5, 3, dalam); sekitar.intensity = antara(0.5, 1.5, dalam); s.environmentIntensity = antara(0.85, 0.4, dalam);
    beam.visible = kn.lensa.visible = gelap > 0.01; beam.material.uniforms.uK.value = gelap; kn.lensa.material.opacity = gelap * 0.8;

    // Gelembung dari baling-baling, percikan saat menembus permukaan.
    ekor.set(0, 0, -2.6); kn.updateMatrixWorld(); kn.localToWorld(ekor).project(kam); const ex = x + ekor.x * K * skala / 2, ey = layarY + y0 - ekor.y * K * skala / 2, garis = H - V * 0.05;
    if (siap && ey > garis + 20) { tabungan += dt * (0.7 + min(laju / 70, 15)); while (tabungan > 1) { tabungan--; gelembung(ex, ey, min(1, laju / 900)); } }
    const kini = layarY + y0 > garis; if (bawah !== null && kini !== bawah && siap && Math.abs(garis - y0 - V / 2) < V) cipratan(x, garis + 14); bawah = kini;

    const tampak = K * skala * 0.42; kanvas.style.visibility = layarY > -tampak && layarY < V + tampak ? "" : "hidden"; if (kanvas.style.visibility) return;
    // Ketajaman kanvas mengikuti besar kapal di layar, dan turun kalau perangkatnya berat.
    const perlu = Math.round(min(1100, K * (u > 0.97 ? skala : 1) * min(devicePixelRatio, 2)) * mutu); if (Math.abs(perlu - penyangga) > penyangga * 0.12) { penyangga = perlu; r.setSize(perlu, perlu, false); kanvas.style.width = kanvas.style.height = `${K}px`; }
    kanvas.style.transform = `translate3d(${(x - K / 2).toFixed(2)}px, ${(layarY - K / 2).toFixed(2)}px, 0) scale(${skala.toFixed(4)})`; r.render(s, kam);
    if (siap && delta < 200) { lambat = delta > 24 ? lambat + 1 : max(0, lambat - 0.6); if (lambat > 40 && mutu > 0.5) { mutu *= 0.75; lambat = 0; } }
  }

  // ---------- mulai ----------
  const buang = () => { gsap.ticker.remove(bingkai); amati.disconnect(); kanvas.remove(); kolam.remove(); buih.remove(); air.remove(); diam.style.opacity = ""; kn.buang(); r.dispose(); };
  const amati = new ResizeObserver(() => { ukur(); xLalu = NaN; });
  try {
    ukur(); latar.append(air); document.body.append(kanvas, buih, kolam); kanvas.style.opacity = "0"; await Promise.all([air.decode().catch(() => {}), r.compileAsync(s, kam)]); bingkai(0, 0);
    kanvas.addEventListener("webglcontextlost", () => { document.documentElement.classList.remove("berkapal"); buang(); }, { once: true });
    amati.observe(document.body); gsap.ticker.add(bingkai);
    // Kapal 3D muncul tepat di atas gambarnya, baru gambarnya dilepas, jadi pergantiannya tidak kelihatan.
    gsap.timeline({ onComplete: () => { siap = true; } }).to(kanvas, { opacity: 1, duration: 0.35, ease: "none" }).to(pudar, { diam: 0, duration: 0.25, ease: "none", onUpdate: () => { diam.style.opacity = String(pudar.diam); } });
  } catch (e) { buang(); throw e; }
  return buang;
}
