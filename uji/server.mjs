// Uji server tanpa Neon dan tanpa Google: Postgres mini di memori (PGlite) dan penyedia login tiruan.
//   npm run uji:server            menjalankan semua uji
//   npm run uji:server -- layani  menyalakan game hasil build di http://localhost:5190 dengan server tiruan
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import http from "node:http";
import { extname, join, normalize } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { SignJWT, createLocalJWKSet, exportJWK, generateKeyPair } from "jose";

const akar = fileURLToPath(new URL("..", import.meta.url)), keluaran = join(akar, "node_modules/.cache/selam-server");
execFileSync(process.execPath, [join(akar, "node_modules/typescript/bin/tsc"), "-p", "tsconfig.server.json", "--noEmit", "false", "--rootDir", ".", "--outDir", keluaran], { cwd: akar, stdio: "inherit" });
writeFileSync(join(keluaran, "package.json"), '{"type":"module"}');
const muat = (f) => import(pathToFileURL(join(keluaran, f)).href);
const { buatAplikasi } = await muat("server/aplikasi.js"), { tangani } = await muat("server/setelan.js"), { hitungSkor } = await muat("src/skor.js");

const db = new PGlite(), skema = readFileSync(join(akar, "server/skema.sql"), "utf8"); await db.exec(skema); await db.exec(skema); // dua kali: harus aman diulang
const kueri = async (t, p = []) => (await db.query(t, p)).rows;
const PORT = 5190, G = `http://localhost:${PORT}/google-tiruan`, KLIEN = "klien-uji", { publicKey, privateKey } = await generateKeyPair("RS256"), jahat = await generateKeyPair("RS256");
const kode = new Map(); let ubahToken = null;
const buatToken = async ({ sub, nonce }) => { let isi = { nonce }, aud = KLIEN, iss = "https://accounts.google.com", kunci = privateKey, habis = "5m"; if (ubahToken) ({ isi = isi, aud = aud, iss = iss, kunci = kunci, habis = habis } = ubahToken); return new SignJWT(isi).setProtectedHeader({ alg: "RS256", kid: "k" }).setSubject(sub).setIssuer(iss).setAudience(aud).setIssuedAt().setExpirationTime(habis).sign(kunci); };
const app = buatAplikasi({ kueri, klienId: KLIEN, klienRahasia: "rahasia-uji", rahasia: "x".repeat(40), penyedia: { masuk: `${G}/pilih`, token: `${G}/token`, penerbit: ["https://accounts.google.com"], kunci: createLocalJWKSet({ keys: [{ ...(await exportJWK(publicKey)), kid: "k", alg: "RS256" }] }) } });

let mati = false; // meniru internet putus
const JENIS = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2" };
const server = http.createServer(async (q, s) => {
  const u = new URL(q.url, `http://${q.headers.host}`), isi = []; for await (const x of q) isi.push(x); const badan = Buffer.concat(isi);
  if (u.pathname === "/google-tiruan/pilih") { s.setHeader("content-type", "text/html"); return s.end(["Rani", "Budi", "Sari"].map((n) => `<p><a href="/google-tiruan/ok?${new URLSearchParams({ sub: n, state: u.searchParams.get("state"), nonce: u.searchParams.get("nonce"), tantangan: u.searchParams.get("code_challenge"), balik: u.searchParams.get("redirect_uri") })}">Akun ${n}</a></p>`).join("")); }
  if (u.pathname === "/google-tiruan/ok") { const o = Object.fromEntries(u.searchParams), k = Math.random().toString(36).slice(2); kode.set(k, o); s.statusCode = 302; s.setHeader("location", `${o.balik}?${new URLSearchParams({ code: k, state: o.state })}`); return s.end(); }
  if (u.pathname === "/google-tiruan/token") {
    const f = new URLSearchParams(badan.toString()), o = kode.get(f.get("code")); kode.delete(f.get("code"));
    if (!o || f.get("client_secret") !== "rahasia-uji" || createHash("sha256").update(f.get("code_verifier")).digest("base64url") !== o.tantangan) { s.statusCode = 400; return s.end("{}"); }
    s.setHeader("content-type", "application/json"); return s.end(JSON.stringify({ id_token: await buatToken(o) }));
  }
  if (u.pathname === "/mati") { mati = u.searchParams.get("v") === "1"; return s.end(String(mati)); }
  if (u.pathname.startsWith("/api")) {
    if (mati) { s.statusCode = 502; return s.end("mati"); }
    const h = new Headers(); for (const [k, n] of Object.entries(q.headers)) if (typeof n === "string") h.set(k, n);
    const j = await app(new Request(u, { method: q.method, headers: h, body: badan.length ? badan : undefined }));
    s.statusCode = j.status; j.headers.forEach((n, k) => { if (k !== "set-cookie") s.setHeader(k, n); }); const c = j.headers.getSetCookie(); if (c.length) s.setHeader("set-cookie", c); return s.end(Buffer.from(await j.arrayBuffer()));
  }
  const f = join(process.env.HASIL ?? join(akar, "dist"), normalize(u.pathname === "/" ? "/index.html" : u.pathname)); if (!existsSync(f)) { s.statusCode = 404; return s.end(); }
  s.setHeader("content-type", JENIS[extname(f)] ?? "application/octet-stream"); s.end(readFileSync(f));
}).listen(PORT, "127.0.0.1"); await new Promise((r) => server.on("listening", r));

if (process.argv.includes("layani")) {
  const SKOR = [[1605, 108], [1320, 91], [980, 70], [980, 68], [610, 41], [445, 27], [230, 13], [60, 6]], { namaAcak } = await muat("src/nama.js");
  for (const [i, [skor, n]] of SKOR.entries()) { const a = namaAcak((x) => (i * 7919 + 13) % x); await kueri("INSERT INTO pemain (google_kunci, nama, hewan, skor, progres) VALUES ($1, $2, $3, $4, $5::jsonb) ON CONFLICT DO NOTHING", [`contoh${i}`, `${a.nama.replace(/\d+$/, "")}${i + 11}`, a.hewan, skor, JSON.stringify({ ditemukan: Array(n).fill("x") })]); }
  console.log(`Siap di http://localhost:${PORT}`);
} else {
  let lulus = 0, gagal = 0; const cek = (n, ok, info = "") => { if (ok) lulus++; else { gagal++; console.log("GAGAL:", n, info); } };
  const asal = `http://localhost:${PORT}`;
  class Peramban {
    kue = new Map();
    async minta(cara, jalur, isi, kepala = {}) {
      const r = await fetch(jalur.startsWith("http") ? jalur : `${asal}${jalur}`, { method: cara, redirect: "manual", headers: { cookie: [...this.kue].map(([k, v]) => `${k}=${v}`).join("; "), ...(cara === "GET" ? {} : { origin: asal }), ...kepala }, body: isi === undefined ? undefined : typeof isi === "string" ? isi : JSON.stringify(isi) });
      for (const c of r.headers.getSetCookie()) { const [kv] = c.split(";"), i = kv.indexOf("="); if (/Max-Age=0/.test(c)) this.kue.delete(kv.slice(0, i)); else this.kue.set(kv.slice(0, i), kv.slice(i + 1)); }
      return r;
    }
    async json(...a) { const r = await this.minta(...a); return { status: r.status, isi: await r.json() }; }
    async masuk(sub, ubah = (u) => u) { const a = await this.minta("GET", "/api/masuk"), u = new URL(a.headers.get("location")), b = await this.minta("GET", `${G}/ok?${new URLSearchParams({ sub, state: u.searchParams.get("state"), nonce: u.searchParams.get("nonce"), tantangan: u.searchParams.get("code_challenge"), balik: u.searchParams.get("redirect_uri") })}`); return (await this.minta("GET", ubah(b.headers.get("location")))).headers.get("location"); }
  }
  const P = (id, tahap, ditemukan, langkah = 0) => ({ id: id.padEnd(12, "0"), tahap, ditemukan, bangkai: [], langkah, ekspedisi: {}, jalan: null, radio: 0 }), kirim = (b, p, ganti = false) => b.json("PUT", "/api/progres", { progres: p, ganti });
  const a = new Peramban(), a2 = new Peramban(), b = new Peramban(), tamu = new Peramban();

  // login
  const awal = await a.minta("GET", "/api/masuk"), ke = new URL(awal.headers.get("location")); cek("hanya meminta izin openid", ke.searchParams.get("scope") === "openid"); cek("kuki login HttpOnly dan Lax", /HttpOnly; SameSite=Lax/.test(awal.headers.get("set-cookie")));
  cek("login berhasil", (await a.masuk("Rani")) === "/?masuk=ok"); const sayaA = (await a.json("GET", "/api/saya")).isi.pemain; cek("nama panggilan dibuat", /^\S.* \d+$/.test(sayaA.nama), sayaA?.nama);
  cek("akun yang sama di perangkat kedua", (await a2.masuk("Rani")) === "/?masuk=ok" && (await a2.json("GET", "/api/saya")).isi.pemain.id === sayaA.id);
  cek("akun lain berbeda", (await b.masuk("Budi")) === "/?masuk=ok" && (await b.json("GET", "/api/saya")).isi.pemain.id !== sayaA.id);
  cek("tamu tidak dianggap masuk", (await tamu.json("GET", "/api/saya")).isi.pemain === null);
  const isiTabel = JSON.stringify(await kueri("SELECT * FROM pemain")) + JSON.stringify(await kueri("SELECT * FROM sesi")); cek("id Google dan kuki tidak tersimpan mentah", !/Rani|Budi/.test(isiTabel) && !isiTabel.includes(a.kue.get("selam-sesi")));
  // login yang harus ditolak
  const x = new Peramban();
  cek("state palsu ditolak", (await x.masuk("Rani", (u) => u.replace(/state=[^&]+/, "state=palsu"))) === "/?masuk=gagal"); cek("kode palsu ditolak", (await x.masuk("Rani", (u) => u.replace(/code=[^&]+/, "code=palsu"))) === "/?masuk=gagal");
  cek("dibatalkan pemain", (await x.masuk("Rani", (u) => `${u}&error=access_denied`)) === "/?masuk=batal");
  for (const [n, t] of [["tanda tangan palsu", { kunci: jahat.privateKey }], ["untuk aplikasi lain", { aud: "lain" }], ["penerbit lain", { iss: "https://jahat.example" }], ["nonce lain", { isi: { nonce: "lain" } }], ["sudah kedaluwarsa", { habis: "-5m" }]]) { ubahToken = t; const err = console.error; console.error = () => {}; cek(`token ${n} ditolak`, (await x.masuk("Rani")) === "/?masuk=gagal"); console.error = err; } ubahToken = null;
  cek("semua login gagal tidak memberi sesi", (await x.json("GET", "/api/saya")).isi.pemain === null);
  // progres
  let r = await kirim(a, P("satu", "plastik", ["badut", "tuna"], 5)); cek("skor dihitung server", r.isi.skor === 2 * 10 + 3 * 25 && r.isi.skor === hitungSkor(P("satu", "plastik", ["badut", "tuna"])), JSON.stringify(r.isi));
  r = await kirim(a2, P("satu", "plastik", ["badut", "manta"], 10)); cek("dua perangkat digabung", r.isi.progres.ditemukan.length === 3 && r.isi.progres.langkah === 15, JSON.stringify(r.isi));
  r = await kirim(a, P("satu", "cariBadut", ["badut"])); cek("progres lama tidak memundurkan", r.isi.progres.tahap === "plastik" && r.isi.progres.ditemukan.length === 3);
  r = await kirim(a, { ...P("satu", "plastik", ["badut"]), bangkai: ["perth", "perth", "titanic", 7] }); cek("bangkai palsu dan kembar dibuang", JSON.stringify(r.isi.progres.bangkai) === '["perth"]', JSON.stringify(r.isi.progres)); r = await kirim(a2, { ...P("satu", "plastik", ["badut"]), bangkai: ["liberty"] }); cek("bangkai dua perangkat digabung", JSON.stringify(r.isi.progres.bangkai) === '["liberty","perth"]' && r.isi.skor === 125, JSON.stringify(r.isi));
  r = await kirim(a, { ...P("satu", "plastik", ["badut"]), bangkai: undefined }); cek("progres tanpa daftar bangkai tidak menghapus", r.isi.progres.bangkai.length === 2);
  r = await kirim(a, { ...P("satu", "plastik", ["badut"]), ekspedisi: { detektif: 5, penolong: 99, naga: 5, arkeolog: "x", __proto__: { a: 1 } }, jalan: "naga" }); cek("ekspedisi palsu dibuang, bagian dibatasi", JSON.stringify(r.isi.progres.ekspedisi) === '{"detektif":5,"penolong":5}' && r.isi.progres.jalan === null, JSON.stringify(r.isi.progres));
  const skorEks = r.isi.skor; cek("ekspedisi selesai menambah 50 poin", skorEks === 5 * 10 + 3 * 25 + 2 * 50, String(skorEks)); r = await kirim(a2, { ...P("satu", "plastik", ["badut"]), ekspedisi: { detektif: 1, arkeolog: 3 }, jalan: "arkeolog" }); cek("ekspedisi dua perangkat digabung", JSON.stringify(r.isi.progres.ekspedisi) === '{"detektif":5,"penolong":5,"arkeolog":3}' && r.isi.progres.jalan === "arkeolog" && r.isi.skor === skorEks, JSON.stringify(r.isi.progres)); r = await kirim(a, { ...P("satu", "plastik", ["badut"]), ekspedisi: undefined, jalan: undefined }); cek("simpanan lama tanpa ekspedisi tidak menghapus", r.isi.progres.ekspedisi.detektif === 5);
  r = await kirim(a, { ...P("satu", "plastik", ["badut"]), radio: 7 }); cek("panggilan radio tersimpan tanpa menambah skor", r.isi.progres.radio === 7 && r.isi.skor === skorEks, JSON.stringify(r.isi)); r = await kirim(a2, { ...P("satu", "plastik", ["badut"]), radio: 3 }); cek("hitungan radio tidak mundur", r.isi.progres.radio === 7); for (const x of [undefined, -4, 2.5, "banyak", null]) r = await kirim(a2, { ...P("satu", "plastik", ["badut"]), radio: x }); cek("hitungan radio palsu diabaikan", r.status === 200 && r.isi.progres.radio === 7, JSON.stringify(r.isi));
  await kueri("UPDATE pemain SET progres = progres - 'radio' WHERE progres ? 'radio'"); r = await kirim(a, { ...P("satu", "plastik", ["badut"]), ekspedisi: { malam: 5, monster: 2, gunung: 5 }, radio: 1 }); cek("simpanan lama di server tanpa radio tetap jalan", r.status === 200 && r.isi.progres.radio === 1 && r.isi.progres.ekspedisi.gunung === 5 && r.isi.skor === skorEks + 100, JSON.stringify(r.isi));
  r = await kirim(a, P("dua", "lumba", ["orca"])); cek("permainan lain tidak menimpa", r.status === 409 && r.isi.sebab === "permainan-lain" && r.isi.progres.ditemukan.length === 3);
  r = await kirim(a, P("dua", "cariBadut", []), true); cek("mulai dari awal mengosongkan jurnal, skor terbaik tetap", r.status === 200 && r.isi.progres.ditemukan.length === 0 && r.isi.skor === 325, JSON.stringify(r.isi));
  r = await kirim(b, P("tiga", "cariBadut", ["badut", "badut", "naga", 7, "__proto__"])); cek("biota palsu dan kembar dibuang", r.isi.skor === 10, JSON.stringify(r.isi));
  const jamak = await Promise.all(["kupu", "singa", "tuna", "orca"].map((h) => kirim(b, P("tiga", "cariBadut", [h])))); cek("simpan bersamaan tidak ada yang hilang", (await b.json("GET", "/api/saya")).isi.pemain.progres.ditemukan.length === 5, jamak.map((q) => q.status).join());
  for (const [n, isi] of [["bukan JSON", "{"], ["kosong", "null"], ["tahap palsu", { progres: P("tiga", "menang", []) }], ["id aneh", { progres: { ...P("tiga", "cariBadut", []), id: "'; DROP TABLE pemain;--" } }]]) cek(`isi salah: ${n}`, (await b.json("PUT", "/api/progres", isi)).status === 400);
  cek("isi terlalu besar", (await b.json("PUT", "/api/progres", "x".repeat(9000))).status === 413); cek("skor kiriman diabaikan", (await b.json("PUT", "/api/progres", { progres: { ...P("tiga", "cariBadut", []), skor: 99999 }, skor: 99999 })).isi.skor === 50);
  // hak akses
  for (const [c, j] of [["PUT", "progres"], ["POST", "nama"], ["POST", "tampil"], ["DELETE", "saya"]]) { const isi = c === "PUT" ? { progres: P("tiga", "cariBadut", []) } : undefined; cek(`${c} ${j} butuh login`, (await tamu.json(c, `/api/${j}`, isi)).status === 401); cek(`${c} ${j} dari situs lain ditolak`, (await a.json(c, `/api/${j}`, isi, { origin: "https://jahat.example" })).status === 403); }
  cek("alamat tidak dikenal", (await a.json("GET", "/api/rahasia")).status === 404); cek("bentuk alamat setelah diarahkan Vercel", (await a.json("GET", "/api?_jalur=saya")).isi.pemain.id === sayaA.id);
  // papan
  let papan = (await tamu.json("GET", "/api/peringkat")).isi; cek("urutan papan", papan.jumlah === 2 && papan.daftar[0].skor === 325 && papan.daftar[1].skor === 50, JSON.stringify(papan)); cek("papan hanya memuat data umum", Object.keys(papan.daftar[0]).sort().join() === "halaman,hewan,nama,skor");
  const s = new Peramban(); await s.masuk("Sari"); await kirim(s, P("empat", "cariBadut", ["badut", "tuna", "orca", "kupu", "singa"])); papan = (await tamu.json("GET", "/api/peringkat")).isi; const sayaS = (await s.json("GET", "/api/saya")).isi.pemain, sayaB = (await b.json("GET", "/api/saya")).isi.pemain;
  cek("skor sama: yang duluan di atas, dan nomornya cocok", sayaB.peringkat === 2 && sayaS.peringkat === 3 && papan.daftar[1].nama === sayaB.nama && papan.daftar[2].nama === sayaS.nama);
  r = await b.json("POST", "/api/sembunyi"); cek("bisa disembunyikan", r.isi.peringkat === null && (await tamu.json("GET", "/api/peringkat")).isi.jumlah === 2); await b.json("POST", "/api/tampil");
  r = await b.json("POST", "/api/nama"); cek("ganti nama", (await b.json("GET", "/api/saya")).isi.pemain.nama === r.isi.nama && r.isi.nama !== sayaB.nama);
  // keluar, kedaluwarsa, hapus
  const kueLama = new Map(a.kue); await a.json("POST", "/api/keluar"); cek("keluar", (await a.json("GET", "/api/saya")).isi.pemain === null); a.kue = kueLama; cek("kuki lama mati setelah keluar", (await a.json("GET", "/api/saya")).isi.pemain === null); cek("perangkat kedua tetap masuk", (await a2.json("GET", "/api/saya")).isi.pemain?.id === sayaA.id);
  await kueri("UPDATE sesi SET habis = now() - interval '1 second' WHERE pemain_id = $1", [sayaS.id]); cek("sesi kedaluwarsa ditolak", (await s.json("GET", "/api/saya")).isi.pemain === null);
  await a2.json("DELETE", "/api/saya"); cek("hapus akun bersih sampai sesinya", (await kueri("SELECT 1 FROM pemain WHERE id = $1", [sayaA.id])).length === 0 && (await kueri("SELECT 1 FROM sesi WHERE pemain_id = $1", [sayaA.id])).length === 0);
  // tanpa setelan dan lewat HTTPS
  const polos = tangani({}); cek("tanpa setelan game tetap jalan", (await (await polos(new Request("https://x.test/api/saya"))).json()).siap === false && (await polos(new Request("https://x.test/api/peringkat"))).status === 503);
  const aman = await app(new Request("http://selam.test/api/masuk", { headers: { "x-forwarded-proto": "https" } })); cek("HTTPS memakai kuki Secure", /^__Host-selam-masuk=.*Secure$/.test(aman.headers.get("set-cookie")) && aman.headers.get("location").includes(encodeURIComponent("https://selam.test/api/kembali")));
  // file yang benar-benar dipakai Vercel (jalankan npm run build dulu kalau server/ berubah)
  Object.assign(process.env, { DATABASE_URL: "postgresql://uji:uji@db.test/uji", GOOGLE_CLIENT_ID: "klien-vercel", GOOGLE_CLIENT_SECRET: "s", RAHASIA: "y".repeat(40) });
  const { default: vercel } = await import(pathToFileURL(join(akar, "api/index.js")).href), j1 = await vercel.fetch(new Request("https://selam.test/api?_jalur=masuk")), j2 = await vercel.fetch(new Request("https://selam.test/api?_jalur=saya"));
  cek("file Vercel: login menuju Google", j1.status === 302 && j1.headers.get("location").startsWith("https://accounts.google.com/") && j1.headers.get("location").includes("klien-vercel")); cek("file Vercel: fitur akun menyala", j2.status === 200 && (await j2.json()).siap === true);
  console.log(`${lulus} lulus, ${gagal} gagal`); server.close(); server.closeAllConnections(); await db.close(); process.exitCode = gagal ? 1 : 0;
}
