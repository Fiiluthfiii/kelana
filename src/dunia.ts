// Dunia laut: bentuk dasar laut, air, cahaya, hiasan, dan partikel.
import * as THREE from "three";
import { BAYANG, WAKTU, bahan, campur, type Gerak } from "./bentuk";
import { AIR_ARAH } from "./kabut";
import { AIR, LANGIT_AIR, OMBAK } from "./permukaan";
import { LETAK, bangkaiDekat, jarakBangkai, luas } from "./letak-bangkai";
import { ringkas, tingkatan } from "./ringan";
import { lewatTepi } from "./tepi";
import { modelAnemonKecil, modelBatu, modelBintang, modelCerobong, modelKarangMeja, modelKarangOtak, modelKarangTabung, modelLiliLaut, modelGorgon, modelIkanKecil, modelKarang, modelLamun, modelPenaLaut, modelSpons, modelSponsKaca, pendar } from "./model";

export const DASAR = -330, DASAR_PALUNG = -448;
/** Ladang cerobong air panas dan mulut palung, di timur. */
export const VENT = { x: 178, z: 27 }, PALUNG = { x: 252, z: 0 };
export const CEROBONG = [[178, 34], [187, 29], [172, 38], [184, 40], [168, 30]] as const;
export const PADANG = { x: -98, z: 62 };
/** Semua padang lamun: x, z, jari-jari. Yang pertama milik cerita. */
const LAMUN = [[PADANG.x, PADANG.z, 26], [-222, 84, 30], [-196, -112, 26], [-62, 138, 22]] as const;
/** Tiga calon rumah ikan badut, dibiarkan lapang dari hiasan. */
export const RUMAH = { spons: [-50, -52], karang: [-112, -40], anemon: [-118, 38] } as const;
/** Langkan tebing tempat kapal tua Nenek bersandar. */
export const LANGKAN = { x: 36, z: 78, y: -198 };
/** Jejak di dasar menuju rangka paus, berurutan. */
/** Lapangan kosong untuk ekspedisi: x, z, jari-jari yang bebas dari karang dan batu. */
export const LAPANG = { kemah: [-76, -12, 8], cangkang: [-59, 3, 3.5], tinta: [-95, -14, 4.5], bekas: [-80, -31, 4], sarang: [-103, -33, 5], tukar: [-92, -49, 3], batu1: [-82, -64, 9], batu2: [-44, -25, 9], batu3: [-66, 20, 9], penyu: [-182, 92, 9], pasir1: [-506, -128, 4], pasir2: [-520, -114.500, 4], pasir3: [-530.500, -127, 4], pasir4: [-526, -139.500, 4], pasir5: [-511, -142, 4], gua: [-226, 160, 6], kiko: [-270, -20, 11], teluk: [-252, -44, 15], pintu: [-375, -72, 15], taman: [-346, -80, 10] } as const;
const LAPANGAN: readonly (readonly [number, number, number])[] = Object.values(LAPANG);
export const JEJAK = [[52, -34], [72, 40], [124, 34]] as const;
const PUSAT = new THREE.Vector2(90, 0);
const { sin, cos, hypot, exp } = Math;
const lerp = THREE.MathUtils.lerp, mulus = THREE.MathUtils.smoothstep;


const acak = (i: number) => { const v = sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
// Nilai acak tiap titik kisi disimpan: bentuk dasar laut dihitung ratusan ribu kali.
const KISI = new Float64Array(512 * 512).fill(-1);
const petak = (x: number, z: number) => {
  const muat = x >= -256 && x < 256 && z >= -256 && z < 256, k = (z + 256) * 512 + x + 256; if (muat && KISI[k] >= 0) return KISI[k];
  const v = sin(x * 127.1 + z * 311.7) * 43758.5453, h = v - Math.floor(v); if (muat) KISI[k] = h; return h;
};
function derau(x: number, z: number) {
  const X = Math.floor(x), Z = Math.floor(z), u = x - X, v = z - Z, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return lerp(lerp(petak(X, Z), petak(X + 1, Z), a), lerp(petak(X, Z + 1), petak(X + 1, Z + 1), a), b) * 2 - 1;
}

/** 0 di terumbu lama tempat misi, 1 di terumbu luar yang lebih berbukit. */
/** Batas jarak (dari tepi petak) untuk model rinci dan sedang. */
export const JARAK = { dekat: 24, sedang: 62 };
const luar = (x: number, z: number) => mulus(Math.max((-138 - x) / 26, (Math.abs(z) - 92) / 22), 0, 1);
/** Batas terumbu karang di teras barat. Lebih lebar dari batas gerak kapal, supaya dari pinggir pun tidak tampak kosong, dengan pinggiran tidak rata dan alur pasir di antaranya. */
function terumbu(x: number, z: number) {
  if (x > -20) return false;
  const a = (x + 195) / 176, b = z / 246;
  if (a ** 4 + b ** 4 > 1 + derau(x * 0.05, z * 0.05) * 0.25) return false;
  return luar(x, z) < 0.5 || Math.abs(derau(x * 0.021 + 7, z * 0.021)) > 0.055;
}

/** Wilayah baru di utara, selatan, dan barat: dataran berbukit yang lebih dangkal ke barat. Di utara ada landasan dangkal Karimunjawa, Selat Sunda, lalu cekungan dalam tempat Pertempuran Laut Jawa. */
function dataranLuar(x: number, z: number) {
  const utara = 1 - mulus(z, -80, 100), barat = mulus(-x, 250, 370), pokok = lerp(lerp(-29, lerp(lerp(-32, -23, mulus(-x, 165, 215)), -54, mulus(x, -25, 55)), utara), -26, barat);
  const bukit = Math.max(0, derau(x * 0.017 + 31, z * 0.017)) ** 1.25 * 17, punggung = (1 - Math.abs(derau(x * 0.0125 + 60, z * 0.0125))) ** 7 * 9, alur = Math.max(0, 0.16 - Math.abs(derau(x * 0.014 + 90, z * 0.014 + 20))) * -26;
  return Math.min(-9, pokok + bukit + punggung + alur) + derau(x * 0.05, z * 0.05) * 1.8 + derau(x * 0.19, z * 0.19) * 0.5;
}
/** Tempat bangkai diratakan setinggi kedalaman aslinya, dengan lereng landai di sekelilingnya. */
const BEDA = new Map<string, number>();
export function tinggi(x: number, z: number) {
  // Setelah dasar lautnya jadi, tinggi dibaca dari kisinya: jauh lebih cepat, dan tepat sama dengan yang terlihat.
  if (KISI_TINGGI) { const i = (x - TANAH.X0) / TANAH.D, j = (z - TANAH.Z0) / TANAH.D; if (i >= 0 && j >= 0 && i < TANAH.NX && j < TANAH.NZ) { const a = Math.floor(i), c = Math.floor(j), u = i - a, v = j - c, L = TANAH.NX + 3, k = (c + 1) * L + a + 1, T = KISI_TINGGI; return u + v <= 1 ? T[k] + (T[k + 1] - T[k]) * u + (T[k + L] - T[k]) * v : T[k + L + 1] + (T[k + L] - T[k + L + 1]) * (1 - u) + (T[k + 1] - T[k + L + 1]) * (1 - v); } }
  let t = bentukDasar(x, z);
  for (const l of bangkaiDekat(x, z)) {
    if ("alam" in l) continue; const j = jarakBangkai(l, x, z), tebing = l.id === "nanggala"; if (j > 60) continue; let beda = BEDA.get(l.id); if (beda === undefined) BEDA.set(l.id, (beda = tebing ? 0 : Math.abs(bentukDasar(l.x, l.z) - l.y)));
    const k = 1 - mulus(j, tebing ? 5 : 3.5, tebing ? 14 : 3.5 + Math.min(54, Math.max(14, beda * 2.2))); if (k > 0) t = lerp(t, l.y + derau(x * 0.22, z * 0.22) * 0.35, k);
  }
  return t;
}
/** Kisi dasar laut: D = jarak titik, S = titik per petak. */
const TANAH = { D: 2, S: 26, X0: -728, Z0: -468, NX: 624, NZ: 468 }; let KISI_TINGGI: Float32Array | null = null;

/** Bentuk alami: teras karang di barat, cekungan panjang ke timur, palung di ujungnya, dan wilayah luas di sekelilingnya. */
function bentukDasar(x: number, z: number) {
  const w = luas(x, z); if (w >= 1) return dataranLuar(x, z);
  const lama = lautLama(x, z); return w > 0 ? lerp(lama, dataranLuar(x, z), w) : lama;
}
function lautLama(x: number, z: number) {
  const dx = x < PUSAT.x ? x - PUSAT.x : Math.max(0, x - PALUNG.x), dz = z - PUSAT.y, sudut = Math.atan2(dz, dx);
  const d = hypot(dx, dz) + derau(x * 0.035, z * 0.035) * 13 + derau(x * 0.11, z * 0.11) * 3.5 + sin(sudut * 5) * 4;
  const barat = mulus(-cos(sudut), 0.1, 0.75);
  const bibir = lerp(-78, -31, barat) + derau(x * 0.05, z * 0.05) * lerp(9, 2.2, barat) + derau(x * 0.2, z * 0.2) * 0.6;
  let t = mulus(d, 58, 130);
  const l = barat > 0 ? luar(x, z) * barat : 0, bukit = l > 0 ? l * (Math.max(0, derau(x * 0.027 + 11, z * 0.027)) * 15 + derau(x * 0.07, z * 0.07 + 40) * 1.6) : 0;
  t = t + sin(t * Math.PI * 10) * 0.017; // undakan tebing
  const dasar = DASAR + derau(x * 0.04, z * 0.04) * 4 + derau(x * 0.13, z * 0.13) * 1.1;
  const k = 1 - mulus(hypot(x - LANGKAN.x, z - LANGKAN.z), 9, 19);
  const lubang = 1 - mulus(hypot(x - PALUNG.x, z * 0.62) + derau(x * 0.09, z * 0.09) * 4, 15, 44);
  if (lubang > 0) return lerp(lerp(dasar, bibir, t), DASAR_PALUNG + derau(x * 0.09, z * 0.09) * 3, lubang * (1 - t));
  return lerp(lerp(dasar, bibir + bukit, t), LANGKAN.y + derau(x * 0.3, z * 0.3) * 0.5, k);
}

/** Beda tinggi ke arah x dan z. Titik terakhir diingat karena sering ditanya dua kali. */
const LERENG = { x: NaN, z: NaN, dx: 0, dz: 0 };
function lereng(x: number, z: number) {
  if (x !== LERENG.x || z !== LERENG.z) { LERENG.x = x; LERENG.z = z; LERENG.dx = tinggi(x + 1, z) - tinggi(x - 1, z); LERENG.dz = tinggi(x, z + 1) - tinggi(x, z - 1); }
  return LERENG;
}


/** Titik di air terbuka dekat tebing pada kedalaman tertentu. */
export function dekatTebing(y: number, sudut: number, jarak: number) {
  let r = 140;
  while (r > 20 && tinggi(PUSAT.x + cos(sudut) * r, PUSAT.y + sin(sudut) * r) > y - 3) r -= 1;
  r -= jarak;
  return new THREE.Vector3(PUSAT.x + cos(sudut) * r, y, PUSAT.y + sin(sudut) * r);
}

// [y, warna kabut, tebal kabut, cahaya sekitar, matahari]
const SUASANA: [number, number, number, number, number][] = [
  [0, 0x1fa9bd, 0.0084, 1.25, 2.4], [-35, 0x1280a6, 0.0099, 1.12, 2.05], [-90, 0x0a4274, 0.013, 0.75, 0.8],
  [-130, 0x072a58, 0.0145, 0.6, 0.25], [-210, 0x041633, 0.0155, 0.5, 0], [-330, 0x041228, 0.0145, 0.55, 0], [-450, 0x0a0a2a, 0.0165, 0.6, 0],
];

const MENDUNG = new THREE.Color(0x0b3550), MALAM = new THREE.Color(0x04122e), TMP = new THREE.Vector3(), ATAS = new THREE.Vector3(0, 1, 0);

/** Warna pasir khas tiap wilayah: x, z, jari-jari, warna, kuat. Pasir hitam ada di dekat gunung api Bali dan Ternate. */
const PASIR = [[-370, -200, 130, 0x555a60, 0.78], [306, 190, 75, 0x50555c, 0.78], [-450, 60, 190, 0xfff0cc, 0.6], [60, -270, 230, 0xb9c4a4, 0.5], [-250, -270, 110, 0xb9c4a4, 0.45], [30, 280, 200, 0xffeccb, 0.5]] as const;
/** Kotak sebar untuk terumbu karang: x dari-sampai, z dari-sampai. */
const KARANG: [number, number, number, number] = [-372, -20, -248, 248];

export class Dunia {
  readonly scene = new THREE.Scene();
  private kabut = new THREE.FogExp2(0x46c2c8, 0.01);
  private langitCahaya = new THREE.HemisphereLight(0xd8fff6, 0x4d8794, 1.5);
  private matahari = new THREE.DirectionalLight(0xfff0cf, 2.5);
  private langit: THREE.Mesh; private kubah: THREE.Mesh;
  private air: THREE.ShaderMaterial;
  private sinar: THREE.Mesh[] = [];
  private bahanSinar: THREE.ShaderMaterial;
  private salju: THREE.ShaderMaterial; private kunang: THREE.ShaderMaterial;
  private kawanan: { m: THREE.InstancedMesh; pusat: THREE.Vector3; r: number; cepat: number; naik: number; besar: number }[] = [];
  private petak: THREE.InstancedMesh[] = []; private tanah: THREE.Mesh[] = []; private asap: THREE.ShaderMaterial; private bingkai = 0; private lantai: Float32Array[] = [];
  readonly warna = new THREE.Color(); /** 0 cerah, 1 mendung, 2 malam: dipakai adegan ekspedisi. */ gelap = 0; get malam() { return THREE.MathUtils.clamp(this.gelap - 1, 0, 1); }

  constructor() {
    const s = this.scene;
    s.fog = this.kabut; s.background = this.warna;
    this.matahari.position.set(-0.5, 1, 0.35);
    s.add(this.langitCahaya, this.matahari, this.matahari.target);
    this.buatDasar();

    this.langit = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 24), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: "varying vec3 v; void main(){ v = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
      fragmentShader: `varying vec3 v;
        float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5); }
        float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
        void main(){ float y = max(v.y, 0.);
          vec3 c = mix(vec3(1.,.56,.32), vec3(.98,.78,.55), smoothstep(0.,.14,y)); c = mix(c, vec3(.2,.5,.62), smoothstep(.08,.55,y)); c = mix(c, vec3(.05,.2,.36), smoothstep(.5,1.,y));
          vec3 m = normalize(vec3(-1.,.1,.16)); float d = max(dot(normalize(v), m), 0.);
          c += vec3(1.,.72,.38) * pow(d, 40.) * .3 + vec3(1.,.9,.6) * smoothstep(.9975,.9985,d) * 1.6;
          vec2 q = v.xz / (y + .12) * 1.5; float a = n(q)*.55 + n(q*2.3)*.3 + n(q*5.)*.15;
          c = mix(c, vec3(1.,.87,.74), smoothstep(.5,.8,a) * .6 * smoothstep(.03,.2,y));
          gl_FragColor = vec4(pow(clamp(c, 0., 1.15), vec3(2.2)), 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }));
    s.add(this.langit);
    // Latar bawah air: warnanya sama persis dengan kabut di arah itu, jadi benda jauh menyatu ke dalamnya.
    this.kubah = new THREE.Mesh(new THREE.SphereGeometry(880, 24, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uKabut: { value: this.warna } },
      vertexShader: "varying vec3 v; void main(){ v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }", fragmentShader: `uniform vec3 uKabut; varying vec3 v; ${AIR_ARAH} void main(){ gl_FragColor = vec4(airArah(uKabut, normalize(v)), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` })); this.kubah.renderOrder = -3; this.kubah.frustumCulled = false; s.add(this.kubah);

    this.air = new THREE.ShaderMaterial({
      side: THREE.DoubleSide, transparent: true, depthWrite: false, fog: false, // kedalaman tidak ditulis supaya kapal nelayan bisa tampak samar di balik permukaan
      uniforms: { uT: WAKTU, uKabut: { value: this.warna }, uTebal: { value: 0.01 }, uBawah: { value: 0 } },
      vertexShader: `uniform float uT; varying vec3 w; ${OMBAK} void main(){ vec4 p = modelMatrix * vec4(position,1.);
        p.y += ombak(p.xz, uT); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`,
      fragmentShader: `uniform float uT, uTebal, uBawah; uniform vec3 uKabut; varying vec3 w; ${AIR_ARAH} ${LANGIT_AIR}
        void main(){ vec3 e = cameraPosition - w; float j = length(e); e /= j; float redam = 1. / (1. + j * .025);
          vec2 g = vec2(cos(w.x*.13+uT)*.05 + cos((w.x+w.z)*.31+uT*1.7)*.05 + cos(w.x*1.1+w.z*.7+uT*2.2)*.1 + cos(w.x*2.3-w.z*1.7-uT*2.6)*.07,
                        cos(w.z*.17+uT*1.2)*.05 + cos((w.x+w.z)*.31+uT*1.7)*.05 + cos(w.z*1.3-w.x*.6+uT*1.9)*.1 + cos(w.z*2.7+w.x*1.2-uT*2.4)*.07) * mix(.35, 1., redam);
          vec3 n = normalize(vec3(-g.x, 1., -g.y)); vec3 c; float a;
          if (uBawah < .5) {
            float f = pow(1. - max(dot(n, e), 0.), 4.); vec3 r = reflect(-e, n);
            c = mix(vec3(.004,.075,.11), vec3(.95,.42,.2), clamp(f, 0., .85));
            c += vec3(1.,.75,.42) * pow(max(dot(r, normalize(vec3(-1.,.1,.16))), 0.), 90.) * 1.1; a = .93;
          } else {
            float atas = max(-dot(n, e), 0.); float jendela = smoothstep(.5, .9, atas + g.x * .8);
            float dk = dangkal(); vec3 la = langitAir(uKabut); la *= 1. + (g.x + g.y) * .55 * dk; la += vec3(.5,.6,.55) * smoothstep(.12, .3, g.x - g.y * .4) * .3 * dk * redam; // riak terang supaya terbaca sebagai permukaan
            c = mix(la, vec3(.72,1.,.95), jendela * .85) + vec3(.5,.65,.6) * pow(max(sin(w.x*.7+g.x*22.+uT) * sin(w.z*.7+g.y*22.-uT), 0.), 3.) * .35 * atas;
            float k = 1. - exp(-pow(j * uTebal, 2.)); c = mix(c, mix(airArah(uKabut, -e), langitAir(uKabut), .75 * smoothstep(0., mix(.16, .006, smoothstep(-7.5, -1.5, cameraPosition.y)), -e.y)), k); a = 1.; // dari dalam, batasnya melebur
          }
          gl_FragColor = vec4(c, a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    const air = new THREE.Mesh(new THREE.PlaneGeometry(1800, 1500, 130, 110).rotateX(-Math.PI / 2), this.air);
    air.renderOrder = -1; s.add(air);

    this.bahanSinar = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
      uniforms: { uT: WAKTU, uKuat: { value: 1 } },
      vertexShader: "varying vec2 u; varying float f; void main(){ u = uv; vec4 w = modelMatrix*vec4(position,1.); f = modelMatrix[3].x*.37 + modelMatrix[3].z*.21; gl_Position = projectionMatrix*viewMatrix*w; }",
      fragmentShader: "uniform float uT,uKuat; varying vec2 u; varying float f; void main(){ float a = pow(max(1.-abs(u.x-.5)*2.,0.),2.) * pow(max(u.y,0.),1.5) * smoothstep(1.,.72,u.y); a *= .55+.45*sin(uT*.6+f); gl_FragColor = vec4(vec3(.75,1.,.92)*a*uKuat*.17, 1.); }",
    });
    for (let i = 0; i < 16; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(5 + acak(i) * 9, 75), this.bahanSinar);
      m.userData = { x: acak(i + 40) * 150, z: acak(i + 80) * 150 }; m.rotation.order = "YXZ"; m.frustumCulled = false; this.sinar.push(m); s.add(m);
    }
    this.salju = this.partikel(1100, 60, 2.6, `vec3(.8,.95,1.)`, "1.");
    this.kunang = this.partikel(240, 80, 6.5, `vec3(.25,.75,1.)`, "pow(max(sin(uT*(.4+a.w)+a.w*60.),0.),6.)");
    this.hiasan();
    // Bayangan lembut di bawah tiap bangkai.
    for (const l of LETAK) { const s = sin(l.arah), c = cos(l.arah), h = Math.max(0, (l.P - l.L) / 2), n = Math.ceil(h / (l.L * 0.3)); for (let i = -n; i <= n; i++) { const u = n ? (i / n) * h : 0; this.bayangi(l.x + s * u, l.z + c * u, l.L * 0.34, 2, 0.4); } }
    this.asap = this.buatAsap();
  }

  /** Asap cerobong: gumpalan yang naik lalu memudar. */
  private buatAsap() {
    const n = 150, p = new Float32Array(n * 3), a = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { const [x, z] = CEROBONG[i % CEROBONG.length]; p.set([x, tinggi(x, z) + 7.6, z], i * 3); a.set([acak(i), acak(i + 500)], i * 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("a", new THREE.BufferAttribute(a, 2));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: WAKTU, uMap: { value: pendar() }, uS: { value: 600 } },
      vertexShader: `attribute vec2 a; uniform float uT, uS; varying vec2 k; void main(){ float u = fract(uT * .085 + a.x); vec3 q = position + vec3(sin(u * 9. + a.y * 30.) * u * 2.2, u * 20., cos(u * 8. + a.y * 40.) * u * 2.2);
        vec4 v = modelViewMatrix * vec4(q, 1.); float d = max(-v.z, .5); k = vec2(smoothstep(0., .08, u) * (1. - u) * smoothstep(110., 50., d) * smoothstep(2., 9., d), u); gl_Position = projectionMatrix * v; gl_PointSize = min((1.6 + u * 6.) * uS / d, 220.); }`,
      fragmentShader: "uniform sampler2D uMap; varying vec2 k; void main(){ gl_FragColor = vec4(mix(vec3(.62,.3,.12), vec3(.05,.06,.09), smoothstep(0., .16, k.y)), texture2D(uMap, gl_PointCoord).a * k.x * .55); }" });
    const t = new THREE.Points(g, m); t.frustumCulled = false; t.name = "asap"; this.scene.add(t); return m;
  }

  /** Dasar laut dipecah per petak: yang jauh atau di belakang kamera tidak digambar. */
  private buatDasar() {
    const { D, S, X0, Z0, NX, NZ } = TANAH, t = new Float32Array((NX + 3) * (NZ + 3)); KISI_TINGGI = null; for (let j = -1, k = 0; j <= NZ + 1; j++) for (let i = -1; i <= NX + 1; i++, k++) { const x = X0 + i * D, z = Z0 + j * D; t[k] = lewatTepi(x, z) > 235 ? -40 : tinggi(x, z); } KISI_TINGGI = t;
    const T = (i: number, j: number) => t[(j + 1) * (NX + 3) + i + 1], mat = bahan({ pasir: 1 }), c = new THREE.Color();
    const idx = new Uint16Array(S * S * 6); for (let j = 0, k = 0; j < S; j++) for (let i = 0; i < S; i++) { const a = j * (S + 1) + i, b = a + S + 1; idx.set([a, b, a + 1, b, b + 1, a + 1], k); k += 6; }
    const ix = new THREE.BufferAttribute(idx, 1);
    for (let cj = 0; cj < NZ / S; cj++) for (let ci = 0; ci < NX / S; ci++) {
      if (lewatTepi(X0 + (ci + 0.5) * S * D, Z0 + (cj + 0.5) * S * D) > 190) continue; // sudut yang tidak pernah terlihat
      const p = new Float32Array((S + 1) ** 2 * 3), n = new Float32Array(p.length), w = new Float32Array(p.length);
      for (let j = 0, k = 0; j <= S; j++) for (let i = 0; i <= S; i++, k += 3) {
        const gi = ci * S + i, gj = cj * S + j, x = X0 + gi * D, z = Z0 + gj * D, y = T(gi, gj), nx = T(gi - 1, gj) - T(gi + 1, gj), nz = T(gi, gj - 1) - T(gi, gj + 1), l = hypot(nx, 2 * D, nz), datar = mulus((2 * D) / l, 0.55, 0.9), r = derau(x * 0.16, z * 0.16) * 0.5 + 0.5;
        p.set([x, y, z], k); n.set([nx / l, (2 * D) / l, nz / l], k);
        const pasir = y > -70 ? campur(0xf6e2b6, 0xdcbb88, r) : y > -345 ? campur(0x93a5ab, 0x687f8b, r) : campur(0x8a86a8, 0x5c5a80, r); if (y > -70) for (const [a, b, r] of LAMUN) if (hypot(x - a, z - b) < r + 8) pasir.lerp(c.set(0x8ea860), 0.5);
        const w0 = y > -70 ? luas(x, z) : 0; if (w0 > 0) { for (const [a, b, q, warna, kuat] of PASIR) { const m = 1 - mulus(hypot(x - a, z - b) + derau(x * 0.03, z * 0.03) * 22, q * 0.55, q); if (m > 0) pasir.lerp(c.set(warna), m * w0 * kuat); } }
        const v = hypot(x - VENT.x, z - VENT.z - 8); if (y < -300 && v < 26) pasir.lerp(c.set(0x4a3a34), 0.8 * (1 - v / 26));
        const batu = y > -70 ? campur(0x3d7f80, 0x7fa593, r) : campur(0x2b5268, 0x5a868f, r + sin(y * 0.55) * 0.3); batu.lerp(pasir, datar).toArray(w, k);
      }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("normal", new THREE.BufferAttribute(n, 3)); g.setAttribute("color", new THREE.BufferAttribute(w, 3)); g.setIndex(ix); g.computeBoundingSphere();
      const m = new THREE.Mesh(g, mat); this.scene.add(m); this.tanah.push(m);
    }
  }

  private partikel(jumlah: number, kotak: number, besar: number, warna: string, kedip: string) {
    const a = new Float32Array(jumlah * 4); for (let i = 0; i < a.length; i++) a[i] = Math.random();
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(jumlah * 3), 3)); g.setAttribute("a", new THREE.BufferAttribute(a, 4));
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, uniforms: { uT: WAKTU, uMap: { value: pendar() }, uKuat: { value: 0 }, uSkala: { value: 500 } },
      vertexShader: `attribute vec4 a; uniform float uT, uSkala; varying float k; void main(){ float K = ${kotak.toFixed(1)};
        vec3 q = a.xyz * K + vec3(sin(uT*.2+a.w*30.)*1.2, -uT*(.25+a.w*.5), cos(uT*.17+a.w*50.)*1.2);
        q = mod(q - cameraPosition + K*.5, K) - K*.5; vec4 v = viewMatrix * vec4(q + cameraPosition, 1.); float d = -v.z;
        k = (${kedip}) * smoothstep(K*.5, K*.25, length(q)) * smoothstep(1., 4., d) * step(q.y + cameraPosition.y, -.8);
        gl_Position = projectionMatrix * v; gl_PointSize = clamp(${(besar * 0.06).toFixed(3)} * (.5+a.w) * uSkala / max(d,.1), 0., 40.); }`,
      fragmentShader: `uniform sampler2D uMap; uniform float uKuat; varying float k; void main(){ gl_FragColor = vec4(${warna} * texture2D(uMap, gl_PointCoord).a * k * uKuat, 1.); }`,
    });
    const p = new THREE.Points(g, m); p.frustumCulled = false; this.scene.add(p); return m;
  }

  sebar(geo: THREE.BufferGeometry, jumlah: number, cocok: (x: number, z: number, y: number) => boolean, ukuran: [number, number, number?], benih: number, goyang = 0, miring = false, warna: number[] = [], kulit: Gerak = {}, [X0, X1, Z0, Z1] = [-165, 345, -210, 210], tanam = 0) {
    const petakan = new Map<string, THREE.Matrix4[]>(), mat = bahan({ goyang, teduh: 1.1, kasar: 0.7, kilap: 0.35, ...kulit }), o = new THREE.Object3D(), rebah = new THREE.Quaternion(), tegak = new THREE.Vector3();
    let n = 0; const letak: [number, number, number][] = [];
    for (let i = 0; i < jumlah * 60 && n < jumlah; i++) {
      const x = lerp(X0, X1, acak(benih + i * 3)), z = lerp(Z0, Z1, acak(benih + i * 3 + 1)), y = tinggi(x, z);
      if (!cocok(x, z, y)) continue;
      const l = lereng(x, z), curam = hypot(l.dx, l.dz) / 2; o.position.set(x, y - 0.15, z); o.rotation.set(0, acak(benih + i * 3 + 2) * 6.28, 0);
      if (miring) o.quaternion.premultiply(rebah.setFromUnitVectors(ATAS, tegak.set(-l.dx / 2, 1, -l.dz / 2).normalize())); // rebah mengikuti lereng
      // Di terumbu luar ada karang tua yang jauh lebih besar.
      const tua = acak(benih + i * 3 + 7); o.scale.setScalar(lerp(ukuran[0], ukuran[1], tua) * (1 + (ukuran[2] ? luar(x, z) * tua * tua * ukuran[2] : 0))); o.position.y -= Math.min(curam, 1.2) * o.scale.x * tanam; // di lereng ditanam lebih dalam supaya tidak melayang
      o.updateMatrix(); n++; letak.push([x, z, o.scale.x * 1.45]);
      const k = `${Math.floor(x / 45)},${Math.floor(z / 45)},${Math.floor(y / 70)}`; const isi = petakan.get(k); if (isi) isi.push(o.matrix.clone()); else petakan.set(k, [o.matrix.clone()]);
    }
    // Bayangan lembut di pasir di bawah tiap hiasan, sekali saja saat memuat.
    geo.computeBoundingBox(); const kb = geo.boundingBox!, jari = Math.min(kb.max.x - kb.min.x, kb.max.z - kb.min.z) / 2, naikB = kb.max.y;
    for (const daftar of petakan.values()) for (const { elements: e } of daftar) { const sk = hypot(e[0], e[1], e[2]); this.bayangi(e[12], e[14], jari * sk, e[13] > -70 ? naikB * sk * 0.45 : 0, goyang > 0.12 ? 0.4 : 0.85); }
    const tk = tingkatan(geo);
    // Dipecah per petak supaya yang di luar pandangan tidak ikut digambar.
    for (const daftar of petakan.values()) { const m = new THREE.InstancedMesh(geo, mat, daftar.length); daftar.forEach((x, i) => { m.setMatrixAt(i, x); if (warna.length) m.setColorAt(i, new THREE.Color(warna[Math.floor(acak(x.elements[12] * 3.1 + x.elements[14]) * warna.length)])); }); m.computeBoundingSphere(); m.userData.tingkat = tk; this.scene.add(m); this.petak.push(m); }
    return letak;
  }

  /** Menggelapkan peta bayangan di sekitar satu benda. miring = seberapa jauh bayangannya tergeser menjauhi matahari. */
  bayangi(x: number, z: number, r: number, miring = 0, kuat = 0.85) {
    const { data, width: L, height: T } = BAYANG.tex.image as { data: Uint8Array; width: number; height: number }, sx = L / BAYANG.l, sz = T / BAYANG.p, cx = x + miring * 0.6, cz = z - miring * 0.42, R = r * 1.7 + 0.35;
    const i0 = Math.max(0, Math.floor((cx - R - BAYANG.x) * sx)), i1 = Math.min(L - 1, Math.ceil((cx + R - BAYANG.x) * sx)), j0 = Math.max(0, Math.floor((cz - R - BAYANG.z) * sz)), j1 = Math.min(T - 1, Math.ceil((cz + R - BAYANG.z) * sz));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const d = hypot((i + 0.5) / sx + BAYANG.x - cx, (j + 0.5) / sz + BAYANG.z - cz) / R; if (d >= 1) continue;
      const g = kuat * (1 - mulus(d, 0.45, 1)), k = j * L + i; data[k] = 255 - (255 - data[k]) * (1 - g);
    }
    BAYANG.tex.needsUpdate = true;
  }

  private hiasan() {
    const K = KARANG;
    const landai = (x: number, z: number) => { const l = lereng(x, z); return Math.abs(l.dx) + Math.abs(l.dz) < 2.6; };
    // Sisakan ruang di sekitar tiga calon rumah ikan badut.
    const cerobong = modelCerobong();
    const bebas = (x: number, z: number) => LAPANGAN.every(([a, b, r]) => Math.abs(x - a) > r || Math.abs(z - b) > r || hypot(x - a, z - b) > r) && bangkaiDekat(x, z).every((l) => jarakBangkai(l, x, z) > 1.5) && [...Object.values(RUMAH), ...JEJAK, [LANGKAN.x, LANGKAN.z]].every(([a, b]) => hypot(x - a, z - b) > 8) && (x < 150 || CEROBONG.every(([a, b]) => hypot(x - a, z - b) > 5));
    const kosong = (x: number, z: number) => batu.every(([a, b, r]) => Math.abs(x - a) > r || Math.abs(z - b) > r || hypot(x - a, z - b) > r), dataran = (x: number, z: number, y: number) => y > -45 && terumbu(x, z) && bebas(x, z) && LAMUN.every(([a, b, r]) => hypot(x - a, z - b) > r - 7) && landai(x, z);
    // Batu ditaruh lebih dulu, lalu karang menghindarinya supaya tidak saling tembus.
    const batu = [...this.sebar(modelBatu(), 260, (x, z, y) => bebas(x, z) && hypot(x - 115, z + 20) > 24 && y < -20, [0.8, 5], 5200, 0, true, [0xffffff, 0xe8d8c8, 0xc8e0e8], { kasar: 1.3, teduh: 0.5 }),
      ...this.sebar(modelBatu(), 200, (x, z, y) => dataran(x, z, y) && luar(x, z) > 0.4, [1.2, 4.6], 5900, 0, true, [0xffffff, 0xe8d8c8, 0xc8e0e8], { kasar: 1.3, teduh: 0.5 }, K, 0.3)];
    const teras = (x: number, z: number, y: number) => dataran(x, z, y) && kosong(x, z);
    this.sebar(modelKarangMeja(), 380, (x, z, y) => teras(x, z, y) && derau(x * 0.07 + 30, z * 0.07) > -0.1, [0.6, 1.7, 0.8], 12400, 0, false, [0xffffff, 0xffd2b0, 0xc8ffd8, 0xffc0e8], {}, K);
    this.sebar(modelKarangOtak(), 470, (x, z, y) => teras(x, z, y) && derau(x * 0.07 + 60, z * 0.07) > -0.15, [0.45, 1.5, 0.8], 13100, 0, true, [0xffffff, 0xffb0a0, 0xb8f0ff], { kasar: 0.4 }, K, 1);
    this.sebar(modelKarangTabung(), 560, (x, z, y) => teras(x, z, y) && derau(x * 0.07 + 90, z * 0.07) > -0.1, [0.5, 1.25, 0.8], 13900, 0.02, false, [0xffffff, 0xffe0a0, 0xc0c8ff, 0xb0ffe0], {}, K, 0.9);
    for (const [i, [x, z]] of CEROBONG.entries()) { const m = new THREE.Mesh(cerobong, bahan({ kasar: 1.2, kilap: 0.3, teduh: 0.8 })); m.position.set(x, tinggi(x, z) - 0.3, z); m.rotation.y = i * 1.7; m.scale.setScalar(1 - i * 0.09); this.scene.add(m); this.tanah.push(m); }
    this.sebar(modelKarang(false), 750, (x, z, y) => teras(x, z, y) && derau(x * 0.07, z * 0.07) > -0.3 && hypot(lereng(x, z).dx, lereng(x, z).dz) < 0.7, [0.4, 1.35, 0.8], 11, 0, true, [0xffffff, 0xffc7f0, 0xffe39a, 0xb9d8ff, 0xffb59a], {}, K, 0.7);
    this.sebar(modelGorgon(), 720, (x, z, y) => teras(x, z, y) && derau(x * 0.07 + 9, z * 0.07) > -0.15, [0.7, 1.7, 0.6], 900, 0.05, false, [0xffffff, 0xffd27a, 0xff9ee0], {}, K);
    this.sebar(modelGorgon(0xb457a8), 70, (x, z, y) => y > -150 && y < -40 && !landai(x, z) && hypot(x - 90, z) < 135, [1, 2.4], 1700, 0.04);
    this.sebar(modelSpons(false), 340, (x, z, y) => teras(x, z, y) && derau(x * 0.09, z * 0.09 + 5) > -0.05, [0.4, 0.85, 0.8], 2500, 0, false, [0xffffff, 0xffe0c4, 0xccfff0], {}, K, 0.9);
    this.sebar(modelAnemonKecil(), 480, (x, z, y) => teras(x, z, y) && derau(x * 0.08 + 40, z * 0.08) > -0.05, [0.6, 1.3], 8100, 0.09, false, [0xffffff, 0xb8ffd0, 0xffd6a0, 0xc9b8ff], {}, K);
    this.sebar(modelLiliLaut(), 70, (x, z, y) => y > -120 && x < 60 && derau(x * 0.08 + 70, z * 0.08) > 0.05 && bebas(x, z), [0.7, 1.4], 8800, 0.08, false, [0xffffff, 0xffb86a, 0xff7f8f]);
    this.sebar(modelBintang(), 240, teras, [0.5, 1.1], 9900, 0, true, [0xffffff, 0x8fb8ff, 0xffd070], {}, K);
    this.sebar(modelBintang(), 110, (x, z, y) => bebas(x, z) && landai(x, z) && (teras(x, z, y) || y < -318), [0.5, 1.1], 9300, 0, true, [0xffffff, 0x8fb8ff, 0xffd070]);
    this.sebar(modelLamun(), 2800, (x, z, y) => derau(x * 0.06 + 20, z * 0.06) > 0.12 && teras(x, z, y), [0.8, 1.7], 3300, 0.16, false, [], {}, K);
    for (const [i, [a, b, r]] of LAMUN.entries()) this.sebar(modelLamun(), Math.round(r * r * 0.9), (x, z, y) => y > -50 && hypot(x - a, z - b) < r && bebas(x, z), [1.3, 2.5], 15000 + i * 4000, 0.13, false, [], {}, [a - r, a + r, b - r, b + r]);
    this.wilayahBaru(landai, bebas);
    this.sebar(modelSponsKaca(), 90, (x, z, y) => y < -150 && y > -345 && hypot(x - 115, z + 20) > 14 && bebas(x, z), [0.9, 2.2], 6100);
    this.sebar(modelPenaLaut(), 190, (x, z, y) => y < -318 && bebas(x, z) && hypot(x - 115, z + 20) > 13, [0.6, 1.5], 7400, 0.07);
    for (const [warna, bawah, x, y, z, r, c, n] of [
      [0xffb52e, 0xfff0a8, -72, -23, 8, 13, 0.32, 70], [0x2f8fd0, 0xd8f6ff, -45, -17, -26, 17, -0.26, 80],
      [0x54c2c9, 0xf0ffff, 10, -30, 22, 22, 0.2, 90], [0xe86a8c, 0xffe0d8, -92, -24, -12, 9, 0.4, 50], [0x7a55d8, 0xffc94a, -112, -26, 34, 11, -0.36, 60], [0xf2f4ff, 0xf7d94a, -54, -25, -50, 10, 0.38, 50],
      // terumbu luar
      [0xffb52e, 0xfff0a8, -205, -17, 20, 14, 0.3, 60], [0xe86a8c, 0xffe0d8, -176, -18, -62, 12, -0.34, 55], [0x2f8fd0, 0xd8f6ff, -262, -16, -40, 17, 0.26, 60], [0x7a55d8, 0xffc94a, -240, -18, 118, 13, -0.32, 55],
      [0xf2f4ff, 0xf7d94a, -150, -18, 122, 12, 0.36, 55], [0x54c2c9, 0xf0ffff, -118, -18, -132, 15, -0.28, 60], [0xffb52e, 0xfff0a8, -58, -20, 126, 11, 0.36, 50], [0xe86a8c, 0xffe0d8, -276, -17, 58, 12, 0.34, 50],
    ] as const) {
      this.rombongan(modelIkanKecil(warna, bawah), x, y, z, r, c, n);
    }
    // Tiap bangkai punya rombongan ikannya sendiri. Di Liberty dan Aquila ikannya berputar seperti tornado, sama seperti aslinya di Tulamben.
    const CORAK = [[0xffb52e, 0xfff0a8], [0x2f8fd0, 0xd8f6ff], [0x54c2c9, 0xf0ffff], [0xe86a8c, 0xffe0d8], [0x7a55d8, 0xffc94a], [0xf2f4ff, 0xf7d94a]].map(([a, b]) => modelIkanKecil(a, b)), perak = modelIkanKecil(0x9fb8c4, 0xffffff);
    for (const [i, l] of LETAK.entries()) {
      if (l.id === "nanggala") continue; const s = sin(l.arah), c = cos(l.arah), u = (acak(i + 700) - 0.5) * l.P * 0.6, tornado = l.id === "liberty" || l.id === "aquila" || l.id === "morotai", atas = Math.min(-5, l.y + 7 + acak(i + 720) * 4);
      this.rombongan(CORAK[i % CORAK.length], l.x + s * u, atas, l.z + c * u, 6 + acak(i + 740) * 7, (acak(i + 760) > 0.5 ? 1 : -1) * 0.34, 46);
      if (tornado) this.rombongan(perak, l.x - s * l.P * 0.42 + c * 13, l.y + 12, l.z - c * l.P * 0.42 - s * 13, 5.5, 0.62, 130, 13, 1.7);
    }
  }
  rombongan(geo: THREE.BufferGeometry, x: number, y: number, z: number, r: number, cepat: number, n: number, naik = 5, besar = 1) {
    const m = new THREE.InstancedMesh(geo, bahan({ kepala: 0.3, panjang: 0.8, ekorX: 0.1 }), n); m.frustumCulled = false; m.visible = false; this.scene.add(m); this.kawanan.push({ m, pusat: new THREE.Vector3(x, y, z), r, cepat, naik, besar });
  }

  /** Taman karang, padang lamun, dan batu di wilayah luar. Paling lebat di sekitar bangkai, karena besi dan kayu tua jadi tempat karang menempel. */
  private wilayahBaru(landai: (x: number, z: number) => boolean, bebas: (x: number, z: number) => boolean) {
    const K: [number, number, number, number] = [-640, 400, -410, 410], dalam = (x: number, z: number) => luas(x, z) > 0.45 && lewatTepi(x, z) < 82, dekat = (x: number, z: number) => { let j = 99; for (const l of bangkaiDekat(x, z)) j = Math.min(j, jarakBangkai(l, x, z)); return j; };
    const batu = this.sebar(modelBatu(), 420, (x, z) => dalam(x, z) && bebas(x, z) && dekat(x, z) > 13, [1, 5.2], 61000, 0, true, [0xffffff, 0xe8d8c8, 0xc8e0e8], { kasar: 1.3, teduh: 0.5 }, K, 0.3);
    const petakBatu = new Map<number, [number, number, number][]>(); for (const b of batu) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const k = (Math.floor(b[0] / 16) + i) * 1000 + Math.floor(b[1] / 16) + j; if (!petakBatu.get(k)?.push(b)) petakBatu.set(k, [b]); }
    const kosong = (x: number, z: number) => (petakBatu.get(Math.floor(x / 16) * 1000 + Math.floor(z / 16)) ?? []).every(([a, b, r]) => hypot(x - a, z - b) > r);
    const kebun = (x: number, z: number, y: number) => { if (y < -64 || !dalam(x, z)) return false; const j = dekat(x, z), m = derau(x * 0.021 + 7, z * 0.021 + 3); return (m > (j < 15 ? -0.55 : 0.06) || (y > -18 && m > -0.25)) && bebas(x, z) && kosong(x, z) && landai(x, z); };
    const jenis = (geser: number, batas: number) => (x: number, z: number, y: number) => derau(x * 0.07 + geser, z * 0.07) > batas && kebun(x, z, y), W = [0xffffff, 0xffc7f0, 0xffe39a, 0xb9d8ff, 0xffb59a];
    const jauh = (f: (x: number, z: number, y: number) => boolean, j: number) => (x: number, z: number, y: number) => f(x, z, y) && dekat(x, z) > j;
    this.sebar(modelKarangMeja(), 480, jauh(jenis(30, -0.1), 19), [0.7, 2.1, 0.7], 72400, 0, false, [0xffffff, 0xffd2b0, 0xc8ffd8, 0xffc0e8], {}, K);
    this.sebar(modelKarangOtak(), 560, jenis(60, -0.15), [0.5, 1.9, 0.7], 73900, 0, true, [0xffffff, 0xffb0a0, 0xb8f0ff], { kasar: 0.4 }, K, 1);
    this.sebar(modelKarangTabung(), 640, jauh(jenis(90, -0.1), 8), [0.5, 1.4, 0.7], 75700, 0.02, false, [0xffffff, 0xffe0a0, 0xc0c8ff, 0xb0ffe0], {}, K, 0.9);
    this.sebar(modelKarang(false), 980, jenis(0, -0.25), [0.45, 1.6, 0.7], 77700, 0, true, W, {}, K, 0.7);
    this.sebar(modelGorgon(), 860, jauh(jenis(9, -0.15), 13), [0.8, 2, 0.6], 80700, 0.05, false, [0xffffff, 0xffd27a, 0xff9ee0], {}, K);
    this.sebar(modelSpons(false), 420, jenis(45, -0.05), [0.45, 1, 0.7], 83400, 0, false, [0xffffff, 0xffe0c4, 0xccfff0], {}, K, 0.9);
    this.sebar(modelAnemonKecil(), 520, jenis(40, -0.05), [0.7, 1.5], 84800, 0.09, false, [0xffffff, 0xb8ffd0, 0xffd6a0, 0xc9b8ff], {}, K);
    this.sebar(modelLiliLaut(), 160, jenis(70, 0.05), [0.8, 1.6], 86500, 0.08, false, [0xffffff, 0xffb86a, 0xff7f8f], {}, K);
    this.sebar(modelBintang(), 260, (x, z, y) => y > -66 && dalam(x, z) && bebas(x, z) && landai(x, z), [0.5, 1.1], 87100, 0, true, [0xffffff, 0x8fb8ff, 0xffd070], {}, K);
    this.sebar(modelLamun(), 2600, (x, z, y) => y > -34 && derau(x * 0.03 + 20, z * 0.03) > 0.2 && dalam(x, z) && bebas(x, z) && kosong(x, z) && landai(x, z), [1, 2.3], 88100, 0.15, false, [], {}, K);
  }

  private bola = new THREE.Sphere(); private kerucut = new THREE.Frustum(); private kala = -1;
  /** Apakah bola ini ada di dalam pandangan kamera. */
  terlihat(p: THREE.Vector3, r: number, kam: THREE.PerspectiveCamera) {
    if (this.kala !== WAKTU.value) { this.kala = WAKTU.value; this.kerucut.setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(kam.projectionMatrix, kam.matrixWorldInverse)); }
    this.bola.center.copy(p); this.bola.radius = r; return this.kerucut.intersectsSphere(this.bola);
  }
  jarakPandang() { return Math.min(1.75 / this.kabut.density, 165); }
  /** Suasana mengikuti tinggi kamera. */
  perbarui(t: number, kam: THREE.PerspectiveCamera, tinggiLayar: number) {
    const y = kam.position.y, diAir = y < 0.15;
    let i = 1; while (i < SUASANA.length - 1 && y < SUASANA[i][0]) i++;
    const A = SUASANA[i - 1], B = SUASANA[i], k = THREE.MathUtils.clamp((y - A[0]) / (B[0] - A[0]), 0, 1);
    this.warna.set(A[1]).lerp(new THREE.Color(B[1]), k);
    this.kabut.density = lerp(A[2], B[2], k);
    this.langitCahaya.intensity = lerp(A[3], B[3], k); this.matahari.intensity = lerp(A[4], B[4], k);
    this.langit.visible = !diAir;
    if (this.gelap > 0.002) { const g = Math.min(1, this.gelap), n = this.malam; this.warna.lerp(MENDUNG, g * 0.85).lerp(MALAM, n * 0.92); this.kabut.density *= 1 + g * 0.45; this.langitCahaya.intensity *= (1 - g * 0.52) * (1 - n * 0.42); this.matahari.intensity *= (1 - g * 0.85) * (1 - n * 0.8); }
    if (!diAir) { this.warna.set(0xf2b98c); this.kabut.density = 0.0016; this.langitCahaya.intensity = 1.9; this.matahari.intensity = 2.8; }
    this.kabut.color.copy(this.warna);
    this.langit.position.copy(kam.position); this.kubah.position.copy(kam.position); this.kubah.visible = diAir;
    this.air.uniforms.uBawah.value = diAir ? 1 : 0; this.air.uniforms.uTebal.value = AIR.tebal.value = this.kabut.density; AIR.warna.value.copy(this.warna);
    this.bahanSinar.uniforms.uKuat.value = diAir ? exp(y / 38) * (1 - Math.min(1, this.gelap) * 0.8) * (1 - this.malam) : 0;
    this.salju.uniforms.uKuat.value = diAir ? lerp(0.22, 0.6, mulus(-y, 40, 200)) : 0;
    this.kunang.uniforms.uKuat.value = diAir ? Math.max(mulus(-y, 95, 190) * 1.1, this.malam * 0.8) : 0;
    this.salju.uniforms.uSkala.value = this.kunang.uniforms.uSkala.value = tinggiLayar;

    const K = 150, mod = (v: number) => ((v % K) + K) % K;
    if (this.bahanSinar.uniforms.uKuat.value > 0.01) for (const m of this.sinar) {
      m.visible = true;
      const x = mod(m.userData.x - kam.position.x) - K / 2, z = mod(m.userData.z - kam.position.z) - K / 2;
      m.position.set(kam.position.x + x, -36, kam.position.z + z); m.rotation.y = Math.atan2(-x, -z); m.rotation.z = 0.16;
    } else for (const m of this.sinar) m.visible = false;

    const jangkau = (diAir ? 1.75 : 1) / this.kabut.density; for (const m of this.tanah) { const b = m.geometry.boundingSphere!; m.visible = kam.position.distanceTo(TMP.copy(b.center).add(m.position)) - b.radius < Math.min(jangkau, 190); }
    this.asap.uniforms.uS.value = tinggiLayar; this.scene.getObjectByName("asap")!.visible = y < -240 && Math.abs(kam.position.x - VENT.x) < 120;
    // Yang sudah tertelan kabut tidak perlu digambar.
    for (const m of this.petak) {
      const b = m.boundingSphere!, j = b.center.distanceTo(kam.position) - b.radius; m.visible = j < (diAir ? 1.75 / this.kabut.density : 150);
      const tk = m.userData.tingkat as THREE.BufferGeometry[]; m.geometry = tk[j < JARAK.dekat ? 0 : j < JARAK.sedang ? 1 : 2]; // makin jauh makin ringan
    }
    for (const w of this.kawanan) w.m.visible = y > -90 && w.pusat.distanceTo(kam.position) < 150 && this.terlihat(w.pusat, w.r * 1.3 + w.naik, kam);
    if (y > -90) {
      const o = new THREE.Object3D(); this.bingkai++;
      for (const [w, { m, pusat, r, cepat, naik, besar }] of this.kawanan.entries()) {
        if (!m.visible) continue; const asli = (m.userData.asli ??= m.geometry) as THREE.BufferGeometry; m.geometry = pusat.distanceTo(kam.position) - r > 45 ? ringkas(asli, 64) : asli; const lantai = (this.lantai[w] ??= new Float32Array(m.count).fill(-999));
        for (let j = 0; j < m.count; j++) {
          const a = t * cepat * (0.9 + acak(j) * 0.2) + acak(j + 9) * 2.4, q = r * (0.75 + acak(j + 3) * 0.45);
          o.position.set(pusat.x + cos(a) * q, pusat.y + (acak(j + 5) - 0.5) * naik + sin(a * 2 + j) * 0.7, pusat.z + sin(a) * q);
          if (lantai[j] === -999 || (j + this.bingkai) % 20 === 0) lantai[j] = tinggi(o.position.x, o.position.z) + 1.2;
          o.position.y = Math.max(o.position.y, lantai[j]);
          o.rotation.y = Math.atan2(-sin(a) * cepat, cos(a) * cepat) + sin(t * 7 + j) * 0.12; o.scale.setScalar(besar * (0.9 + acak(j + 7) * 0.8) * mulus(o.position.distanceTo(kam.position), 4, 10)); // jangan menutupi kamera
          o.updateMatrix(); m.setMatrixAt(j, o.matrix);
        }
        m.instanceMatrix.needsUpdate = true;
      }
    }
  }
}
