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

// ---------- Tampilan terminal ----------
// Membungkus teks dengan warna ANSI
function warna(teks: string, gaya: keyof typeof KODE_WARNA): string {
  return PAKAI_WARNA ? `${KODE_WARNA[gaya]}${teks}${KODE_WARNA.reset}` : teks;
}

// Menghitung panjang teks yang terlihat dengan membuang kode warna
function panjangTampil(teks: string): number {
  return teks.replace(/\x1b\[[0-9;]*m/g, "").length;
}

// Mengubah angka menjadi format rupiah, contoh 25000 menjadi Rp25.000
function formatRupiah(angka: number): string {
  return "Rp" + angka.toLocaleString("id-ID");
}

// Memformat potongan diskon; diskon nol tampil tanpa tanda minus
function formatDiskon(diskon: number): string {
  return diskon > 0 ? "-" + formatRupiah(diskon) : formatRupiah(0);
}

// Mencetak judul bagian dengan garis pemisah
function cetakJudul(judul: string): void {
  console.log("");
  console.log(warna(`  ${judul}`, "tebal"));
  console.log(warna("─".repeat(LEBAR_LAYAR), "abu"));
}

// Mencetak banner sederhana: setiap elemen array menjadi satu baris, diakhiri garis pemisah
function cetakBanner(baris: string[]): void {
  baris.forEach((teks) => console.log(`  ${teks}`));
  console.log(warna("─".repeat(LEBAR_LAYAR), "abu"));
}

// Mencetak pesan berwarna sesuai jenisnya
function cetakPesan(jenis: "sukses" | "error" | "info" | "peringatan", teks: string): void {
  switch (jenis) {
    case "sukses":
      console.log(warna(`  ✓ ${teks}`, "hijau"));
      break;
    case "error":
      console.log(warna(`  ✗ ${teks}`, "merah"));
      break;
    case "peringatan":
      console.log(warna(`  ! ${teks}`, "kuning"));
      break;
    default:
      console.log(warna(`  i ${teks}`, "biru"));
  }
}

// Mencetak tabel berbingkai. Lebar kolom menyesuaikan isi; kolom di rataKanan diratakan kanan.
function cetakTabel(judul: string[], baris: string[][], rataKanan: number[] = []): void {
  // Lebar tiap kolom = teks terpanjang pada judul atau isi kolom tersebut
  const lebar: number[] = judul.map((j) => panjangTampil(j));
  baris.forEach((b) => {
    b.forEach((sel, i) => {
      lebar[i] = Math.max(lebar[i], panjangTampil(sel));
    });
  });

  // Menambah spasi agar isi sel selebar kolomnya
  const atur = (sel: string, i: number): string => {
    const sisa: number = lebar[i] - panjangTampil(sel);
    return rataKanan.includes(i) ? " ".repeat(sisa) + sel : sel + " ".repeat(sisa);
  };
  const garis = (kiri: string, tengah: string, kanan: string): string =>
    warna(kiri + lebar.map((l) => "─".repeat(l + 2)).join(tengah) + kanan, "abu");
  const sekat: string = warna("│", "abu");

  console.log(garis("┌", "┬", "┐"));
  console.log(`${sekat} ${judul.map((j, i) => warna(atur(j, i), "sian")).join(` ${sekat} `)} ${sekat}`);
  console.log(garis("├", "┼", "┤"));
  baris.forEach((b) => {
    console.log(`${sekat} ${b.map((sel, i) => atur(sel, i)).join(` ${sekat} `)} ${sekat}`);
  });
  console.log(garis("└", "┴", "┘"));
}

// Mencetak pasangan label dan nilai sebagai daftar detail
function cetakDetail(pasangan: [string, string][]): void {
  pasangan.forEach(([label, nilai]) => {
    console.log(`  ${warna(label.padEnd(14), "abu")} ${nilai}`);
  });
}

// Menahan layar sampai pengguna menekan Enter
function jeda(): void {
  readlineSync.question(warna("\n  Tekan Enter untuk kembali ke menu utama...", "abu"));
}

// Memberi warna pada teks status pesanan
function warnaStatus(status: StatusPesan): string {
  switch (status) {
    case "Diproses":
      return warna(status, "kuning");
    case "Lunas":
      return warna(status, "hijau");
    default:
      return warna(status, "merah");
  }
}

