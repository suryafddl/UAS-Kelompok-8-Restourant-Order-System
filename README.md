# Restourant-Menu-System Project Kelompok 8
### Tugas Ulangan Akhir Semester ~ Teknologi Informasi, Fakultas Vokasi, Univeritas Brawijaya. @2026

**Anggota Kelompok:**
1. Muhammad Surya Fadillah - NIM 263140707111108
2. Gathan Viryasa Alhabby - NIM 263140707111099
3. I Gusti Ngurah Agung Manggala - NIM 263140707111085

---

### Pembagian Tugas Per-Anggota
| | Nama Anggota | Tugas |
|:-:|---|---|
| <img src="https://github.com/suryafddl.png" width="72"> | **Muhammad Surya Fadillah** <br>[@suryafddl](https://github.com/suryafddl) |  Setup repositories, struktur folder, <br> Struktur data dan data awal menu<br> Menu utama (loop sampai keluar)<br> **Create**: tambah menu, buat pesanan<br> Hitung subtotal<br> Gabung kode dan review pull request |
| <img src="https://github.com/Viryasaa0.png" width="72"> | **Gathan Viryasa Alhabby**<br>[@Viryasaa0](https://github.com/Viryasaa0) |  **Update**: ubah menu dan pesanan (stok ikut menyesuaikan)<br> **Search**: cari menu dan pesanan<br> Diskon 10% dan pajak 10%<br> Pembayaran: total, kembalian, status Lunas, struk |
| <img src="https://github.com/agungmanggalam.png" width="72"> | **I Gusti Ngurah Manggalam**<br>[@agungmanggalam](https://github.com/agungmanggalam) |  **Read**: semua menu, semua pesanan, detail per ID<br> **Delete**: hapus menu, batalkan pesanan (Y/N, stok kembali)<br> Validasi masukan dan pesan di layar |

## Fitur

| Menu | Fitur | Keterangan |
|------|-------|------------|
| 1 | Tambah menu | Kode menu harus unik, validasi nama, kategori, harga, stok |
| 2 | Lihat daftar menu | Tabel seluruh menu, detail satu menu berdasarkan kode |
| 3 | Ubah menu | Pilih kolom (nama, kategori, harga, stok), nilai lama ditampilkan |
| 4 | Hapus menu | Konfirmasi Y/N, menu yang masih tercatat di pesanan ditolak |
| 5 | Cari menu | Kata kunci nama (tidak sensitif huruf besar/kecil) dan filter kategori |
| 6 | Buat pesanan | Nomor meja, nama pelanggan, item berulang, stok berkurang otomatis |
| 7 | Lihat pesanan | Tabel seluruh pesanan, detail satu pesanan berdasarkan ID |
| 8 | Ubah pesanan | Tambah item, ubah jumlah, atau batalkan; stok disesuaikan |
| 9 | Batalkan / hapus pesanan | Konfirmasi Y/N, stok dikembalikan bila status Diproses |
| 10 | Cari pesanan | Berdasarkan ID, nomor meja, atau nama pelanggan, dengan filter status |
| 11 | Bayar pesanan | Diskon 10% (subtotal minimal Rp100.000), pajak 10%, kembalian, struk |
| 0 | Keluar | |

## Cara menjalankan

Prasyarat: Node.js 18 atau lebih baru.

```bash
npm install
npx ts-node src/index.ts
```

## Struktur proyek

```
src/index.ts        
docs/               dokumen laporan uas
```

## Tabel kontribusi anggota

| Nama | NIM | Akun GitHub | Bagian kode | Pull Request utama |
|------|-----|-------------|-------------|--------------------|
| Muhammad Surya Fadillah | 263140707111108 | @suryafddl | Bagian 1: konfigurasi, struktur data, data awal, menu utama, Create, subtotal | (isi tautan) |
| I Gusti Ngurah Agung Manggala | 263140707111085 | @agungmanggalam | Bagian 2: Read, Delete, validasi input, tampilan terminal | (isi tautan) |
| Gathan Viryasa Alhabby | 263140707111099 | @Viryasaa0 | Bagian 3: Update, Search, diskon, pajak, pembayaran, struk | (isi tautan) |
