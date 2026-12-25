// Material HD dan model dekat: Nenek Sagara, pilot Kunang, dan kapal Cakrawala.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Bentuk, bola, campur, sirip, tentakel, type V3, type Warna } from "./bentuk";

const { sin, cos, PI, abs, pow } = Math, TAU = PI * 2;

/** Derau halus beresolusi tinggi (half float), dipakai material, awan, dan riak air. */
let derauTex: THREE.DataTexture;
export function derauHD() {
  if (derauTex) return derauTex;
  const n = 256, d = new Uint16Array(n * n * 4), h = (v: number) => v * v * v * (v * (v * 6 - 15) + 10);
  let benih = 7; const acak = () => { benih = (benih * 16807) % 2147483647; return benih / 2147483647; };
  const lapis = [8, 16, 32, 64].map((k) => ({ k, g: Array.from({ length: k * k }, acak) }));
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let s = 0, a = 0.5;
    for (const { k, g } of lapis) {
      const fx = (x / n) * k, fy = (y / n) * k, X = Math.floor(fx), Y = Math.floor(fy), u = h(fx - X), v = h(fy - Y), q = (i: number, j: number) => g[(j % k) * k + (i % k)];
      s += a * ((q(X, Y) * (1 - u) + q(X + 1, Y) * u) * (1 - v) + (q(X, Y + 1) * (1 - u) + q(X + 1, Y + 1) * u) * v); a *= 0.5;
    }
    d.fill(THREE.DataUtils.toHalfFloat(s / 0.9375), (y * n + x) * 4, (y * n + x) * 4 + 4);
  }
  derauTex = new THREE.DataTexture(d, n, n, THREE.RGBAFormat, THREE.HalfFloatType);
  derauTex.wrapS = derauTex.wrapT = THREE.RepeatWrapping; derauTex.magFilter = THREE.LinearFilter; derauTex.minFilter = THREE.LinearMipmapLinearFilter; derauTex.generateMipmaps = true; derauTex.anisotropy = 4; derauTex.needsUpdate = true;
  return derauTex;
}

type Jenis = "kayu" | "cat" | "logam" | "kain" | "kulit" | "rambut" | "karet" | "halus" | "lambung";
const SIFAT: Record<Jenis, [kasar: number, logam: number, kode: string]> = {
  kayu: [0.62, 0, `float p = vAsal.x / .3, garis = smoothstep(.46, .495, abs(fract(p) - .5)) * (1. - smoothstep(.15, .6, fwidth(p))); float s = D(vec2(vAsal.x * .9 + floor(p) * .37, vAsal.z * .05 + floor(p) * .21)); float s2 = D(vec2(vAsal.x * 3.1, vAsal.z * .16 + vAsal.y * .4));
    diffuseColor.rgb *= (.55 + s * .6 + s2 * .35) * (1. - garis * .7); tinggi = s2 * .006 - garis * .02; kasar = .75 - s * .25;`],
  cat: [0.36, 0, `float s = D(vAsal.zy * .21 + vAsal.x * .17), s2 = D(vAsal.zy * vec2(.9, 2.6) + vAsal.x); diffuseColor.rgb *= .84 + s * .32; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.62, .5, .4), smoothstep(.62, .8, s2) * .45); kasar = .26 + s2 * .3; tinggi = s2 * .003;`],
  logam: [0.3, 0.85, `float s = D(vAsal.zy * .8 + vAsal.x * .6); diffuseColor.rgb *= .8 + s * .4; kasar = .2 + s * .32;`],
  kain: [0.92, 0, `float s = D(vAsal.xy * .55 + vAsal.z * .4); float t = sin(vAsal.x * 210.) * sin(vAsal.y * 210.); diffuseColor.rgb *= .8 + s * .36 + t * .05; tinggi = s * .03 + t * .0006;`],
  kulit: [0.52, 0, `float s = D(vAsal.xy * 2.1 + vAsal.z); diffuseColor.rgb *= .94 + s * .12; tinggi = s * .0015; kasar = .46 + s * .16;`],
  rambut: [0.5, 0, `float a = atan(vAsal.x, vAsal.z - .02), s = D(vec2(a * 2.6, vAsal.y * .35)), t = sin(a * 95. + s * 26.); diffuseColor.rgb *= .8 + s * .3 + t * .09; tinggi = t * .0005 + s * .003; kasar = .55 + s * .2;`],
  karet: [0.85, 0, `diffuseColor.rgb *= .8 + D(vAsal.zy) * .4;`],
  halus: [0.12, 0, ""],
  lambung: [0.4, 0, `float v = vPapan.y, l = v * 11., garis = smoothstep(.37, .5, abs(fract(l) - .5)) * (1. - smoothstep(.12, .5, fwidth(l))); float s = D(vec2(vAsal.z * .06, floor(l) * .23 + v)), s2 = D(vec2(vAsal.z * .45, vAsal.y * .3));
    vec3 c = vec3(.86, .78, .62); c = mix(c, vec3(.022, .15, .19), step(v, .83)); c = mix(c, vec3(.92, .55, .1), step(abs(v - .8), .018));
    c = mix(c, vec3(.5, .055, .035), step(vAsal.y, .16)); c = mix(c, vec3(.88, .8, .66), step(abs(vAsal.y - .2), .055));
    c *= (.74 + s * .3 + s2 * .22) * (1. - garis * .42); c = mix(c, c * vec3(.55, .42, .32), smoothstep(.55, .75, D(vec2(vAsal.z * .9, vAsal.y * .11))) * smoothstep(1.6, .1, vAsal.y) * .6);
    diffuseColor.rgb = c; tinggi = s2 * .005 - garis * .008; kasar = .32 + s2 * .3 - smoothstep(.9, .2, vAsal.y) * .15;`],
};

export function hd(jenis: Jenis, opsi: THREE.MeshStandardMaterialParameters = {}) {
  const [kasar, logam, kode] = SIFAT[jenis];
  const m = new THREE.MeshStandardMaterial({ vertexColors: jenis !== "lambung", roughness: kasar, metalness: logam, side: jenis === "lambung" ? THREE.DoubleSide : THREE.FrontSide, ...opsi });
  if (!kode) return m;
  m.onBeforeCompile = (s) => {
    s.uniforms.uDerauHD = { value: derauHD() };
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n varying vec3 vAsal; varying vec2 vPapan; ${jenis === "lambung" ? "attribute vec2 papan;" : ""}`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>\n vAsal = position; vPapan = ${jenis === "lambung" ? "papan" : "vec2(0.)"};`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\n varying vec3 vAsal; varying vec2 vPapan; uniform sampler2D uDerauHD; float D(vec2 p) { return texture2D(uDerauHD, p).r; }")
      .replace("#include <color_fragment>", `#include <color_fragment>\n float tinggi = 0., kasar = roughness; { ${kode} }`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = kasar;")
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
        { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1);
          vec3 g = sign(det) * (dFdx(tinggi) * r1 + dFdy(tinggi) * r2); normal = normalize(abs(det) * normal - g * 1.4); }`)
      .replace("#include <opaque_fragment>", `${jenis === "kulit" ? "outgoingLight += diffuseColor.rgb * vec3(.9, .28, .14) * pow(max(1. - abs(dot(normal, normalize(vViewPosition))), 0.), 2.) * .3;" : ""}\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => "hd-" + jenis;
  return m;
}

/** Kumpulan bentuk per jenis material, lalu dijadikan satu grup. */
class Rakit {
  private isi = new Map<Jenis, Bentuk>();
  b(j: Jenis) { if (!this.isi.has(j)) this.isi.set(j, new Bentuk()); return this.isi.get(j)!; }
  jadi() {
    const g = new THREE.Group();
    for (const [j, b] of this.isi) { const m = new THREE.Mesh(b.jadi(), hd(j)); m.castShadow = m.receiveShadow = true; g.add(m); }
    return g;
  }
}
const kotak = (x: number, y: number, z: number, r = 0.05) => new RoundedBoxGeometry(x, y, z, 3, Math.min(r, x / 2.01, y / 2.01, z / 2.01));
const nyala = (warna: number, kuat: number) => new THREE.MeshStandardMaterial({ color: 0x20140a, emissive: warna, emissiveIntensity: kuat, roughness: 0.3 });

// ---------- manusia ----------
interface Wajah { kulit: number; rambut: number; tua: boolean }
/** Kepala, pusat di tengah tengkorak, tinggi sekitar 0,8. */
export function kepala({ kulit, rambut, tua }: Wajah) {
  const r = new Rakit(), k = r.b("kulit"), gelap = new THREE.Color(kulit).multiplyScalar(0.62).getHex(), merah = campur(kulit, 0xe0503a, 0.42).getHex();
  const muka: Warna = (p) => { const pipi = Math.max(0, 1 - Math.hypot(abs(p.x) - 0.17, p.y + 0.08) / 0.12) * (p.z > 0.1 ? 1 : 0); return campur(kulit, merah, pipi * 0.75); };
  // tengkorak dan rahang jadi satu permukaan mulus
  const g = new THREE.SphereGeometry(1, 72, 54), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), bawah = Math.max(0, -y);
    const lebar = 0.315 * (1 - bawah * bawah * 0.3) + Math.exp(-pow((y + 0.28) * 3.2, 2)) * 0.016;
    let dz = z * (z > 0 ? 0.31 : 0.33); if (z > 0) dz += Math.exp(-(x * x * 16 + pow((y + 0.86) * 4, 2))) * 0.05 - Math.exp(-(pow((abs(x) - 0.36) * 5.5, 2) + pow((y - 0.1) * 6, 2))) * 0.022;
    p.setXYZ(i, x * lebar, y * (y > 0 ? 0.36 : 0.375), dz);
  }
  g.computeVertexNormals(); k.tambah(g, muka);
  // hidung, telinga
  k.tambah(tentakel([[0, 0.075, 0.288], [0, 0, 0.33], [0, -0.052, 0.362]], 0.026, 0.044, 14, 16), kulit).tambah(bola(0.046, 0.04, 0.044, 24), campur(kulit, merah, 0.35).getHex(), [0, -0.058, 0.352]).pasang(bola(0.027, 0.023, 0.028, 16), kulit, [0.035, -0.066, 0.326]);
  k.pasang(bola(0.03, 0.082, 0.055, 24), kulit, [0.315, -0.005, -0.01], [0, 0.35, 0.1]).pasang(new THREE.TorusGeometry(0.05, 0.013, 10, 24, 4.4), kulit, [0.334, 0.005, 0], [0, PI / 2 + 0.3, 0.9]);
  // mata, dengan kelopak dan bulu mata
  const h = r.b("halus"), my = 0.035, mx = 0.112, mz = 0.262, s = tua ? 0.053 : 0.06;
  h.pasang(bola(s, s, s * 0.8, 28), 0xf7f2ea, [mx, my, mz]).pasang(bola(s * 0.56, s * 0.58, s * 0.3, 24), tua ? 0x4a2c17 : 0x3a2010, [mx - 0.003, my - 0.002, mz + s * 0.6]).pasang(bola(s * 0.3, s * 0.32, s * 0.2, 18), 0x080506, [mx - 0.003, my - 0.002, mz + s * 0.76]).pasang(bola(s * 0.12, s * 0.12, s * 0.08, 10), 0xffffff, [mx + 0.011, my + 0.015, mz + s * 0.92]);
  const kelopak = new THREE.SphereGeometry(1, 30, 14, 0, TAU, 0, PI * (tua ? 0.25 : 0.2));
  k.pasang(kelopak, campur(kulit, gelap, 0.14).getHex(), [mx, my, mz], [0.42, 0, 0], [s * 1.17, s * 1.17, s * 1.0]);
  k.pasang(kelopak, kulit, [mx, my, mz], [PI - 0.42, 0, 0], [s * 1.14, s * 1.08, s * 0.95]);
  const rb = r.b("rambut");
  rb.pasang(tentakel([[mx - 0.062, 0.118, 0.288], [mx, 0.143, 0.285], [mx + 0.078, 0.112, 0.25]], 0.014, 0.007, 16, 8), rambut, [0, 0, 0]);
  // mulut tersenyum: bibir, gigi
  k.tambah(tentakel([[-0.1, -0.135, 0.262], [-0.055, -0.168, 0.299], [0, -0.177, 0.31], [0.055, -0.168, 0.299], [0.1, -0.135, 0.262]], 0.012, 0.012, 30, 10), campur(kulit, 0xb03838, 0.55).getHex());
  k.tambah(tentakel([[-0.095, -0.137, 0.264], [-0.05, -0.2, 0.292], [0, -0.217, 0.301], [0.05, -0.2, 0.292], [0.095, -0.137, 0.264]], 0.013, 0.013, 30, 10), campur(kulit, 0xb03838, 0.5).getHex());
  h.tambah(bola(0.068, 0.02, 0.018, 24), 0xfffaf0, [0, -0.187, 0.29]);
  if (tua) {
    // garis senyum dan kerut mata
    for (const l of [[[0.062, -0.055, 0.312], [0.108, -0.1, 0.287], [0.122, -0.15, 0.255]], [[0.178, 0.045, 0.248], [0.206, 0.062, 0.222], [0.228, 0.082, 0.198]], [[0.18, 0.025, 0.247], [0.212, 0.027, 0.22], [0.236, 0.031, 0.19]]] as V3[][]) k.pasang(tentakel(l, 0.0055, 0.002, 12, 6), campur(kulit, gelap, 0.6).getHex(), [0, 0, 0]);
    const lg = r.b("logam");
    lg.pasang(new THREE.TorusGeometry(0.083, 0.0075, 12, 48), 0xd9a441, [0.113, 0.033, 0.33]).tambah(tentakel([[-0.034, 0.045, 0.338], [0, 0.062, 0.352], [0.034, 0.045, 0.338]], 0.007, 0.007, 12, 8), 0xd9a441).pasang(tentakel([[0.194, 0.045, 0.325], [0.29, 0.055, 0.2], [0.325, 0.045, 0.02]], 0.007, 0.007, 14, 8), 0xd9a441, [0, 0, 0]);
  }
  // rambut
  const topi = new THREE.SphereGeometry(1, 64, 44), t = topi.attributes.position;
  for (let i = 0; i < t.count; i++) {
    const x = t.getX(i), y = t.getY(i), z = t.getZ(i), garis = 0.6 - abs(x) * 0.42; // garis rambut di dahi
    const depan = z > -0.12 ? THREE.MathUtils.smoothstep(garis - y, -0.06, 0.12) * THREE.MathUtils.smoothstep(z, -0.12, 0.18) : 0, tengkuk = THREE.MathUtils.smoothstep(-y, 0.42, 0.7), k2 = 1 - Math.max(depan, tengkuk) * 0.2;
    t.setXYZ(i, x * 0.343 * k2, y * 0.392 * (y < 0 ? k2 : 1) + 0.006, z * (z > 0 ? 0.335 : 0.362) * k2);
  }
  topi.computeVertexNormals(); rb.tambah(topi, (_, n) => campur(rambut, 0xffffff, tua ? Math.max(0, n.y) * 0.25 : 0));
  if (tua) {
    rb.tambah(bola(0.15, 0.135, 0.15, 36), rambut, [0, 0.42, -0.1]); for (let i = 0; i < 3; i++) rb.tambah(new THREE.TorusGeometry(0.12 - i * 0.035, 0.036, 14, 40), rambut, [0, 0.4 + i * 0.05, -0.1], [PI / 2 + 0.2 - i * 0.12, 0.12, 0]);
    r.b("kain").tambah(new THREE.TorusGeometry(0.115, 0.024, 12, 36), 0x1f8791, [0, 0.352, -0.09], [PI / 2 + 0.16, 0, 0]);
    rb.pasang(tentakel([[0.25, 0.2, 0.17], [0.31, 0.08, 0.13], [0.325, -0.07, 0.08], [0.305, -0.14, 0.07]], 0.024, 0.004, 18, 8), rambut, [0, 0, 0]);
  } else for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 1.9; rb.tambah(tentakel([[sin(a) * 0.12, 0.385, 0.08], [sin(a) * 0.25, 0.33, 0.12 + cos(a) * 0.16], [sin(a + 0.2) * 0.305, 0.2 - (i % 3) * 0.025, 0.05 + cos(a) * 0.24]], 0.062, 0.008, 14, 9), rambut); }
  // headset
  r.b("cat").tambah(new THREE.TorusGeometry(0.392, 0.021, 14, 56, PI), 0xf2b430, [0, 0.02, -0.015], [0, 0, 0], [1, 1.02, 1.6]).pasang(new THREE.CylinderGeometry(0.088, 0.088, 0.06, 32), 0xe5533c, [0.388, 0, 0], [0, 0, PI / 2]);
  r.b("karet").pasang(new THREE.TorusGeometry(0.066, 0.026, 12, 30), 0x22282e, [0.348, 0, 0], [0, PI / 2, 0]).tambah(tentakel([[-0.4, -0.05, 0.03], [-0.36, -0.2, 0.18], [-0.19, -0.245, 0.31]], 0.0085, 0.0085, 20, 8), 0x22282e).tambah(bola(0.028, 0.022, 0.022, 14), 0x15191d, [-0.17, -0.247, 0.32]);
  const o = r.jadi();
  if (tua) for (const x of [-0.113, 0.113]) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.081, 36), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.1, roughness: 0.02, envMapIntensity: 1.4, depthWrite: false })); l.position.set(x, 0.033, 0.331); o.add(l); }
  return o;
}

function tangan(k: Bentuk, kulit: number, lambai: boolean) {
  // telapak menghadap +z, jari ke +y
  k.tambah(bola(0.064, 0.078, 0.03, 26), kulit, [0, 0.055, 0]).tambah(bola(0.036, 0.052, 0.032, 18), kulit, [-0.04, 0.03, 0.01], [0, 0, 0.5]);
  for (let i = 0; i < 4; i++) { const x = -0.044 + i * 0.029, p = [0.088, 0.104, 0.097, 0.075][i], buka = (i - 1.5) * (lambai ? 0.024 : 0.006), z = lambai ? 0.008 : 0.05; k.tambah(tentakel([[x, 0.105, 0], [x + buka, 0.105 + p * 0.55, z * 0.4], [x + buka * 1.8, 0.105 + p, z]], 0.0165, 0.0125, 12, 12), kulit).tambah(bola(0.0126, 0.0126, 0.0126, 12), kulit, [x + buka * 1.8, 0.105 + p, z]); }
  k.tambah(tentakel([[-0.045, 0.03, 0.005], [-0.09, 0.075, 0.018], [-0.108, 0.125, 0.022]], 0.021, 0.0145, 12, 12), kulit).tambah(bola(0.0146, 0.0146, 0.0146, 12), kulit, [-0.108, 0.125, 0.022]);
}

/** Nenek Sagara utuh, telapak kaki di y = 0, tinggi sekitar 2,6. */
export class Nenek extends THREE.Group {
  private kepala: THREE.Group; private lengan = new THREE.Group(); private siku = new THREE.Group(); private badan: THREE.Group;
  constructor() {
    super();
    const kulit = 0xb9794f, jaket = 0xd9482f, r = new Rakit(), kn = r.b("kain");
    // kaki dan sepatu bot
    kn.pasang(tentakel([[0.17, 1.02, 0], [0.18, 0.65, 0.02], [0.18, 0.28, 0]], 0.175, 0.135, 18, 24), 0x1d4353, [0, 0, 0]);
    r.b("karet").pasang(new THREE.LatheGeometry([[0.13, 0], [0.145, 0.05], [0.14, 0.3], [0.165, 0.42], [0.172, 0.45], [0.15, 0.455]].map(([a, b]) => new THREE.Vector2(a, b)), 32), 0xe6a922, [0.18, 0.02, 0]).pasang(bola(0.135, 0.1, 0.235, 28), 0xe6a922, [0.185, 0.09, 0.1]).pasang(kotak(0.26, 0.06, 0.46, 0.03), 0x30353a, [0.185, 0.03, 0.08]);
    // jaket pelaut
    const lipat = new THREE.LatheGeometry([[0.455, 0.68], [0.47, 0.7], [0.445, 0.88], [0.4, 1.08], [0.375, 1.28], [0.385, 1.48], [0.385, 1.62], [0.33, 1.75], [0.21, 1.84], [0.12, 1.88]].map(([a, b]) => new THREE.Vector2(a, b)), 96), q = lipat.attributes.position;
    for (let i = 0; i < q.count; i++) { const y = q.getY(i), a = Math.atan2(q.getX(i), q.getZ(i)), w = 1 + sin(a * 9) * 0.028 * Math.max(0, 1.25 - y) * 1.8; q.setXYZ(i, q.getX(i) * w, y, q.getZ(i) * w * 0.8); }
    lipat.computeVertexNormals(); kn.tambah(lipat, (p) => (p.y < 0.745 ? 0xa93021 : jaket));
    kn.tambah(tentakel([[0, 1.8, 0.2], [0, 1.55, 0.315], [0, 1.25, 0.305], [0, 0.95, 0.35], [0, 0.72, 0.372]], 0.03, 0.03, 30, 8), 0xa93021).pasang(kotak(0.2, 0.19, 0.045, 0.02), 0xc43c26, [0.24, 1.02, 0.29], [-0.16, 0.52, 0]).pasang(kotak(0.215, 0.06, 0.055, 0.02), 0xa93021, [0.24, 1.12, 0.285], [-0.16, 0.52, 0]);
    for (const y of [1.62, 1.42, 1.22, 1.02]) r.b("logam").tambah(new THREE.CylinderGeometry(0.03, 0.03, 0.02, 20), 0xe6b34a, [0.062, y, y > 1.5 ? 0.298 : 0.31 + (1.22 - y) * 0.13], [PI / 2, 0, 0]);
    kn.tambah(new THREE.TorusGeometry(0.17, 0.078, 18, 48), 0x1f8791, [0, 1.87, 0.01], [PI / 2 - 0.12, 0, 0], [1.12, 1, 0.95]).tambah(new THREE.TorusGeometry(0.155, 0.06, 16, 48), 0x2a9ca4, [0, 1.94, 0.01], [PI / 2 + 0.1, 0.1, 0]).tambah(sirip([[0.06, 0], [0.09, -0.25], [0.12, -0.5], [-0.05, -0.52], [-0.07, -0.25], [-0.05, 0]], 0.045), 0x1f8791, [-0.12, 1.86, 0.27], [-0.18, PI / 2, 0]);
    r.b("kulit").tambah(new THREE.CylinderGeometry(0.105, 0.12, 0.24, 28), kulit, [0, 1.96, 0]);
    // lengan kiri bertolak pinggang
    kn.tambah(bola(0.15, 0.15, 0.145, 28), jaket, [0.34, 1.66, 0]).tambah(tentakel([[0.34, 1.66, 0], [0.5, 1.5, -0.03], [0.62, 1.27, -0.02]], 0.145, 0.112, 20, 24), jaket).tambah(bola(0.113, 0.113, 0.113, 24), jaket, [0.62, 1.27, -0.02]).tambah(tentakel([[0.62, 1.27, -0.02], [0.53, 1.18, 0.12], [0.42, 1.13, 0.24]], 0.112, 0.092, 16, 24), jaket).tambah(new THREE.TorusGeometry(0.084, 0.025, 12, 30), 0xa93021, [0.435, 1.135, 0.225], [0.15, -0.8, 0]);
    const kiri = new Rakit(); tangan(kiri.b("kulit"), kulit, false); const tk = kiri.jadi(); tk.position.set(0.42, 1.13, 0.25); tk.rotation.set(0.5, -0.4, 1.35);
    this.badan = r.jadi(); this.badan.add(tk);
    // lengan kanan melambai
    const atas = new Rakit(); atas.b("kain").tambah(bola(0.15, 0.15, 0.145, 28), jaket).tambah(tentakel([[0, 0, 0], [0, 0.2, 0], [0, 0.42, 0]], 0.145, 0.115, 16, 24), jaket).tambah(bola(0.115, 0.115, 0.115, 24), jaket, [0, 0.42, 0]);
    const bawah = new Rakit(); bawah.b("kain").tambah(tentakel([[0, 0, 0], [0, 0.18, 0.01], [0, 0.36, 0]], 0.115, 0.092, 16, 24), jaket).tambah(new THREE.TorusGeometry(0.084, 0.025, 12, 30), 0xa93021, [0, 0.36, 0], [PI / 2, 0, 0]); bawah.b("kulit").tambah(new THREE.CylinderGeometry(0.045, 0.052, 0.12, 20), kulit, [0, 0.4, 0]);
    const jari = new Rakit(); tangan(jari.b("kulit"), kulit, true); const tj = jari.jadi(); tj.position.y = 0.44; tj.scale.setScalar(1.15);
    this.siku.add(bawah.jadi(), tj); this.siku.position.y = 0.42; this.lengan.add(atas.jadi(), this.siku); this.lengan.position.set(-0.34, 1.66, 0); this.badan.add(this.lengan);
    this.kepala = kepala({ kulit, rambut: 0xd6d2cb, tua: true }); this.kepala.position.set(0, 2.28, 0.02);
    this.add(this.badan, this.kepala);
  }
  gerakkan(t: number) {
    const w = sin(t * 5.2) * (0.62 + 0.38 * sin(t * 0.8));
    this.lengan.rotation.set(0.12, 0, 1.12 + w * 0.05); this.siku.rotation.set(0, 0, -0.95 + w * 0.34);
    this.badan.scale.y = 1 + sin(t * 1.7) * 0.004; this.kepala.rotation.set(sin(t * 0.9) * 0.03 - 0.03, sin(t * 0.43) * 0.1, sin(t * 1.1) * 0.045 + 0.05); this.kepala.position.y = 2.28 + sin(t * 1.7) * 0.007;
  }
}

/** Papan nama dari teks. */
export function papan(teks: string, lebar: number, tinggi: number, latar: string | null, warna: string) {
  const k = document.createElement("canvas"); k.width = 1024; k.height = Math.round((1024 * tinggi) / lebar); const c = k.getContext("2d")!;
  if (latar) { c.fillStyle = latar; c.fillRect(0, 0, k.width, k.height); c.strokeStyle = warna; c.lineWidth = k.height * 0.05; c.strokeRect(k.height * 0.09, k.height * 0.09, k.width - k.height * 0.18, k.height * 0.82); }
  c.fillStyle = warna; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `800 ${k.height * 0.62}px Grandstander, "Trebuchet MS", sans-serif`; c.fillText(teks, k.width / 2, k.height * 0.56, k.width * 0.9);
  const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return new THREE.Mesh(new THREE.PlaneGeometry(lebar, tinggi), new THREE.MeshStandardMaterial({ map: t, roughness: 0.55, transparent: !latar, polygonOffset: true, polygonOffsetFactor: -2 }));
}

// ---------- kapal Cakrawala ----------
const Z0 = -8.2, Z1 = 9.4, smooth = THREE.MathUtils.smoothstep;
export const lebarKapal = (z: number) => { const u = (z - Z0) / (Z1 - Z0); return 2.75 * pow(Math.max(0, 1 - pow(Math.max(0, (u - 0.42) / 0.58), 2.3)), 0.8) * (0.8 + 0.2 * smooth(u, 0, 0.3)); };
const bibir = (z: number) => { const u = (z - Z0) / (Z1 - Z0); return 1.62 + pow(Math.max(0, u - 0.35) / 0.65, 2) * 1.65 + pow(Math.max(0, 0.35 - u) / 0.35, 2) * 0.45; };
const geladak = (z: number) => bibir(z) - 0.72;

function lambung() {
  const nz = 90, nv = 34, pos: number[] = [], papanUv: number[] = [], idx: number[] = [];
  for (const sisi of [1, -1]) for (let i = 0; i <= nz; i++) for (let j = 0; j <= nv; j++) {
    const v = j / nv, u = i / nz, z0 = Z0 + (Z1 - Z0) * u, dorong = pow(Math.max(0, u - 0.72) / 0.28, 2) * (1 - v) * 2.4, z = z0 - dorong; // haluan miring
    const lunas = -1.35 + pow(Math.max(0, u - 0.6) / 0.4, 3) * 0.9, y = lunas + (bibir(z0) - lunas) * v;
    pos.push(sisi * lebarKapal(z0) * (0.62 * pow(v, 0.42) + 0.38 * pow(v, 1.3)), y, z); papanUv.push(u, v);
  }
  const n = (nz + 1) * (nv + 1);
  for (let k = 0; k < 2; k++) for (let i = 0; i < nz; i++) for (let j = 0; j < nv; j++) { const a = k * n + i * (nv + 1) + j, b = a + 1, c = a + nv + 1, d = c + 1; if (k) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c); }
  // buritan
  const awal = pos.length / 3; for (let j = 0; j <= nv; j++) for (const s of [0, n]) { const a = (s + j) * 3; pos.push(pos[a], pos[a + 1], pos[a + 2]); papanUv.push(0, j / nv); }
  for (let j = 0; j < nv; j++) { const a = awal + j * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("papan", new THREE.Float32BufferAttribute(papanUv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

export class Cakrawala extends THREE.Group {
  readonly lebar = lebarKapal; readonly nenek = new Nenek(); readonly bohlam: number[] = []; private bendera: THREE.Mesh; private radar = new THREE.Group();
  constructor() {
    super();
    const lb = new THREE.Mesh(lambung(), hd("lambung")); lb.castShadow = lb.receiveShadow = true; this.add(lb);
    const r = new Rakit(), kayu = r.b("kayu"), cat = r.b("cat"), lg = r.b("logam"), kr = r.b("karet"), kn = r.b("kain");
    // geladak mengikuti bentuk lambung
    const pos: number[] = [], idx: number[] = [], N = 60, M = 10;
    for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const z = Z0 + 0.05 + (Z1 - Z0 - 0.5) * (i / N); pos.push((j / M - 0.5) * 2 * lebarKapal(z) * 0.93, geladak(z), z); }
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, c = a + M + 1; idx.push(a, c, a + 1, a + 1, c, c + 1); }
    const gd = new THREE.BufferGeometry(); gd.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); gd.setIndex(idx); gd.computeVertexNormals(); kayu.tambah(gd, 0xc08a55);
    // pagar tepi, tiang, dan tali
    const tepi = (dx: number, dy: number, dari = Z0, ke = Z1 - 0.12): V3[] => Array.from({ length: 26 }, (_, i) => { const z = dari + (ke - dari) * (i / 25); return [Math.max(0, lebarKapal(z) + dx), bibir(z) + dy, z]; });
    kayu.pasang(tentakel(tepi(0, 0.02), 0.115, 0.115, 90, 12), 0x8a522b, [0, 0, 0]).tambah(new THREE.CylinderGeometry(0.115, 0.115, lebarKapal(Z0) * 2, 12), 0x8a522b, [0, bibir(Z0) + 0.02, Z0], [0, 0, PI / 2]);
    cat.pasang(tentakel(tepi(-0.02, -0.5), 0.07, 0.07, 90, 10), 0xe9a62a, [0, 0, 0]);
    lg.pasang(tentakel(tepi(-0.1, 0.6, 1.2, 8.7), 0.036, 0.036, 60, 10), 0xe8eef0, [0, 0, 0]).pasang(tentakel(tepi(-0.1, 0.32, 1.2, 8.7), 0.022, 0.022, 60, 8), 0xe8eef0, [0, 0, 0]);
    for (let i = 0; i < 9; i++) { const z = 1.2 + i * 0.93; lg.pasang(new THREE.CylinderGeometry(0.032, 0.036, 0.62, 12), 0xe8eef0, [Math.max(0.05, lebarKapal(z) - 0.1), bibir(z) + 0.31, z]); }
    // kabin
    const y0 = geladak(-2.6), kz = -2.7;
    cat.tambah(kotak(3.7, 2.7, 4.9, 0.12), 0xf4e8cf, [0, y0 + 1.35, kz]).tambah(kotak(3.78, 0.95, 4.98, 0.1), 0x1c6a78, [0, y0 + 0.47, kz]);
    kayu.tambah(kotak(3.84, 0.1, 5.04, 0.04), 0x8a522b, [0, y0 + 0.97, kz]).tambah(kotak(4.5, 0.17, 5.9, 0.08), 0x9a6034, [0, y0 + 2.74, kz + 0.05]);
    cat.tambah(kotak(4.62, 0.2, 6.02, 0.09), 0x175c6a, [0, y0 + 2.9, kz + 0.05]).tambah(kotak(4.2, 0.12, 5.6, 0.06), 0xe8dcc2, [0, y0 + 3.02, kz + 0.05]);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) kayu.tambah(kotak(0.16, 2.6, 0.16, 0.04), 0x8a522b, [sx * 1.83, y0 + 1.35, kz + sz * 2.43]);
    // jendela: bingkai kayu, kaca menyala
    const jendela = (w: number, h: number, p: V3, ry: number) => {
      const o = new THREE.Vector3(...p), kiri = new THREE.Vector3(cos(ry), 0, -sin(ry)), luar = new THREE.Vector3(sin(ry), 0, cos(ry)), di = (x: number, y: number, z: number): V3 => o.clone().addScaledVector(kiri, x).addScaledVector(luar, z).add(new THREE.Vector3(0, y, 0)).toArray() as V3;
      for (const s of [-1, 1]) { kayu.tambah(kotak(0.1, h + 0.2, 0.13, 0.03), 0x7b4524, di((s * (w + 0.1)) / 2, 0, 0.03), [0, ry, 0]); kayu.tambah(kotak(w + 0.24, 0.1, 0.15, 0.03), 0x7b4524, di(0, (s * (h + 0.1)) / 2, 0.035), [0, ry, 0]); }
      kayu.tambah(kotak(0.045, h, 0.07, 0.02), 0x7b4524, di(0, 0, 0.035), [0, ry, 0]).tambah(kotak(w, 0.045, 0.07, 0.02), 0x7b4524, di(0, h * 0.14, 0.035), [0, ry, 0]);
      const kc = new THREE.Mesh(new THREE.PlaneGeometry(w, h), kaca); kc.position.set(...di(0, 0, 0.012)); kc.rotation.y = ry; this.add(kc);
    };
    const kaca = new THREE.MeshStandardMaterial({ color: 0x2a1c10, roughness: 0.06, emissive: 0xffffff, emissiveMap: teksturRuang(), emissiveIntensity: 1.15 });
    for (const x of [-1.13, 0, 1.13]) jendela(0.86, 0.95, [x, y0 + 1.72, kz + 2.45], 0);
    for (const z of [-1.55, 0, 1.55]) { jendela(1.05, 0.95, [1.85, y0 + 1.72, kz + z], PI / 2); jendela(1.05, 0.95, [-1.85, y0 + 1.72, kz + z], -PI / 2); }
    const nama = papan("CAKRAWALA", 2.7, 0.46, "#7b4524", "#ffe3a3"); nama.position.set(0, y0 + 0.55, kz + 2.53); this.add(nama);
    // nama di haluan, ditekuk mengikuti lambung
    for (const s of [-1, 1]) {
      const m = papan("CAKRAWALA", 2.6, 0.46, null, "#0f4a57"), g = new THREE.PlaneGeometry(2.6, 0.46, 30, 3), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const z = 4.6 - s * p.getX(i), y = bibir(z) - 0.27 + p.getY(i), lunas = -1.35 + pow(Math.max(0, (z - Z0) / (Z1 - Z0) - 0.6) / 0.4, 3) * 0.9, v = (y - lunas) / (bibir(z) - lunas); p.setXYZ(i, s * (lebarKapal(z) * (0.62 * pow(v, 0.42) + 0.38 * pow(v, 1.3)) + 0.02), y, z); }
      g.computeVertexNormals(); m.geometry = g; this.add(m);
    }
    // atap: cerobong, lampu sorot, kubah radar, ban penolong
    lg.tambah(new THREE.CylinderGeometry(0.05, 0.07, 1.5, 14), 0xdfe6e8, [-1.2, y0 + 3.8, kz - 1.4]); cat.tambah(new THREE.CylinderGeometry(0.42, 0.42, 0.24, 32), 0xf5f1e6, [1.15, y0 + 3.2, kz - 1.2]).tambah(bola(0.42, 0.3, 0.42, 32), 0xf5f1e6, [1.15, y0 + 3.32, kz - 1.2]);
    cat.tambah(new THREE.CylinderGeometry(0.3, 0.36, 1.1, 32), 0xe5533c, [0.1, y0 + 3.6, kz - 2]).tambah(new THREE.CylinderGeometry(0.305, 0.31, 0.24, 32), 0xf4e8cf, [0.1, y0 + 3.85, kz - 2]); kr.tambah(new THREE.TorusGeometry(0.29, 0.045, 10, 32), 0x1c2024, [0.1, y0 + 4.16, kz - 2], [PI / 2, 0, 0]);
    lg.tambah(new THREE.CylinderGeometry(0.2, 0.13, 0.32, 24), 0xc9d3d6, [1.35, y0 + 3.42, kz + 2.3], [PI / 2, 0, 0]).tambah(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 10), 0xc9d3d6, [1.35, y0 + 3.2, kz + 2.25]);
    const sorot = new THREE.Mesh(new THREE.CircleGeometry(0.17, 28), nyala(0xffd890, 1.3)); sorot.position.set(1.35, y0 + 3.42, kz + 2.465); this.add(sorot);
    const ban = new THREE.TorusGeometry(0.36, 0.105, 18, 60), belang: Warna = (p) => (abs(((Math.atan2(p.y, p.x) + TAU + PI / 4) % (PI / 2)) - PI / 4) < 0.2 ? 0xf7f1e4 : 0xe0472f);
    const warnaBan = (sudut: boolean, cy: number, cz: number): Warna => (p) => (belang as (p: THREE.Vector3, n: THREE.Vector3) => number)(new THREE.Vector3(sudut ? p.z - cz : p.x, p.y - cy, 0), p);
    for (const s of [-1, 1]) cat.tambah(ban, warnaBan(true, y0 + 0.5, kz + 0.75), [s * 1.98, y0 + 0.5, kz + 0.75], [0, PI / 2, 0]);
    // tiang utama, tali, lampu hias
    const mz = 0.35, puncak = y0 + 7.6;
    kayu.tambah(new THREE.CylinderGeometry(0.085, 0.15, puncak - geladak(mz), 20), 0x9a6034, [0, (puncak + geladak(mz)) / 2, mz]).tambah(new THREE.CylinderGeometry(0.055, 0.055, 2.6, 14), 0x9a6034, [0, puncak - 1.5, mz], [0, 0, PI / 2]);
    lg.tambah(bola(0.13, 0.13, 0.13, 20), 0xe6b34a, [0, puncak + 0.06, mz]);
    for (const s of [-1, 1]) { kr.tambah(tentakel([[0, puncak - 0.4, mz], [s * 1.35, (puncak + bibir(mz)) / 2, mz - 0.4], [s * lebarKapal(-0.6), bibir(-0.6), -0.6]], 0.018, 0.018, 20, 6), 0x3b2f26); for (let i = 1; i < 9; i++) { const u = i / 9, y = bibir(-0.6) + (puncak - 0.4 - bibir(-0.6)) * u; kr.tambah(new THREE.CylinderGeometry(0.012, 0.012, 0.5 * (1.1 - u), 6), 0x3b2f26, [s * lebarKapal(-0.6) * (1 - u) * 0.98, y, -0.6 + (mz + 0.6) * u], [0, 0, PI / 2]); } }
    const bohlam = new THREE.MeshStandardMaterial({ color: 0x3a2410, emissive: 0xffb050, emissiveIntensity: 3 }), bg = bola(0.075, 0.095, 0.075, 14), tali = (a: V3, b: V3, turun: number, n: number) => {
      const f = (u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sin(u * PI) * turun, a[2] + (b[2] - a[2]) * u]; kr.tambah(tentakel(Array.from({ length: 13 }, (_, i) => f(i / 12)), 0.014, 0.014, 40, 6), 0x2a211b);
      const m = new THREE.InstancedMesh(bg, bohlam, n), o = new THREE.Object3D(); for (let i = 0; i < n; i++) { o.position.set(...f((i + 0.5) / n)); o.position.y -= 0.08; this.bohlam.push(...o.position.toArray()); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } this.add(m);
    };
    tali([0, puncak - 0.25, mz], [0, bibir(9.1) + 0.6, 9.05], 1, 17); tali([0, puncak - 0.25, mz], [0, bibir(-8) + 1.9, -7.9], 0.8, 15);
    kayu.tambah(new THREE.CylinderGeometry(0.05, 0.06, 1.9, 10), 0x9a6034, [0, bibir(-8) + 0.95, -7.9]);
    // isi geladak: peti, tong, gulungan tali, jangkar, penyelam
    for (const [x, z, k, ry] of [[-1.35, 1.1, 0.8, 0.2], [-1.3, 1.05, 0.5, 0.7]] as const) { const y = geladak(z) + (k === 0.5 ? 0.8 : 0); kayu.tambah(kotak(k, k, k, 0.04), 0xb98148, [x, y + k / 2, z], [0, ry, 0]); for (const s of [-1, 1]) kayu.tambah(kotak(k * 1.04, k * 0.12, k * 1.04, 0.02), 0x7b4524, [x, y + k / 2 + s * k * 0.42, z], [0, ry, 0]); }
    for (const [x, z] of [[1.55, 1], [1.05, 0.5]]) { const y = geladak(z); cat.tambah(new THREE.LatheGeometry([[0, 0], [0.3, 0], [0.34, 0.25], [0.35, 0.45], [0.34, 0.65], [0.3, 0.9], [0, 0.9]].map(([a, b]) => new THREE.Vector2(a, b)), 32), 0x2c7f8c, [x, y, z]); for (const h of [0.2, 0.7]) lg.tambah(new THREE.TorusGeometry(0.345, 0.022, 8, 36), 0x9aa7ab, [x, y + h, z], [PI / 2, 0, 0]); }
    for (let i = 0; i < 5; i++) kn.tambah(new THREE.TorusGeometry(0.38 - (i % 2) * 0.04, 0.055, 10, 40), 0xd9bd84, [-0.75, geladak(6.4) + 0.06 + i * 0.09, 6.2], [PI / 2, 0, 0]);
    lg.tambah(new THREE.CylinderGeometry(0.22, 0.26, 0.5, 24), 0x5a666c, [0.1, geladak(7) + 0.25, 7]).tambah(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 24), 0x7c898f, [0.1, geladak(7) + 0.52, 7]);
    // ban karet di lambung
    for (const z of [-5.6, -2.4, 0.8, 3.6]) { kr.pasang(new THREE.TorusGeometry(0.36, 0.145, 16, 40), 0x24282c, [lebarKapal(z) + 0.06, bibir(z) - 0.86, z], [0, PI / 2, 0.1]); kn.pasang(new THREE.CylinderGeometry(0.02, 0.02, 0.62, 8), 0xd9bd84, [lebarKapal(z) + 0.08, bibir(z) - 0.3, z]); }
    for (const s of [-1, 1]) { const z = 7.55, x = lebarKapal(z) * 0.86 + 0.09, y = bibir(z) - 0.95; lg.tambah(new THREE.CylinderGeometry(0.045, 0.045, 0.85, 12), 0x3a4449, [s * x, y, z]).tambah(new THREE.TorusGeometry(0.32, 0.05, 10, 30, PI), 0x3a4449, [s * x, y - 0.1, z], [PI, PI / 2 - s * 0.5, 0]).tambah(new THREE.TorusGeometry(0.08, 0.025, 8, 20), 0x3a4449, [s * x, y + 0.48, z]); }
    // derek kuning di buritan, buat menurunkan Kunang
    for (const s of [-1, 1]) cat.tambah(tentakel([[s * 1.8, geladak(-7), -6.6], [s * 1.5, geladak(-7) + 1.9, -7.3], [s * 1.05, geladak(-7) + 3.1, -8.5]], 0.13, 0.11, 20, 14), 0xf0ad27); cat.tambah(new THREE.CylinderGeometry(0.12, 0.12, 2.3, 16), 0xf0ad27, [0, geladak(-7) + 3.1, -8.5], [0, 0, PI / 2]);
    this.add(r.jadi());
    // radar berputar
    const rd = new Rakit(); rd.b("cat").tambah(kotak(1.3, 0.14, 0.16, 0.05), 0xf5f1e6); this.radar.add(rd.jadi()); this.radar.position.set(-1.2, y0 + 4.6, kz - 1.4); this.add(this.radar);
    // bendera merah putih
    const bd = new THREE.PlaneGeometry(1.7, 1.1, 34, 14).translate(0.85, 0, 0), wb: number[] = []; for (let i = 0; i < bd.attributes.position.count; i++) wb.push(...new THREE.Color(bd.attributes.position.getY(i) > 0.001 ? 0xd0202a : 0xf6f3ee).toArray());
    const datar = bd.toNonIndexed(), pb = datar.attributes.position, w2: number[] = []; for (let i = 0; i < pb.count; i += 3) { const y = (pb.getY(i) + pb.getY(i + 1) + pb.getY(i + 2)) / 3, c = new THREE.Color(y > 0 ? 0xd0202a : 0xf6f3ee); for (let j = 0; j < 3; j++) w2.push(c.r, c.g, c.b); }
    datar.setAttribute("color", new THREE.Float32BufferAttribute(w2, 3)); datar.userData.asal = pb.array.slice();
    this.bendera = new THREE.Mesh(datar, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.8 })); this.bendera.position.set(0.09, puncak - 0.62, mz); this.bendera.rotation.y = 0.5; this.bendera.castShadow = true; this.bendera.frustumCulled = false; this.add(this.bendera);
    this.nenek.position.set(-0.35, geladak(4.1), 4.3); this.nenek.scale.setScalar(1.2); this.add(this.nenek);
  }
  gerakkan(t: number) {
    this.nenek.gerakkan(t); this.radar.rotation.y = t * 1.1;
    const p = this.bendera.geometry.attributes.position, a = this.bendera.geometry.userData.asal as Float32Array;
    for (let i = 0; i < p.count; i++) { const x = a[i * 3], y = a[i * 3 + 1]; p.setXYZ(i, x * 0.97, y - x * x * 0.05 + sin(x * 3 - t * 4) * 0.03 * x, sin(x * 3.6 - t * 5.5 + y * 0.8) * 0.13 * Math.min(1, x * 1.3)); }
    p.needsUpdate = true; this.bendera.geometry.computeVertexNormals();
  }
}

/** Bayangan ruang hangat di balik kaca jendela. */
function teksturRuang() {
  const k = document.createElement("canvas"); k.width = k.height = 256; const c = k.getContext("2d")!;
  const g = c.createRadialGradient(128, 60, 10, 128, 110, 210); g.addColorStop(0, "#ffe2a0"); g.addColorStop(0.35, "#f7a545"); g.addColorStop(1, "#7a3a12"); c.fillStyle = g; c.fillRect(0, 0, 256, 256);
  c.fillStyle = "rgba(70,32,10,.75)"; c.fillRect(20, 178, 216, 9); for (const [x, h, w] of [[34, 42, 15], [52, 54, 12], [67, 36, 17], [150, 30, 30], [190, 48, 14]]) c.fillRect(x, 178 - h, w, h);
  c.beginPath(); c.arc(128, 38, 15, 0, TAU); c.fillStyle = "#fff6d8"; c.fill(); c.fillStyle = "rgba(60,28,10,.8)"; c.fillRect(126, 0, 4, 26); c.fillStyle = "rgba(190,70,40,.55)"; c.fillRect(0, 0, 34, 256); c.fillRect(222, 0, 34, 256);
  const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; return t;
}
