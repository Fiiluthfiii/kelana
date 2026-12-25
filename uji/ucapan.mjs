// Mengubah teks jurnal menjadi ejaan yang enak dibaca: angka jadi kata, satuan dipanjangkan, nama asing ditulis menurut bunyinya.
const SATU = ["nol", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan"];
export function bilang(n) {
  if (n < 10) return SATU[n]; if (n === 10) return "sepuluh"; if (n === 11) return "sebelas"; if (n < 20) return `${SATU[n - 10]} belas`;
  const susun = (besar, nama, se) => { const a = Math.floor(n / besar), b = n % besar; return (a === 1 && se ? se : `${bilang(a)} ${nama}`) + (b ? ` ${bilang(b)}` : ""); };
  if (n < 100) return susun(10, "puluh"); if (n < 1000) return susun(100, "ratus", "seratus"); if (n < 1e6) return susun(1000, "ribu", "seribu"); return susun(1e6, "juta");
}
const ASING = Object.entries({
  "Blue Tang": "Blu Teng", Dory: "Dori", "Moorish Idol": "Murish Aidol", Triggerfish: "Triger Fish", Orca: "Orka", orca: "orka", Seagrass: "Si-gras", Bristlemouth: "Bristelmaut", Barreleye: "Barel-ai", Viperfish: "Vaiper Fish", Lancetfish: "Lanset Fish", Oarfish: "Or Fish",
  Coelacanth: "Silakant", "Wolf-fish": "Wulf Fish", Moonfish: "Mun Fish", "Snipe Eel": "Snaip Iil", "Gulper Eel": "Galper Iil", Dragonfish: "Dregon Fish", Ribbonfish: "Ribon Fish", Cookiecutter: "Kuki Kater", Megamouth: "Megamaut", Humboldt: "Humbolt", Siphonophore: "Sifonofor", siphonophore: "sifonofor", Pyrosome: "Pirosom", pyrosome: "pirosom",
  Cuvier: "Kuvie", Anglerfish: "Engler Fish", Fangtooth: "Feng-tut", Blobfish: "Blob Fish", blobfish: "blob fish", "Dumbo Octopus": "Dambo Oktopus", Dumbo: "Dambo", Snailfish: "Sneil Fish", Chimaera: "Kimera", "Frilled Shark": "Frild Syark", Greenland: "Grinland", "Black Swallower": "Blek Swalower", Grenadier: "Grenadir", Rattail: "Rat-teil", Cusk: "Kask", Lizardfish: "Lizard Fish", Faceless: "Feisles",
  "Stoplight Loosejaw": "Stop-lait Lus-jo", Loosejaw: "Lus-jo", loosejaw: "lus-jo", "Bloodybelly Comb Jelly": "Bladi-beli Kom Jeli", Phantom: "Fantom", Bathynomus: "Batinomus", Osedax: "Osedaks", Krill: "Kril", krill: "kril",
  "Dunia II": "Dunia Kedua", "Dunia I": "Dunia Pertama", "USAT Liberty": "Yu Es A Te Liberti", Liberty: "Liberti", HMAS: "Ha Em A Es", Perth: "Pert", USS: "Yu Es Es", Houston: "Hyuston", "HNLMS De Ruyter": "Kapal De Roiter", "De Ruyter": "De Roiter", "HNLMS Java": "Kapal Yava", Java: "Yava", "Karel Doorman": "Karel Dorman", HMS: "Ha Em Es", Exeter: "Ekseter", "Graf Spee": "Graf Spe", "U-168": "U 168", "U-183": "U 183", Zwaardvisch: "Zwartfis",
  VOC: "Ve O Ce", Titanic: "Taitanik", Fujian: "Fujien", SS: "Es Es", Aquila: "Akuila", "Duke of Sparta": "Dyuk of Sparta", MV: "Em Ve", KM: "Ka Em", "Tampomas II": "Tampomas Dua", "KRI Nanggala-402": "Ka Er I Nanggala empat kosong dua", TNI: "Te En I", "TNI AL": "Te En I Angkatan Laut", Boelongan: "Bulongan", Catalina: "Katalina", "P-47": "Pe 47", Thunderbolt: "Tanderbolt", Zero: "Ziro", NTB: "Nusa Tenggara Barat",
}).sort((a, b) => b[0].length - a[0].length);
export function ucapan(t) {
  for (const [a, b] of ASING) t = t.replaceAll(new RegExp(`(?<![A-Za-z])${a}(?![A-Za-z])`, "g"), b);
  return t.replace(/\s*\(([^)]*)\)([.,]?)/g, (_, a, b) => `, atau ${a}${b || ","}`).replace(/km per jam/g, "kilometer per jam").replace(/(\d) km\b/g, "$1 kilometer").replace(/(\d) cm\b/g, "$1 sentimeter").replace(/(\d) kg\b/g, "$1 kilogram")
    .replace(/(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))?/g, (_, a, b) => bilang(+a.replaceAll(".", "")) + (b ? ` koma ${[...b].map((d) => SATU[+d]).join(" ")}` : "")).replace(/:/g, ",").replace(/\s+/g, " ").trim();
}
