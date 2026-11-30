# Latihan Data Dictionary · Tabungan UMKM

Demo 4. `BRANCHES` dan `CUSTOMERS` sudah lengkap, jadikan contoh. Di `ACCOUNTS` dan `TRANSACTIONS`, ganti setiap `TODO` di kolom **Tipe Oracle**, **Wajib diisi?**, dan **Constraint** berdasarkan ERD hasil Demo 3 dan `../demo-2/tabungan-umkm.md`.

- **Wajib diisi?**: `YA` (`NOT NULL`) atau `TIDAK`.
- **Constraint**: `PK`, `FK -> NAMA_TABEL`, `UQ`, atau `CK:` diikuti aturannya. Kosongkan (hapus `TODO`) bila kolom tidak punya constraint.
- Nama kolom di tabel ini nama baku kasus contoh (dipakai DDL sesi 22). Kalau ERD memakai nama lain, samakan ERD-nya.

## Tabel: `BRANCHES`

| Kolom | Tipe Oracle | Wajib diisi? | Constraint | Default | Contoh nilai |
| --- | --- | --- | --- | --- | --- |
| `branch_id` | `NUMBER` | YA | PK |  | 1 |
| `branch_code` | `VARCHAR2(20)` | YA | UQ |  | KCP-SIM-01 |
| `branch_name` | `VARCHAR2(100)` | YA |  |  | Cabang Simulasi Satu |
| `city` | `VARCHAR2(100)` | YA |  |  | Jakarta |

## Tabel: `CUSTOMERS`

| Kolom | Tipe Oracle | Wajib diisi? | Constraint | Default | Contoh nilai |
| --- | --- | --- | --- | --- | --- |
| `customer_id` | `NUMBER` | YA | PK |  | 1 |
| `branch_id` | `NUMBER` | YA | FK -> BRANCHES |  | 1 |
| `cif_number` | `VARCHAR2(20)` | YA | UQ |  | CIF-SIM-0001 |
| `full_name` | `VARCHAR2(120)` | YA |  |  | Rina Contoh |
| `email` | `VARCHAR2(120)` | YA | UQ |  | rina.contoh@example.com |
| `phone_number` | `VARCHAR2(30)` | TIDAK |  |  | 0800-0000-0001 |
| `segment` | `VARCHAR2(20)` | YA | CK: segment IN ('INDIVIDU', 'UMKM') |  | UMKM |
| `registered_at` | `TIMESTAMP` | YA | SYSTIMESTAMP |  | 2026-01-05 09:00:00 |

## Tabel: `ACCOUNTS`

| Kolom | Tipe Oracle | Wajib diisi? | Constraint | Default | Contoh nilai |
| --- | --- | --- | --- | --- | --- |
| `account_id` | `NUMBER` | YA | PK |  | 1 |
| `customer_id` | `NUMBER` | YA | FK -> CUSTOMERS |  | 1 |
| `account_number` | `VARCHAR2(30)` | YA | UQ |  | SIM-1000001 |
| `product_type` | `VARCHAR2(20)` | YA | CK: product_type IN ('TABUNGAN', 'GIRO') |  | TABUNGAN |
| `balance` | `NUMBER(15,2)` | YA | CK: balance >= 0 |  | 2500000.00 |
| `status` | `VARCHAR2(20)` | YA | CK: status IN ('AKTIF', 'DIBLOKIR', 'DITUTUP') |  | AKTIF |
| `opened_at` | `TIMESTAMP` | YA | SYSTIMESTAMP |  | 2026-01-05 09:10:00 |

## Tabel: `TRANSACTIONS`

| Kolom | Tipe Oracle | Wajib diisi? | Constraint | Default | Contoh nilai |
| --- | --- | --- | --- | --- | --- |
| `transaction_id` | `NUMBER` | YA | PK |  | 1 |
| `account_id` | `NUMBER` | YA | FK -> ACCOUNTS |  | 1 |
| `reference_number` | `VARCHAR2(30)` | YA | UQ |  | REF-SIM-000001 |
| `transaction_type` | `VARCHAR2(20)` | YA | CK: transaction_type IN ('SETOR', 'TARIK', 'TRANSFER_MASUK', 'TRANSFER_KELUAR') |  | SETOR |
| `umkm_category` | `VARCHAR2(25)` | YA | CK: umkm_category IN ('PENJUALAN', 'BAHAN_BAKU', 'OPERASIONAL', 'GAJI', 'TRANSFER', 'LAINNYA') |  | PENJUALAN |
| `amount` | `NUMBER(15,2)` | YA | CK: amount > 0 |  | 150000.00 |
| `transacted_at` | `TIMESTAMP` | YA | SYSTIMESTAMP |  | 2026-02-01 10:30:00 |
| `description` | `VARCHAR2(255)` | TIDAK |  |  | Setoran penjualan harian |