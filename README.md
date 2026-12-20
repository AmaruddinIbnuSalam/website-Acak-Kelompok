# Workspace Alat — AcakKelompok & RapiDok

Kumpulan alat produktivitas berbasis web yang berjalan **100% di browser** (*client-side*) tanpa memerlukan server *backend*:

1. **Bagi Kelompok** (`pages/acak-kelompok.html`) — Pembagi anggota kelompok acak dan adil dengan penyeimbang gender (`L`/`P`), ketua kelompok, *drag-and-drop*, riwayat, dan ekspor WhatsApp / CSV / Cetak.
2. **Roda Putar (Spin)** (`pages/spin.html`) — Pemilihan nama acak interaktif menggunakan roda putar dengan efek suara, mode *Acak Nama* dan *Putar ke Kelompok*.
3. **Kalkulator Ilmiah** (`pages/kalkulator.html`) — Kalkulator ilmiah berbasis Desmos Scientific Calculator dengan dukungan tema gelap/terang.
4. **RapiDok — PDF, Word & Kompres** (`rapidok/index.html`) — Konversi **PDF ↔ Word (`.docx`)** 1:1, **Kompres PDF** dengan pilihan target ukuran (`0–1 MB`, `2 MB`, `3 MB`, `4 MB`, `5 MB`, `Kustom`), Gabung PDF, Pisah PDF, PDF ke Gambar, Gambar ke PDF, dan Kompres Gambar.
5. **Media Downloader** (`downloader/index.html`) — Unduh video **YouTube**, **TikTok**, **Instagram**, serta ekstrak **Lagu / Audio (MP3)** menggunakan `yt-dlp` dan `ffmpeg`.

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
├── downloader/                 # Fitur Media Downloader (YouTube, TikTok, IG & Lagu)
│   ├── index.html
│   ├── style.css
│   ├── downloader.js
│   └── service.js
├── server.js                   # Server lokal Node.js (.env & API backend)
└── README.md                   # Dokumentasi proyek
```

---

## Konfigurasi `.env` & Menjalankan Secara Lokal

Seluruh kunci dan endpoint API disimpan di file `.env` (lihat contoh di `.env.example`):

- `PORT` — Port server lokal (default `3000`)
- `DESMOS_API_KEY` — API key untuk Desmos Scientific Calculator
- `DEVELOPER_REVIEW_ENDPOINT` — Endpoint webhook / Google Apps Script untuk pengiriman ulasan
- `DEVELOPER_EMAIL` — Email fallback opsional jika endpoint ulasan tidak diisi

Jalankan server lokal (memerlukan Node.js v18+):

```bash
npm start
```

atau langsung:

```bash
node server.js
```

Lalu buka `http://localhost:3000/`.
