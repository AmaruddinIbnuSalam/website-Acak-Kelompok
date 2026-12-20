# Workspace Alat — AcakKelompok & RapiDok

Kumpulan alat produktivitas berbasis web yang berjalan **100% di browser** (*client-side*) tanpa memerlukan server *backend*:

1. **Bagi Kelompok** (`pages/acak-kelompok.html`) — Pembagi anggota kelompok acak dan adil dengan penyeimbang gender (`L`/`P`), ketua kelompok, *drag-and-drop*, riwayat, dan ekspor WhatsApp / CSV / Cetak.
2. **Roda Putar (Spin)** (`pages/spin.html`) — Pemilihan nama acak interaktif menggunakan roda putar dengan efek suara, mode *Acak Nama* dan *Putar ke Kelompok*.
3. **Kalkulator Ilmiah** (`pages/kalkulator.html`) — Kalkulator ilmiah berbasis Desmos Scientific Calculator dengan dukungan tema gelap/terang.
4. **RapiDok — PDF, Word & Kompres** (`rapidok/index.html`) — Konversi **PDF ↔ Word (`.docx`)** 1:1, **Kompres PDF** dengan pilihan target ukuran (`0–1 MB`, `2 MB`, `3 MB`, `4 MB`, `5 MB`, `Kustom`), Gabung PDF, Pisah PDF, PDF ke Gambar, Gambar ke PDF, dan Kompres Gambar.

---

## Struktur Proyek

```text
├── index.html                  # Halaman utama Dashboard (alias dashboard.html)
├── dashboard.html              # Dashboard utama dengan navigasi ke semua fitur
├── assets/
│   ├── css/
│   │   └── styles.css          # Stylesheet bersama & variabel tema terang/gelap
│   └── js/
│       └── app.js              # Logika AcakKelompok & Roda Putar (Spin)
├── pages/
│   ├── acak-kelompok.html      # Halaman fitur Bagi Kelompok
│   ├── spin.html               # Halaman fitur Roda Putar (Spin)
│   └── kalkulator.html         # Halaman fitur Kalkulator Ilmiah
├── rapidok/                    # Aplikasi RapiDok (PDF, Word & Kompres)
│   ├── index.html
│   └── assets/
└── README.md                   # Dokumentasi proyek
```

---

## Cara Menjalankan Secara Lokal

Karena seluruh halaman bersifat statis, jalankan menggunakan *static server* apa saja di folder root proyek, misalnya:

```bash
npx serve .
```

Lalu buka `http://localhost:3000/` (atau `dashboard.html`).
