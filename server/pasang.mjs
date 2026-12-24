// Membuat tabel di Neon: npm run db:siap
import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";
if (!process.env.DATABASE_URL) { console.error("DATABASE_URL masih kosong di file .env.local"); process.exit(1); }
const sql = neon(process.env.DATABASE_URL), isi = readFileSync(new URL("./skema.sql", import.meta.url), "utf8").replace(/^--.*$/gm, "");
for (const p of isi.split(";").map((x) => x.trim()).filter(Boolean)) await sql.query(p);
console.log("Tabel siap:", (await sql.query("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_name IN ('pemain', 'sesi') ORDER BY 1")).map((x) => x.table_name).join(", "));
