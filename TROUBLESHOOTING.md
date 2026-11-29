# Troubleshooting

[Kembali ke README](README.md)

| Masalah / Error | Penyebab | Solusi |
| --- | --- | --- |
| `Bind for 0.0.0.0:1521 failed: port is already allocated` | Port 1521 dipakai container/aplikasi lain | Hentikan container lain yang memakai 1521, atau jalankan dengan `-p 1522:1521` dan isi Port `1522` di SQL client |
| `Conflict. The container name "/oracle-alp" is already in use by container ...` (di Windows PowerShell tampil sebagai teks merah `docker : Error response from daemon: Conflict ...`; di PowerShell 7 tampil bersih tanpa teks merah) | Container dengan nama sama sudah ada | `docker start oracle-alp` untuk memakai yang lama, atau `docker rm -f oracle-alp` lalu ulangi 1.2 (data di volume tetap ada) |
| Container berstatus `Exited (255)` di `docker ps -a` setelah laptop/host dimatikan lalu dihidupkan | Container ikut berhenti bersama host | `docker start oracle-alp`, tunggu `(healthy)` (±15-40 detik pada start ulang) |
| Tombol Run belum aktif, atau `Error: No session associated with the current worksheet` | Folder belum di-Trust, atau file `.sql` belum dipasangi koneksi | Pilih **Trust Folder & Continue**; klik **Attach Connection** dan pilih `ALP_DEV @ FREEPDB1` di tiap file |
| `Unrecognized token in source text` di PowerShell saat menjalankan `docker exec ... @/tmp/01-alp-dev.sql` | Argumen berawalan `@` tanpa tanda kutip dibaca sebagai splatting | Beri tanda kutip: `"@/tmp/01-alp-dev.sql"` |
| Di Git Bash (Windows), `docker cp` atau `docker exec ... sqlplus / as sysdba` gagal dan error menyebut path seperti `C:/Program Files/Git/...` | Git Bash mengubah argumen berawalan `/` menjadi path Windows | Jalankan perintah di PowerShell (terminal default VS Code di Windows), atau awali perintah dengan `MSYS_NO_PATHCONV=1` |
| `ORA-01017: invalid credential or not authorized; logon denied` | Username atau password salah | Ulangi 1.4 untuk mengganti password `ALP_DEV`, lalu ubah password di koneksi |
| `ORA-12514: Cannot connect to database. Service FREEPDB is not registered with the listener` | Service name salah ketik | Service name harus `FREEPDB1` |
| Koneksi ditolak di port 1521 tepat setelah `run` | Database belum siap | Tunggu status `(healthy)` di `docker ps` |
| `docker: command not found` / `docker` tidak dikenali | Docker Desktop belum terpasang, atau terminal dibuka sebelum instalasi | Tutup dan buka lagi terminal; cek instalasi Docker Desktop |
| `SP2-0310: unable to open file "/tmp/01-alp-dev.sql"` | `docker cp` dijalankan di luar folder `demo-1`, jadi `demo-1/setup/01-alp-dev.sql` tidak tersalin ke container | Ketik `exit`, `cd demo-1`, lalu ulangi `docker cp` dan `docker exec` di langkah 1.4 |
| `ORA-20001: Script admin` atau `ORA-00942: table or view "SYS"."DBA_TABLESPACES" does not exist` saat membuka `demo-1/setup/01-alp-dev.sql` di SQL Developer | Script admin dijalankan sebagai `ALP_DEV` dari SQL Developer | Script ini hanya lewat terminal (langkah 1.4). Tutup tab file itu; `ALP_DEV` tidak berubah |
| Di `ALP_DEV` muncul tabel `ANNOTATIONS_*$` dan `DBTOOLS$AI_READINESS_*` | Dibuat ekstensi SQL Developer saat node **AI Enrichment** atau panel **AI Readiness** dibuka | Abaikan; tidak memengaruhi Demo dan cek otomatis. Supaya tidak muncul, jangan buka kedua fitur itu |
| `Cannot connect to the Docker daemon` / `error during connect` | Docker Desktop belum dijalankan | Buka Docker Desktop, tunggu status running, ulangi perintah |
| `permission denied while trying to connect to the Docker daemon socket` (Linux) | Docker Engine di Linux, user belum masuk group `docker` | Jalankan `sudo usermod -aG docker $USER`, logout lalu login lagi, ulangi perintah; atau pakai Docker Desktop for Linux |
| `There are multiple default editors available for the resource.` saat membuka `.drawio.png` | VS Code punya dua editor untuk PNG (gambar biasa dan Draw.io) | Klik **Keep Draw.io (Binary)** |
| File `.drawio.png` terbuka sebagai gambar diam, bukan editor | Terbuka dengan image preview | Command Palette → **View: Reopen Editor With...** → **Draw.io (Binary)** |
| Grup **Entity Relation** tidak muncul setelah **Apply** | Centang belum tersimpan | Klik **+ More Shapes** lagi, pastikan **Entity Relation** tercentang, klik **Apply** |
| SQL client bermasalah, waktu habis | Ekstensi belum terpasang atau error | Sementara pakai SQL*Plus di dalam container: `docker exec -it oracle-alp sqlplus alp_dev@//localhost:1521/FREEPDB1` |
| `ERD tidak bisa dinilai: File kosong (0 byte)` | File `.drawio.png` baru dibuat dan belum disimpan | Gambar lalu **Ctrl+S** / **⌘S**, jalankan cek lagi |
| `ERD tidak bisa dinilai: PNG ini tidak berisi data diagram` | Yang disalin screenshot atau PNG hasil export tanpa data diagram | Salin file `.drawio.png` yang diedit di VS Code |
| `Tabel 'Table' tidak dihitung` | Judul tabel masih bawaan shape, atau baris belum diisi | Ganti judul dan isi minimal 2 baris kolom |
| Skor atau daftar `Tabel terbaca` tidak berubah setelah file diperbaiki | File belum disimpan, atau path di perintah menunjuk file lain | Simpan, cek path file di perintah, jalankan cek lagi |
| `git push` ditolak (`rejected`, `fetch first`) atau `Permission denied` | Anggota lain sudah push duluan, atau akun belum diundang sebagai collaborator | `git pull` lalu `git push` ulang; cek undangan di GitHub (L.0 langkah 3) |
| `File tidak ditemukan: docs/erd.drawio.png` | Terminal tidak di folder repo group, atau file belum dibuat | `cd` ke folder `alp-<nama-group>-db`, cek `docs/` berisi file |
| `Cannot find module ... lab/cek-erd.mjs` | `<folder-cek>` salah | Ganti `<folder-cek>` dengan path folder `lab` repo `dev-sesi-21` atau folder `challenge` ZIP lab sesi 21 |
| `node` tidak dikenali (`not recognized` / `command not found`) | Node.js belum terpasang, atau terminal dibuka sebelum instalasi | Pasang Node.js 26 LTS (panduan persiapan), tutup lalu buka lagi terminal VS Code |
