// Server Kelana Ilmu: login Google, simpanan progres, dan papan peringkat. Memakai Request/Response standar, jadi bisa jalan di mana saja.
import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from "jose";
import { namaAcak } from "../src/nama.js";
import { gabung, hitungSkor, kosong, periksa, type Progres } from "../src/skor.js";

export type Baris = Record<string, unknown>;
export type Kueri = (sql: string, isi?: unknown[]) => Promise<Baris[]>;
export interface Penyedia { masuk: string; token: string; penerbit: string[]; kunci: JWTVerifyGetKey }
export interface Setelan { kueri: Kueri; klienId: string; klienRahasia: string; rahasia: string; penyedia?: Penyedia }

const UMUR_SESI = 90 * 86400, BATAS_ISI = 8192;
let google: Penyedia | undefined;
const penyediaGoogle = () => (google ??= { masuk: "https://accounts.google.com/o/oauth2/v2/auth", token: "https://oauth2.googleapis.com/token", penerbit: ["https://accounts.google.com", "accounts.google.com"], kunci: createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs")) });

const acak = () => randomBytes(32).toString("base64url"), sidik = (s: string) => createHash("sha256").update(s).digest("base64url");
const sama = (a: string, b: string) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); };
const json = (isi: unknown, status = 200, kepala: Record<string, string> = {}) => new Response(JSON.stringify(isi), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...kepala } });
const galat = (status: number, sebab: string) => json({ sebab }, status);

export function buatAplikasi(s: Setelan | null) {
  return async (req: Request): Promise<Response> => {
    const url = new URL(req.url); if (req.headers.get("x-forwarded-proto")?.split(",")[0].trim() === "https") url.protocol = "https:"; // di belakang perantara HTTPS
    const jalur = url.searchParams.get("_jalur") ?? url.pathname.replace(/^\/api\/?/, ""), rute = `${req.method} ${jalur}`;
    // Belum disetel: game tetap jalan, hanya fitur akun yang disembunyikan.
    if (!s) return rute === "GET saya" ? json({ siap: false, pemain: null }) : galat(503, "belum-disetel");
    const aman = url.protocol === "https:", KUE = aman ? "__Host-selam-sesi" : "selam-sesi", KUE_MASUK = aman ? "__Host-selam-masuk" : "selam-masuk";
    const kue = (nama: string) => { for (const k of (req.headers.get("cookie") ?? "").split(";")) { const i = k.indexOf("="); if (k.slice(0, i).trim() === nama) return k.slice(i + 1).trim(); } return ""; };
    const tulisKue = (nama: string, isi: string, umur: number) => `${nama}=${isi}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${umur}${aman ? "; Secure" : ""}`;
    const alih = (ke: string, ...kueBaru: string[]) => { const h = new Headers({ location: ke, "cache-control": "no-store" }); for (const k of kueBaru) h.append("set-cookie", k); return new Response(null, { status: 302, headers: h }); };
    const { kueri } = s, penyedia = s.penyedia ?? penyediaGoogle(), balik = `${url.origin}/api/kembali`;

    const pemain = async () => { const t = kue(KUE); return t ? (await kueri("SELECT p.id, p.nama, p.hewan, p.tampil, p.progres, p.versi, p.skor FROM sesi s JOIN pemain p ON p.id = s.pemain_id WHERE s.kunci = $1 AND s.habis > now()", [sidik(t)]))[0] : undefined; };
    const peringkat = async (id: unknown) => (await kueri("SELECT (SELECT count(*)::int + 1 FROM pemain q WHERE q.tampil AND q.skor > 0 AND (q.skor > p.skor OR (q.skor = p.skor AND (q.skor_pada, q.id) < (p.skor_pada, p.id)))) AS ke FROM pemain p WHERE p.id = $1 AND p.tampil AND p.skor > 0", [id]))[0]?.ke ?? null;
    const kartu = async (p: Baris) => ({ id: p.id, nama: p.nama, hewan: p.hewan, tampil: p.tampil, skor: p.skor, peringkat: await peringkat(p.id), progres: periksa(p.progres) });

    // Permintaan yang mengubah data hanya boleh datang dari halaman game ini sendiri.
    if (req.method !== "GET" && req.headers.get("origin") !== url.origin) return galat(403, "asal-ditolak");

    switch (rute) {
      case "GET masuk": {
        const status = acak(), sekali = acak(), kunci = acak(), q = new URLSearchParams({ client_id: s.klienId, redirect_uri: balik, response_type: "code", scope: "openid", state: status, nonce: sekali, code_challenge: sidik(kunci), code_challenge_method: "S256", prompt: "select_account" });
        return alih(`${penyedia.masuk}?${q}`, tulisKue(KUE_MASUK, `${status}.${sekali}.${kunci}`, 600));
      }

      case "GET kembali": {
        const hapus = tulisKue(KUE_MASUK, "", 0), [status, sekali, kunci] = kue(KUE_MASUK).split("."), kode = url.searchParams.get("code");
        if (url.searchParams.get("error")) return alih("/?masuk=batal", hapus);
        if (!status || !sekali || !kunci || !kode || !sama(status, url.searchParams.get("state") ?? "")) return alih("/?masuk=gagal", hapus);
        try {
          const j = await fetch(penyedia.token, { method: "POST", signal: AbortSignal.timeout(10_000), body: new URLSearchParams({ grant_type: "authorization_code", code: kode, client_id: s.klienId, client_secret: s.klienRahasia, redirect_uri: balik, code_verifier: kunci }) });
          if (!j.ok) throw new Error(`Google menolak kode login (${j.status})`);
          const { payload } = await jwtVerify(((await j.json()) as { id_token: string }).id_token, penyedia.kunci, { issuer: penyedia.penerbit, audience: s.klienId, algorithms: ["RS256"] });
          if (!payload.sub || payload.nonce !== sekali) throw new Error("Tanda login tidak cocok");
          const google = createHmac("sha256", s.rahasia).update(payload.sub).digest("base64url"), cari = async () => (await kueri("SELECT id FROM pemain WHERE google_kunci = $1", [google]))[0]?.id;
          let id = await cari();
          // Nama harus unik, jadi coba lagi kalau kebetulan sudah dipakai.
          for (let i = 0; !id && i < 8; i++) { const n = namaAcak((x) => randomInt(x)); await kueri("INSERT INTO pemain (google_kunci, nama, hewan) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING", [google, n.nama, n.hewan]); id = await cari(); }
          if (!id) throw new Error("Gagal membuat pemain");
          const t = acak(); await kueri("DELETE FROM sesi WHERE habis < now()"); await kueri("INSERT INTO sesi (kunci, pemain_id, habis) VALUES ($1, $2, now() + make_interval(secs => $3))", [sidik(t), id, UMUR_SESI]);
          return alih("/?masuk=ok", hapus, tulisKue(KUE, t, UMUR_SESI));
        } catch (e) { console.error("Login gagal:", e instanceof Error ? e.message : e); return alih("/?masuk=gagal", hapus); }
      }

      case "GET saya": { const p = await pemain(); return json({ siap: true, pemain: p ? await kartu(p) : null }); }

      case "GET peringkat":
        return json({ daftar: await kueri("SELECT nama, hewan, skor, COALESCE(jsonb_array_length(progres->'ditemukan'), 0) + COALESCE(jsonb_array_length(progres->'bangkai'), 0) AS halaman FROM pemain WHERE tampil AND skor > 0 ORDER BY skor DESC, skor_pada ASC, id LIMIT 50"), jumlah: (await kueri("SELECT count(*)::int AS n FROM pemain WHERE tampil AND skor > 0"))[0].n }, 200, { "cache-control": "public, max-age=0, s-maxage=15" });

      case "PUT progres": {
        const teks = await req.text(); if (teks.length > BATAS_ISI) return galat(413, "terlalu-besar");
        let isi: { progres?: unknown; ganti?: unknown } | null; try { isi = JSON.parse(teks); } catch { return galat(400, "isi-salah"); }
        const baru = periksa(isi?.progres); if (!baru) return galat(400, "progres-salah");
        // Dua perangkat bisa menyimpan bersamaan: tulis hanya kalau versinya belum berubah, kalau sudah, baca lagi lalu gabung.
        for (let i = 0; i < 5; i++) {
          const p = await pemain(); if (!p) return galat(401, "belum-masuk");
          const lama = periksa(p.progres); let hasil: Progres;
          if (!lama || kosong(lama) || isi?.ganti === true) hasil = baru; else if (lama.id === baru.id) hasil = gabung(lama, baru); else return json({ sebab: "permainan-lain", progres: lama }, 409);
          const skor = Math.max(hitungSkor(hasil), Number(p.skor));
          const jadi = await kueri("UPDATE pemain SET progres = $2::jsonb, versi = versi + 1, skor_pada = CASE WHEN $3::int > skor THEN now() ELSE skor_pada END, skor = $3::int, diubah = now() WHERE id = $1 AND versi = $4::int RETURNING id", [p.id, JSON.stringify(hasil), skor, p.versi]);
          if (jadi.length) return json({ progres: hasil, skor, peringkat: await peringkat(p.id) });
        }
        return galat(409, "sibuk");
      }

      case "POST nama": {
        const p = await pemain(); if (!p) return galat(401, "belum-masuk");
        for (let i = 0; i < 8; i++) {
          const n = namaAcak((x) => randomInt(x));
          try { await kueri("UPDATE pemain SET nama = $2, hewan = $3 WHERE id = $1", [p.id, n.nama, n.hewan]); return json(n); } catch (e) { if ((e as { code?: string }).code !== "23505") throw e; }
        }
        return galat(409, "sibuk");
      }

      case "POST tampil": case "POST sembunyi": {
        const p = await pemain(); if (!p) return galat(401, "belum-masuk");
        await kueri("UPDATE pemain SET tampil = $2::boolean WHERE id = $1", [p.id, jalur === "tampil"]); return json({ tampil: jalur === "tampil", peringkat: await peringkat(p.id) });
      }

      case "POST keluar": { const t = kue(KUE); if (t) await kueri("DELETE FROM sesi WHERE kunci = $1", [sidik(t)]); return json({}, 200, { "set-cookie": tulisKue(KUE, "", 0) }); }
      case "DELETE saya": { const p = await pemain(); if (!p) return galat(401, "belum-masuk"); await kueri("DELETE FROM pemain WHERE id = $1", [p.id]); return json({}, 200, { "set-cookie": tulisKue(KUE, "", 0) }); }
      default: return galat(404, "tidak-ada");
    }
  };
}
