// Tempat tinggal tiap biota di dunia game. Letaknya mengikuti zona di katalog, kedalaman aslinya ada di jurnal.
import type { IdBiota } from "./biota";

/** renang = melayang bebas; dasar = y dihitung dari dasar laut dan boleh bergerak; diam = menempel. */
export type Cara = "renang" | "dasar" | "diam";
export interface Rumah { cara: Cara; x: number; y: number; z: number; r: number; naik: number; cepat: number; skala: number; n: number }
const R = (x: number, y: number, z: number, r: number, cepat: number, skala = 1, n = 1, naik = 2): Rumah => ({ cara: "renang", x, y, z, r, naik, cepat, skala, n });
const D = (x: number, z: number, y: number, r: number, cepat: number, skala = 1, n = 1): Rumah => ({ cara: "dasar", x, y, z, r, naik: 0, cepat, skala, n });
const T = (x: number, z: number, skala = 1, n = 1, r = 3): Rumah => ({ cara: "diam", x, y: 0, z, r, naik: 0, cepat: 0, skala, n });

/** Ikan badut dan paus sperma diatur di game.ts karena punya peran dalam cerita. */
export const HABITAT: Record<Exclude<IdBiota, "badut" | "paus">, Rumah> = {
  // terumbu karang
  bluetang: D(-66, -18, 4, 6, 0.4, 1.1, 5), kupu: D(-84, -8, 4, 5, 0.42, 1.05, 4), bidadari: D(-99, -24, 4, 5, 0.32, 1.3, 2), singa: D(-77, -42, 2.6, 3, 0.2, 1.3), kakatua: D(-92, 16, 4, 7, 0.36, 1.35, 3), buntal: D(-58, 24, 4, 5, 0.26, 1.1, 2),
  kudalaut: D(-84, 52, 2.6, 1.6, 0.35, 1.05, 3), mandarin: D(-70, 8, 1.3, 2.4, 0.4, 1, 2), moorish: D(-104, 4, 5, 6, 0.34, 1.15, 3), trigger: D(-60, -36, 4, 5, 0.3, 1.25, 2), kerapu: D(-120, -20, 2, 3.5, 0.18, 2.1), barakuda: R(-46, -16, 4, 14, 0.22, 1.35, 5),
  paribintik: D(-78, 31, 1, 6, 0.24, 1.05, 2), parielang: R(-34, -23, -34, 19, 0.17, 0.95, 2), hiukarang: R(-96, -20, -52, 22, 0.17, 0.85, 2), hiuperawat: D(-126, 6, 0.9, 5, 0.1, 0.9, 2), penyu: R(-86, -20, 44, 14, 0.2, 1.05, 2), penyusisik: R(-108, -23, 24, 11, 0.2, 0.95), ularlaut: D(-70, -60, 3, 5, 0.3, 1, 2),
  uburbulan: R(-42, -13, 42, 7, 0.1, 0.8, 7), bintangbiru: T(-74, -28, 0.9, 3), bulubabi: T(-88, -31, 0.8, 5, 4), teripang: D(-60, 38, 0.1, 3, 0.03, 1.05, 2), gurita: T(-105, -37, 1.05), cumikarang: R(-50, -20, -18, 8, 0.24, 0.95, 5), kima: T(-86, 2, 1.35, 2, 4), mantis: D(-97, -6, 0.55, 1.6, 0.14, 0.9), lamun: T(-97, 66, 1.7, 5, 6), dugong: D(-101, 58, 2.6, 8, 0.13, 1.2, 2),
  // laut lepas
  tuna: R(30, -28, -40, 30, 0.42, 1.5, 7), layaran: R(48, -16, 34, 32, 0.4, 1.35, 2), mola: R(18, -19, 44, 13, 0.1, 2), terbang: R(-4, -3.6, -34, 25, 0.42, 0.95, 7, 0.6), manta: R(20, -36, 6, 32, 0.13, 1.35, 1, 6), hiupaus: R(66, -30, -42, 34, 0.09, 1.8, 1, 3), hiuputih: R(104, -50, 32, 32, 0.13, 1.3), hiumartil: R(58, -66, 0, 24, 0.14, 1, 4, 4),
  lumba: R(-6, -8, 20, 22, 0.32, 0.95, 4, 3), bungkuk: R(112, -36, -30, 36, 0.085, 0.95, 1, 7), pausbiru: R(178, -44, 14, 50, 0.055, 1.1, 1, 5), orca: R(142, -20, -48, 30, 0.17, 1, 3),
  // zona sedang
  lentera: R(48, -137, -33, 8, 0.4, 1.35, 7), todak: R(92, -118, 22, 28, 0.3, 1.5), kapak: R(129, -155, 32, 7, 0.32, 1.4, 7), bristle: R(100, -170, -10, 6, 0.36, 0.8, 9), barreleye: R(112, -177, -38, 5, 0.18, 1.5), viperfish: R(58, -160, 10, 8, 0.24, 1.25, 2), lancet: R(150, -128, -20, 16, 0.24, 1.35), oarfish: R(162, -150, 10, 15, 0.12, 1.3, 1, 4),
  coelacanth: R(-1, -96, 4, 7, 0.14, 1.3), wolffish: D(29, 71, 1.4, 2.5, 0.16, 1.7), opah: R(120, -112, -22, 16, 0.24, 1.7, 2), snipe: R(84, -150, 34, 8, 0.2, 1.1, 2), dragon: R(104, -193, 30, 8, 0.24, 1.15), ribbon: R(140, -138, -40, 8, 0.18, 1.35), hiulentera: R(36, -150, 20, 9, 0.24, 0.65, 3), cookie: R(150, -175, 24, 9, 0.24, 0.6, 2), goblin: R(172, -188, -20, 15, 0.15, 1), megamouth: R(186, -134, 14, 20, 0.1, 1.35),
  hiuenam: R(204, -180, -8, 18, 0.12, 1.25), cumikunang: R(90, -128, -38, 7, 0.3, 0.8, 8), cumikaca: R(176, -161, 32, 6, 0.14, 1.1, 2), humboldt: R(130, -190, -14, 14, 0.24, 0.95, 5), vampir: R(70, -186, -38, 9, 0.2, 1.2, 2), nautilus: R(42, -113, 34, 5, 0.12, 1.05, 2), guritakaca: R(216, -150, 24, 5, 0.1, 1.2), krill: R(72, -104, -8, 6, 0.3, 0.65, 10), mahkota: R(204, -127, -30, 5, 0.1, 1.05, 3), sisir: R(110, -99, 36, 6, 0.12, 0.95, 4),
  siphon: R(192, -161, -34, 9, 0.12, 1.1), salp: R(58, -100, -30, 7, 0.13, 0.9, 3), pyrosome: R(228, -118, 0, 8, 0.09, 1.2, 2), cuvier: R(152, -152, 0, 34, 0.11, 1.05, 1, 46),
  // zona dalam
  angler: R(66, -236, -14, 9, 0.17, 1.3), pelikan: R(112, -254, 14, 15, 0.2, 1.15, 1, 4), fangtooth: R(92, -226, 30, 7, 0.22, 1.2, 2), blobfish: D(58, -22, 1, 3, 0.1, 1.35, 2), dumbo: R(76, -290, 12, 10, 0.18, 1.25, 2, 3), snailfish: R(252, -428, 2, 8, 0.2, 1.3, 4), tripod: T(70, 14, 1.3, 2, 4), chimaera: D(136, 20, 3.4, 9, 0.18, 1.25), frilled: R(150, -262, 10, 13, 0.16, 1.05), greenland: R(172, -286, -24, 20, 0.07, 1.3),
  swallower: R(130, -232, -24, 7, 0.22, 1.25), grenadier: D(86, -30, 3, 10, 0.18, 1.3, 3), cusk: R(248, -402, 14, 7, 0.18, 1.2, 2), lizard: D(108, 37, 0.7, 4, 0.1, 1.5), faceless: R(256, -352, -14, 7, 0.14, 1.4), loosejaw: R(100, -244, -34, 7, 0.22, 1.3), cumiraksasa: R(142, -272, -20, 18, 0.12, 1.2), kolosal: R(208, -262, 16, 16, 0.1, 1.25), bigfin: R(216, -300, -30, 5, 0.06, 1),
  isopoda: D(113, -21, 0.4, 7, 0.12, 1.2, 4), kepitinglaba: D(60, 32, 0, 6, 0.07, 1.25), yeti: D(172, 28, 0.1, 3, 0.07, 1.1, 3), udangvent: D(179, 28, 1.6, 3, 0.4, 0.6, 9), amfipod: D(247, -7, 0.8, 6, 0.22, 1, 5), cacingtabung: T(182, 21, 1.15, 4, 5), osedax: T(105, -12, 0.95, 2, 3), babilaut: D(141, -8, 0, 5, 0.05, 1, 6), bintangrapuh: D(128, 9, 0, 4, 0.05, 1, 4), lili: T(96, 24, 1.2, 4, 5),
  atolla: R(176, -240, -10, 6, 0.1, 1.15, 2), bloody: R(196, -228, -20, 6, 0.1, 1.1, 2), phantom: R(230, -246, 10, 6, 0.07, 1.4), sponskaca: T(156, -24, 1.25, 4, 5),
};

/** Rombongan tambahan di terumbu luar, supaya area yang luas tetap ramai. Spesiesnya sama dengan yang di atas. */
export const TETANGGA: [IdBiota, Rumah][] = [
  // barat
  ["bluetang", D(-182, -22, 4, 7, 0.4, 1.1, 5)], ["kupu", D(-206, 14, 4, 6, 0.42, 1.05, 4)], ["kakatua", D(-190, 44, 4, 8, 0.36, 1.4, 3)], ["bidadari", D(-232, -18, 4, 5, 0.32, 1.35, 2)], ["moorish", D(-222, 40, 5, 6, 0.34, 1.15, 3)],
  ["singa", D(-168, 18, 2.6, 3, 0.2, 1.35)], ["kerapu", D(-248, 12, 2, 4, 0.18, 2.3)], ["kima", T(-196, -6, 1.5, 3)], ["bulubabi", T(-214, -34, 0.85, 4, 4)], ["hiuperawat", D(-260, -10, 0.9, 6, 0.1, 0.95)],
  ["penyu", R(-226, -15, 6, 18, 0.2, 1.1, 2)], ["hiukarang", R(-268, -17, 26, 24, 0.17, 0.9, 2)], ["barakuda", R(-240, -14, -66, 18, 0.22, 1.35, 5)], ["cumikarang", R(-170, -17, 62, 9, 0.24, 0.95, 5)], ["buntal", D(-284, 32, 4, 5, 0.26, 1.15, 2)],
  // utara
  ["bluetang", D(-128, -128, 4, 6, 0.4, 1.1, 5)], ["kupu", D(-88, -118, 4, 5, 0.42, 1.05, 4)], ["trigger", D(-108, -148, 4, 5, 0.3, 1.25, 2)], ["paribintik", D(-150, -104, 1, 7, 0.24, 1.05, 2)], ["ularlaut", D(-72, -140, 3, 5, 0.3, 1, 2)],
  ["penyusisik", R(-116, -17, -112, 13, 0.2, 0.95, 2)], ["parielang", R(-92, -18, -136, 20, 0.17, 0.95, 2)], ["dugong", D(-196, -112, 3, 9, 0.1, 1)], ["bintangbiru", T(-134, -96, 0.95, 4)], ["gurita", T(-60, -112, 1.05)], ["kakatua", D(-236, -118, 4, 7, 0.36, 1.35, 3)],
  // selatan
  ["kupu", D(-92, 122, 4, 5, 0.42, 1.05, 4)], ["bluetang", D(-148, 142, 4, 7, 0.4, 1.1, 5)], ["bidadari", D(-122, 112, 4, 5, 0.32, 1.3, 2)], ["moorish", D(-184, 128, 5, 6, 0.34, 1.15, 3)], ["trigger", D(-66, 112, 4, 5, 0.3, 1.25, 2)],
  ["penyu", R(-132, -16, 128, 16, 0.2, 1.05, 2)], ["uburbulan", R(-98, -12, 142, 9, 0.1, 0.8, 7)], ["dugong", D(-222, 86, 3, 9, 0.1, 1)], ["kudalaut", D(-206, 78, 2.6, 2, 0.35, 1.05, 3)], ["teripang", D(-164, 104, 0.1, 4, 0.03, 1.05, 2)], ["kima", T(-112, 146, 1.4, 3)], ["paribintik", D(-256, 132, 1, 7, 0.24, 1.05, 2)],
];
