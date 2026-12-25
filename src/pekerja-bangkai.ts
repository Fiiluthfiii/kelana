import { rakit } from "./rakit-bangkai";

const diri = self as unknown as { onmessage: (e: MessageEvent) => void; postMessage(d: unknown, t?: Transferable[]): void };
diri.onmessage = (e) => { const r = rakit(e.data); diri.postMessage(r, [...new Set([...r.tingkat.flatMap((t) => [t.pos.buffer, t.arah.buffer, t.warna.buffer, t.idx.buffer]), r.padat.isi.buffer, r.padat.atap.buffer, ...r.karang.map((k) => k.buffer)])] as Transferable[]); };
