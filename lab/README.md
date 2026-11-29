# Lab · Tahap 1 Project Group: Repo, ERD, Peer Review, Data Dictionary

[Persiapan](../README.md) · [Troubleshooting](../TROUBLESHOOTING.md)

**Skenario.** Group sudah punya tema dan backlog MVP dari sesi 20. Tim lead meminta rancangan data ALP sebelum satu pun tabel dibuat: ERD yang menjawab fitur MVP, sudah di-review group lain, dan dilengkapi data dictionary. Sesi 22 menulis `CREATE TABLE` langsung dari dua file itu. Semuanya disimpan di repo group, yang dipakai terus sampai presentasi sesi 24. Rubrik di bawah adalah panduan; nilai project diberikan saat presentasi.

Satu repo per group. Nama group ditulis huruf kecil tanpa spasi (mis. `garuda`), repo bernama `alp-<nama-group>-db`. Pola kerja: **satu driver** memegang laptop yang mengedit ERD dan data dictionary, anggota lain membaca di layar atau clone repo, lalu `git pull` setelah driver push.

| Langkah | Yang dikerjakan | Menit |
| --- | --- | --- |
| Skenario, contoh bentuk, rubrik | Baca skenario, lihat contoh ERD, baca rubrik di slide | 5 |
| L.0 Repo group | Buat repo dari template, undang anggota, semua clone | 3 |
| L.1 Starter dan daftar perubahan | Salin `starter/docs/` ke `docs/`, cocokkan ERD starter dengan backlog MVP, tulis perubahan | 3 |
| L.2 ERD group | Sesuaikan `docs/erd.drawio.png` dengan langkah 3.1-3.2, catat "Perubahan dari starter" | 10 |
| L.3 Peer review | Review ERD group lain, tulis temuan; pemilik menyalin ke `docs/review.md` | 6 |
| L.4 Data dictionary | Isi `docs/data-dictionary.md`, tulis `Tanggapan:` di `docs/review.md`, perbarui ERD dan data dictionary | 5 |
| L.5 Cek dan README | Jalankan `cek-erd.mjs`, push, mulai isi README | 3 |

## L.0 Buat repo group dari template

`odp-it/alp-db-template` hanya cetakan bersama untuk tujuh group dan tidak diubah. Project dikerjakan di repo group `alp-<nama-group>-db` hasil **Use this template**, dari sesi 21 sampai presentasi sesi 24.

1. Satu anggota (driver) membuka halaman template `odp-it/alp-db-template` di GitHub, klik **Use this template**, lalu **Create a new repository**.
2. Isi nama repo `alp-<nama-group>-db`. Visibility mengikuti pengumuman instruktur.
3. Buka **Settings** → **Collaborators**, undang semua anggota group (dan akun yang disebut instruktur). Setiap anggota menerima undangan lewat email atau notifikasi GitHub sebelum clone.
4. Semua anggota clone repo ke laptop masing-masing. Cara paling mudah lewat VS Code: Command Palette → **Git: Clone** → **Clone from GitHub**, login GitHub di browser saat diminta (login ini juga dipakai saat `git push`). Lewat terminal:

```bash
git clone https://github.com/<akun-driver>/alp-<nama-group>-db.git
```

Yang harus terlihat: folder `docs/` berisi `product-brief.md`, `erd.drawio.png`, `data-dictionary.md`, `review.md`, dan folder `db/` berisi `00` sampai `07`.

## L.1 Salin starter dan tentukan perubahan

Setelah group memilih satu dari tujuh rekomendasi ide, instruktur memberikan folder ide itu langsung ke group: PDF ide (slide ide + ERD starter), `README.md` (cara pakai), dan folder `starter/docs/`.

1. Salin isi `starter/docs/` ke `docs/` repo group. `product-brief.md`, `erd.drawio.png`, dan `data-dictionary.md` menimpa file template; `docs/review.md` tetap dari template.
2. Baca `docs/product-brief.md` bersama group, cocokkan tabel di ERD starter dengan backlog MVP CP1.
3. Tulis tabel atau kolom yang perlu ditambah, diubah, atau dihapus. Setiap tabel harus dipakai minimal satu fitur MVP; relasi N:M (mis. satu pesanan berisi banyak produk) disiapkan tabel penghubungnya.

**Tabel user + role wajib ada** (`<awalan>_APP_USERS`): `username` unik, `password_hash`, `role` dengan nilai dibatasi, dan FK ke entity pemilik akun yang boleh kosong. ERD starter sudah memuatnya; sesuaikan daftar role dengan fitur MVP group.

## L.2 Sesuaikan ERD group

Buka `docs/erd.drawio.png` di VS Code (tidak perlu menggambar dari awal), lalu terapkan perubahan dari L.1 dengan langkah 3.1-3.2 di Demo 3. ERD starter boleh ditambah dan disesuaikan, termasuk awalan tabel. Driver mengedit, anggota lain membaca teks kebutuhan dan membantu menentukan kolom. Pakai nama kolom `snake_case` dan tipe Oracle.

Tulis setiap perubahan di `docs/review.md` bagian "Perubahan dari starter": apa yang diubah dan alasannya (fitur MVP yang membutuhkan). Sesi 22-23 membangun database di Oracle dari ERD group, termasuk perubahannya. ERD dilanjutkan setelah kelas bila belum selesai.

## L.3 Peer review

Instruktur menentukan pasangan melingkar: group 1 mereview group 2, group 2 mereview group 3, dan seterusnya sampai group terakhir mereview group 1. Pemilik ERD menunjukkan `docs/erd.drawio.png` (layar laptop atau kirim file lewat chat kelas).

1. Reviewer memakai `checklist-erd.md` bagian "Lab L.3" (file lab sesi 21, tidak ada di repo group).
2. Reviewer menulis maksimal 3 temuan, satu kalimat per temuan: apa yang diubah dan kenapa.
3. Pemilik ERD menyalin temuan ke `docs/review.md` (isi `Reviewer:` dengan nama group reviewer).

## L.4 Data dictionary dan tanggapan

1. Isi kolom di kerangka `docs/data-dictionary.md`: satu bagian per tabel di ERD, dibagi antar anggota. Tabel yang ditambah group diberi bagian baru; tabel yang dihapus dari ERD, hapus juga bagiannya. Judul bagian tetap ``## Tabel: `NAMA_TABEL` `` dan nama kolom tabel markdown tidak diubah. Selama baris kolom suatu tabel masih kosong, `cek-erd.mjs` menulis catatan "Data dictionary belum punya bagian" untuk tabel itu.
2. Di bawah tiap temuan di `docs/review.md`, tulis `Tanggapan:` (diterapkan atau ditolak, dengan alasan).
3. Perbarui ERD dan data dictionary sesuai tanggapan.

## L.5 Cek otomatis, push, dan README

Dari terminal di folder repo group, jalankan `cek-erd.mjs` dari lab sesi 21. Ganti `<folder-cek>` = folder yang berisi `cek-erd.mjs`: folder `lab` di repo `dev-sesi-21`, atau folder `challenge` di ZIP lab sesi 21:

```bash
node <folder-cek>/cek-erd.mjs docs/erd.drawio.png docs/data-dictionary.md
```

Data dictionary belum ada: jalankan tanpa argumen terakhir (`docs/data-dictionary.md`). Cek boleh dijalankan dari laptop anggota mana pun yang sudah `git pull`. Perbaiki sesuai baris **Catatan**, ulangi sampai skor minimal 48 dari 80.

Setelah itu driver push ketiga file, anggota lain `git pull`:

```bash
git add docs
git commit -m "docs: add ERD, data dictionary, and review stage 1"
git push
```

Isi juga README repo bagian **Masalah dan pengguna** dan **Fitur MVP**, diringkas dari `docs/product-brief.md` dan disesuaikan dengan keputusan group. Bagian ini boleh selesai malam hari 1.

**Target sebelum sesi 22 (13.00):** `docs/erd.drawio.png`, `docs/data-dictionary.md`, `docs/review.md` sudah di repo group dan `cek-erd.mjs` minimal 48 dari 80. ERD dan data dictionary ini langsung dipakai untuk `CREATE TABLE` di sesi 22.

## Rubrik Lab (100 poin, panduan Tahap 1)

Rubrik ini membantu group menilai diri sendiri. Nilai project diberikan saat presentasi sesi 24 (tabel penilaian di bagian Project Group).

| Kriteria | Poin | Dinilai oleh | Indikator keberhasilan |
| --- | --- | --- | --- |
| Jumlah tabel | 10 | `cek-erd.mjs` | Minimal 4 tabel dengan judul sendiri dan minimal 2 kolom |
| Primary key | 10 | `cek-erd.mjs` | Setiap tabel punya baris `PK` |
| Relasi crow's foot | 15 | `cek-erd.mjs` | Kedua ujung garis memakai simbol crow's foot; minimal jumlah tabel dikurangi 1 relasi (paling sedikit 3); N:M dipecah tabel penghubung |
| FK di sisi banyak | 10 | `cek-erd.mjs` | Ujung sisi banyak menempel ke baris `FK`, ujung lain ke baris `PK` atau `UQ` |
| Tipe data Oracle | 10 | `cek-erd.mjs` | Setiap kolom bertipe Oracle (`VARCHAR2` dengan panjang); kolom uang `NUMBER(15,2)` |
| Penamaan | 5 | `cek-erd.mjs` | Tabel `HURUF_BESAR` dan tidak kembar, kolom `snake_case` |
| Data dictionary sesuai ERD | 15 | `cek-erd.mjs` | Setiap tabel dan kolom ERD ada di data dictionary dengan tipe yang sama, tanpa kolom tambahan |
| Data dictionary lengkap | 5 | `cek-erd.mjs` | `Wajib diisi?` YA/TIDAK dan contoh nilai terisi; kolom `PK` ditandai `PK`, kolom `FK` ditulis `FK -> TABEL` |
| Cocok dengan fitur MVP | 10 | Instruktur atau group lain | Setiap entity terkait satu fitur MVP; ada tabel user + role; tidak ada kolom berisi banyak nilai; kolom bernilai terbatas punya `CK` di data dictionary |
| Peer review untuk group lain | 5 | Review | Maksimal 3 temuan, satu kalimat per temuan: apa yang diubah dan kenapa |
| Menanggapi review | 5 | Review | Setiap temuan punya `Tanggapan:` di `docs/review.md`; ERD dan data dictionary sudah diperbarui sesuai keputusan |
| **Total** | **100** | | |

Target minimal 60 poin. Cek sendiri dengan `cek-erd.mjs` dan daftar rubrik di atas, lalu push ke repo group.

Cek otomatis hanya menghitung bentuk: tabel, key, garis, tipe, dan kecocokan data dictionary. Benar tidaknya entity untuk fitur group dinilai manusia.

## Bonus Lab (opsional, maks. +10)

1. (+5) Pilih satu entity yang statusnya berubah-ubah (pesanan, tiket, pengajuan). Tambahkan entity histori status (status lama, status baru, waktu berubah) sebagai relasi 1:N dari entity itu, lengkap di ERD dan data dictionary.
2. (+5) Tulis tiga pertanyaan bisnis yang harus bisa dijawab data group di README repo bagian **Pertanyaan bisnis** (mis. "berapa total transaksi per kategori bulan ini?"). Untuk tiap pertanyaan, tuliskan urutan tabel yang dilalui dan kolom FK yang dipakai.
