// Gerakan halaman privasi memakai GSAP. Tanpa skrip ini, atau kalau perangkat disetel mengurangi gerakan, halamannya tetap lengkap dan diam.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

const semua = (s: string, e: ParentNode = document) => gsap.utils.toArray<HTMLElement>(e.querySelectorAll(s)), satu = (s: string) => document.querySelector<HTMLElement>(s)!;
const angka = (n: number) => Math.round(n).toLocaleString("id-ID");
/** Menghitung naik dari nol ke angka yang tertulis. */
const hitung = (e: HTMLElement) => { const teks = e.textContent!, n = parseInt(teks), v = { n: 0 }; return gsap.to(v, { n, duration: 1.1, ease: "power2.out", onUpdate: () => { e.textContent = teks.replace(/\d+/, angka(v.n)); } }); };

gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
  const saat = (trigger: Element, start = "top 80%") => ({ trigger, start, once: true });

  document.documentElement.classList.remove("gerak"); // harus sebelum GSAP membaca keadaan akhir

  // Permukaan: judul muncul dari air, lalu permukaannya naik mengisi huruf.
  gsap.timeline({ defaults: { ease: "power3.out" } })
    .from(".latar", { scale: 1.07, duration: 2.2 }, 0)
    .from("h1", { y: 90, opacity: 0, duration: 1.1, ease: "back.out(1.5)" }, 0.15)
    .fromTo("h1", { "--air": "0.62em" }, { "--air": "0em", duration: 1.5, ease: "elastic.out(1, .55)" }, 0.75)
    .from("header p, .balik", { y: 26, opacity: 0, duration: 0.8, stagger: 0.12 }, 0.6);
  gsap.fromTo("h1", { "--geser": "0em" }, { "--geser": "0.95em", duration: 5, ease: "none", repeat: -1 });
  semua(".ombak path").forEach((p, i) => { gsap.to(p, { x: -400, duration: 9 - i * 2.5, ease: "none", repeat: -1 }); gsap.to(p, { y: 7, duration: 2.1 + i * 0.5, ease: "sine.inOut", yoyo: true, repeat: -1 }); });
  // Menyelam: pemandangan tertinggal di atas saat digulir.
  gsap.to(".adegan", { yPercent: 10, ease: "none", scrollTrigger: { trigger: "header", start: "top top", end: "bottom top", scrub: true } });
  gsap.fromTo(".isi-atas", { y: 0 }, { y: 90, ease: "none", scrollTrigger: { trigger: "header", start: "top top", end: "bottom top", scrub: true } });

  // Jurnal terangkat, isinya dicatat satu per satu, lalu distempel.
  const jurnal = satu(".jurnal");
  gsap.from(jurnal, { y: 110, rotationX: 24, opacity: 0, transformPerspective: 1100, transformOrigin: "50% 100%", duration: 1, ease: "power3.out", scrollTrigger: saat(jurnal, "top 88%") });
  semua(".jurnal > div").forEach((h) => {
    const t = gsap.timeline({ scrollTrigger: saat(h, "top 72%"), delay: 0.25 });
    t.from(semua("li", h), { x: -22, opacity: 0, duration: 0.5, stagger: 0.12, ease: "power2.out" }).from(semua("li svg", h), { scale: 0, rotation: -70, transformOrigin: "50% 50%", duration: 0.6, stagger: 0.12, ease: "back.out(2.6)" }, 0.1);
    const s = h.querySelector(".stempel"); if (s) t.from(s, { scale: 2.4, rotation: 9, opacity: 0, duration: 0.32, ease: "power4.in" }, ">-0.15").fromTo(jurnal, { y: 0 }, { y: 5, duration: 0.07, yoyo: true, repeat: 1, immediateRender: false }, ">");
  });

  // Contoh papan peringkat: saklar dimatikan, namanya hilang, lalu dinyalakan lagi.
  const contoh = satu(".contoh"), skor = satu(".baris strong"), saklar = { nyala: 1 }, tombol = satu(".saklar i");
  const atur = (nyala: number) => gsap.timeline().to(saklar, { nyala, duration: 0.25, onUpdate: () => { tombol.style.setProperty("--n", String(saklar.nyala)); } }).to(".baris", nyala ? { x: 0, opacity: 1, duration: 0.55, ease: "back.out(1.4)" } : { x: 46, opacity: 0, duration: 0.4, ease: "power2.in" }, 0.2);
  gsap.from(".dua > div:first-child > *", { y: 34, opacity: 0, duration: 0.7, stagger: 0.12, ease: "power3.out", scrollTrigger: saat(satu(".dua")) });
  gsap.timeline({ scrollTrigger: saat(contoh) }).from(contoh, { y: 60, rotation: 2.5, opacity: 0, duration: 0.8, ease: "back.out(1.5)" }).add(hitung(skor), 0.35).add(atur(0), "+=1.1").add(atur(1), "+=1.1");

  // Kuki, langkah menghapus, dan pesan untuk orang tua.
  semua(".kuki > div").forEach((b) => { gsap.timeline({ scrollTrigger: saat(b, "top 86%") }).from(b.children, { x: 40, opacity: 0, duration: 0.6, stagger: 0.09, ease: "power3.out" }).add(hitung(b.querySelector<HTMLElement>(".lama")!), 0); });
  semua(".langkah li").forEach((l, i) => { gsap.from(l, { y: 46, opacity: 0, duration: 0.65, delay: innerWidth > 760 ? i * 0.16 : 0, ease: "back.out(1.7)", scrollTrigger: saat(l, "top 88%") }); });
  semua("section > h2, .catat").forEach((h) => { gsap.from(h, { y: 30, opacity: 0, duration: 0.7, ease: "power3.out", scrollTrigger: saat(h, "top 88%") }); });
  gsap.timeline({ scrollTrigger: saat(satu(".nenek"), "top 85%") }).from(".nenek", { y: 70, opacity: 0, duration: 0.8, ease: "power3.out" }).from(".wajah", { scale: 0.6, rotation: -9, duration: 0.8, ease: "back.out(2)" }, 0.15).from(".nenek h2, .nenek p", { x: 26, opacity: 0, duration: 0.55, stagger: 0.12, ease: "power2.out" }, 0.3);

  // Hewan berenang mengikuti guliran. Naik turunnya yang halus ada di privasi.css.
  semua("section > .hewan").forEach((h) => { gsap.fromTo(h, { xPercent: 85, opacity: 0 }, { xPercent: 0, opacity: 1, ease: "power1.out", scrollTrigger: { trigger: h, start: "top 100%", end: "top 52%", scrub: 0.8 } }); });
  semua("footer .hewan").forEach((h, i) => { gsap.from(h, { x: i ? 120 : -120, opacity: 0, duration: 1.3, ease: "power3.out", scrollTrigger: saat(satu("footer"), "top 92%") }); });

  // Gelembung.
  const main = satu("main"), wadah = document.createElement("div"); wadah.className = "gelembung"; wadah.setAttribute("aria-hidden", "true"); main.prepend(wadah);
  for (let i = 0; i < 16; i++) {
    const b = document.createElement("i"), u = gsap.utils.random(7, 22); wadah.append(b); gsap.set(b, { width: u, height: u, left: `${gsap.utils.random(2, 97)}%`, top: `${8 + i * 5.6}%` });
    gsap.timeline({ repeat: -1, delay: -gsap.utils.random(0, 9) }).fromTo(b, { y: 160 }, { y: -260, duration: gsap.utils.random(7, 11), ease: "none" }, 0).fromTo(b, { opacity: 0 }, { opacity: 0.75, duration: 1.4 }, 0).to(b, { opacity: 0, duration: 1.2 }, ">4").fromTo(b, { x: -9 }, { x: 9, duration: 1.7, ease: "sine.inOut", yoyo: true, repeat: 3 }, 0);
  }

  // Pengukur kedalaman seperti di dalam game (hanya di layar lebar).
  const ukur = document.createElement("div"); ukur.className = "ukur"; ukur.setAttribute("aria-hidden", "true"); ukur.innerHTML = `<div></div><span>0 m</span>`; document.body.append(ukur);
  const jarum = ukur.querySelector("span")!;
  gsap.from(ukur, { x: -130, duration: 0.7, ease: "power3.out", scrollTrigger: { trigger: main, start: "top 55%", toggleActions: "play none none reverse" } });
  gsap.fromTo(jarum, { top: "0%" }, { top: "100%", ease: "none", scrollTrigger: { trigger: main, start: "top 55%", end: "bottom bottom", scrub: 0.4, onUpdate: (s) => { jarum.textContent = `${angka(s.progress * 820) === "0" ? 0 : (Math.round(s.progress * 820) * 10).toLocaleString("id-ID")} m`; } } });

  // Kapal selam 3D dimuat belakangan supaya halaman tampil dulu. Kalau gagal, gambarnya tetap ada di tempat semula.
  let selesai = false, buang = () => {};
  void import("./kapal-privasi").then((m) => (selesai ? undefined : m.kapalMenyelam())).then((f) => { if (f) { if (selesai) f(); else buang = f; } }).catch(() => { document.documentElement.classList.remove("berkapal"); ScrollTrigger.refresh(); });

  return () => { selesai = true; buang(); wadah.remove(); ukur.remove(); };
});
