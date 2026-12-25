// Merekam suara pembaca dengan Supertonic 3 (berjalan di laptop, tanpa internet).
//   node uji/rekam.mjs <folder alat> contoh <keluaran>      satu contoh untuk tiap suara perempuan
//   node uji/rekam.mjs <folder alat> semua <suara> [i/n]    merekam teks yang belum punya rekaman ke public/suara
// <folder alat> berisi model/ (dari huggingface.co/Supertone/supertonic-3) dan node_modules/onnxruntime-node. Butuh ffmpeg.
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { ucapan } from "./ucapan.mjs";

const [alat, mode, arah, bagian = "0/1"] = process.argv.slice(2), M = join(resolve(alat), "model");
const ort = createRequire(join(resolve(alat), "x.js"))("onnxruntime-node");
const opsi = { intraOpNumThreads: 4, interOpNumThreads: 1 }, muat = (n) => ort.InferenceSession.create(join(M, "onnx", n + ".onnx"), opsi);
const [lama, teksEnc, penduga, vokoder] = await Promise.all(["duration_predictor", "text_encoder", "vector_estimator", "vocoder"].map(muat));
const cfg = JSON.parse(readFileSync(join(M, "onnx/tts.json"))), kamus = JSON.parse(readFileSync(join(M, "onnx/unicode_indexer.json"))), SR = cfg.ae.sample_rate, POTONG = cfg.ae.base_chunk_size * cfg.ttl.chunk_compress_factor, DIM = cfg.ttl.latent_dim * cfg.ttl.chunk_compress_factor;
const T = (a, d) => new ort.Tensor("float32", a, d);
const gaya = (n) => { const j = JSON.parse(readFileSync(join(M, `voice_styles/${n}.json`))); return Object.fromEntries(["style_ttl", "style_dp"].map((k) => [k, T(Float32Array.from(j[k].data.flat(Infinity)), j[k].dims)])); };

/** Acak berbiji, jadi teks yang sama selalu menghasilkan rekaman yang sama. */
function acak(teks) { let h = 2166136261; for (const c of teks) h = Math.imul(h ^ c.codePointAt(0), 16777619); return () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

async function ucap(teks, g, langkah = 16, laju = 0.98) {
  const isi = `<id>${teks.normalize("NFKD")}</id>`, id = BigInt64Array.from([...isi].map((c) => { const n = kamus[c.charCodeAt(0)]; if (n === undefined || n < 0) throw new Error(`huruf tidak dikenal "${c}" di: ${teks}`); return BigInt(n); })), n = id.length;
  const text_ids = new ort.Tensor("int64", id, [1, n]), text_mask = T(new Float32Array(n).fill(1), [1, 1, n]);
  const detik = (await lama.run({ text_ids, style_dp: g.style_dp, text_mask })).duration.data[0] / laju, { text_emb } = await teksEnc.run({ text_ids, style_ttl: g.style_ttl, text_mask });
  const L = Math.ceil(Math.floor(detik * SR) / POTONG), r = acak(teks), x = new Float32Array(DIM * L); for (let i = 0; i < x.length; i++) x[i] = Math.sqrt(-2 * Math.log(Math.max(1e-10, r()))) * Math.cos(2 * Math.PI * r());
  let laten = T(x, [1, DIM, L]); const latent_mask = T(new Float32Array(L).fill(1), [1, 1, L]), total_step = T(Float32Array.of(langkah), [1]);
  for (let s = 0; s < langkah; s++) laten = (await penduga.run({ noisy_latent: laten, text_emb, style_ttl: g.style_ttl, text_mask, latent_mask, total_step, current_step: T(Float32Array.of(s), [1]) })).denoised_latent;
  return rapikan((await vokoder.run({ latent: laten })).wav_tts.data.slice(0, Math.floor(detik * SR)));
}
/** Membuang hening di kedua ujung, sisakan sedikit supaya tidak terpotong. */
function rapikan(w) {
  const J = 441, keras = (i) => { let s = 0; for (let k = i; k < i + J && k < w.length; k++) s += w[k] * w[k]; return Math.sqrt(s / J) > 0.006; }; let a = 0, b = w.length - J;
  while (a < b && !keras(a)) a += J; while (b > a && !keras(b)) b -= J; const o = w.slice(Math.max(0, a - 3 * J), Math.min(w.length, b + 9 * J)); for (let i = 0; i < 220; i++) { o[i] *= i / 220; o[o.length - 1 - i] *= i / 220; } return o;
}
/** Teks panjang dibaca per dua atau tiga kalimat, dengan jeda napas di antaranya. */
async function baca(teks, g, laju = 0.98) {
  const kal = ucapan(teks).match(/[^.!?]+[.!?]+/g).map((s) => s.trim()), grup = []; for (const k of kal) { const z = grup.at(-1); if (z && grup.length > 1 && (z + k).length < 210) grup[grup.length - 1] = `${z} ${k}`; else grup.push(k); }
  const bagian = []; for (const [i, k] of grup.entries()) { if (i) bagian.push(new Float32Array(Math.round(SR * 0.34))); bagian.push(await ucap(k, g, 16, laju)); }
  const w = new Float32Array(bagian.reduce((a, b) => a + b.length, 0)); let o = 0; for (const b of bagian) { w.set(b, o); o += b.length; } return w;
}
function simpan(w, ke) {
  const r = spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "f32le", "-ar", String(SR), "-ac", "1", "-i", "-", "-af", "loudnorm=I=-17:TP=-1.5:LRA=9", "-ar", "24000", "-b:a", "48k", ke], { input: Buffer.from(w.buffer, w.byteOffset, w.byteLength) });
  if (r.status) throw new Error(String(r.stderr || r.error));
}

const N = await import("./naskah.mjs"), { naskah } = N;
if (mode === "contoh") {
  mkdirSync(arah, { recursive: true }); const semua = await naskah(), pilih = [semua.find((t) => t.startsWith("Ikan Moorish Idol.")), semua.find((t) => t.startsWith("Halo, Penyelam!"))];
  for (const s of ["F1", "F2", "F3", "F4", "F5"]) { const g = gaya(s); for (const [i, t] of pilih.entries()) { const a = Date.now(), w = await baca(t, g); simpan(w, join(arah, `${s}-${i}.mp3`)); console.log(s, i, (w.length / SR).toFixed(1) + " detik suara, dibuat", ((Date.now() - a) / 1000).toFixed(1) + " detik"); } }
} else {
  const g = gaya(arah), [ke, n] = bagian.split("/").map(Number), dir = "public/suara"; mkdirSync(dir, { recursive: true }); const semua = (await naskah()).filter((_, i) => i % n === ke); let baru = 0;
  for (const t of semua) { const f = join(dir, N.kode(t) + ".mp3"); if (existsSync(f)) continue; let w = await baca(t, g), h = (ucapan(t).length * SR) / w.length; if (h > 17.6) { w = await baca(t, g, (0.98 * 16.6) / h); h = (ucapan(t).length * SR) / w.length; } simpan(w, f); baru++; if (h < 10 || h > 18.5) console.log("PERIKSA", h.toFixed(1), "huruf/detik:", t.slice(0, 60)); }
  console.log(`bagian ${bagian}: ${baru} rekaman baru dari ${semua.length}`);
}
