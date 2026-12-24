-- Tabel game Kelana Laut. Aman dijalankan berulang.
-- Tidak ada nama asli, email, atau foto. google_kunci adalah sidik akun Google yang tidak bisa dibalik.
CREATE TABLE IF NOT EXISTS pemain (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  google_kunci text NOT NULL UNIQUE,
  nama text NOT NULL UNIQUE,
  hewan text NOT NULL,
  tampil boolean NOT NULL DEFAULT true,
  progres jsonb,
  versi integer NOT NULL DEFAULT 0,
  skor integer NOT NULL DEFAULT 0,
  skor_pada timestamptz NOT NULL DEFAULT now(),
  dibuat timestamptz NOT NULL DEFAULT now(),
  diubah timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS pemain_peringkat ON pemain (skor DESC, skor_pada ASC, id) WHERE tampil AND skor > 0;
CREATE TABLE IF NOT EXISTS sesi (
  kunci text PRIMARY KEY,
  pemain_id uuid NOT NULL REFERENCES pemain (id) ON DELETE CASCADE,
  habis timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS sesi_pemain ON sesi (pemain_id);
CREATE INDEX IF NOT EXISTS sesi_habis ON sesi (habis);
