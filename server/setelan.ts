// Membaca setelan dari lingkungan server. Kalau ada yang kosong, fitur akun mati dan game tetap bisa dimainkan.
import { neon } from "@neondatabase/serverless";
import { buatAplikasi, type Baris, type Setelan } from "./aplikasi.js";

function setelan(e: Record<string, string | undefined>): Setelan | null {
  const { DATABASE_URL, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, RAHASIA } = e;
  if (!DATABASE_URL || !GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET || !RAHASIA) return null;
  if (RAHASIA.length < 32) { console.error("RAHASIA terlalu pendek, minimal 32 huruf. Fitur akun dimatikan."); return null; }
  const sql = neon(DATABASE_URL);
  return { kueri: async (teks, isi = []) => (await sql.query(teks, isi)) as Baris[], klienId: GOOGLE_CLIENT_ID, klienRahasia: GOOGLE_CLIENT_SECRET, rahasia: RAHASIA };
}

export function tangani(e: Record<string, string | undefined>) {
  const app = buatAplikasi(setelan(e));
  return async (req: Request) => {
    try { return await app(req); } catch (x) {
      console.error("Server Kelana Laut:", x instanceof Error ? x.message : x);
      return new Response(JSON.stringify({ sebab: "server" }), { status: 500, headers: { "content-type": "application/json", "cache-control": "no-store" } });
    }
  };
}
