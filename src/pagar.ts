// Pagar cahaya di batas wilayah: tirai tipis dengan tali pelampung dan pita tulisan. Baru terlihat waktu kapal mendekat.
import * as THREE from "three";
import { WAKTU } from "./bentuk";
import { garisTepi, sisaTepi } from "./tepi";

const PITA = 30; // panjang satu ulangan tulisan, dalam satuan game
function tulisan() {
  const k = document.createElement("canvas"); k.width = 1024; k.height = 128; const c = k.getContext("2d")!; c.fillStyle = "#ffc53d"; c.fillRect(0, 0, 1024, 128);
  c.fillStyle = "#07283a"; for (let x = -32; x < 1056; x += 64) for (const y of [0, 110]) { c.beginPath(); c.moveTo(x, y + 18); c.lineTo(x + 18, y); c.lineTo(x + 50, y); c.lineTo(x + 32, y + 18); c.fill(); }
  c.font = "800 78px Grandstander, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("BATAS WILAYAH", 512, 70, 820);
  const t = new THREE.CanvasTexture(k); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export class Pagar {
  private bahan = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, uniforms: { uT: WAKTU, uKapal: { value: new THREE.Vector3() }, uTeks: { value: tulisan() }, uKuat: { value: 0 } },
    vertexShader: "attribute vec3 a; varying vec3 w; varying float u; varying vec2 n; void main(){ w = position; u = a.x; n = a.yz; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }",
    fragmentShader: `uniform float uT, uKuat; uniform vec3 uKapal; uniform sampler2D uTeks; varying vec3 w; varying float u; varying vec2 n;
      void main(){
        float j = distance(w.xz, uKapal.xz), dekat = smoothstep(58., 14., j) * uKuat; if (dekat < .004 || w.y > -.5) discard;
        // Tirai: garis cahaya tegak yang berdenyut pelan, paling terang setinggi kapal.
        float setinggi = exp(-pow((w.y - uKapal.y) / 20., 2.)), garis = pow(abs(cos(u * 1.0472)), 24.), riak = .6 + .4 * sin(w.y * .7 + uT * 1.6 + sin(u * .4) * 2.);
        vec3 c = vec3(1., .5, .1); float al = (.05 + garis * .2 * riak) * setinggi;
        // Tali pelampung oranye dan putih.
        vec2 q = vec2(mod(u, 12.) - 6., mod(w.y + sin(uT * .9 + floor(u / 12.)) * .25, 9.) - 4.5); float tali = smoothstep(.13, .05, abs(q.x)); c = mix(c, vec3(.7, .72, .62), tali); al = max(al, tali * .75 * setinggi);
        float r = length(q) / 1.15; if (r < 1.) { vec3 m = vec3(q / 1.15, sqrt(1. - r * r)); c = mix(vec3(.95, .2, .03), vec3(.95), step(abs(q.y), .34)) * (.35 + .75 * max(dot(m, normalize(vec3(-.35, .8, .5))), 0.)); al = smoothstep(1., .9, r) * setinggi; }
        // Pita tulisan ikut setinggi kapal, dan tetap terbaca dari dua sisi.
        float v = (w.y - min(uKapal.y + 5.4, -3.)) / 3.75 + .5; if (v > 0. && v < 1.) { float sisi = dot(cameraPosition.xz - w.xz, n) > 0. ? -1. : 1.; c = texture2D(uTeks, vec2(sisi * u / ${PITA.toFixed(1)}, v)).rgb * (.9 + .1 * sin(uT * 3.)); al = .96; }
        gl_FragColor = vec4(c, al * dekat);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  private m: THREE.Mesh;
  constructor(scene: THREE.Scene) {
    const t = garisTepi(1400, 9), p: number[] = [], a: number[] = [], idx: number[] = []; let u = 0; const panjang = t.reduce((s, [x, z], i) => { const [b, c] = t[(i + 1) % t.length]; return s + Math.hypot(b - x, c - z); }, 0), k = (Math.round(panjang / 60) * 60) / panjang; // sambungan ujungnya pas
    for (let i = 0; i <= t.length; i++) { const [x, z] = t[i % t.length], s = sisaTepi(x, z); if (i) { const [b, c] = t[i - 1]; u += Math.hypot(b - x, c - z) * k; } p.push(x, 0, z, x, -470, z); a.push(u, s.x, s.z, u, s.x, s.z); if (i < t.length) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("a", new THREE.Float32BufferAttribute(a, 3)); g.setIndex(idx);
    this.m = new THREE.Mesh(g, this.bahan); this.m.frustumCulled = false; this.m.renderOrder = 3; scene.add(this.m);
  }
  perbarui(kapal: THREE.Vector3, tampil: boolean) { const j = sisaTepi(kapal.x, kapal.z).jarak, u = this.bahan.uniforms; this.m.visible = tampil && j < 50; u.uKapal.value.copy(kapal); u.uKuat.value = THREE.MathUtils.smoothstep(50 - j, 0, 24); }
}
