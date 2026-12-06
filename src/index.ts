import * as readlineSync from "readline-sync";

// Nama restoran yang tampil pada judul dan struk
const NAMA_RESTORAN: string = "RESTORAN NUSANTARA";
// Subtotal minimal (rupiah) agar pelanggan mendapat diskon
const BATAS_DISKON: number = 100000;
// Persentase diskon dan pajak
const PERSEN_DISKON: number = 10;
const PERSEN_PAJAK: number = 10;
// Lebar kotak dan garis pada tampilan terminal
const LEBAR_LAYAR: number = 62;
// Daftar kode warna ANSI
const KODE_WARNA = {
  reset: "\x1b[0m",
  tebal: "\x1b[1m",
  merah: "\x1b[31m",
  hijau: "\x1b[32m",
  kuning: "\x1b[33m",
  biru: "\x1b[34m",
  sian: "\x1b[36m",
  abu: "\x1b[90m",
};
const PAKAI_WARNA: boolean =
  (process.stdout.isTTY === true && process.env.NO_COLOR === undefined) || process.env.FORCE_COLOR !== undefined;
  
// ---------- Struktur data ----------
// Status yang mungkin dimiliki sebuah pesanan
type StatusPesan = "Diproses" | "Lunas" | "Dibatalkan";

// Data satu menu makanan atau minuman
interface Menu {
  kode: string;
  nama: string;
  kategori: string;
  harga: number;
  stok: number;
}

// Satu baris item di dalam pesanan
interface ItemPesanan {
  kodeMenu: string;
  jumlah: number;
}

// Data satu pesanan pelanggan
interface Pesanan {
  id: number;
  noMeja: number;
  namaPelanggan: string;
  items: ItemPesanan[];
  status: StatusPesan;
}

// Rincian tagihan hasil perhitungan
interface Tagihan {
  subtotal: number;
  diskon: number;
  pajak: number;
  total: number;
}

// ---------- Penyimpanan ----------
// Daftar menu berisi enam data awal
const daftarMenu: Menu[] = [
  { kode: "M01", nama: "Nasi Goreng Spesial", kategori: "Makanan", harga: 25000, stok: 20 },
  { kode: "M02", nama: "Mie Ayam Bakso", kategori: "Makanan", harga: 20000, stok: 15 },
  { kode: "M03", nama: "Sate Ayam", kategori: "Makanan", harga: 28000, stok: 12 },
  { kode: "M04", nama: "Es Teh Manis", kategori: "Minuman", harga: 6000, stok: 50 },
  { kode: "M05", nama: "Jus Alpukat", kategori: "Minuman", harga: 15000, stok: 18 },
  { kode: "M06", nama: "Kentang Goreng", kategori: "Camilan", harga: 15000, stok: 25 },
];
// Daftar pesanan kosong pada awal program
const daftarPesanan: Pesanan[] = [];
// Nomor ID yang akan dipakai pesanan berikutnya 
let idPesananBerikut: number = 1;