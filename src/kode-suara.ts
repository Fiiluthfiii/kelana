/** Nama berkas rekaman untuk sebuah teks. Dipakai game dan alat perekam, jadi keduanya selalu cocok. */
export function kodeSuara(teks: string) { let h = 2166136261; for (let i = 0; i < teks.length; i++) h = Math.imul(h ^ teks.charCodeAt(i), 16777619); return (h >>> 0).toString(36); }
