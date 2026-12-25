// Satu-satunya tempat yang mengatur skala kedalaman: satuan game ke meter sungguhan, dan sebaliknya.
/** Landas laut (sampai 75 m) hampir seukuran aslinya supaya beda 35 dan 69 meter benar-benar terasa. Di bawahnya makin dipadatkan. */
const KE_METER = [[0, 0], [30, 35], [64, 75], [90, 200], [210, 1000], [330, 4000], [450, 8200]];
const ubah = (v: number, a: 0 | 1, b: 0 | 1) => {
  for (let i = 1; i < KE_METER.length; i++) { const p = KE_METER[i - 1], q = KE_METER[i]; if (v <= q[a]) return p[b] + ((q[b] - p[b]) * (v - p[a])) / (q[a] - p[a]); }
  return KE_METER[KE_METER.length - 1][b];
};
export const meter = (y: number) => ubah(Math.max(0, -y), 0, 1);
export const dariMeter = (m: number) => -ubah(Math.max(0, m), 1, 0);
