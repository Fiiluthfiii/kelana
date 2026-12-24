// Panggung permainan. Di HP dan tablet selalu mendatar: kalau perangkatnya dipegang berdiri, seluruh panggung diputar 90 derajat.
const panggung = document.getElementById("panggung")!;

/** Ukuran panggung (bukan jendela browser). miring = sedang diputar. sentuh = dimainkan dengan jari. */
export const LAYAR = { l: innerWidth, t: innerHeight, miring: false, sentuh: false };

export function ukurLayar() {
  // Papan ketik HP bisa mengecilkan jendela. Jangan sampai itu dikira perangkatnya diputar.
  if (LAYAR.sentuh && document.activeElement instanceof HTMLInputElement) return;
  LAYAR.sentuh = matchMedia("(pointer: coarse)").matches;
  LAYAR.miring = LAYAR.sentuh && innerHeight > innerWidth;
  LAYAR.l = LAYAR.miring ? innerHeight : innerWidth; LAYAR.t = LAYAR.miring ? innerWidth : innerHeight;
  const s = panggung.style; s.width = `${LAYAR.l}px`; s.height = `${LAYAR.t}px`; s.transform = LAYAR.miring ? `translateX(${innerWidth}px) rotate(90deg)` : "";
  panggung.classList.toggle("miring", LAYAR.miring); panggung.classList.toggle("sentuh", LAYAR.sentuh);
}

/** Letak jari atau mouse di panggung. */
export const titik = (e: { clientX: number; clientY: number }) => (LAYAR.miring ? { x: e.clientY, y: innerWidth - e.clientX } : { x: e.clientX, y: e.clientY });

/** Layar penuh dan kunci mendatar. Hanya jalan di sebagian browser (iPhone tidak), sisanya memakai panggung yang diputar. */
export async function layarPenuh() {
  if (!LAYAR.sentuh) return;
  try {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: "hide" });
    await (screen.orientation as ScreenOrientation & { lock(o: string): Promise<void> }).lock("landscape");
  } catch { /* tidak didukung atau ditolak */ }
}

// Tahan lama di HP jangan memunculkan menu browser.
panggung.addEventListener("contextmenu", (e) => { if (LAYAR.sentuh && !(e.target as HTMLElement).closest("a, input")) e.preventDefault(); });
ukurLayar();
