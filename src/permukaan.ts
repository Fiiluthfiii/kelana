// Permukaan laut dilihat dari bawah: ombak yang sama untuk semua, garis busa di tepi perahu,
// dan kulit "tembus air" supaya benda di atas air jelas berada di luar, bukan melayang di dalam laut.
import * as THREE from "three";
import { WAKTU } from "./bentuk";

const { sin, abs } = Math;
/** Warna dan tebal kabut air saat ini, diisi dunia.ts tiap bingkai. */
export const AIR = { warna: { value: new THREE.Color() }, tebal: { value: 0.01 } };
/** Tinggi ombak di titik ini. Rumusnya harus sama dengan OMBAK di bawah. */
export const ombak = (x: number, z: number, t = WAKTU.value) => sin(x * 0.13 + t) * 0.32 + sin(z * 0.17 + t * 1.2) * 0.28 + sin((x + z) * 0.31 + t * 1.7) * 0.12;
export const OMBAK = "float ombak(vec2 p, float t){ return sin(p.x*.13+t)*.32 + sin(p.y*.17+t*1.2)*.28 + sin((p.x+p.y)*.31+t*1.7)*.12; }";
/** Cahaya langit yang masuk lewat permukaan. Makin dekat kamera ke permukaan, makin terang. */
export const LANGIT_AIR = `float dangkal(){ return .3 * smoothstep(-34., -7., cameraPosition.y) + .7 * smoothstep(-7.5, -.9, cameraPosition.y); }
  vec3 langitAir(vec3 kabut){ return mix(kabut * 1.15, vec3(.3, .8, .98), .66 * dangkal()); }`;

/** Bagian di atas air tampak pucat dan beriak, bagian di dalam air tetap jelas, dan di batasnya ada garis busa. */
export function tembusAir<T extends THREE.Material>(m: T): T {
  if (m.userData.tembusAir || (m as unknown as THREE.ShaderMaterial).isShaderMaterial) return m;
  const asli = m.onBeforeCompile, kunci = m.customProgramCacheKey.bind(m); m.userData.tembusAir = true; m.transparent = true; m.forceSinglePass = true;
  m.onBeforeCompile = (s, r) => {
    asli.call(m, s, r); Object.assign(s.uniforms, { uWaktuAir: WAKTU, uWarnaAir: AIR.warna });
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n uniform float uWaktuAir; varying vec3 vAir; ${OMBAK}`).replace("#include <project_vertex>", `#include <project_vertex>
      { vec4 a = vec4(transformed, 1.);
        #ifdef USE_INSTANCING
        a = instanceMatrix * a;
        #endif
        vAir = (modelMatrix * a).xyz; float naik = vAir.y - ombak(vAir.xz, uWaktuAir);
        mvPosition.x += (sin(vAir.y * 3.1 + uWaktuAir * 2.3) * .07 + sin(vAir.y * 6.7 - uWaktuAir * 3.1) * .035) * smoothstep(0., 1.2, naik); gl_Position = projectionMatrix * mvPosition; }`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\n uniform float uWaktuAir; uniform vec3 uWarnaAir; varying vec3 vAir; ${OMBAK} ${LANGIT_AIR}`).replace("#include <opaque_fragment>", `#include <opaque_fragment>
      { float naik = vAir.y - ombak(vAir.xz, uWaktuAir), luar = smoothstep(-.05, .12, naik), riak = sin(vAir.y * 5. + sin(vAir.x * 1.3 + vAir.z * 1.7 + uWaktuAir) * 1.4 - uWaktuAir * 2.6);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(gl_FragColor.rgb * 1.2 + diffuseColor.rgb * .42, langitAir(uWarnaAir), .2 + riak * .06), luar);
        gl_FragColor.rgb += diffuseColor.rgb * .3 * (1. - luar); // pantulan dasar yang terang ke perut perahu
        gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(.88, 1., 1.), smoothstep(.13, .05, abs(naik - .02 + sin(vAir.x * 4. + vAir.z * 3. + uWaktuAir * 2.) * .03)) * .92); }`);
  };
  m.customProgramCacheKey = () => kunci() + "-tembus"; m.needsUpdate = true; return m;
}

let bahanBusa: THREE.ShaderMaterial | undefined;
/** Busa di permukaan sekeliling lambung. tepi = titik-titik [x, z] garis airnya, berurutan mengelilingi. */
export function busa(tepi: [number, number][][], lebar = 0.9) {
  const p: number[] = [], k: number[] = [], idx: number[] = [];
  for (const t of tepi) {
    const n = t.length, awal = p.length / 3, luas = t.reduce((a, [x, z], i) => a + x * t[(i + 1) % n][1] - z * t[(i + 1) % n][0], 0), s = luas > 0 ? 1 : -1;
    t.forEach(([x, z], i) => { const a = t[(i + n - 1) % n], b = t[(i + 1) % n], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = (dz / l) * s, nz = (-dx / l) * s; for (const [j, d] of [[0, -0.12], [1, lebar * 0.35], [2, lebar]]) { p.push(x + nx * d, 0, z + nz * d); k.push(j / 2); } });
    for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const a = awal + i * 3 + j, b = awal + ((i + 1) % n) * 3 + j; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("k", new THREE.Float32BufferAttribute(k, 1)); g.setIndex(idx);
  bahanBusa ??= new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, uniforms: { uT: WAKTU, uTebal: AIR.tebal },
    vertexShader: `uniform float uT; attribute float k; varying float vK; varying vec3 w; ${OMBAK} void main(){ vK = k; vec4 a = modelMatrix * vec4(position, 1.); a.y = ombak(a.xz, uT) - .03; w = a.xyz; gl_Position = projectionMatrix * viewMatrix * a; }`,
    fragmentShader: `uniform float uT, uTebal; varying float vK; varying vec3 w; void main(){ float r = sin(w.x * 2.3 + sin(w.z * 1.9 + uT) * 1.6) * sin(w.z * 2.7 - uT * 1.1 + w.x), a = smoothstep(1., .1, vK + r * .22 + sin(vK * 13. - uT * 2.) * .08), j = distance(w, cameraPosition) * uTebal;
      gl_FragColor = vec4(.88, 1., 1., a * .85 * exp(-j * j));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  const m = new THREE.Mesh(g, bahanBusa); m.renderOrder = 1; m.frustumCulled = false; return m;
}
/** Garis air simetris dari setengah lebar per z. */
export const keliling = (z0: number, z1: number, lebar: (z: number) => number, n = 26): [number, number][] => [...Array.from({ length: n + 1 }, (_, i): [number, number] => { const z = z0 + ((z1 - z0) * i) / n; return [abs(lebar(z)), z]; }), ...Array.from({ length: n - 1 }, (_, i): [number, number] => { const z = z1 - ((z1 - z0) * (i + 1)) / n; return [-abs(lebar(z)), z]; })];
