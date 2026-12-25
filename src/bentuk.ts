// Alat bikin model 3D dari kode. Satu makhluk = satu geometri dengan warna per titik,
// lalu shader di bawah yang bikin dia meliuk, mengepak, atau bergoyang.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export type V3 = [number, number, number];
export type Warna = number | ((p: THREE.Vector3, n: THREE.Vector3) => THREE.Color | number);

export const campur = (a: number, b: number, k: number) => new THREE.Color(a).lerp(new THREE.Color(b), THREE.MathUtils.clamp(k, 0, 1));
/** Punggung gelap, perut terang: pola umum hewan laut. */
export const punggungPerut = (atas: number, bawah: number) => (_: THREE.Vector3, n: THREE.Vector3) => campur(bawah, atas, n.y * 0.9 + 0.55);

/** Titik kembar digabung, normal dan warna disimpan ringkas, supaya 108 biota hemat memori. */
function padat(a: THREE.BufferGeometry) {
  const p = a.attributes.position.array, n = a.attributes.normal.array, c = a.attributes.color.array, N = p.length / 3, idx = new Uint32Array(N);
  let besar = 1; while (besar < N * 2) besar *= 2;
  const P = new Float32Array(N * 3), M = new Int8Array(N * 4), C = new Uint16Array(N * 4), Q = new Int32Array(N * 9), tabel = new Int32Array(besar).fill(-1), q = new Int32Array(9); let isi = 0;
  for (let i = 0; i < N; i++) {
    const k = i * 3; let h = 0;
    for (let j = 0; j < 9; j++) { q[j] = Math.round(j < 3 ? p[k + j] * 2000 : j < 6 ? n[k + j - 3] * 32 : c[k + j - 6] * 1000); h = Math.imul(h ^ q[j], 0x9e3779b1); h ^= h >>> 15; }
    let t = h & (besar - 1), j: number;
    while ((j = tabel[t]) >= 0) { let sama = true; for (let m = 0; m < 9; m++) if (Q[j * 9 + m] !== q[m]) { sama = false; break; } if (sama) break; t = (t + 1) & (besar - 1); }
    if (j < 0) { j = isi++; tabel[t] = j; Q.set(q, j * 9); for (let m = 0; m < 3; m++) { P[j * 3 + m] = p[k + m]; M[j * 4 + m] = Math.round(n[k + m] * 127); C[j * 4 + m] = Math.round(Math.min(1, c[k + m]) * 65535); } C[j * 4 + 3] = 65535; }
    idx[i] = j;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(P.slice(0, isi * 3), 3)); g.setAttribute("normal", new THREE.BufferAttribute(M.slice(0, isi * 4), 4, true)); g.setAttribute("color", new THREE.BufferAttribute(C.slice(0, isi * 4), 4, true));
  g.setIndex(new THREE.BufferAttribute(isi < 65536 ? new Uint16Array(idx) : idx, 1)); return g;
}

export class Bentuk {
  private bagian: THREE.BufferGeometry[] = [];

  tambah(geo: THREE.BufferGeometry, warna: Warna, pos: V3 = [0, 0, 0], rot: V3 = [0, 0, 0], skala: V3 | number = 1) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal") g.deleteAttribute(k);
    const s = typeof skala === "number" ? new THREE.Vector3(skala, skala, skala) : new THREE.Vector3(...skala);
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), s));
    const p = g.attributes.position, n = g.attributes.normal, c = new Float32Array(p.count * 3);
    const vp = new THREE.Vector3(), vn = new THREE.Vector3(), w = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      if (typeof warna === "number") w.set(warna);
      else { const h = warna(vp.fromBufferAttribute(p, i), vn.fromBufferAttribute(n, i)); w.set(h as THREE.ColorRepresentation); }
      w.toArray(c, i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(c, 3));
    this.bagian.push(g);
    return this;
  }

  /** Bagian yang sama di kiri dan kanan. */
  pasang(geo: THREE.BufferGeometry, warna: Warna, pos: V3 = [0, 0, 0], rot: V3 = [0, 0, 0], skala: V3 = [1, 1, 1]) {
    this.tambah(geo, warna, pos, rot, skala);
    const g = (geo.index ? geo.toNonIndexed() : geo.clone()).applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(...skala)));
    for (const a of [g.attributes.position, g.attributes.normal]) for (let i = 0; i < a.count; i++) a.setX(i, -a.getX(i));
    for (const a of [g.attributes.position, g.attributes.normal]) for (let i = 0; i < a.count; i += 3) { const x = a.getX(i + 1), y = a.getY(i + 1), z = a.getZ(i + 1); a.setXYZ(i + 1, a.getX(i + 2), a.getY(i + 2), a.getZ(i + 2)); a.setXYZ(i + 2, x, y, z); }
    return this.tambah(g, warna);
  }

  mata(x: number, y: number, z: number, r: number, iris = 0x10161f, putih = 0xffffff) {
    const b = bola(1, 1, 1, 14);
    this.pasang(b, putih, [x, y, z], [0, 0, 0], [r, r, r]);
    this.pasang(b, iris, [x + r * 0.42, y, z + r * 0.18], [0, 0, 0], [r * 0.7, r * 0.7, r * 0.7]);
    return this.pasang(b, 0xffffff, [x + r * 0.98, y + r * 0.28, z + r * 0.38], [0, 0, 0], [r * 0.18, r * 0.18, r * 0.18]);
  }

  jadi() {
    const g = padat(mergeGeometries(this.bagian)!);
    g.computeBoundingSphere();
    g.boundingSphere!.radius *= 1.35;
    return g;
  }
}

export const bola = (x: number, y: number, z: number, seg = 22) => new THREE.SphereGeometry(1, seg, Math.ceil(seg * 0.7)).scale(x, y, z);

/** Badan dari irisan elips: [z, lebar, tinggi, geser y]. Urut dari kepala (z besar) ke ekor. */
export function loft(irisan: number[][], panjangSeg = 44, keliling = 24) {
  const kurva = [1, 2, 3].map((k) => new THREE.CatmullRomCurve3(irisan.map((r, i) => new THREE.Vector3(i, r[k] ?? 0, 0)), false, "catmullrom", 0.35));
  const kz = new THREE.CatmullRomCurve3(irisan.map((r, i) => new THREE.Vector3(i, r[0], 0)), false, "catmullrom", 0.35);
  const pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= panjangSeg; i++) {
    const u = i / panjangSeg, z = kz.getPoint(u).y, w = Math.max(0.004, kurva[0].getPoint(u).y), h = Math.max(0.004, kurva[1].getPoint(u).y), y = kurva[2].getPoint(u).y;
    for (let j = 0; j < keliling; j++) { const a = (j / keliling) * Math.PI * 2; pos.push(Math.cos(a) * w, y + Math.sin(a) * h, z); }
  }
  for (let i = 0; i < panjangSeg; i++) for (let j = 0; j < keliling; j++) {
    const a = i * keliling + j, b = i * keliling + ((j + 1) % keliling), c = a + keliling, d = b + keliling;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

/** Sirip tipis di bidang tegak (z, y), bentuknya mulus. */
export function sirip(titik: number[][], tebal = 0.05) {
  const k = new THREE.CatmullRomCurve3(titik.map(([z, y]) => new THREE.Vector3(z, y, 0)), true, "catmullrom", 0.4);
  const s = new THREE.Shape(k.getPoints(titik.length * 6).map((p) => new THREE.Vector2(p.x, p.y)));
  return new THREE.ExtrudeGeometry(s, { depth: tebal, bevelEnabled: false }).translate(0, 0, -tebal / 2).rotateY(-Math.PI / 2);
}

/** Tabung melengkung yang mengecil di ujung. */
export function tentakel(titik: V3[], r0: number, r1: number, seg = 16, keliling = 9) {
  const k = new THREE.CatmullRomCurve3(titik.map((p) => new THREE.Vector3(...p)));
  const g = new THREE.TubeGeometry(k, seg, 1, keliling), p = g.attributes.position, v = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    const u = Math.floor(i / (keliling + 1)) / seg; k.getPointAt(u, c);
    v.fromBufferAttribute(p, i).sub(c).multiplyScalar(r0 + (r1 - r0) * u).add(c); p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

// ---------- bahan ----------
export const WAKTU = { value: 0 };
/** Letak kapal, buat bayangannya di dasar. */
export const RUNDUK = { value: 1 };
export const KAPAL = { value: new THREE.Vector3(0, -6, 0) };

/** Peta bayangan lembut di dasar laut, diisi dunia.ts saat menyebar hiasan. x, z, l, p = letak dan ukurannya di dunia. */
export const BAYANG = { x: -728, z: -468, l: 1248, p: 936, tex: new THREE.DataTexture(new Uint8Array(2560 * 1920), 2560, 1920, THREE.RedFormat) };
BAYANG.tex.magFilter = THREE.LinearFilter; BAYANG.tex.minFilter = THREE.LinearMipmapLinearFilter; BAYANG.tex.generateMipmaps = true; BAYANG.tex.anisotropy = 4;

let derauTex: THREE.DataTexture;
/** Tekstur 256x256 yang bisa diulang: R derau, GB kemiringannya (buat tonjolan halus), A derau rapat. Jauh lebih murah daripada dihitung di shader. */
export function teksturDerau() {
  if (derauTex) return derauTex;
  const n = 256, h = (v: number) => v * v * v * (v * (v * 6 - 15) + 10), lapis = [16, 32, 64, 128].map((k) => ({ k, g: Array.from({ length: k * k }, () => Math.random()) }));
  const t = new Float32Array(n * n), r = new Float32Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) lapis.forEach(({ k, g }, l) => {
    const fx = (x / n) * k, fy = (y / n) * k, X = Math.floor(fx), Y = Math.floor(fy), u = h(fx - X), v = h(fy - Y), q = (a: number, b: number) => g[(b % k) * k + (a % k)];
    const w = (q(X, Y) * (1 - u) + q(X + 1, Y) * u) * (1 - v) + (q(X, Y + 1) * (1 - u) + q(X + 1, Y + 1) * u) * v; t[y * n + x] += w * [0.5, 0.27, 0.15, 0.08][l]; if (l > 1) r[y * n + x] += w * 0.5;
  });
  const d = new Uint8Array(n * n * 4), T = (x: number, y: number) => t[(y & 255) * n + (x & 255)];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = y * n + x; d.set([t[k] * 255, 127.5 + (T(x + 1, y) - T(x - 1, y)) * 900, 127.5 + (T(x, y + 1) - T(x, y - 1)) * 900, r[k] * 255].map((v) => Math.max(0, Math.min(255, v))), k * 4); }
  derauTex = new THREE.DataTexture(d, n, n); derauTex.wrapS = derauTex.wrapT = THREE.RepeatWrapping; derauTex.magFilter = THREE.LinearFilter; derauTex.minFilter = THREE.LinearMipmapLinearFilter; derauTex.generateMipmaps = true; derauTex.anisotropy = 8; derauTex.needsUpdate = true;
  return derauTex;
}

export interface Gerak {
  /** Posisi z kepala dan panjang badan, buat hitung seberapa jauh dari kepala. */
  kepala?: number; panjang?: number;
  /** Ayunan ekor ke samping dan ke atas-bawah, dan rapatnya gelombang. */
  ekorX?: number; ekorY?: number; gelombang?: number;
  /** Kepakan: kekuatan, mulai dari jarak x berapa, keterlambatan ujung. */
  kepak?: number; kepakMulai?: number; kepakLambat?: number;
  /** Goyang tumbuhan. */
  goyang?: number;
  /** 1 = butir dan riak pasir buat dasar laut. */
  pasir?: number;
  /** Rapatnya sisik ikan (0 = kulit polos), basah-mengilapnya kulit, kasarnya permukaan. */
  sisik?: number; kilap?: number; kasar?: number;
  /** Kulit bangkai: 1 pelat besi berkarat, 2 papan kayu, 3 panel aluminium. */
  bangkai?: 1 | 2 | 3;
  /** Hiasan: setinggi ini pangkalnya lebih gelap, supaya tampak menapak. */
  teduh?: number;
  /** Hewan tembus pandang: sisa kepekatan di tengah badan. Denyut payung ubur-ubur dan ayunan juntaiannya. */
  tembus?: number; denyut?: number; juntai?: number;
}

// Sambungan pelat, paku keling, lelehan karat, dan serat papan. Bidang datar memakai arah lain supaya garisnya tidak menumpuk.
const PELAT = (y: string, z: string, paku: string) => `{ vec3 nA = normalize(cross(dFdx(vAsal), dFdy(vAsal))); vec2 q = abs(nA.y) > .72 ? vAsal.zx : abs(nA.z) > .72 ? vAsal.xy : vAsal.zy; float b = floor(q.y / ${y}); vec2 f = vec2(fract(q.x / ${z} + b * .5), fract(q.y / ${y})), e = min(f, 1. - f) * vec2(${z}, ${y}); float w = max(fwidth(q.x), fwidth(q.y)), pudar = dekat * (1. - smoothstep(.05, .22, w)), garis = smoothstep(.045 + w, .012, min(e.x, e.y));
  outgoingLight *= 1. - garis * .3 * pudar; outgoingLight *= 1. + smoothstep(.1, .05, abs(e.y - .1)) * .12 * pudar; vec2 pk = vec2(fract(q.x * ${paku}) - .5, (e.y - .11) * ${paku}); outgoingLight *= 1. + (smoothstep(.3, .1, length(pk)) - smoothstep(.42, .3, length(pk + vec2(.05, .1))) * .5) * .5 * dekat * (1. - smoothstep(.015, .06, w)); `;
const KULIT_BANGKAI = ["",
  PELAT("1.35", "5.2", "4.5") + `float leleh = texture2D(uDerau, vec2(vAsal.z * .55 + vAsal.x * .3, vAsal.y * .035)).r, bercak = texture2D(uDerau, vec2(vAsal.z, vAsal.y + vAsal.x) * .11).r; outgoingLight *= mix(vec3(1.), mix(vec3(.62, .54, .5), vec3(1.3, 1.02, .82), leleh * .6 + bercak * .55), .7); }`,
  `{ float coklat = smoothstep(.03, .1, diffuseColor.r - diffuseColor.b) * smoothstep(.5, .3, diffuseColor.r); vec3 nA = normalize(cross(dFdx(vAsal), dFdy(vAsal))); vec2 q = abs(nA.y) > .72 ? vAsal.zx : vAsal.zy; float serat = texture2D(uDerau, vec2(q.x * .05, q.y * 1.1)).r, urat = texture2D(uDerau, vec2(q.x * .16, q.y * 3.7)).a, f = fract(q.y / .36), w = fwidth(q.y), garis = smoothstep(.09 + w, .02, min(f, 1. - f)) * (1. - smoothstep(.06, .2, w)); outgoingLight *= mix(1., (.5 + serat * .75 + urat * .35) * (1. - garis * .45), coklat * dekat); }`,
  PELAT(".72", "1.15", "7.") + `float kusam = texture2D(uDerau, vec2(vAsal.z + vAsal.x * .4, vAsal.y + vAsal.x) * .16).r; outgoingLight *= .74 + kusam * .55; }`,
];

/** Lambert supaya ringan di laptop sekolah. mengilap = true hanya buat kapal. */
export function bahan(g: Gerak = {}, mengilap = false) {
  const fase = { value: 0 };
  const m = mengilap ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, side: THREE.DoubleSide }) : new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  if (g.tembus) { m.transparent = true; m.depthWrite = false; m.forceSinglePass = true; }
  m.onBeforeCompile = (s: THREE.WebGLProgramParametersWithUniforms) => {
    Object.assign(s.uniforms, {
      uT: WAKTU, uF: fase, uKapal: KAPAL, uRunduk: RUNDUK, uDerau: { value: teksturDerau() }, uBayang: { value: BAYANG.tex }, uPasir: { value: g.pasir ?? 0 }, uKulit: { value: new THREE.Vector4(g.sisik ?? 0, g.kilap ?? 0.5, g.kasar ?? 0.35, g.teduh ?? 0) },
      uBadan: { value: new THREE.Vector3(g.kepala ?? 1, g.panjang ?? 2, g.gelombang ?? 3) },
      uEkor: { value: new THREE.Vector2(g.ekorX ?? 0, g.ekorY ?? 0) },
      uKepak: { value: new THREE.Vector3(g.kepak ?? 0, g.kepakMulai ?? 0, g.kepakLambat ?? 0.2) },
      uGoyang: { value: g.goyang ?? 0 }, uUbur: { value: new THREE.Vector3(g.denyut ?? 0, g.juntai ?? 0, g.tembus ?? 1) },
    });
    s.vertexShader = s.vertexShader
      .replace("#include <common>", `#include <common>
        uniform vec3 uKapal; uniform float uRunduk, uT, uF, uGoyang; uniform vec3 uBadan, uKepak; uniform vec2 uEkor; uniform vec3 uUbur; varying vec3 vDunia, vAsal;`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        vAsal = position;
        { float u = clamp((uBadan.x - transformed.z) / uBadan.y, 0., 1.2);
          float g = sin(uF - u * uBadan.z) * u * u; transformed.xy += uEkor * g;
          float s = max(abs(transformed.x) - uKepak.y, 0.); transformed.y += sin(uF - s * uKepak.z) * uKepak.x * s;
          transformed.xz *= 1. + sin(uF + min(transformed.y, 0.) * .8) * uUbur.x; float jt = max(-transformed.y - .2, 0.); transformed.xz += vec2(sin(uF * .5 + jt * .9 + position.x), cos(uF * .43 + jt * .8 + position.z)) * uUbur.y * jt;
          #ifdef USE_INSTANCING
          float f = uT + instanceMatrix[3].x * .35 + instanceMatrix[3].z * .2;
          transformed.x += sin(f) * uGoyang * max(transformed.y, 0.); transformed.z += cos(f * .8) * uGoyang * .6 * max(transformed.y, 0.);
          // Hiasan di antara kamera dan kapal merunduk supaya kapal selalu terlihat.
          if (uRunduk > .5 && cameraPosition.y < 0.) { vec3 o = (modelMatrix * instanceMatrix[3]).xyz; vec2 ab = uKapal.xz - cameraPosition.xz, ao = o.xz - cameraPosition.xz; float skala = length(instanceMatrix[1].xyz), n = dot(ao, ab) / max(dot(ab, ab), .01);
            float samping = 1. - smoothstep(1.8 + skala * 1.1, 3.4 + skala * 1.4, length(ao - ab * n)), antara = smoothstep(-.4, -.1, n) * (1. - smoothstep(.72, .98, n)), tinggi = smoothstep(-1.5, .5, o.y + skala * 3.2 + 2. - mix(cameraPosition.y, uKapal.y, clamp(n, 0., 1.)));
            transformed *= 1. - .9 * samping * antara * tinggi; }
          #else
          transformed.x += sin(uT * 1.4 + transformed.z * 1.7 + transformed.x) * uGoyang * max(transformed.y, 0.);
          #endif
        }`)
      .replace("#include <project_vertex>", `#include <project_vertex>
        { vec4 w = vec4(transformed, 1.);
          #ifdef USE_INSTANCING
          w = instanceMatrix * w;
          #endif
          vDunia = (modelMatrix * w).xyz; }`);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>
        uniform float uT, uPasir; uniform vec3 uKapal, uUbur; uniform vec4 uKulit; varying vec3 vDunia, vAsal;
        uniform sampler2D uDerau, uBayang; float butir(vec2 p) { return texture2D(uDerau, p).r; }
        float kaustik(vec2 uv, float t) {
          vec2 p = mod(uv * 6.2831, 6.2831) - 250., i = p; float c = 1.;
          for (int n = 0; n < 3; n++) { float q = t * (1. - 3.5 / float(n + 1));
            i = p + vec2(cos(q - i.x) + sin(q + i.y), sin(q - i.y) + cos(q + i.x));
            c += 1. / length(vec2(p.x / (sin(i.x + q) / .005), p.y / (cos(i.y + q) / .005))); }
          c = 1.17 - pow(c / 3., 1.4); c = pow(abs(c), 8.); return c >= 0. ? min(c, 1.4) : 0.;
        }`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
        float dekat = smoothstep(62., 18., distance(vDunia, cameraPosition));
        vec2 kd = uPasir > .5 ? vDunia.xz + vDunia.y * vec2(.37, .61) : vAsal.zy + vAsal.x * vec2(.53, .71);
        vec4 d1 = texture2D(uDerau, kd * (uPasir > .5 ? .035 : .16)), d2 = texture2D(uDerau, kd * (uPasir > .5 ? .21 : .6));
        // Butir halus yang baru muncul dari dekat, supaya permukaan tidak tampak buram.
        float rapat = smoothstep(30., 8., distance(vDunia, cameraPosition)); vec4 d3 = rapat > .01 ? texture2D(uDerau, kd * (uPasir > .5 ? .83 : 2.1)) : vec4(.5);
        if (dekat > .01) {
          vec2 kg = (d1.gb - .5) * .9 + (d2.gb - .5) + (d3.gb - .5) * .7 * rapat;
          if (uPasir > .5) { float fr = vDunia.x * 2.1 + vDunia.z * .9 + d1.r * 11.; float rt = smoothstep(.8, .97, abs(normalize(cross(dFdx(vDunia), dFdy(vDunia))).y)); kg = kg * .9 + vec2(.92, .38) * cos(fr) * .2 * rt; }
          else kg *= uKulit.z * 1.5;
          normal = normalize(normal + (viewMatrix * vec4(kg.x, 0., kg.y, 0.)).xyz * dekat);
        }`)
      .replace("#include <opaque_fragment>", `
        float naung = 0.;
        { vec3 vp = normalize(vViewPosition), nn = normalize(normal); outgoingLight *= 1. + (d3.a - .5) * .5 * rapat;
          if (uPasir > .5) {
            naung = texture2D(uBayang, (vDunia.xz - vec2(${BAYANG.x.toFixed(1)}, ${BAYANG.z.toFixed(1)})) / vec2(${BAYANG.l.toFixed(1)}, ${BAYANG.p.toFixed(1)})).r; outgoingLight *= mix(vec3(1.), vec3(.36, .47, .56), naung);
            outgoingLight *= mix(1., .66 + d1.r * .42 + d2.a * .28, .35 + dekat * .65);
            vec2 q = vDunia.xz - uKapal.xz; float t = uKapal.y - vDunia.y; outgoingLight *= 1. - .5 * exp(-dot(q, q) / 5.) * smoothstep(16., 2., t) * step(0., t);
          } else {
            outgoingLight *= mix(1., .8 + d1.r * .26 + d2.a * .16, dekat);
            if (uKulit.x > 0.) { vec2 s = vAsal.zy * uKulit.x; float baris = floor(s.y); s.x += mod(baris, 2.) * .5; vec2 c = fract(s) - .5; float r = length(c * vec2(1., .9) + vec2(.22, 0.)), pudar = dekat * (1. - smoothstep(.25, .7, fwidth(s.x) + fwidth(s.y)));
              outgoingLight *= 1. + ((smoothstep(.66, .2, r) - .62) * .42) * pudar; }
            if (uKulit.w > 0.) outgoingLight *= mix(.42, 1., smoothstep(0., uKulit.w, vAsal.y));
            ${g.bangkai ? `outgoingLight = outgoingLight * 1.3 + diffuseColor.rgb * vec3(.3, .4, .42); ${KULIT_BANGKAI[g.bangkai]}` : ""}
            // kilau basah: dari matahari di atas dan dari arah kamera (lampu kapal)
            vec3 hs = normalize(vp + normalize((viewMatrix * vec4(-.5, 1., .35, 0.)).xyz));
            outgoingLight += outgoingLight * (pow(max(dot(nn, hs), 0.), 34.) * 1.7 + pow(max(dot(nn, vp), 0.), 60.) * .5) * uKulit.y + vec3(.5, .7, .75) * pow(max(dot(nn, hs), 0.), 70.) * uKulit.y * .16 * smoothstep(-120., -10., vDunia.y);
          }
          #ifdef USE_FOG
          float tepi = pow(max(1. - abs(dot(vp, nn)), 0.), 3.); outgoingLight += (fogColor * 1.1 + .012) * tepi * (1. - uPasir) * .6;
          #endif
          if (uUbur.z < 1.) { float r = pow(max(1. - abs(dot(vp, nn)), 0.), 1.6); diffuseColor.a = clamp(uUbur.z + r * .75, 0., 1.); outgoingLight += diffuseColor.rgb * r * .3; }
        }
        { float redup = smoothstep(-95., -8., vDunia.y) * step(vDunia.y, -.3) * smoothstep(75., 45., distance(vDunia, cameraPosition));
          if (redup > .01) outgoingLight += diffuseColor.rgb * vec3(.85, 1., .9) * kaustik(vDunia.xz * .055, uT * .55) * redup * .9 * (1. - naung * .8); }
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => "selam" + (g.bangkai ?? 0);
  return Object.assign(m, { fase });
}
export type Bahan = ReturnType<typeof bahan>;

/** Hitungan goyang yang sama dengan shader, buat menempelkan cahaya ke badan. */
export function geser(g: Gerak, fase: number, p: THREE.Vector3) {
  const u = THREE.MathUtils.clamp(((g.kepala ?? 1) - p.z) / (g.panjang ?? 2), 0, 1.2);
  const a = Math.sin(fase - u * (g.gelombang ?? 3)) * u * u;
  p.x += (g.ekorX ?? 0) * a; p.y += (g.ekorY ?? 0) * a;
  const s = Math.max(Math.abs(p.x) - (g.kepakMulai ?? 0), 0);
  p.y += Math.sin(fase - s * (g.kepakLambat ?? 0.2)) * (g.kepak ?? 0) * s;
  const k = 1 + Math.sin(fase + Math.min(p.y, 0) * 0.8) * (g.denyut ?? 0), jt = Math.max(-p.y - 0.2, 0) * (g.juntai ?? 0), x0 = p.x, z0 = p.z; p.x = x0 * k + Math.sin(fase * 0.5 + (jt / (g.juntai || 1)) * 0.9 + x0) * jt; p.z = z0 * k + Math.cos(fase * 0.43 + (jt / (g.juntai || 1)) * 0.8 + z0) * jt;
  return p;
}
