# Dompay — Aplikasi Web Pembayaran Tagihan Multi-Layanan & Top-Up (UAS)

Aplikasi web frontend *client-side* (tanpa backend server nyata) untuk mensimulasikan pembayaran tagihan rutin masyarakat Indonesia, cicilan biaya kuliah/SPP per NIM, serta pengisian pulsa dan paket data. Proyek ini disusun dengan fokus **desktop-first polish** (NIM ganjil), tema **Smart Wallet** multi-aksen (hijau emerald & biru/cyan dengan dukungan *dark/light mode*), pengelolaan state menggunakan **Vanilla JavaScript + `localStorage`**, serta fitur cetak dan unduh struk.

> **Catatan Simulasi:** Seluruh saldo, tagihan, nomor Virtual Account, QRIS, kode teller, dan riwayat transaksi bersifat simulasi lokal di browser untuk keperluan akademik.

---

## Fitur Utama

- **Dashboard / Beranda:** Ringkasan saldo simulasi, KPI transaksi & pengeluaran, *quick access* kategori layanan, nomor tersimpan (favorit), aktivitas terakhir, serta modal Top-Up & Profil.
- **Bayar Tagihan Umum:** Mendukung kategori **Listrik (PLN)**, **PDAM**, **Internet**, dan **Seminar/Event** dengan validasi format, rincian pokok + denda + biaya admin, pemilihan metode pembayaran (VA, QRIS + *countdown* 5 menit, Teller/Kasir), dan penguncian status **Lunas** (`paidBillsMap`).
- **Biaya Kuliah / SPP (Fitur Unggulan):**
  - Input **NIM (12 digit)** untuk menampilkan daftar cicilan semester (6–8 item), *checkbox* multi-pilih, kalkulasi total otomatis, dan pemilihan metode pembayaran.
  - **Cek Kode / No. Tagihan Spesifik** dengan pemilih metode pembayaran dan **sinkronisasi dua arah** ke tabel cicilan NIM terkait (`itemId`).
- **Isi Pulsa & Paket Data:** *Grid* 6 provider Indonesia dengan *auto-detect prefix* `08xx`, pilihan nominal *preset* (tanpa input kustom), serta tab **Paket Data**.
- **Riwayat Transaksi & Statistik:** Pencarian, filter kategori & metode, grafik pengeluaran (**Chart.js**), serta fitur lihat ulang struk.
- **Struk Digital:** Cetak via `window.print()` (`css/print.css`) dan unduh PDF (**jsPDF**).
- **Validasi Saldo:** Pemblokiran pembayaran otomatis jika saldo tidak mencukupi, lengkap dengan *shortcut* Top-Up.

---

## Struktur Folder

```text
dompay/
├── index.html          # Kerangka utama (Semantic HTML5, ARIA, modal & area cetak)
├── README.md           # Dokumentasi proyek
├── css/
│   ├── styles.css      # Desain utama, CSS variables, Grid/Flexbox, dark/light mode
│   └── print.css       # Khusus styling @media print untuk cetak struk
└── js/
    ├── data.js         # Dataset dummy (PLN, PDAM, Internet, Seminar, SPP, Pulsa)
    ├── state.js        # Pengelolaan state & wrapper localStorage
    ├── utils.js        # Format Rupiah, validator regex, generator VA, toast, PDF
    └── app.js          # Logika SPA, DOM rendering, checkout, chart, validasi
```

---

## Cara Menjalankan

1. Unduh atau *clone* folder proyek `dompay` ke komputer lokal.
2. Jalankan menggunakan ekstensi **Live Server** (VS Code) atau server statis lokal agar aset dan *cache* bekerja konsisten.
3. Buka `index.html` di browser, lalu buka **DevTools (`F12`) → tab Console** untuk memastikan tidak ada error.

---

## Contoh Data Uji (Berdasarkan `js/data.js`)

### 1. Listrik (PLN) — *(8–12 digit angka)*

| ID Pelanggan | Nama | Periode | Pokok | Denda | Admin |
| :--- | :--- | :--- | :---: | :---: | :---: |
| `512340019988` | Raka Pratama | Desember 2026 | Rp245.000 | Rp0 | Rp2.500 |
| `512340028811` | Siti Rahmawati | Desember 2026 | Rp410.000 | Rp15.000 | Rp2.500 |
| `512340037744` | Budi Santoso | Desember 2026 | Rp185.000 | Rp0 | Rp2.500 |
| `512340046622` | Nadia Kusuma | Desember 2026 | Rp630.000 | Rp25.000 | Rp2.500 |
| `512340055599` | Dimas Anggara | Desember 2026 | Rp315.000 | Rp0 | Rp2.500 |

### 2. PDAM — *(8–12 digit angka)*

| ID Pelanggan | Nama | Pokok | Denda | Admin |
| :--- | :--- | :---: | :---: | :---: |
| `88011223344` | Hendra Wijaya | Rp118.000 | Rp0 | Rp2.500 |
| `88011224455` | Aulia Safitri | Rp164.000 | Rp10.000 | Rp2.500 |
| `88011225566` | Fajar Nugroho | Rp92.000 | Rp0 | Rp2.500 |

### 3. Internet & TV — *(8–12 digit angka)*

| ID Pelanggan | Nama / Paket | Pokok | Denda | Admin |
| :--- | :--- | :---: | :---: | :---: |
| `122400991100` | Raka Pratama (100 Mbps) | Rp385.000 | Rp0 | Rp2.500 |
| `122400992211` | Maya Putri (50 Mbps) | Rp299.000 | Rp0 | Rp2.500 |
| `122400993322` | Studio Kreatif Nusantara (300 Mbps) | Rp790.000 | Rp30.000 | Rp2.500 |

### 4. Seminar / Event — *(alfanumerik, 8–14 karakter)*

| Kode Referensi | Nama Event | Nominal | Admin |
| :--- | :--- | :---: | :---: |
| `SEM2026AI01` | Summit AI & Cloud | Rp150.000 | Rp0 |
| `EVT2026WEB09` | Workshop Frontend Modern | Rp85.000 | Rp0 |

### 5. Biaya Kuliah / SPP per NIM — *(12 digit angka)*

| NIM | Nama Mahasiswa | Program Studi | Jumlah Item |
| :--- | :--- | :--- | :---: |
| `202310001001` | Raka Pratama | Teknik Informatika • Semester 7 | 8 item cicilan |
| `202310001002` | Nadia Kusuma | Sistem Informasi • Semester 5 | 6 item cicilan |
| `202310001003` | Dimas Anggara | Teknik Komputer • Semester 3 | 7 item cicilan |

### 6. Kode Tagihan Spesifik SPP — *(terhubung ke item NIM)*

| Kode Tagihan | NIM Terkait | Item ID | Keterangan | Nominal |
| :--- | :---: | :---: | :--- | :---: |
| `986248962486438` | `202310001001` | `7` | Tagihan UTS | Rp300.000 |
| `986248962486999` | `202310001002` | `5` | Tagihan Lab Basis Data | Rp500.000 |

### 7. Pulsa & Paket Data — *(10–13 digit, diawali `08`)*

| Contoh Nomor HP | Provider (Auto-Detect) | Nominal Pulsa Preset |
| :--- | :--- | :--- |
| `081234567890` | Telkomsel | Rp10.000 / Rp25.000 / Rp50.000 / Rp100.000 / Rp200.000 |
| `081512345678` | Indosat Ooredoo | Rp10.000 / Rp25.000 / Rp50.000 / Rp100.000 / Rp200.000 |
| `081712345678` | XL Axiata | Rp10.000 / Rp25.000 / Rp50.000 / Rp100.000 / Rp200.000 |
| `083112345678` | Axis | Rp10.000 / Rp25.000 / Rp50.000 / Rp100.000 / Rp200.000 |
| `089612345678` | Tri (3) | Rp10.000 / Rp25.000 / Rp50.000 / Rp100.000 / Rp200.000 |
| `088112345678` | Smartfren | Rp10.000 / Rp25.000 / Rp50.000 / Rp100.000 / Rp200.000 |

---

## Teknologi & CDN

- **Core Frontend:** HTML5, CSS3 (Grid, Flexbox, Custom Properties, `@media print`), Vanilla JavaScript (ES6+)
- **Library CDN:** Font Awesome (ikon), `qrcode.js` (simulasi QRIS), `jsPDF` (unduh PDF struk), Chart.js (statistik pengeluaran)

---

## Video Tutorial (YouTube — Maks. 5 Menit)

- **Link Video:** *[Isi URL YouTube setelah video diunggah]*