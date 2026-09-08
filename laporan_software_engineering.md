# LAPORAN REKAYASA PERANGKAT LUNAK (SOFTWARE ENGINEERING REPORT)
## SISTEM MANAJEMEN BISNIS & E-COMMERCE: SPARKLING CLEANERS MALANG (PRODUCTION EDITION)

---

## 1. PENDAHULUAN & DETAIL PROYEK
### 1.1 Informasi Umum Proyek
* **Nama Aplikasi:** Sparkling Cleaners Malang (v6.2 Production Edition)
* **Deskripsi:** Jasa perawatan spesialis sepatu, tas, dan helm premium berbasis di Wagir, Kabupaten Malang. Sistem ini mengintegrasikan Landing Page publik, sistem pemesanan e-commerce mandiri (self-checkout) dengan penentuan tarif ongkos kirim berbasis jarak GPS ril, pelacakan pesanan real-time bagi pelanggan, serta dashboard internal multi-role (Admin Kasir & Owner) untuk pengelolaan inventory, data keuangan, CMS Web Builder, moderasi ulasan, dan approval restok.
* **Paradigma Desain UI:** *Aesthetic Frost* (menggabungkan Glassmorphic Blur tinggi `backdrop-filter: 25px`, border kaca halus, dan tekstur kertas biru eksklusif *Crumpled Blue Texture*).
* **Tim Kontributor & Pembagian Peran:**
  1. **Yosia Gracetheo Boimau (Theology26):** *Project Leader & Backend Integrator* (Pengembangan server Node/Express, pooling database MySQL, API Routing, dan integrasi Landing Page).
  2. **Valentino Irving Christopher Darmojuwono (Xazorken):** *Dashboard Analyst & UI Designer* (Perancangan visual Owner Dashboard, visualisasi grafik interaktif Chart.js, dan optimasi Dark Mode).
  3. **Steven Christopher Martin (stevenchristm):** *Feature Engineer* (Pengembangan fitur manajemen kategori dinamis dan perbaikan alur binding data relasional).
  4. **Christian Anthony Sucipto (ChristianAnthonySucipto):** *Catalog & Pricing Specialist* (Perancangan katalog harga interaktif dan penyesuaian estetika tata letak halaman utama).

### 1.2 Stack Arsitektur Teknologi
Sistem ini menggunakan arsitektur **Clean MVC client-server** berbasis Vanilla JS tanpa framework sisi klien demi performa Lighthouse yang optimal (skor >90) dan pemeliharaan jangka panjang:
* **Frontend:** HTML5 (Semantik & SEO-Friendly), CSS3 (Aesthetic Frost UI System & Skeleton Loaders), Vanilla Javascript (DOM Manipulation & State Management).
* **Backend:** Node.js v16+ & Express.js (REST API, Multer upload engine, Crypto JWT-like session token).
* **Database:** MySQL Relasional dengan skema ter-normalisasi lengkap dengan indexing pada primary key, serta kolom bertipe TEXT untuk penyimpanan blob JSON (konfigurasi sistem dinamis).
* **Koneksi Database:** MySQL Connection Pooling (`mysql2/promise` pool dengan batas limit 15 koneksi paralel) untuk menekan overhead pembukaan koneksi baru di tiap API request.

---

## 2. PRODUCT REQUIREMENT DOCUMENT (PRD)

### 2.1 Background & Problem Statement
Bisnis laundry sepatu, helm, dan tas skala UMKM di Indonesia umumnya masih mengandalkan pencatatan manual berbasis kertas atau pesan WhatsApp yang tidak terstruktur. Hal ini menimbulkan beberapa masalah krusial:
1. **Ketidakakuratan Penentuan Tarif Antar-Jemput (Ongkir):** Penentuan biaya pengantaran sering kali didasarkan pada tebakan kasir, yang merugikan salah satu pihak (pemilik bisnis atau pelanggan).
2. **Keterbatasan Pelacakan Status Pembersihan:** Pelanggan sering kali harus melakukan spam chat WhatsApp ke admin hanya untuk menanyakan status pengerjaan barang mereka.
3. **Pengelolaan Stok Bahan Baku yang Buruk:** Penggunaan sabun (*upper cleaner*, *leather solvent*, parfum) tidak terpantau secara real-time, sehingga sering kali kehabisan stok di tengah pengerjaan treatment.
4. **Pemisahan Peran Kerja:** UMKM membutuhkan pembagian peran kerja yang jelas antara Admin Kasir (operasional harian) dan Owner (analisis finansial, perubahan konfigurasi web, dan persetujuan pengeluaran modal).

### 2.2 Product Goals & Objectives
* Membangun sistem satu pintu yang memfasilitasi pelanggan untuk memesan, menghitung ongkir secara presisi berdasarkan posisi GPS mereka, dan melacak barang secara real-time.
* Menyediakan dasbor manajemen operasional terintegrasi untuk kasir dan pemilik bisnis dengan pembagian otorisasi yang ketat.
* Mengotomatiskan pengurangan stok bahan baku berdasarkan pesanan layanan yang diproses guna mencegah kehabisan stok tak terduga.

### 2.3 User Personas & Target Audience
1. **Pelanggan Umum (Customers):** Masyarakat Malang Raya pemilik sepatu/tas/helm premium yang sibuk dan membutuhkan jasa antar-jemput presisi dengan kejelasan tarif dan status barang.
2. **Admin Kasir (Staff):** Staf operasional Sparkling Cleaners yang bertugas mendaftarkan pesanan masuk, memperbarui siklus status pengerjaan, mengelola stok, dan mengajukan permintaan restok barang ke gudang.
3. **Owner (Pemilik Toko):** Pemilik bisnis yang memantau profitabilitas finansial (grafik laba-rugi), mengubah harga katalog, mengedit konfigurasi web (CMS), dan memberikan otorisasi/moderasi terhadap pengeluaran keuangan (approval restok).

### 2.4 Product Features Matrix (Functional Requirements)

| ID Fitur | Nama Fitur | Deskripsi | Aktor Terkait |
|---|---|---|---|
| **F-01** | **Item Grouping Catalog** | Katalog layanan dinamis yang dikelompokkan berdasarkan kategori (Sepatu, Tas, Helm) dengan visualisasi detail slide gambar berasio 1:1. | Pelanggan, Owner |
| **F-02** | **Shopping Cart & Checkout** | Sistem keranjang belanja fleksibel (satu/banyak item) lengkap dengan add-ons (layanan tambahan opsional) dan pengisian detail pickup. | Pelanggan |
| **F-03** | **GPS Distance Cost Engine** | Perhitungan jarak dari koordinat pelanggan ke Workshop Wagir menggunakan API Geolocation HTML5 & rumus Haversine untuk biaya ongkir otomatis. | Pelanggan, Kasir |
| **F-04** | **Real-Time Stepper Tracking** | Pelacakan status barang pelanggan melalui 9 siklus SOP yang dapat dipantau menggunakan kode order unik pelanggan. | Pelanggan |
| **F-05** | **Automatic Inventory Sync** | Sinkronisasi stok bahan otomatis di mana stok berkurang jika status pesanan masuk ke tahap pengerjaan treatment. | Kasir, Owner |
| **F-06** | **Restock Moderation System** | Admin kasir mengajukan permohonan pengisian bahan baku, Owner menyetujui di dasbor, sistem otomatis menambahkan stok bahan. | Kasir, Owner |
| **F-07** | **Financial Analytics Engine** | Dasbor analitik keuangan interaktif yang menyajikan visualisasi grafik pendapatan bersih 7 hari terakhir menggunakan pustaka Chart.js. | Owner |
| **F-08** | **Live Config CMS Builder** | Fitur pengubah konten website secara langsung (judul banner, nomor WhatsApp, motto, sosial media) tanpa perlu mengubah kode sumber. | Owner |
| **F-09** | **Save Invoice as PNG Image** | Ekspor bukti nota transaksi (invoice digital) secara instan langsung menjadi berkas gambar PNG beresolusi tinggi menggunakan `html2canvas`. | Kasir, Owner |
| **F-10** | **Testimonial Moderation** | Sistem input ulasan pelanggan beserta rating dan bukti foto, yang harus disetujui terlebih dahulu oleh Owner sebelum dipublikasikan. | Pelanggan, Owner |

### 2.5 Non-Functional Requirements (NFR)
* **Kinerja (Performance):** Pengompresan otomatis berkas gambar unggahan ke format WebP di sisi klien (client-side Canvas WebP compression) sebelum diunggah ke backend untuk menghemat bandwidth dan penyimpanan server.
* **Keamanan (Security):** Autentikasi berbasis kustom token HMAC SHA-256 yang aman, penyimpanan kata sandi terenkripsi hash SHA-256 di database, serta proteksi API endpoints berdasarkan role pengguna (Middleware `validateOwner` & `validateAdminOrOwner`).
* **SEO & Aksesibilitas (SEO & Accessibility):** Penggunaan tag heading semantik, atribut `alt` gambar deskriptif, teknik lazy-loading pada aset non-utama, dan preconnect hint CDN untuk meraih skor Lighthouse tinggi.
* **Skalabilitas & Responsif:** Tata letak CSS Grid & Flexbox adaptif untuk perangkat mobile-first (desain sidebar mengecil secara dinamis menjadi bottom-bar di perangkat mobile).

### 2.6 Diagram ERD Konseptual (11 Entitas)

Diagram Entity-Relationship (ERD) berikut merepresentasikan seluruh entitas, atribut, primary key, foreign key, serta relasi antar-entitas yang telah diidentifikasi dalam pemodelan konseptual Sistem Informasi Operasional Sparkling Cleaners. ERD ini menjadi dasar bagi transformasi ke skema relasional pada Bab 4.

**Gambar 2.1 ERD Konseptual – Sistem Informasi Operasional Sparkling Cleaners (11 Entitas)**

![ERD Konseptual – Sistem Informasi Operasional Sparkling Cleaners](diagrams/erd_konseptual.png)

```mermaid
erDiagram
    pelanggan ||--o{ pesanan : "melakukan"
    pengguna ||--o{ pesanan : "memproses"
    pesanan ||--|{ detail_pesanan : "memiliki"
    layanan ||--o{ detail_pesanan : "dipilih_pada"
    master_stok ||--o{ riwayat_pakai_stok : "mencatat_pemakaian"
    pesanan ||--o{ riwayat_pakai_stok : "memicu_pengurangan"
    master_stok ||--o{ request_restok : "diajukan_restok"
    pengguna ||--o{ request_restok : "mengelola_restok"
    pelanggan ||--o{ testimoni : "memberikan"
    pengguna ||--o{ galeri_instagram : "mengelola_galeri"
    pengguna ||--o{ konfigurasi_web : "mengatur_konfigurasi"

    pengguna {
        int id_pengguna PK "AUTO_INCREMENT"
        varchar(50) username "UNIQUE"
        varchar(100) email "UNIQUE"
        varchar(64) kata_sandi
        varchar(100) nama_lengkap
        varchar(20) peran "admin / owner"
        timestamp dibuat_pada
    }

    pelanggan {
        int id_pelanggan PK "AUTO_INCREMENT"
        varchar(100) nama_pelanggan
        varchar(20) nomor_whatsapp
        text alamat
        decimal koordinat_lat
        decimal koordinat_lon
        timestamp dibuat_pada
    }

    pesanan {
        varchar(50) id_pesanan PK
        int id_pelanggan FK
        int id_pengguna FK
        decimal total_harga
        int status_proses "1-9 SOP"
        tinyint status_pembayaran "0/1"
        varchar(50) estimasi_selesai
        timestamp tanggal_dibuat
        varchar(50) tipe_item
        int jumlah
        varchar(20) express
        varchar(20) pengiriman
        text alamat
        varchar(20) jarak
        decimal ongkir
        decimal harga_dasar
        decimal harga_express
        text foto_barang
        text maps_link
        text catatan
    }

    detail_pesanan {
        int id_detail PK "AUTO_INCREMENT"
        varchar(50) id_pesanan FK
        varchar(30) id_layanan FK
        varchar(100) nama_item
        varchar(50) tipe_treatment
        decimal harga
        int jumlah
        decimal subtotal
    }

    layanan {
        varchar(30) id_layanan PK
        varchar(100) nama_layanan
        varchar(50) kategori
        varchar(50) tipe_treatment
        decimal harga
        varchar(30) estimasi_waktu
        text deskripsi
        text foto_utama
    }

    master_stok {
        varchar(30) id_stok PK
        varchar(100) nama_bahan
        varchar(50) kategori
        varchar(20) satuan
        decimal harga
        decimal stok
        decimal stok_minimum
        timestamp dibuat_pada
    }

    riwayat_pakai_stok {
        int id_pemakaian PK "AUTO_INCREMENT"
        varchar(30) id_stok FK
        varchar(50) id_pesanan FK
        decimal jumlah_pakai
        timestamp tanggal_pakai
    }

    request_restok {
        varchar(50) id_request PK
        varchar(30) id_stok FK
        int id_pengguna FK
        decimal jumlah
        text catatan
        varchar(20) status "tertunda / disetujui / ditolak"
        timestamp tanggal
    }

    testimoni {
        int id_testimoni PK "AUTO_INCREMENT"
        int id_pelanggan FK
        varchar(100) nama_pelanggan
        int skor_rating
        text teks_ulasan
        varchar(20) status_moderasi "tertunda / disetujui"
        text foto_bukti
        timestamp tanggal_dibuat
    }

    galeri_instagram {
        int id_instagram PK "AUTO_INCREMENT"
        int id_pengguna FK
        text url_media
        text caption
        int urutan
        timestamp tanggal_sinkron
    }

    konfigurasi_web {
        varchar(50) nama_kunci PK
        int id_pengguna FK
        text teks_nilai
    }
```

*ERD Konseptual di atas menampilkan 11 entitas yang dijabarkan pada Bab 2.1 hingga 2.3: Pengguna, Pelanggan, Pesanan, Detail_Pesanan, Layanan, Master_Stok, Riwayat_Pakai_Stok, Request_Restok, Testimoni, Galeri_Instagram, dan Konfigurasi_Web, lengkap dengan relasi dan kardinalitas sesuai narasi laporan.*

---

## 3. USE CASE DIAGRAM & DESKRIPSI

Sistem Sparkling Cleaners Malang melibatkan tiga aktor utama: **Pelanggan (Customer)**, **Admin Kasir**, dan **Owner**.

### 3.1 Use Case Diagram (Mermaid)

```mermaid
usecaseDiagram
    actor Pelanggan as "Pelanggan / Guest"
    actor Admin as "Admin Kasir"
    actor Owner as "Owner (Pemilik)"

    Pelanggan --> (Melihat Katalog & Layanan)
    Pelanggan --> (Checkout & Kalkulasi Jarak GPS)
    Pelanggan --> (Melacak Status Pesanan / Tracking)
    Pelanggan --> (Memberikan Testimoni & Upload Bukti)

    Admin --> (Mengelola Pemesanan Baru & Manual)
    Admin --> (Memperbarui Status Siklus Treatment)
    Admin --> (Melihat Stok & Mengajukan Request Restok)

    Owner --> (Melihat Dasbor Keuangan & Chart Pendapatan)
    Owner --> (Melakukan Moderasi & Approval Restok)
    Owner --> (Mengelola Katalog Layanan & Kategori)
    Owner --> (Moderasi Testimoni & Ulasan)
    Owner --> (Mengedit Konfigurasi Web CMS)
    Owner --> (Mengelola Akun Pengguna / User Roles)
    
    (Mengelola Pemesanan Baru & Manual) .> (Checkout & Kalkulasi Jarak GPS) : <<includes>>
```

### 3.2 Deskripsi Alur Use Case Utama
1. **Checkout & Kalkulasi Jarak GPS (Pelanggan):**
   * *Pre-condition:* Pelanggan memiliki item di keranjang belanja.
   * *Flow:* Pelanggan masuk ke form checkout -> memilih antar-jemput -> menekan tombol "Posisi GPS Saya" -> Browser meminta izin akses lokasi -> Sistem membaca koordinat -> Rumus Haversine menghitung jarak ke Workshop Wagir -> Ongkir otomatis terkalkulasi -> Pelanggan mengirimkan order -> Data tersimpan di DB -> Pelanggan diarahkan ke WhatsApp untuk mengirimkan rangkuman format teks pesanan yang rapi.
2. **Update Status Order & Siklus SOP (Admin):**
   * *Flow:* Admin masuk ke dasbor pesanan -> Mengubah status tahapan (dari Diterima, Antrian, Treatment, Pengeringan, Detailing, Packaging, Menunggu Pembayaran, Pengantaran, hingga Selesai) -> Perubahan langsung tersinkronisasi. Di status "Menunggu Pembayaran", sistem memicu pembuatan nota transaksional otomatis yang siap dikirim via WhatsApp. Di status "Selesai", status keuangan order langsung ditandai lunas otomatis di database.
3. **Sistem Moderasi Restok (Admin & Owner):**
   * *Flow:* Admin mendeteksi stok bahan (misal Sabun Upper) menipis -> Admin mengajukan request restok dengan kuantitas tertentu dan catatan tambahan -> Request berstatus 'tertunda' -> Owner masuk ke dasbor restok -> Menekan tombol "Approve" (Setujui) -> Status request berubah menjadi 'disetujui' -> Sisi backend memicu fungsi penambahan stok secara otomatis pada data inventory.

---

## 4. ENTITY RELATIONSHIP DIAGRAM (ERD)

Database MySQL Sparkling Cleaners Malang dirancang dengan pendekatan relasional murni untuk entitas master operasional bisnis, dikombinasikan dengan penyimpanan berbasis Key-Value (JSON document serialization) pada tabel konfigurasi sistem untuk fleksibilitas pengaturan data yang dinamis.

### 4.1 ERD Diagram (Mermaid)

```mermaid
erDiagram
    konfigurasi_sistem {
        VARCHAR(50) nama_kunci PK
        TEXT teks_nilai
    }
    kategori_layanan {
        INT id PK "AUTO_INCREMENT"
        VARCHAR(100) nama_kategori
        TEXT foto_kategori
        INT urutan
        TINYINT aktif
        TIMESTAMP dibuat_pada
    }
    layanan {
        VARCHAR(30) id PK
        VARCHAR(100) nama_layanan
        VARCHAR(50) kategori
        VARCHAR(50) tipe_treatment
        DECIMAL(10_2) harga
        VARCHAR(30) estimasi_waktu
        TEXT deskripsi
        TEXT foto_utama
        TEXT foto_tambahan
        INT id_kategori FK
    }
    additional_service {
        INT id PK "AUTO_INCREMENT"
        VARCHAR(100) nama
        DECIMAL(10_2) harga
        TEXT deskripsi
        TINYINT aktif
    }
    layanan_additional {
        VARCHAR(30) id_layanan PK,FK
        INT id_additional PK,FK
    }
    tabel_repaint_warna {
        INT id PK "AUTO_INCREMENT"
        VARCHAR(20) kode_warna
        VARCHAR(50) nama_warna
        VARCHAR(10) hex_warna_fallback
        VARCHAR(20) tipe_treatment
    }
    pesanan {
        VARCHAR(50) id PK
        VARCHAR(100) nama_pelanggan
        VARCHAR(20) nomor_whatsapp
        DECIMAL(10_2) total_harga
        INT status_proses "1-9 SOP"
        TINYINT status_pembayaran "0/1"
        VARCHAR(50) estimasi_selesai
        TEXT rincian_item "JSON Array of Cart Items"
        TIMESTAMP tanggal_dibuat
        VARCHAR(50) tipe_item
        INT jumlah
        VARCHAR(50) treatment
        TEXT layanan_pilihan
        VARCHAR(20) express
        VARCHAR(20) pengiriman
        alamat TEXT
        jarak VARCHAR(20)
        jadwal VARCHAR(50)
        catatan TEXT
        DECIMAL(15_2) harga_dasar
        DECIMAL(15_2) harga_express
        DECIMAL(15_2) ongkir
        TEXT foto_barang
        TEXT maps_link
    }
    testimoni {
        INT id PK "AUTO_INCREMENT"
        VARCHAR(100) nama_pelanggan
        INT skor_rating
        TEXT teks_ulasan
        VARCHAR(20) status_moderasi "tertunda/disetujui"
        TIMESTAMP tanggal_dibuat
        TEXT foto_bukti
    }

    kategori_layanan ||--o{ layanan : "memiliki"
    layanan ||--o{ layanan_additional : "memiliki"
    additional_service ||--o{ layanan_additional : "dimiliki"
```

### 4.2 Penjelasan Desain Tabel & Relasi
* **Relasi Kategori ke Layanan (`kategori_layanan` → `layanan`):** Relasi One-to-Many (`1:N`) berbasis kunci tamu `id_kategori`. Memungkinkan pengelompokkan menu tingkat 1 (misal kategori Sepatu) ke sub-treatment detail tingkat 2 (seperti *Shoes Deep Clean (Small)*, *Medium*, *Large*).
* **Relasi Banyak ke Banyak (`layanan` ↔ `additional_service` via `layanan_additional`):** Relasi Many-to-Many (`N:M`) yang dijembatani oleh tabel persimpangan `layanan_additional` guna memetakan layanan tambahan apa saja yang sah dan kompatibel dipasangkan untuk layanan tertentu (seperti add-on *Soles Repaint* khusus untuk layanan *Shoes Treatment* saja).
* **Tabel Konfigurasi Sistem (`konfigurasi_sistem`):** Berfungsi sebagai tempat penyimpanan CMS dinamis dan data non-relasional yang diserialisasi sebagai teks JSON, seperti:
  * `data_stok_bahan`: Menyimpan JSON array dari inventory suku cadang/bahan kimia cuci.
  * `riwayat_restok_gudang`: Menyimpan JSON log logistik pengajuan dan persetujuan pengadaan stok barang.
  * `instagram_gallery_images` & `hero_slideshow_images`: Menyimpan URL gambar yang dikonfigurasi dinamis oleh Owner.

---

## 5. SEQUENCE DIAGRAM (ALUR DIAGRAM URUTAN)

### 5.1 Alur Transaksi & Kalkulasi Ongkir GPS
Diagram berikut menggambarkan urutan interaksi ketika pelanggan menekan tombol checkout, menghitung ongkir via GPS, dan membuat pesanan.

```mermaid
sequenceDiagram
    autonumber
    actor Pelanggan as Pelanggan (Browser)
    participant DBJS as Frontend Wrapper (db.js)
    participant Server as Backend API (server.js)
    participant Nominatim as OpenStreetMap (Nominatim API)
    database DB as MySQL Database

    Pelanggan->>Pelanggan: Tekan "Ambil Posisi GPS Saya"
    Pelanggan->>Pelanggan: Browser Geolocation membaca Lat & Lon
    Pelanggan->>Pelanggan: Hitung jarak ke toko (-8.0261, 112.5855) dengan rumus Haversine
    Pelanggan->>Pelanggan: Update UI Ongkir (Gratis jika <= 10 KM, selebihnya Rp 2.000/KM)
    Pelanggan->>Pelanggan: Isi Nama & WA, lalu tekan "Kirim Pesanan"
    Pelanggan->>DBJS: addOrder(orderData)
    DBJS->>Server: POST /api/pesanan (JSON Payload + Token Auth)
    Server->>DB: INSERT INTO pesanan (data order...)
    DB-->>Server: Sukses Insert (Status OK)
    Server-->>DBJS: JSON Response { success: true }
    DBJS-->>Pelanggan: Tampilkan pesan sukses pemesanan
    Pelanggan->>Pelanggan: Redirect ke URL wa.me dengan format teks pesanan & koordinat link Maps
```

### 5.2 Alur Restok Gudang & Moderasi Approval
Diagram ini menggambarkan siklus pengajuan restok oleh Admin Kasir yang dimoderasi langsung oleh Owner.

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Admin Kasir (Dasbor)
    actor Owner as Owner (Dasbor)
    participant DBJS as Frontend (db.js)
    participant Server as Backend (server.js)
    database DB as MySQL Database

    Admin->>DBJS: addRestockRequest(itemId, qty, notes, 'admin')
    DBJS->>Server: POST /api/restock
    Server->>DB: Ambil 'riwayat_restok_gudang' dari konfigurasi_sistem
    DB-->>Server: Kembalikan JSON Array
    Server->>Server: Append data request baru (status: 'tertunda')
    Server->>DB: UPDATE konfigurasi_sistem SET teks_nilai = JSON_ARRAY
    DB-->>Server: OK
    Server-->>DBJS: { success: true }
    DBJS-->>Admin: Request sukses masuk antrean dashboard

    Note over Owner: Beberapa saat kemudian...
    Owner->>DBJS: updateRestockStatus(requestId, 'disetujui')
    DBJS->>Server: PUT /api/restock/:id
    Server->>DB: Baca 'riwayat_restok_gudang' & 'data_stok_bahan'
    DB-->>Server: JSON Array Stok & Riwayat Restok
    Server->>Server: Ubah status request menjadi 'disetujui'
    Server->>Server: Tambah kuantitas 'stock' di tabel data_stok_bahan sesuai itemId
    Server->>DB: UPDATE konfigurasi_sistem (untuk stok & riwayat)
    DB-->>Server: OK
    Server-->>DBJS: { success: true }
    DBJS-->>Owner: Dasbor terupdate secara real-time dengan grafik stok terbaru
```

---

## 6. PENJELASAN FUNGSI TIAP FILE / MODUL KODE

Berikut adalah pemetaan logika kode yang tertanam dalam file sumber utama proyek:

### 6.1 Backend Core (`server/server.js`)
* **`hashPassword(password)` (Line 23):** Fungsi kriptografi satu arah yang mengenkripsi kata sandi mentah menggunakan algoritma **SHA-256** menjadi representasi hex 64-karakter untuk keamanan data credential pengguna.
* **`generateToken(username, role)` & `verifyToken(token)` (Line 28 & 47):** Mesin otentikasi token HMAC-SHA-256 kustom. Membuat dan memvalidasi string token terenkripsi yang berisi klaim user dan batas waktu kedaluwarsa (24 jam) untuk melindungi endpoint tertutup.
* **`serveDynamicHtml(fileName)` (Line 88):** Middleware untuk membaca secara asinkron file HTML statis (`index.html`) dan mengganti tag judul meta, meta deskripsi, dan Open Graph (OG) secara dinamis menggunakan data terbaru dari database MySQL sebelum menyajikannya ke mesin pencari/klien untuk optimasi SEO.
* **`/api/upload` (Line 178):** Route untuk memproses unggahan file gambar dari client menggunakan middleware `multer`. Melakukan sanitasi penamaan file, pembatasan ukuran berkas (maks 10MB), serta filter ekstensi file gambar yang diizinkan.
* **`/api/simpan-nota` (Line 190):** Menerima unggahan file gambar berbasis base64 yang dihasilkan oleh library `html2canvas` dari browser. Mengubahnya menjadi file biner fisik `.png` di direktori server `/uploads/` dan mengembalikan URL publik nota tersebut.
* **API Geocode Proxy `/api/geocode` (Line 1726):** Bertindak sebagai gateway proxy untuk melayani pencarian koordinat latitude dan longitude dari input teks alamat pelanggan dengan melakukan query ke Nominatim OpenStreetMap menggunakan 8 lapis strategi pencarian asinkron.

### 6.2 Database API Wrapper (`js/db.js`)
* **`DB.call(endpoint, method, data)` (Line 22):** Modul fetch global yang otomatis menginjeksikan JWT Bearer token ke header otentikasi, mendeteksi kedaluwarsa sesi (jika status respons server `401 Unauthorized`), melakukan pembersihan header usang, dan menyediakan fallback jika koneksi internet terputus.
* **`DB.getRingkasan()` (Line 63):** Melakukan agregasi data KPI toko, mengembalikan metrik laba-rugi, persentase rasio penyelesaian, rasio logistik antar-jemput, dan status rata-rata stok inventaris.
* **`DB.formatCurrency(num)` & `DB.formatDate(isoString)` (Line 279 & 280):** Fungsi utilitas pemformatan angka lokal Indonesia (`Intl.NumberFormat`) menjadi standar rupiah (`IDR`) serta parsing penulisan tanggal berstandar nasional.
* **`DB.sanitize(str)` (Line 285):** Pencegah celah kerentanan keamanan **Cross-Site Scripting (XSS)** dengan melakukan pembersihan (escaping) karakter HTML berbahaya dari input bebas pengguna sebelum dicetak ke DOM.

### 6.3 Halaman Transaksi Klien (`js/layanan.js`)
* **`renderKategoriGrid()` & `openKategori()` (Line 48 & 87):** Alur katalog bertingkat (multi-level catalog). Menampilkan grid kategori (L1) yang ketika diklik akan memicu efek skeleton loader sebelum menampilkan daftar detail treatment (L2) yang sesuai.
* **`addLayananToCart(serviceId)` (Line 323):** Mesin pemroses keranjang belanja. Menggabungkan ID layanan dasar dengan pengidentifikasi unik modifikasi opsi opsional tambahan (add-ons) agar item dapat diakumulasikan kuantitasnya secara tepat di keranjang.
* **`hitungHaversine(lat1, lon1, lat2, lon2)` (Line 759):** Menghitung jarak lurus geografis antara dua titik koordinat bumi (Workshop Wagir vs Pelanggan) dengan presisi matematis dan dikalikan faktor deviasi jalan darat (1.3).
* **`hitungJarakGPS()` (Line 811):** Mengakses API Geolocation bawaan browser HTML5 untuk mendeteksi koordinat presisi perangkat pelanggan dengan tingkat akurasi tinggi (*high accuracy*).
* **`hitungJarakDariAlamat()` (Line 869):** Menghubungkan kolom isian teks alamat manual dengan endpoint Geocode Proxy backend untuk mencari koordinat geografis jika pelanggan tidak mengaktifkan GPS.

### 6.4 Halaman Dashboard Internal (`js/dashboard.js`)
* **`window.optimizeImageToWebP(file)`:** Fungsi utilitas penunjang performa web yang memuat file gambar mentah (JPEG/PNG/HEIC) ke objek Canvas HTML5, meredam dimensi maksimal lebar ke 1600px, dan mengekspornya menjadi format **WebP kompresi 87%** sebelum diunggah ke server backend.
* **`renderRingkasanKinerja()`:** Memetakan data metrik KPI dari server ke visualisasi kartu ringkasan keuangan dan memicu pembuatan grafik tren pendapatan 7 hari terakhir secara responsif menggunakan objek Chart.js.
* **`unduhNotaPNG(orderId)`:** Mengubah elemen DOM div desain nota belanja menjadi representasi visual bitmap gambar PNG menggunakan pustaka `html2canvas` dan memicu unduhan otomatis ke memori lokal kasir.
* **`updateFulfillmentInDashboard(status)`:** Mengotomatiskan pengurangan stok bahan baku terpakai di gudang pada saat kasir memindahkan status pesanan pelanggan dari status "Antrian" ke status "Treatment".

---

## 7. FUNGSI UNGGULAN: KALKULASI JARAK GPS & ONGKIR OTOMATIS DENGAN HAVERSINE

Fungsi unggulan di proyek **Sparkling Cleaners Malang** adalah sistem **Kalkulasi Jarak GPS dengan Rumus Haversine & Geocoding Proxy Otomatis**.

### 7.1 Konsep Matematis Rumus Haversine
Rumus Haversine digunakan dalam navigasi untuk menghitung jarak lingkaran besar (great-circle distance) antara dua titik di permukaan bola bumi berdasarkan koordinat garis lintang (latitude) dan garis bujur (longitude). 

Formula matematisnya dinyatakan sebagai:

$$d = 2R \cdot \arcsin\left(\sqrt{\sin^2\left(\frac{\Delta \phi}{2}\right) + \cos(\phi_1) \cdot \cos(\phi_2) \cdot \sin^2\left(\frac{\Delta \lambda}{2}\right)}\right)$$

Dimana:
*   $d$ = Jarak antara dua koordinat (dalam kilometer).
*   $R$ = Radius bumi rata-rata ($6371\text{ km}$).
*   $\phi_1, \phi_2$ = Latitude titik pertama dan kedua (dalam radian).
*   $\Delta \phi$ = Selisih latitude ($\phi_2 - \phi_1$).
*   $\Delta \lambda$ = Selisih longitude ($\lambda_2 - \lambda_1$).

Pada implementasi Sparkling Cleaners Malang, jarak lurus ini dikalikan dengan konstanta **`1.3`** (faktor jalan) untuk mengompensasi rute darat berbelok yang ada di area Malang Raya sehingga estimasi jarak mendekati kenyataan rute Google Maps.

### 7.2 Mengapa Ini Menjadi Fungsi Unggulan?
1. **Otomatisasi Penuh:** Menghilangkan subjektivitas penentuan ongkir oleh kasir.
2. **Fleksibilitas Dua Arah:** Klien dapat menggunakan koordinat GPS instan secara akurat (melalui sensor ponsel mereka) ATAU mengetikkan alamat rumah secara manual yang kemudian akan dicarikan koordinatnya oleh API Geocoding.
3. **Bypass CORS & Kebijakan Privasi:** Geocoding memanfaatkan backend proxy server untuk menembus keterbatasan akses langsung domain pihak ketiga dari sisi client browser dan menyamarkan pencarian dengan 8 strategi regex.

### 7.3 Kode Implementasi Lengkap

#### A. Frontend (Kalkulasi Jarak & Integrasi GPS - `js/layanan.js`)
```javascript
// Koordinat Workshop Sparkling Cleaners (Wagir, Malang)
const SHOP_LAT = -8.0261;
const SHOP_LON = 112.5855;

// Fungsi Algoritma Haversine
function hitungHaversine(lat1, lon1, lat2, lon2) {
  const R = 6371; // Radius bumi dalam kilometer
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI/180) * Math.cos(lat2 * Math.PI/180) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
            
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  
  // Mengalikan dengan faktor deviasi jalan 1.3 untuk estimasi rute darat
  return Math.ceil(R * c * 1.3); 
}

// Fungsi Pemicu GPS Otomatis HTML5
window.hitungJarakGPS = function() {
  const btn = document.getElementById('btnGpsAuto');
  const statusEl = document.getElementById('jarakStatusMsg');

  if (!navigator.geolocation) {
    if (statusEl) {
      statusEl.innerText = 'GPS tidak didukung oleh browser Anda.';
      statusEl.style.color = '#e74c3c';
    }
    return;
  }

  btn.disabled = true;
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Mengambil lokasi...';
  statusEl.innerText = 'Meminta izin akses GPS...';

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const customerLat = pos.coords.latitude;
      const customerLon = pos.coords.longitude;
      
      // Kalkulasi jarak menggunakan rumus Haversine
      const km = hitungHaversine(customerLat, customerLon, SHOP_LAT, SHOP_LON);

      // Terapkan jarak ke UI dan form checkout
      terapkanJarak(km, '📍 GPS Otomatis', customerLat, customerLon);

      btn.disabled = false;
      btn.innerHTML = '<i class="fa-solid fa-location-crosshairs"></i> Posisi GPS Saya';
    },
    (err) => {
      statusEl.innerText = 'Gagal mengambil GPS. Pastikan izin lokasi aktif.';
      statusEl.style.color = '#e74c3c';
      btn.disabled = false;
      btn.innerHTML = '<i class="fa-solid fa-location-crosshairs"></i> Posisi GPS Saya';
    },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
  );
};
```

#### B. Sisi Backend (Geocoding Proxy dengan Nominatim OpenStreetMap - `server/server.js`)
```javascript
app.get('/api/geocode', async (req, res) => {
    const alamat = (req.query.q || '').trim();
    if (!alamat) return res.status(400).json({ error: 'Parameter q wajib diisi.' });

    // Step 1 & 2: Pembersihan Regex (menghapus RT, RW, Gang, Nomor Rumah)
    const cleaned = alamat
        .replace(/,?\s*[Rr][Tt]\.?\s*[0-9\/]+/g, '')
        .replace(/,?\s*[Rr][Ww]\.?\s*[0-9\/]+/g, '')
        .replace(/,?\s*[Nn]o\.?\s*[0-9]+/gi, '')
        .replace(/\s+/g, ' ').replace(/,+/g, ',').replace(/^,+|,+$/g, '').trim();

    const stripAdminPrefix = (s) => s
        .replace(/,?\s*Gg\.?\s+/gi, ',')
        .replace(/,?\s*Jl\.?\s*/gi, 'Jalan ')
        .replace(/,?\s*Kec\.?\s+/gi, ',')
        .replace(/,?\s*Kel\.?\s+/gi, ',')
        .replace(/,?\s*Kab\.?\s+/gi, ',')
        .replace(/\s+/g, ' ').replace(/,+/g, ',').replace(/^,+|,+$/g, '').trim();

    const cleanedNoPrefix = stripAdminPrefix(cleaned);
    const streetOnly = cleanedNoPrefix.split(',')[0].trim();

    // 8 strategi query dari spesifik ke umum untuk memaksimalkan kecocokan Nominatim
    const strategies = [
        cleanedNoPrefix + ', Malang, Indonesia',
        cleaned + ', Malang, Indonesia',
        cleanedNoPrefix + ', Indonesia',
        cleaned + ', Indonesia',
        cleanedNoPrefix.split(',').slice(0, 3).join(',') + ', Indonesia',
        cleaned.split(',').slice(0, 3).join(',') + ', Indonesia',
        cleanedNoPrefix.split(',').slice(0, 2).join(',') + ', Malang, Indonesia',
        streetOnly + ', Malang, Jawa Timur, Indonesia',
    ];

    for (const q of strategies) {
        try {
            const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=1&countrycodes=id&addressdetails=1`;
            const resp = await fetch(url, {
                headers: {
                    'User-Agent': 'SparklingCleaners/1.0 (sparklingcleaners@malang.id)',
                    'Accept-Language': 'id,en'
                }
            });
            const data = await resp.json();
            if (data && data.length > 0) {
                return res.json({
                    success: true,
                    lat: parseFloat(data[0].lat),
                    lon: parseFloat(data[0].lon),
                    display_name: data[0].display_name
                });
            }
        } catch (e) { /* Lanjut ke strategi berikutnya jika yang saat ini gagal */ }
    }

    return res.json({
        success: false,
        error: 'Alamat tidak ditemukan. Silakan tulis Jalan, Kelurahan, dan Kota dengan benar.'
    });
});
```

---

## 8. METODOLOGI PENGEMBANGAN: AGILE SCRUM

Proyek Sparkling Cleaners Malang dikembangkan dari nol menggunakan metodologi **Agile Scrum**. Pendekatan ini dipilih agar tim dapat merespons perubahan kebutuhan pemilik bisnis secara cepat melalui iterasi bertahap (Sprint).

### 8.1 Struktur Peran Scrum (Scrum Roles)
*   **Product Owner (PO):** Evan Novandi Krismanuel. Bertanggung jawab menentukan visi produk, memprioritaskan product backlog berdasarkan kebutuhan bisnis operasional Sparkling Cleaners Malang, serta menyetujui fitur yang selesai dikembangkan.
*   **Scrum Master:** Yosia Gracetheo Boimau. Bertanggung jawab memfasilitasi jalannya proses Scrum (Sprint Planning, Daily Standup, Sprint Review, Sprint Retrospective), melindungi tim pengembang dari gangguan luar, serta mengatasi hambatan kerja (*impediments/blockers*).
*   **Development Team:** Steven Christopher Martin, Valentino Irving Christopher Darmojuwono, Christian Anthony Sucipto. Bertanggung jawab secara kolaboratif untuk merancang database, menulis kode frontend/backend, mengintegrasikan API, serta melakukan optimasi kinerja sistem.

### 8.2 Product Backlog (Epics & User Stories)
Berikut adalah daftar Product Backlog awal yang diprioritaskan oleh Product Owner:
1. **[EPIC-01] Landing Page & Catalog:** Sebagai calon pelanggan, saya ingin melihat profil bisnis dan kategori perawatan sepatu/tas/helm agar saya percaya pada jasa ini.
2. **[EPIC-02] Transaction Hub (Cart & GPS):** Sebagai pelanggan, saya ingin memasukkan beberapa treatment ke keranjang dan menghitung biaya ongkir antar-jemput secara transparan berbasis GPS agar tidak ada sengketa tarif dengan kurir.
3. **[EPIC-03] Order Lifecycle & Tracking:** Sebagai pelanggan, saya ingin melacak status sepatu saya melalui nomor order tanpa perlu menanyakan manual ke admin.
4. **[EPIC-04] Administration & Financial Analytics:** Sebagai owner, saya ingin memantau total profit dan laporan laba-rugi berbentuk grafik visual mingguan agar saya bisa merencanakan ekspansi bisnis.
5. **[EPIC-05] Inventory Management & Stock Moderation:** Sebagai kasir, saya ingin stok sabun berkurang otomatis saat pengerjaan treatment dilakukan dan dapat mengajukan request restok dengan persetujuan owner.

---

### 8.3 Rincian Siklus Sprint (Sprint Lifecycle)

```mermaid
gantt
    title Jadwal Pengembangan Agile Scrum - Sparkling Cleaners Malang
    dateFormat  YYYY-MM-DD
    section Sprint 1: Core Foundation
    Inisiasi DB & Base Layout  :active, 2026-05-01, 7d
    Katalog Kategori Level 1-2 :2026-05-08, 7d
    section Sprint 2: E-Commerce & GPS
    Cart & Checkout Drawer    :2026-05-15, 7d
    GPS Haversine & Geocoding :2026-05-22, 7d
    section Sprint 3: Dashboard & Analytics
    Role Authentication (JWT) :2026-05-29, 7d
    Chart.js Financial Graphs :2026-06-05, 7d
    section Sprint 4: Operations & Polish
    SOP Order & Auto Inventory :2026-06-12, 7d
    html2canvas Invoice & WebP :2026-06-19, 7d
```

#### SPRINT 1: Core Foundation & Catalog Setup (Durasi: 2 Minggu)
*   **Sprint Planning:** Berfokus pada pembangunan skema database MySQL awal, instalasi server Node/Express, dan merancang landing page dengan gaya desain *Aesthetic Frost*.
*   **User Stories Terkerjakan:**
    *   *Sebagai guest, saya ingin mengakses situs web dengan cepat dan melihat layanan unggulan toko.*
    *   *Sebagai owner, saya ingin menu katalog dikelompokkan dalam kategori utama (Sepatu, Tas, Helm) agar rapi.*
*   **Hasil Akhir (Deliverable):**
    *   Skema database `database.sql` awal berhasil di-import dan dikoneksikan menggunakan Connection Pool.
    *   UI Beranda (`index.html` & `styles/main.css`) terbentuk dengan struktur layout responsif.
    *   API routing untuk menu katalog `/api/layanan` dan `/api/kategori-layanan` berfungsi stabil.

#### SPRINT 2: E-Commerce Drawer & GPS Distance Engine (Durasi: 2 Minggu)
*   **Sprint Planning:** Mengembangkan keranjang belanja transaksional di sisi klien dan mengintegrasikan sensor lokasi untuk menghitung tarif ongkir antar-jemput.
*   **User Stories Terkerjakan:**
    *   *Sebagai pelanggan, saya ingin menambah opsi add-on layanan (seperti pewarnaan ulang) ke keranjang saya.*
    *   *Sebagai pelanggan, saya ingin alamat saya dibaca secara otomatis untuk mendapatkan estimasi ongkir instan.*
*   **Hasil Akhir (Deliverable):**
    *   Mesin Shopping Cart (`window.cart` di `js/layanan.js`) dengan penyimpanan persisten di `localStorage`.
    *   Kalkulator Rumus Haversine sisi frontend yang terintegrasi dengan HTML5 Geolocation API.
    *   Geocode Proxy `/api/geocode` di sisi backend server yang terhubung dengan API Nominatim OpenStreetMap untuk pencarian alamat pengetikan manual.
    *   Integrasi URL wa.me dinamis yang menghasilkan rangkuman rincian order belanja.

#### SPRINT 3: Admin/Owner Dashboard & Financial Analytics (Durasi: 2 Minggu)
*   **Sprint Planning:** Membangun dasbor internal tertutup, sistem otentikasi role user, serta integrasi visual grafik keuangan.
*   **User Stories Terkerjakan:**
    *   *Sebagai owner, saya ingin membatasi akses dasbor keuangan hanya untuk akun pemilik, bukan admin kasir biasa.*
    *   *Sebagai owner, saya ingin memantau profit mingguan secara visual dalam bentuk diagram batang.*
*   **Hasil Akhir (Deliverable):**
    *   Portal Login admin/owner (`login.html`) yang diamankan menggunakan enkripsi sandi hash SHA-256 dan penerbitan token sesi HMAC SHA-256.
    *   Dasbor dashboard (`dashboard.html` & `js/dashboard.js`) dengan integrasi Chart.js untuk menampilkan grafik infografis laba-rugi 7 hari terakhir secara asinkron dari `/api/finance`.

#### SPRINT 4: Operations Flow, Inventory Sync & System Polish (Durasi: 2 Minggu)
*   **Sprint Planning:** Menyelesaikan siklus SOP pemrosesan pesanan, otomasi inventory, fitur ekspor nota cetak kasir, moderasi ulasan, dan optimasi core web vitals.
*   **User Stories Terkerjakan:**
    *   *Sebagai kasir, saya ingin mencetak invoice digital pelanggan dalam bentuk gambar secara instan untuk dikirim lewat WhatsApp.*
    *   *Sebagai kasir, saya ingin persediaan sabun cuci berkurang secara otomatis ketika pesanan mulai dikerjakan.*
    *   *Sebagai owner, saya ingin menyetujui atau menolak request restok barang dari kasir.*
*   **Hasil Akhir (Deliverable):**
    *   Fitur unduh nota instan menggunakan pustaka `html2canvas` via API `/api/simpan-nota` yang menghasilkan gambar PNG.
    *   Modul otomatisasi database MySQL di mana perpindahan status proses order memicu pengurangan stok bahan kimia pada blob JSON `data_stok_bahan` di tabel `konfigurasi_sistem`.
    *   Sistem moderasi pengajuan restok dan ulasan testimoni pelanggan.
    *   Kompresi gambar otomatis ke format WebP di sisi klien untuk akselerasi performa situs.

---

### 8.4 Scrum Ceremonies (Upacara Scrum)
1.  **Sprint Planning:** Dilakukan di awal setiap Sprint selama 2 jam untuk memilih item backlog yang akan dikomit, membagi tugas ke masing-masing pengembang, dan merumuskan *Sprint Goal*.
2.  **Daily Standup (15 Menit):** Dilakukan setiap pagi secara cepat untuk menyelaraskan pekerjaan harian. Setiap anggota tim menjawab 3 pertanyaan wajib:
    *   *Apa yang saya kerjakan kemarin?*
    *   *Apa yang akan saya kerjakan hari ini?*
    *   *Apa kendala/hambatan teknis yang saya hadapi (blockers)?*
3.  **Sprint Review:** Diadakan di akhir Sprint untuk mempresentasikan hasil increment yang dapat dijalankan (*potentially shippable product*) kepada pemilik Sparkling Cleaners. Di sini Owner memberikan umpan balik langsung.
4.  **Sprint Retrospective:** Pertemuan tim di akhir Sprint untuk mengevaluasi proses kerja internal mereka. Menentukan aspek yang berjalan baik (*What went well*), aspek yang perlu ditingkatkan (*What can be improved*), dan menetapkan rencana aksi perbaikan untuk sprint berikutnya.

---
**Laporan Rekayasa Perangkat Lunak ini dibuat khusus sebagai dokumentasi teknis komprehensif bagi Proyek Sparkling Cleaners Malang.**
