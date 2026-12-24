// Pintu masuk server di Vercel. Semua alamat /api/... diarahkan ke sini lewat vercel.json.
import { tangani } from "./setelan.js";
const app = tangani(process.env);
export default { fetch: (req: Request) => app(req) };
