# 21 - Database Fundamentals & Oracle Setup

Lab ini menyiapkan Oracle Database di laptop dan merancang data sebelum tabel dibuat. Hasil akhirnya: Oracle jalan di container, user `ALP_DEV` bisa dipakai dari SQL client, ERD dan data dictionary kasus contoh Tabungan UMKM, serta Tahap 1 project group **ALP Database Sprint**: ERD group yang sudah disesuaikan dari starter, data dictionarynya, dan repo group yang berisi semuanya.

## Environment & Tools

Siapkan sebelum mulai (download image butuh waktu). Versi dikunci: jangan update tool di tengah pengerjaan.

| Tool | Versi | Catatan |
| --- | --- | --- |
| Docker Desktop (atau Rancher Desktop dengan CLI `docker` yang sama) | Docker Desktop dengan Docker Engine 29.x | Windows: WSL2 aktif (butuh admin sekali). Semua perintah lab memakai `docker` |
| Image Oracle | `container-registry.oracle.com/database/free:23.26.4.0-lite` | ±1,3 GB download, ±4,5 GB setelah jalan, RAM ±2-2,7 GB |
| VS Code + ekstensi **Oracle SQL Developer for VS Code** | 26.3.x | SQL client |
| VS Code + ekstensi **Draw.io Integration** (Henning Dieterichs) | 1.19.0 | Menggambar ERD di dalam VS Code |
| Git + akun GitHub | Git 2.x | Clone dan push repo group (Lab). Akun GitHub pribadi aktif |
| Node.js | 26 LTS (`node --version` menampilkan `v26.`) | Cek ERD (`lab/cek-erd.mjs`) |

Versi dicek 22 Nov 2026 (Marketplace VS Code). Laptop minimal RAM 8 GB, disk kosong 10 GB, port `1521` tidak dipakai aplikasi lain.

## Studi Kasus

**Tabungan UMKM** adalah fitur keuangan digital untuk nasabah UMKM di sebuah bank fiktif: pelaku usaha melihat rekening, membaca mutasi, mencatat transfer, dan melihat arus kas per kategori. Tim contoh yang membangunnya memulai dari database. Di Demo 1-4 instruktur memperagakan langkah tim contoh, dan peserta mengikuti. Database-nya menyimpan cabang, nasabah, rekening, dan transaksi. Schema ini dipakai lagi di sesi 22-23 (SQL) dan sesi REST API berikutnya. Semua data di lab ini data simulasi.

Di Lab, setiap group mengerjakan hal yang sama untuk ALP-nya sendiri.

## Project Group: ALP Database Sprint

**Tujuan.** Dalam dua hari (sesi 21-23 database Oracle, sesi 24 Claude Code), setiap group membangun **database ALP sendiri** yang bisa di-rebuild dan dipresentasikan, lengkap dengan dokumentasinya. Ini potongan database dari CP2 ALP ("ERD dan database schema") dan menjadi bekal untuk sesi Node.js/Express, React.js, dan React Native: backend, web, dan mobile membaca database yang sama.

**Group dan tema.** Group ALP 3-4 orang, tema sesuai project brief CP1 (sesi 17-20): Perbankan, E-commerce, atau Logistik. Satu repo per group, dibuat dari template (langkah L.0 di bagian Lab).

Alur hasil antar sesi (kotak oranye = sesi ini):

```mermaid
---
config:
  look: classic
  flowchart:
    wrappingWidth: 260
---
flowchart LR
  s21["Sesi 21 · sesi ini<br/>Tahap 1<br/>ERD + data dictionary"]
  s22["Sesi 22<br/>Tahap 2<br/>tabel + data contoh"]
  s23["Sesi 23<br/>Tahap 3<br/>laporan + index"]
  s24["Sesi 24<br/>16.00<br/>presentasi group"]
  be["Sesi backend<br/>Node.js/Express"]
  s21 -->|data dictionary| s22
  s22 -->|tabel + data| s23
  s23 -->|README + bukti cek| s24
  s24 -->|repo group| be
  style s21 fill:#F06634,color:#fff,stroke:#F06634
  style s22 fill:#1C4587,color:#fff,stroke:#1C4587
  style s23 fill:#1C4587,color:#fff,stroke:#1C4587
  style s24 fill:#1C4587,color:#fff,stroke:#1C4587
  style be fill:#1C4587,color:#fff,stroke:#1C4587
```

### Jadwal dua hari

| Waktu | Sesi | Di Demo (individu) | Di Lab (group, repo group) | Hasil Lab |
| --- | --- | --- | --- | --- |
| Hari 1, 08.00-12.00 | 21 | Setup Oracle, baca ERD, gambar ERD, data dictionary Tabungan UMKM | Kick-off, Tahap 1: repo, ERD starter, data dictionary | `docs/erd.drawio.png`, `docs/data-dictionary.md`, `docs/starter-changes.md` |
| Hari 1, 13.00-17.00 | 22 | DDL, DML, test invalid input, query dasar | Tahap 2: DDL, data contoh, test invalid input, `00-run-all.sql` | `db/00` sampai `db/03` |
| Malam hari 1 | mandiri | | Rapikan ERD dan data dictionary, bangun ulang dua kali, isi README | `README.md` |
| Hari 2, 08.00-12.00 | 23 | Laporan dan validasi, transaksi, explain plan dan index, koneksi Java/Node | Tahap 3: test data, view laporan, validasi, transaksi, index | `db/04` sampai `db/07` |
| Hari 2, 13.00-17.00 | 24 | Claude Code | Persiapan, lalu **presentasi group 16.00-17.00** | README lengkap, bukti cek |
| Hari 2, 23.59 | mandiri | | Push final, link repo dikumpulkan | Paket handover ke backend |

### Repo group

Repo dibuat dari template `odp-it/alp-db-template` lewat tombol **Use this template**. Isinya sudah berupa struktur awal:

```text
alp-<nama-group>-db/
├── README.md                 # bagian wajib, diisi bertahap
├── docs/
│   ├── product-brief.md      # Lab sesi 21: ditimpa starter ide (ringkasan ide, pengguna, fitur MVP)
│   ├── erd.drawio.png        # Lab sesi 21: ditimpa ERD starter ide, lalu disesuaikan
│   ├── data-dictionary.md    # Lab sesi 21: ditimpa template starter, kolom diisi group
│   └── starter-changes.md    # Lab sesi 21: perubahan dari starter + alasan
└── db/
    ├── 00-run-all.sql        # menjalankan semua tahap; aman diulang
    ├── 01-ddl.sql            # Lab sesi 22
    ├── 02-seed.sql           # Lab sesi 22
    ├── 03-test-invalid.sql   # Lab sesi 22
    ├── 04-test-data.sql       # Lab sesi 23
    ├── 05-laporan.sql        # Lab sesi 23
    ├── 06-transaksi.sql      # Lab sesi 23
    └── 07-index.sql          # Lab sesi 23
```

Satu anggota (driver) membuat repo dan mengundang anggota lain. Semua anggota clone repo dan menjalankan database group di laptop masing-masing. Perubahan masuk lewat satu driver per tahap, anggota lain `git pull`.

### Syarat untuk semua group

1. Tabel user + role (`<awalan>_APP_USERS`), dipakai untuk login di sesi backend. Mulai dari ERD di Lab ini.
2. README repo berisi: masalah dan pengguna, fitur MVP, cara menjalankan, ERD, aturan data penting, peta fitur → tabel → query, laporan, tiga pertanyaan bisnis, bukti cek.
3. Awalan tabel 2-4 huruf per group (mis. `KAS_`), supaya tabel ALP group dikenali.
4. Ide terhubung ke produk BNI yang sudah ada atau menjadi lini bisnis baru BNI (lihat **Ide ALP dan produk BNI**), ditulis di README bagian Masalah dan pengguna.

### Penilaian

Nilai project diberikan **saat presentasi di sesi 24**, berdasarkan hasil yang ditunjukkan di kelas. Repo pukul 23.59 hari 2 hanya untuk handover ke backend. Presentasi 5 menit per group plus 3 menit tanya jawab, tanpa slide: README repo menjadi alur bicara dan demo langsung di VS Code. Pergantian group dilakukan saat tanya jawab: group berikutnya menyiapkan laptop selagi group sebelumnya menjawab.

| Komponen | Poin | Yang ditunjukkan |
| --- | --- | --- |
| A. ERD + data dictionary | 25 | ERD, skor `lab/cek-erd.mjs`, entity sesuai fitur MVP, tabel user + role, satu aturan data beserta alasannya |
| B. Database | 35 | `00-run-all.sql` jalan live, skor `cek-lab.sql` sesi 22, satu input salah ditolak |
| C. Laporan + kesiapan backend | 15 | View laporan tampil, peta fitur → tabel → query di README |
| D. Penyampaian | 25 | Alur masalah → data runtut, selesai 5 menit, tanya jawab dijawab dengan data |

Rubrik Lab 100 poin di bagian Lab adalah panduan dan cek mandiri Tahap 1. Skor otomatis dijalankan group sebelum presentasi dan ditempel di README bagian "Bukti cek".

## Memetakan Demo ke Tema Group

Konsep di Demo (Tabungan UMKM) sama dengan yang dibutuhkan ERD group. Pakai tabel ini untuk memetakan ERD group sebelum menyesuaikan ERD starter.

| Konsep di Demo (Tabungan UMKM) | Perbankan | E-commerce | Logistik |
| --- | --- | --- | --- |
| Entity pusat (banyak tabel lain menunjuk ke sini) | UMKM | Pesanan | Kiriman |
| Relasi 1:N | Akun → transaksi | Pembeli → pesanan | Kiriman → riwayat status |
| N:M lewat tabel penghubung | (tidak wajib) | Pesanan ↔ produk lewat isi pesanan | (tidak wajib) |
| FK boleh kosong | Pengguna admin tanpa UMKM | Pengguna admin tanpa toko atau pembeli | Kiriman belum punya kurir |
| Tabel user + role | `ADMIN`, `PEMILIK`, `STAF` | `ADMIN`, `PENJUAL`, `PEMBELI` | `ADMIN`, `PETUGAS`, `KURIR` |

Tabel user + role bisa dilihat bentuknya di Tantangan tambahan Demo 3 (`APP_USERS`, hanya di ERD). Di project group, titik awal entity datang dari folder starter ide (`product-brief.md` dan ERD starter): contoh yang boleh diubah, bukan jawaban jadi. Entity group tetap harus menjawab fitur MVP.

### Ide ALP dan produk BNI

Instruksi ALP: ide platform terintegrasi dengan produk BNI yang sudah ada, atau menjadi lini bisnis baru BNI. Tabel ini contoh pemetaan dari produk BNI yang sedang berjalan; group boleh memilih produk lain yang sesuai project brief CP1.

| Tema | Produk BNI terkini | Jenis ide | Titik integrasi di ERD |
| --- | --- | --- | --- |
| Perbankan | wondr by BNI · Insight (pemasukan dan pengeluaran per kategori), BNIdirect bisnis · SME Financing (pengajuan KUR dan BNI Wirausaha) | Integrasi produk yang sudah ada | Tabel kategori, transaksi, dan pengajuan pembiayaan |
| E-commerce | wondr Merchant (terima pembayaran QRIS), BNI Virtual Account (pembayaran tercatat otomatis ke rekening penjual) | Integrasi produk yang sudah ada | Tabel pembayaran dengan metode `VA` dan `TRANSFER` |
| Logistik | BNI Xpora (platform UMKM go global, logistik bersama PosAja!) | Lini bisnis baru di platform Xpora | Tabel kiriman dan riwayat status |

Tulis di README repo bagian **Masalah dan pengguna**: jenis ide, produk BNI yang dikaitkan, dan tabel yang menjadi titik integrasinya. Integrasi di project ini disimulasikan sebagai tabel dan data `SIM` di database group, tanpa API atau data nasabah sungguhan.

## Struktur Repo

| Folder | Isi |
| --- | --- |
| [`demo-1/`](demo-1/) | Demo 1 · Setup Oracle & `ALP_DEV` |
| [`demo-2/`](demo-2/) | Demo 2 · Baca Kasus Contoh: Entity, Key, Relasi |
| [`demo-3/`](demo-3/) | Demo 3 · Gambar ERD di Draw.io |
| [`demo-4/`](demo-4/) | Demo 4 · Data Dictionary |
| [`lab/`](lab/) | Lab · Tahap 1 Project Group: Repo, ERD Starter, Data Dictionary |

Setiap folder punya `README.md` berisi langkahnya. Kerjakan berurutan: `demo-1` sampai `demo-4`, lalu `lab`.

## Bantuan

- [TROUBLESHOOTING.md](TROUBLESHOOTING.md): pesan error dan cara memperbaikinya.
- [CHECKLIST.md](CHECKLIST.md): hasil yang harus terlihat dan kriteria selesai.

## Cleanup

Container dan volume **jangan dihapus**: dipakai lagi di sesi 22 dan 23. Setelah selesai, cukup hentikan container supaya RAM lega:

```bash
docker stop oracle-alp
```

Di awal sesi berikutnya: buka Docker Desktop, `docker start oracle-alp`, tunggu `(healthy)` di `docker ps` (±15-40 detik; kalau status `Exited (255)` setelah laptop dimatikan, perintah yang sama cukup), lalu buka koneksi `ALP_DEV @ FREEPDB1`.

Sesi 22 mengubah ERD Tabungan UMKM menjadi tabel sungguhan dengan `CREATE TABLE`, constraint, dan data contoh.
