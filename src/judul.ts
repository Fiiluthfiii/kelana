// Adegan layar judul: Cakrawala dan Kunang di laut senja, terpisah dari dunia permainan.
import { LAYAR } from "./layar";
import * as THREE from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { Cakrawala, Nenek, derauHD } from "./hd";
import { ARMADA, Kapal, kapalDipakai, type IdKapal } from "./armada";

const { sin, cos, PI } = Math, SURYA = new THREE.Vector3(-0.05, 0.085, -1).normalize();

const LANGIT = `
  uniform sampler2D uD; uniform vec3 uS; uniform float uCakram;
  float kabut(vec2 p) { return texture2D(uD, p).r * .62 + texture2D(uD, p * 3.1 + .37).r * .27 + texture2D(uD, p * 9.7 + .11).r * .11; }
  vec3 langit(vec3 d) {
    d.y = abs(d.y); float h = d.y, s = max(dot(d, uS), 0.), dekat = pow(s, 5.);
    vec3 kaki = mix(vec3(.62, .25, .2), vec3(1.25, .5, .13), dekat), tengah = mix(vec3(.3, .27, .34), vec3(.72, .42, .22), dekat), puncak = vec3(.028, .12, .24);
    vec3 c = mix(kaki, tengah, smoothstep(0., .17, h)); c = mix(c, vec3(.07, .24, .34), smoothstep(.07, .25, h)); c = mix(c, puncak, smoothstep(.2, .55, h));
    c += vec3(1.3, .62, .2) * pow(s, 60.) * .55 + vec3(1., .5, .18) * pow(s, 9.) * .16 + vec3(1.4, .75, .28) * pow(s, 700.) * .9;
    // awan gumpal, disinari dari arah matahari
    vec2 p = d.xz / (h + .16) * .05 + vec2(.21, .4); vec2 ke = normalize(uS.xz - d.xz * .4) * .012;
    float a = kabut(p), b = kabut(p + ke), rapat = smoothstep(.47, .62, a) * smoothstep(.035, .14, h), sinar = clamp((a - b) * 5. + .5, 0., 1.);
    vec3 awan = mix(vec3(.2, .15, .21), mix(vec3(.95, .5, .34), vec3(1.7, .92, .42), dekat), sinar); awan = mix(awan, c, .18 + smoothstep(.3, .9, h) * .25);
    c = mix(c, awan, rapat * .88);
    // awan tipis tinggi
    float t = smoothstep(.5, .78, kabut(vec2(p.x * .55 + .3, p.y * 2.3)));
    c = mix(c, mix(vec3(.62, .36, .32), vec3(1.4, .8, .42), dekat), t * .34 * smoothstep(.05, .25, h));
    c += uCakram * vec3(7., 3.9, 1.3) * smoothstep(.99945, .99958, s) * (1. - rapat * .8);
    return c;
  }`;

/** Kemiringan dan tinggi riak dalam satu tekstur, supaya air cukup beberapa kali baca. */
function teksturRiak() {
  const a = derauHD().image.data as unknown as Uint16Array, n = 256, d = new Uint16Array(n * n * 4), h = (x: number, y: number) => THREE.DataUtils.fromHalfFloat(a[((y & 255) * n + (x & 255)) * 4]);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4; [(h(x + 1, y) - h(x - 1, y)) * 16, (h(x, y + 1) - h(x, y - 1)) * 16, h(x, y), 1].forEach((v, j) => { d[i + j] = THREE.DataUtils.toHalfFloat(v); }); }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat, THREE.HalfFloatType); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true;
  return t;
}

export class AdeganJudul {
  readonly scene = new THREE.Scene(); readonly kam = new THREE.PerspectiveCamera(34, 1, 0.5, 6000);
  readonly kapal = new Cakrawala(); readonly kunang = new Kapal(true, kapalDipakai().id); private air: Reflector; private burung: THREE.Mesh[] = []; private lampu = new THREE.PointLight(0xffb45a, 14, 9, 1.6); private kunci: THREE.DirectionalLight; private bingkai = 0; private langitRT!: THREE.WebGLRenderTarget;
  /** 0 di permukaan, 1 saat kamera sudah masuk air. */
  private turun = 0; menyelam = false; private t = 3;
  private uLangit = { uD: { value: derauHD() }, uS: { value: SURYA }, uCakram: { value: 1 } };

  constructor(r: THREE.WebGLRenderer) {
    const s = this.scene, kubah = new THREE.Mesh(new THREE.SphereGeometry(4000, 48, 32), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, uniforms: this.uLangit,
      vertexShader: "varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader: `varying vec3 d; ${LANGIT} void main(){ gl_FragColor = vec4(langit(normalize(d)), 1.); }`,
    })); kubah.renderOrder = -2; kubah.frustumCulled = false;
    // pantulan sekitar buat semua material, dipotret dari langit yang sama
    const pm = new THREE.PMREMGenerator(r), sl = new THREE.Scene(); sl.add(kubah); this.uLangit.uCakram.value = 0; s.environment = pm.fromScene(sl, 0, 1, 5000).texture; s.environmentIntensity = 0.85; this.uLangit.uCakram.value = 1; pm.dispose();
    s.add(this.lukisLangit(r, kubah));

    const kunci = new THREE.DirectionalLight(0xffdcb4, 3.6); kunci.position.set(-15, 15, 20); kunci.target.position.set(6, 2, 0); kunci.castShadow = true;
    kunci.shadow.mapSize.set(2048, 2048); const c = kunci.shadow.camera; c.left = -13; c.right = 13; c.top = 12; c.bottom = -10; c.near = 1; c.far = 60; kunci.shadow.bias = -0.0004; kunci.shadow.normalBias = 0.025; kunci.shadow.radius = 5;
    this.kunci = kunci; const tepi = new THREE.DirectionalLight(0xff9a4a, 5); tepi.position.copy(SURYA).multiplyScalar(60).add(new THREE.Vector3(-14, 10, 0));
    s.add(kunci, kunci.target, tepi, new THREE.HemisphereLight(0x9cc4e0, 0x5a4a40, 0.5));

    this.kapal.position.set(7.4, 0, 0); this.kapal.rotation.y = -0.72; this.kapal.nenek.rotation.y = 0.5; s.add(this.kapal);
    this.kunang.position.set(-0.6, 0.7, 7.4); s.add(this.kunang);
    this.lampu.position.set(0, 4.2, 2.2); this.kapal.add(this.lampu);

    // pendar lampu hias dan lampu sorot
    const cahaya = document.createElement("canvas"); cahaya.width = cahaya.height = 64; const x = cahaya.getContext("2d")!, gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,190,110,.9)"); gr.addColorStop(0.25, "rgba(255,160,70,.32)"); gr.addColorStop(1, "rgba(255,140,50,0)"); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    const titik = new THREE.BufferGeometry(); titik.setAttribute("position", new THREE.Float32BufferAttribute(this.kapal.bohlam, 3));
    this.kapal.add(new THREE.Points(titik, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(cahaya), size: 1.05, color: new THREE.Color(1.8, 1.5, 1.2), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));

    this.pulau(); this.camar();
    this.air = new Reflector(new THREE.CircleGeometry(3900, 64), { textureWidth: 960, textureHeight: 540, multisample: 2, clipBias: 0.002, shader: {
      name: "AirJudul", uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uRiak: { value: null }, uT: { value: 0 }, uS: { value: SURYA.clone() }, uKapal: { value: new THREE.Matrix4() }, uKunang: { value: new THREE.Matrix4() } },
      vertexShader: "uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vD; void main(){ vUv = textureMatrix * vec4(position, 1.); vec4 w = modelMatrix * vec4(position, 1.); vD = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
      fragmentShader: `uniform sampler2D tDiffuse, uRiak; uniform float uT; uniform vec3 uS; uniform mat4 uKapal, uKunang; varying vec4 vUv; varying vec3 vD;
        float lebar(float z) { float u = clamp((z + 8.2) / 17.6, 0., 1.); return 2.0 * pow(max(0., 1. - pow(max(0., (u - .3) / .58), 2.3)), .8) * (.8 + .2 * smoothstep(0., .3, u)); }
        void main() {
          vec2 p = vD.xz; float jarak = distance(vD, cameraPosition), jauh = exp(-jarak * .006);
          vec3 a = texture2D(uRiak, p * vec2(.0075, .013) + uT * vec2(.0035, .006)).rgb, b = texture2D(uRiak, p.yx * vec2(.031, .021) - uT * vec2(.011, .006)).rgb,
               c = texture2D(uRiak, p * vec2(.075, .11) + uT * vec2(-.017, .02)).rgb, e = texture2D(uRiak, p.yx * vec2(.29, .23) + uT * vec2(.035, -.03)).rgb;
          vec2 g = a.xy * .1 + b.yx * .1 + (c.xy * .075 + e.yx * .04) * mix(.35, 1., jauh);
          vec3 n = normalize(vec3(-g.x, 1., -g.y)), v = normalize(cameraPosition - vD);
          vec2 uv = vUv.xy / vUv.w; uv += vec2(n.x * .11, -abs(n.z) * .3 + .012) * mix(.25, 1., smoothstep(8., 60., jarak)); uv = clamp(uv, .002, .998);
          vec3 pantul = min(texture2D(tDiffuse, uv).rgb, vec3(5.));
          float f = .03 + .97 * pow(1. - clamp(dot(v, n), 0., 1.), 4.2);
          float tinggi = a.b * .5 + b.b * .35 + c.b * .15; vec3 dalam = mix(vec3(.003, .032, .05), vec3(.018, .14, .15), smoothstep(.38, .68, tinggi));
          vec3 w = mix(dalam, pantul, f);
          float kilau = pow(max(dot(reflect(-v, normalize(vec3(n.x * 1.3, 1., n.z * 1.3))), normalize(uS + vec3(0., .02, 0.))), 0.), 700.); w += vec3(9., 4.6, 1.8) * kilau;
          // buih di garis air kapal
          vec3 k = (uKapal * vec4(vD, 1.)).xyz, q = (uKunang * vec4(vD, 1.)).xyz;
          float d1 = max(abs(k.x) - lebar(k.z), abs(k.z - .1) - 7.9), d2 = (length(q.xz * vec2(1., .52)) - 1.2);
          float d = min(d1, d2 * .9), pola = c.b * .5 + e.b * .5, riak = sin(d * 7. - uT * 1.8 + a.b * 8.) * .5 + .5;
          float buih = smoothstep(.62, .1, d + pola * .9 - .25) * .85 + smoothstep(2.6, .3, d) * smoothstep(.56, .74, pola) * .35 * riak; w *= 1. - .35 * smoothstep(1.4, 0., d);
          w = mix(w, vec3(.8, .66, .56), clamp(buih, 0., .85));
          gl_FragColor = vec4(w, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    } });
    const u = (this.air.material as THREE.ShaderMaterial).uniforms; u.uRiak.value = teksturRiak();
    // Pantulan dan bayangan bergantian tiap bingkai; gerakannya pelan, jadi tidak kelihatan bedanya.
    const pantul = this.air.onBeforeRender; this.air.onBeforeRender = (...a) => { if (this.bingkai < 3 || this.bingkai % 2) pantul.apply(this.air, a); };
    kunci.shadow.autoUpdate = false; this.air.rotation.x = -PI / 2; s.add(this.air);
  }

  /** Awan rumit cukup dihitung sekali ke gambar 2560x1280, jadi tiap bingkai tinggal membaca. Mencakup 150 derajat di depan kamera. */
  private lukisLangit(r: THREE.WebGLRenderer, asal: THREE.Mesh) {
    const rt = new THREE.WebGLRenderTarget(2560, 1280, { type: THREE.HalfFloatType, depthBuffer: false }), s = new THREE.Scene(), RENTANG = "const float A = 2.618, B = 1.05;";
    const layar = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: this.uLangit, vertexShader: "varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }",
      fragmentShader: `varying vec2 u; ${RENTANG} ${LANGIT} void main(){ float a = (u.x - .5) * A, e = u.y * u.y * B; gl_FragColor = vec4(langit(vec3(sin(a) * cos(e), sin(e), -cos(a) * cos(e))), 1.); }` })); layar.frustumCulled = false; s.add(layar);
    r.setRenderTarget(rt); r.render(s, this.kam); r.setRenderTarget(null); this.langitRT = rt;
    const m = asal.material as THREE.ShaderMaterial;
    asal.material = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uL: { value: rt.texture } },
      vertexShader: "varying vec3 d; void main(){ d = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position = vec4(p.xy, p.w * .99999, p.w); }", // selalu paling belakang, juga di pantulan
      fragmentShader: `uniform sampler2D uL; varying vec3 d; ${RENTANG} void main(){ vec3 q = normalize(d); gl_FragColor = vec4(texture2D(uL, vec2(atan(q.x, -q.z) / A + .5, sqrt(min(asin(abs(q.y)) / B, 1.)))).rgb, 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }` });
    m.dispose(); return asal;
  }

  /** Pulau berlapis di cakrawala, makin jauh makin pudar. */
  private pulau() {
    const D = (x: number) => { const k = 0.5 + 0.5 * sin(x * 1.7) * sin(x * 0.61 + 1); return k; };
    for (const [z, x0, lebar, tinggi, benih, warna] of [[-2600, 1150, 2300, 250, 2.1, 0x9a5a52], [-1900, -1500, 1500, 130, 5.3, 0x7d4a4c], [-1500, 1050, 900, 105, 8.7, 0x4a3240]] as const) {
      const n = 200, pos: number[] = [], w: number[] = [], idx: number[] = [], bawah = new THREE.Color(warna).lerp(new THREE.Color(0xe07b45), 0.42), atas = new THREE.Color(warna);
      for (let i = 0; i <= n; i++) {
        const u = i / n, k = u * 2 - 1, gunung = Math.exp(-Math.pow((k - 0.12) * 3.4, 2) * 1.4) - Math.exp(-Math.pow((k - 0.12) * 26, 2)) * 0.07;
        const y = tinggi * Math.pow(sin(u * PI), 0.8) * (0.62 * gunung + 0.24 * D(u * 9 + benih) + 0.05 * D(u * 41 + benih) + 0.025 * D(u * 130));
        pos.push(x0 + k * lebar / 2, -4, z, x0 + k * lebar / 2, y, z); w.push(...bawah.toArray(), ...atas.toArray()); if (i < n) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(w, 3)); g.setIndex(idx);
      this.scene.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })));
    }
  }

  private camar() {
    const m = new THREE.MeshBasicMaterial({ color: 0x3a2b35, side: THREE.DoubleSide });
    for (let i = 0; i < 6; i++) {
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(new Array(8 * 3 * 3).fill(0), 3));
      const b = new THREE.Mesh(g, m); b.frustumCulled = false; this.burung.push(b); this.scene.add(b);
    }
  }
  private kepak(b: THREE.Mesh, i: number, t: number) {
    const f = sin(t * (5 + i * 0.4) + i * 2) * (0.5 + 0.5 * sin(t * 0.5 + i * 1.7)), p = b.geometry.attributes.position as THREE.BufferAttribute; let j = 0;
    const tri = (...v: number[]) => { for (let k = 0; k < 9; k += 3) p.setXYZ(j++, v[k], v[k + 1], v[k + 2]); };
    for (const s of [-1, 1]) { const x1 = s * 0.75, y1 = 0.26 + f * 0.22, x2 = s * 1.7, y2 = 0.08 + f * 0.62; tri(0, 0, 0.22, x1, y1, 0.16, 0, 0, -0.22); tri(x1, y1, 0.16, x1, y1, -0.16, 0, 0, -0.22); tri(x1, y1, 0.16, x2, y2, -0.12, x1, y1, -0.16); }
    tri(-0.07, 0, 0.2, 0.07, 0, 0.2, 0, -0.03, 0.6); tri(-0.1, 0, -0.55, 0.1, 0, -0.55, 0, 0, 0); p.needsUpdate = true;
    const a = t * 0.05 + i * 0.35; b.position.set(-9 + i * 2.7 + sin(a) * 9, 10.6 + sin(i * 2.4) * 1.5 + sin(t * 0.4 + i) * 0.4, -34 - (i % 3) * 7); b.rotation.set(0, PI / 2 + cos(a) * 0.4, 0); b.scale.setScalar(0.85);
  }

  ukur(aspek: number, tinggiPx: number) {
    const k = this.kam; this.bingkai = 0; k.aspect = aspek; // ukuran baru: pantulan dan bayangan digambar ulang
    // Di HP mendatar tombolnya memenuhi kiri bawah, jadi kapal pindah ke depan perahu.
    if (LAYAR.t <= 480) this.kunang.position.set(4.4, 0.7, 10.4); else if (aspek < 0.8) this.kunang.position.set(2.4, 0.7, 9.4); else this.kunang.position.set(aspek < 1.35 ? 1 : -0.6, 0.7, 7.4);
    k.fov = aspek < 0.8 ? 50 : aspek < 1.35 ? 42 : 34; k.updateProjectionMatrix();
    const h = Math.round(THREE.MathUtils.clamp(tinggiPx * 0.5, 280, 560)); this.air.getRenderTarget().setSize(Math.round(h * aspek), h);
  }

  perbarui(dt: number) {
    this.t += dt; const t = this.t; this.bingkai++; this.kunci.shadow.needsUpdate = this.bingkai < 3 || this.bingkai % 2 === 0; if (this.menyelam) this.turun = Math.min(1, this.turun + dt * 1.5);
    const kp = this.kapal; kp.position.y = -0.05 + sin(t * 0.8) * 0.09; kp.rotation.z = sin(t * 0.62) * 0.022; kp.rotation.x = sin(t * 0.8 + 0.9) * 0.012; kp.gerakkan(t);
    const kn = this.kunang; kn.scale.setScalar(kn.jenis === "layang" ? 0.84 : kn.jenis === "zamrud" ? 0.92 : 1); kn.position.y = 0.62 + sin(t * 1.15 + 1) * 0.1; kn.rotation.set(sin(t * 0.9) * 0.05 - 0.05, 0.42 + sin(t * 0.3) * 0.05, sin(t * 1.05) * 0.05); kn.putar(dt, 0); kn.pilot?.rotation.set(-0.05, sin(t * 0.55) * 0.3 + 0.1, sin(t * 0.8) * 0.05);
    this.burung.forEach((b, i) => this.kepak(b, i, t));
    const u = (this.air.material as THREE.ShaderMaterial).uniforms; u.uT.value = t; kp.updateMatrixWorld(); kn.updateMatrixWorld(); u.uKapal.value.copy(kp.matrixWorld).invert(); u.uKunang.value.copy(kn.matrixWorld).invert();
    const tegak = this.kam.aspect < 0.8, sedang = this.kam.aspect < 1.35, e = this.turun * this.turun, k = this.kam;
    k.position.set((tegak ? 1 : 0) + sin(t * 0.13) * 0.5, 3.5 + sin(t * 0.5) * 0.08 - e * 3.3, (tegak ? 30 : 25) - e * 5); k.lookAt(tegak ? 5 : sedang ? 1 : 0, (tegak ? -1.6 : 3.55) - e * 4, 0);
  }

  /** Foto Nenek buat kotak radio. */
  fotoNenek(r: THREE.WebGLRenderer) {
    const s = new THREE.Scene(), n = new Nenek(), k = new THREE.PerspectiveCamera(20, 1, 0.1, 50), l = new THREE.DirectionalLight(0xffe6c8, 2.8); s.background = new THREE.Color(0x1f6f80); s.environment = this.scene.environment; l.position.set(-3, 4, 5); n.gerakkan(0.3); s.add(n, l, new THREE.HemisphereLight(0xbfe6f0, 0x6a5040, 0.8));
    k.position.set(-0.5, 2.3, 4); k.lookAt(0, 2.2, 0); r.setPixelRatio(1); r.setSize(360, 360, false); r.render(s, k); return r.domElement.toDataURL("image/webp", 0.92);
  }

  /** Foto semua kapal buat layar pilih, latar bening. */
  fotoKapal(r: THREE.WebGLRenderer) {
    const s = new THREE.Scene(), kp = new Kapal(true), k = new THREE.PerspectiveCamera(24, 1.5, 0.1, 80), l = new THREE.DirectionalLight(0xfff0dc, 3), hasil = {} as Record<IdKapal, string>, lama = r.getClearColor(new THREE.Color()), a = r.getClearAlpha();
    s.environment = this.scene.environment; l.position.set(-4, 7, 8); s.add(kp, l, new THREE.HemisphereLight(0xc8f0ff, 0x4a6a78, 1.1)); k.position.set(8.4, 5, 14.4); k.lookAt(0.1, 0.25, -0.2);
    r.setClearColor(0x000000, 0); r.setPixelRatio(1); r.setSize(720, 480, false);
    for (const x of ARMADA) { kp.ganti(x.id); kp.putar(0.35, 0);
      // Paskan ke bingkai: ukur tiap titik model di layar, lalu geser dan perbesar.
      kp.updateMatrixWorld(true); const kotak = new THREE.Box2(), v = new THREE.Vector3(), tengah = new THREE.Vector2(); k.updateMatrixWorld();
      kp.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i += 5) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).project(k); kotak.expandByPoint(tengah.set(v.x, v.y)); } });
      kotak.getCenter(tengah); const u = kotak.getSize(new THREE.Vector2()), besar = 1.76 / Math.max(u.x, u.y); // jendela 480x320 di dalam gambar yang diperbesar
      k.setViewOffset(480 * besar, 320 * besar, (240 + tengah.x * 240) * besar - 240, (160 - tengah.y * 160) * besar - 160, 480, 320); r.render(s, k); k.clearViewOffset(); hasil[x.id] = r.domElement.toDataURL("image/webp", 0.92); }
    kp.buang(); r.setClearColor(lama, a); return hasil;
  }

  /** Serahkan kapal ke dunia permainan, lepas dari adegan ini. */
  lepasKapal() {
    const k = this.kapal; k.remove(this.lampu); k.removeFromParent(); k.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if (m?.isMeshStandardMaterial) { m.envMap = this.scene.environment; m.envMapIntensity = 0.6; m.needsUpdate = true; } }); return k;
  }

  buang() {
    this.scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); for (const x of [m.material].flat()) if (x) { (x as THREE.MeshStandardMaterial).map?.dispose(); x.dispose(); } });
    this.air.dispose(); this.langitRT.dispose();
  }
}
