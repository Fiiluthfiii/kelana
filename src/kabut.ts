// Air laut yang punya arah: lebih terang ke permukaan dan ke matahari, lebih gelap ke bawah. Dipakai kabut semua benda, permukaan air, dan latar belakang supaya menyatu.
import * as THREE from "three";

export const AIR_ARAH = `
  vec3 airArah(vec3 c, vec3 d) {
    float s = max(dot(d, vec3(-.426, .853, .298)), 0.);
    return c * (1. + .75 * smoothstep(-.06, .85, d.y) - .45 * smoothstep(.02, -.75, d.y)) + c * vec3(.55, .6, .4) * pow(s, 5.);
  }`;
const K = THREE.ShaderChunk;
if (!K.fog_pars_fragment.includes("airArah")) {
  K.fog_pars_vertex = "#ifdef USE_FOG\n varying float vFogDepth; varying vec3 vFogArah;\n#endif";
  // Kolom kedua viewMatrix adalah arah atas dunia dilihat dari kamera, begitu juga kolom lainnya.
  K.fog_vertex = "#ifdef USE_FOG\n vFogDepth = -mvPosition.z; vFogArah = vec3(dot(viewMatrix[0].xyz, mvPosition.xyz), dot(viewMatrix[1].xyz, mvPosition.xyz), dot(viewMatrix[2].xyz, mvPosition.xyz));\n#endif";
  K.fog_pars_fragment = `#ifdef USE_FOG\n uniform vec3 fogColor; varying float vFogDepth; varying vec3 vFogArah;\n ${AIR_ARAH}\n #ifdef FOG_EXP2\n uniform float fogDensity;\n #else\n uniform float fogNear; uniform float fogFar;\n #endif\n#endif`;
  K.fog_fragment = `#ifdef USE_FOG
    #ifdef FOG_EXP2
    float fogFactor = 1. - exp(-fogDensity * fogDensity * vFogDepth * vFogDepth);
    #else
    float fogFactor = smoothstep(fogNear, fogFar, vFogDepth);
    #endif
    vec3 kabutKe = fogColor;
    // Di dalam air, warna merah lebih dulu hilang ditelan jarak, seperti laut sungguhan.
    if (cameraPosition.y < 0.) { kabutKe = airArah(fogColor, normalize(vFogArah)); gl_FragColor.rgb *= exp(-vFogDepth * vec3(.0085, .0014, .0004)); }
    gl_FragColor.rgb = mix(gl_FragColor.rgb, kabutKe, fogFactor);
  #endif`;
}
