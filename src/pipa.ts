// Pipa gambar: adegan (anti-alias 4x) -> pendar cahaya di resolusi kecil -> satu langkah akhir berisi pendar, penajam, pemetaan terang, dan titik halus.
// Lebih murah dari EffectComposer + UnrealBloom karena anti-alias cukup diselesaikan sekali dan blur-nya bertingkat.
import * as THREE from "three";
import { FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";

const VERT = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }", LAPIS = 4;
const layar = (fragmentShader: string, uniforms: Record<string, THREE.IUniform>, tambah = false) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false, ...(tambah ? { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor } : {}) });

export class Pipa {
  /** Pendar cahaya nyala atau mati. */
  pendar = true;
  private adegan = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
  private kecil = Array.from({ length: LAPIS }, () => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false }));
  private quad = new FullScreenQuad();
  // Ambil bagian terang saja. Rata-rata berbobot supaya titik kecil yang sangat terang tidak berkedip.
  private terang = layar(`varying vec2 vUv; uniform sampler2D t; uniform vec2 px;
    vec4 a(vec2 o) { vec3 c = texture2D(t, vUv + o * px).rgb; if (!(c.r + c.g + c.b < 1e4)) c = vec3(0.); c = clamp(c, 0., 12.); float l = dot(c, vec3(.2126, .7152, .0722)); return vec4(c * smoothstep(.95, 1.05, l), 1.) / (1. + l); }
    void main() { vec4 s = a(vec2(-1.)) + a(vec2(1., -1.)) + a(vec2(-1., 1.)) + a(vec2(1.)); gl_FragColor = vec4(s.rgb / s.a, 1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() } });
  private turun = layar(`varying vec2 vUv; uniform sampler2D t; uniform vec2 px;
    void main() { vec3 c = texture2D(t, vUv).rgb * 4.; c += texture2D(t, vUv + px).rgb + texture2D(t, vUv - px).rgb + texture2D(t, vUv + vec2(px.x, -px.y)).rgb + texture2D(t, vUv + vec2(-px.x, px.y)).rgb; gl_FragColor = vec4(c / 8., 1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() } });
  private naik = layar(`varying vec2 vUv; uniform sampler2D t; uniform vec2 px;
    void main() { vec2 h = px * .5; vec3 c = texture2D(t, vUv + vec2(px.x, 0.)).rgb + texture2D(t, vUv - vec2(px.x, 0.)).rgb + texture2D(t, vUv + vec2(0., px.y)).rgb + texture2D(t, vUv - vec2(0., px.y)).rgb;
      c += 2. * (texture2D(t, vUv + h).rgb + texture2D(t, vUv - h).rgb + texture2D(t, vUv + vec2(h.x, -h.y)).rgb + texture2D(t, vUv + vec2(-h.x, h.y)).rgb); gl_FragColor = vec4(c / 12., 1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() } }, true);
  private akhir = layar(`varying vec2 vUv; uniform sampler2D t, tp; uniform vec2 px; uniform float uKuat, uPendar;
    vec3 ambil(vec2 o) { return sqrt(clamp(texture2D(t, vUv + o * px).rgb, 0., 1.)); }
    vec3 netral(vec3 c) { float x = min(c.r, min(c.g, c.b)), o = x < .08 ? x - 6.25 * x * x : .04; c -= o; float p = max(c.r, max(c.g, c.b)); if (p < .76) return c; float d = 1. - .76, n = 1. - d * d / (p + d - .76); c *= n / p; return mix(c, vec3(n), 1. - 1. / (.15 * (p - n) + 1.)); }
    void main() {
      // Penajam yang menahan diri di tepi yang sudah kontras (CAS), dikerjakan di ruang akar supaya cukup sekali memetakan terang.
      vec3 asal = texture2D(t, vUv).rgb; if (!(asal.r + asal.g + asal.b < 1e4)) asal = texture2D(t, vUv + px * 1.5).rgb; vec3 c = sqrt(clamp(asal, 0., 1.)), a = ambil(vec2(0., 1.)), b = ambil(vec2(0., -1.)), d = ambil(vec2(1., 0.)), e = ambil(vec2(-1., 0.));
      vec3 kecil = min(c, min(min(a, b), min(d, e))), besar = max(c, max(max(a, b), max(d, e)));
      vec3 w = -sqrt(clamp(min(kecil, 1. - besar) / max(besar, vec3(.001)), 0., 1.)) * mix(.05, .19, uKuat);
      c = clamp((c + (a + b + d + e) * w) / (1. + 4. * w), 0., 1.); c = c * c + max(asal - 1., 0.);
      if (uPendar > 0.) c += texture2D(tp, vUv).rgb * uPendar;
      c = linearToOutputTexel(vec4(netral(max(c, 0.)), 1.)).rgb;
      c = mix(vec3(dot(c, vec3(.299, .587, .114))), c, 1.07);
      c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.;
      gl_FragColor = vec4(c, 1.);
    }`, { t: { value: null }, tp: { value: null }, px: { value: new THREE.Vector2() }, uKuat: { value: 0.5 }, uPendar: { value: 0 } });

  constructor(private r: THREE.WebGLRenderer) {}
  /** 0 = halus, 1 = tajam. Makin rendah resolusinya, makin perlu ditajamkan. */
  set kuat(v: number) { this.akhir.uniforms.uKuat.value = v; }
  /** Banyaknya sampel anti-alias: 2 atau 4. */
  set halus(n: number) { if (this.adegan.samples !== n) { this.adegan.dispose(); this.adegan.samples = n; } }
  ukur(l: number, t: number) {
    l = Math.max(1, Math.floor(l)); t = Math.max(1, Math.floor(t)); this.adegan.setSize(l, t); this.akhir.uniforms.px.value.set(1 / l, 1 / t);
    this.kecil.forEach((k, i) => k.setSize(Math.max(2, Math.ceil(l / (4 << i))), Math.max(2, Math.ceil(t / (4 << i)))));
  }
  private langkah(m: THREE.ShaderMaterial, dari: THREE.WebGLRenderTarget, ke: THREE.WebGLRenderTarget | null) {
    m.uniforms.t.value = dari.texture; m.uniforms.px.value.set(1 / dari.width, 1 / dari.height); this.quad.material = m; this.r.setRenderTarget(ke); this.quad.render(this.r);
  }
  gambar(s: THREE.Scene, k: THREE.Camera) {
    const { r, kecil, akhir } = this; r.setRenderTarget(this.adegan); r.render(s, k); akhir.uniforms.uPendar.value = this.pendar ? 0.4 : 0;
    const bersih = r.autoClear; r.autoClear = false;
    if (this.pendar) {
      this.langkah(this.terang, this.adegan, kecil[0]);
      for (let i = 1; i < LAPIS; i++) this.langkah(this.turun, kecil[i - 1], kecil[i]);
      for (let i = LAPIS - 1; i > 0; i--) this.langkah(this.naik, kecil[i], kecil[i - 1]);
      akhir.uniforms.tp.value = kecil[0].texture;
    }
    this.langkah(akhir, this.adegan, null); r.autoClear = bersih;
  }
}
