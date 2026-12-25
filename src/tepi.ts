// Tepi wilayah laut: hampir persegi, dengan sudut membulat. Dipakai gerak kapal, pagar di dalam air, dan peta di jurnal.
export const TEPI = { x: 105, barat: 650, timur: 250, z: 322 };
/** 1 tepat di tepi, kurang dari 1 di dalam. */
function nilai(x: number, z: number) { const barat = x < TEPI.x, n = barat ? 4 : 3; return (Math.abs((x - TEPI.x) / (barat ? TEPI.barat : TEPI.timur)) ** n + Math.abs(z / TEPI.z) ** n) ** (1 / n); }
export function jepitTepi(p: { x: number; z: number }) { const d = nilai(p.x, p.z); if (d > 1) { p.x = TEPI.x + (p.x - TEPI.x) / d; p.z /= d; } }
/** Sejauh apa sebuah titik berada di luar tepi dunia. */
export const lewatTepi = (x: number, z: number) => { const p = { x, z }; jepitTepi(p); return Math.hypot(p.x - x, p.z - z); };
/** Sisa jarak ke tepi, dan arah keluarnya. */
export function sisaTepi(x: number, z: number) {
  const d = nilai(x, z); if (d < 0.6) return { jarak: 999, x: 0, z: 0 };
  const a = nilai(x + 0.5, z) - nilai(x - 0.5, z), b = nilai(x, z + 0.5) - nilai(x, z - 0.5), g = Math.hypot(a, b); return { jarak: (1 - d) / g, x: a / g, z: b / g };
}
/** Titik-titik di sepanjang tepi, digeser keluar sejauh yang diminta. */
export function garisTepi(n: number, keluar = 0): [number, number][] {
  return Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = 1 / nilai(TEPI.x + c * 100, s * 100), x = TEPI.x + c * 100 * k, z = s * 100 * k, t = sisaTepi(x, z); return [x + t.x * keluar, z + t.z * keluar]; });
}
