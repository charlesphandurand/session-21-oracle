# Latihan Baca Kasus · Tabungan UMKM

Demo 2. Sumber: `tabungan-umkm.md`. Ganti setiap `TODO`. Baris `BRANCHES` dan satu relasi sudah diisi sebagai contoh.

## A. Entity dan key

Nama tabel huruf besar, nama kolom `snake_case`. Primary key memakai ID angka (surrogate key).

| Entity | Primary key | Atribut yang harus unik (`UQ`) | Foreign key (menunjuk tabel) | Nilai yang dibatasi atau aturan angka |
| --- | --- | --- | --- | --- |
| `BRANCHES` | `branch_id` | `branch_code` | (tidak ada) | (tidak ada) |
| `CUSTOMERS` | `customer_id` | `cif_number`, `email` | `branch_id` (`BRANCHES`) | `segment` (`INDIVIDU`, `UMKM`) |
| `ACCOUNTS` | `account_id` | `account_number` | `customer_id` (`CUSTOMERS`) | `product_type` (`TABUNGAN`, `GIRO`); `status` (`AKTIF`, `DIBLOKIR`, `DITUTUP`); `balance >= 0` |
| `TRANSACTIONS` | `transaction_id` | `reference_number` | `account_id` (`ACCOUNTS`) | `transaction_type` (`SETOR`, `TARIK`, `TRANSFER_MASUK`, `TRANSFER_KELUAR`); `umkm_category` (`PENJUALAN`, `BAHAN_BAKU`, `OPERASIONAL`, `GAJI`, `TRANSFER`, `LAINNYA`); `amount > 0` |

## B. Relasi

Satu baris per relasi: kalimat bisnis, bentuk relasi, dan letak foreign key.

| Kalimat | Relasi | Foreign key ada di |
| --- | --- | --- |
| Satu cabang punya banyak nasabah | `BRANCHES 1:N CUSTOMERS` | `CUSTOMERS.branch_id` |
| Satu nasabah bisa punya lebih dari satu rekening | `CUSTOMERS 1:N ACCOUNTS` | `ACCOUNTS.customer_id` |
| Setiap transaksi dicatat pada satu rekening | `ACCOUNTS 1:N TRANSACTIONS` | `TRANSACTIONS.account_id` |

## C. Simbol crow's foot

| Simbol di Draw.io | Dibaca |
| --- | --- |
| `ERmandOne` | Tepat satu / wajib satu (`1`, minimum 1 dan maksimum 1) |
| `ERzeroToOne` | Nol atau satu (`0..1`, opsional hingga maksimum 1) |
| `ERoneToMany` | Satu atau banyak (`1..N`, minimal 1, bisa banyak) |
| `ERzeroToMany` | Nol atau banyak (`0..N`, opsional, bisa 0, 1, atau banyak) |

## Cek mandiri

- Jumlah entity: 4. Jumlah relasi 1:N: 3. Jumlah foreign key: 3.
- Atribut `UQ` di seluruh kasus: 5 (`branch_code`, `cif_number`, `email`, `account_number`, `reference_number`).
- Kolom dengan daftar nilai: 5 (`segment`, `product_type`, `status`, `transaction_type`, `umkm_category`). Aturan angka: 2 (`balance >= 0` dan `amount > 0`).