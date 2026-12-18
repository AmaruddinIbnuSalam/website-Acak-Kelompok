# AcakKelompok

Aplikasi web statis untuk membagi anggota kelompok secara acak, adil, dan cepat, lengkap dengan fitur **Roda Putar (Spin)**, penyeimbang gender, *drag-and-drop*, serta ekspor ke WhatsApp/teks, CSV, dan Cetak/PDF.

Dibangun menggunakan **HTML, CSS, dan Vanilla JavaScript** tanpa memerlukan proses *build* atau *backend*.

## Fitur yang Tersedia

### 1. Input & Manajemen Daftar Peserta
- **Input fleksibel:** Masukkan satu nama per baris atau pisahkan dengan tanda koma (`,`) maupun titik koma (`;`).
- **Impor file:** Impor daftar nama langsung dari file `.txt` atau `.csv`.
- **Contoh data instan:** Tersedia tombol **Isi contoh nama** (dan **Coba dengan 12 Nama Contoh** pada tampilan awal) untuk mencoba aplikasi secara langsung.
- **Deteksi nama duplikat:** Mendeteksi nama ganda secara otomatis (*case-insensitive*), menyediakan tombol **Hapus duplikat**, serta opsi untuk mengabaikan duplikat saat mengacak.
- **Penandaan Gender (`L` / `P`):**
  - Mendukung penulisan tag langsung di nama, misalnya `Andi Pratama (L)`, `Citra Lestari (P)`, `[L]`, `[P]`, `- L`, `| P`, serta kata seperti `cowo`/`pria`/`laki-laki`/`male` dan `cewe`/`wanita`/`perempuan`/`female`.
  - Anda juga dapat menandai atau mengubah gender lewat daftar tombol **L / P** di bawah kolom input saat mode penyeimbang gender aktif.

### 2. Mode Bagi Kelompok
- **Dua metode pembagian:**
  - **Jumlah Kelompok:** Menentukan langsung ingin dibagi menjadi berapa kelompok (`1–100`).
  - **Anggota / Kelompok:** Menentukan target jumlah anggota per kelompok, lalu jumlah kelompok dihitung otomatis.
  - Dilengkapi **estimasi pembagian real-time** sebelum mengacak.
- **Penamaan Kelompok:**
  - **Angka:** `Kelompok 1`, `Kelompok 2`, dst.
  - **Huruf:** `Kelompok A`, `Kelompok B`, dst.
  - **Nama Kustom:** Masukkan daftar nama kelompok sendiri dipisahkan koma (mis. `Tim Garuda, Tim Rajawali, ...`).
  - Nama setiap kelompok dan judul pembagian pada hasil juga dapat diklik dan diubah langsung.
- **Opsi Pengaturan:**
  - **Seimbangkan Gender (Cowo / Cewe):** Mendistribusikan peserta `L` dan `P` secara merata ke tiap kelompok menggunakan metode *round-robin* dari titik awal acak, lalu mengacak urutan anggota di dalam kelompok.
  - **Tunjuk Ketua Kelompok:** Menandai anggota urutan pertama di setiap kelompok dengan label **Ketua**.
  - **Abaikan Nama Duplikat:** Menyaring nama yang sama persis sebelum proses pengacakan.
- **Pengacakan adil:** Menggunakan `crypto.getRandomValues` (dengan fallback `Math.random`) dan pengacakan *Fisher-Yates*.
- **Edit & Ekspor Hasil:**
  - **Drag-and-Drop:** Seret nama anggota ke kartu kelompok lain untuk memindahkan posisi secara manual.
  - **Acak Ulang:** Mengacak ulang peserta dengan pengaturan saat ini.
  - **Salin Teks:** Menyalin hasil dalam format rapi (tebal `*...*`, daftar bernomor, tag `[L]`/`[P]`, dan label `(Ketua)`) yang siap ditempel ke WhatsApp atau chat.
  - **Unduh CSV:** Mengekspor hasil ke file `.csv` (UTF-8 BOM) berisi kolom `Kelompok`, `No`, `Nama Peserta`, `Gender` (jika ada), dan `Peran`.
  - **Cetak / PDF:** Membuka dialog cetak browser dengan tampilan bersih tanpa panel kontrol.

### 3. Mode Roda Putar (Spin)
- **Dua mode putaran:**
  - **Acak Nama:** Memilih nama satu per satu secara acak dan mencatatnya ke **Daftar Nama Terpilih** secara berurutan.
  - **Putar ke Kelompok:** Memilih peserta satu per satu untuk dimasukkan ke `2–20` kelompok tujuan secara bergilir, lengkap dengan indikator giliran kelompok berikutnya.
- **Pengaturan & Kontrol Roda:**
  - Putar melalui tombol **Putar Roda (Spin)**, tombol **SPIN** di tengah roda, atau **Putar Lagi** pada kartu pemenang.
  - **Keluarkan Setelah Terpilih:** Menghapus nama pemenang dari roda secara otomatis agar tidak terpilih ulang (atau keluarkan secara manual jika opsi dimatikan).
  - **Efek Suara Roda:** Efek bunyi klik saat berputar dan nada saat berhenti menggunakan Web Audio API (dapat dinyalakan/dimatikan).
  - **Acak Urutan Roda**, **Reset Roda**, **Salin Hasil**, dan **Hapus Hasil**.

### 4. Riwayat, Tema & Penyimpanan Otomatis
- **Riwayat Pengacakan:** Menyimpan hingga **15 hasil** pembagian kelompok terakhir dan dapat dimuat ulang kapan saja melalui menu **Riwayat** (mendukung tombol `Esc` untuk menutup modal).
- **Mode Terang & Gelap:** Tombol ganti tema (*Light / Dark Mode*) di pojok kanan atas.
- **Auto-Save (`localStorage`):** Daftar peserta, pengaturan pembagian, penandaan gender, riwayat, dan pilihan tema tersimpan otomatis di browser.

---

## Cara Pemakaian Singkat

### Membagi Kelompok
1. Pilih tab **Bagi Kelompok** di bagian atas.
2. Ketik, tempel (*paste*), atau impor (`.txt`/`.csv`) daftar nama pada kolom **1. Daftar Peserta** (atau klik **Isi contoh nama**).
3. Jika ingin menyeimbangkan gender, aktifkan **Seimbangkan Gender (Cowo / Cewe)** lalu tandai **L** / **P** pada masing-masing peserta (atau tulis `(L)` / `(P)` di belakang nama).
4. Pada **2. Pengaturan Pembagian**, pilih metode **Jumlah Kelompok** atau **Anggota / Kelompok**, atur angkanya, dan pilih gaya penamaan kelompok.
5. Klik **Acak Kelompok Sekarang**.
6. Sesuaikan anggota dengan *drag-and-drop* jika perlu, lalu bagikan hasilnya lewat **Salin Teks**, **Unduh CSV**, atau **Cetak / PDF**.

### Menggunakan Roda Putar (Spin)
1. Pilih tab **Roda Putar (Spin)** di bagian atas.
2. Pastikan daftar peserta sudah terisi pada kolom **1. Daftar Peserta**.
3. Pilih mode **Acak Nama** atau **Putar ke Kelompok** (atur jumlah kelompok tujuan bila memilih mode kelompok).
4. Atur opsi **Keluarkan Setelah Terpilih** dan **Efek Suara Roda** sesuai kebutuhan.
5. Tekan tombol **SPIN** di tengah roda atau **Putar Roda (Spin)** untuk memutar, lalu salin hasilnya lewat tombol **Salin Hasil**.

---

## Struktur Proyek

```text
├── index.html   # Struktur halaman & antarmuka pengguna
├── styles.css   # Gaya visual, tema terang/gelap, responsif & cetak
├── app.js       # Logika pengacakan, roda putar, ekspor, riwayat & localStorage
└── README.md    # Dokumentasi pemakaian dan fitur aplikasi
```

