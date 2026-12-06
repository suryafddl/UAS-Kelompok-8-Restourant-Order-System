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

// ---------- Menu utama di terminal ----------
// Menampilkan kotak judul dan daftar pilihan menu utama
function tampilkanMenuUtama(): void {
  // Ringkasan kondisi data ditampilkan di bawah judul
  const pesananAktif: number = daftarPesanan.filter((p) => p.status === "Diproses").length;
  console.log("");
  cetakBanner([
    warna(NAMA_RESTORAN, "tebal"),
    "Sistem Order Restoran - Kelompok 8",
    `${daftarMenu.length} menu  |  ${pesananAktif} pesanan diproses`,
  ]);
  console.log(warna("  KELOLA MENU", "sian"));
  console.log("   1. Tambah menu          4. Hapus menu");
  console.log("   2. Lihat daftar menu    5. Cari menu");
  console.log("   3. Ubah menu");
  console.log(warna("  KELOLA PESANAN", "sian"));
  console.log("   6. Buat pesanan         9. Batalkan / hapus pesanan");
  console.log("   7. Lihat pesanan       10. Cari pesanan");
  console.log("   8. Ubah pesanan        11. Bayar pesanan");
  console.log(warna("   0. Keluar", "merah"));
  console.log(warna("─".repeat(LEBAR_LAYAR), "abu"));
}

// Fungsi utama: mengulang menu sampai pengguna memilih 0 (keluar)
function main(): void {
  // Penanda perulangan menu, bernilai false saat pengguna memilih keluar
  let jalan: boolean = true;

  while (jalan) {
    tampilkanMenuUtama();
    const pilihan: string = bacaInput("Pilih menu [0-11]");

    // Memanggil fitur sesuai pilihan; pilihan tidak dikenal ditolak pada default
    switch (pilihan) {
      case "1":
        tambahMenu();
        break;
      case "2":
        tampilkanMenu();
        break;
      case "3":
        ubahMenu();
        break;
      case "4":
        hapusMenu();
        break;
      case "5":
        cariMenu();
        break;
      case "6":
        buatPesanan();
        break;
      case "7":
        tampilkanPesanan();
        break;
      case "8":
        ubahPesanan();
        break;
      case "9":
        hapusPesanan();
        break;
      case "10":
        cariPesanan();
        break;
      case "11":
        prosesPembayaran();
        break;
      case "0":
        jalan = false;
        break;
      default:
        cetakPesan("error", "Pilihan tidak valid. Masukkan angka 0 sampai 11.");
    }

    // Menahan layar agar hasil dapat dibaca sebelum menu tampil kembali
    if (jalan) {
      jeda();
    }
  }

  // Pesan penutup setelah perulangan berhenti
  cetakPesan("info", `Terima kasih. Pesanan tercatat di memori: ${daftarPesanan.length}.`);
}


// ---------- Create ----------
// Menambah menu baru; kode menu harus unik
function tambahMenu(): void {
  cetakJudul("TAMBAH MENU BARU");
  const kode: string = bacaDataValid("Kode menu (contoh M07)", "teks").toUpperCase();

  // Kode yang sudah dipakai ditolak agar tidak ada dua menu dengan kode sama
  if (daftarMenu.find((m) => m.kode === kode) !== undefined) {
    cetakPesan("error", `Kode ${kode} sudah dipakai menu lain.`);
    return;
  }

  const nama: string = bacaDataValid("Nama menu", "teks");
  const kategori: string = bacaKategori(false);
  const harga: number = Number(bacaDataValid("Harga satuan (Rp)", "angka"));
  const stok: number = Number(bacaDataValid("Stok awal (porsi)", "stok"));

  // Menyimpan menu baru ke akhir array
  daftarMenu.push({ kode, nama, kategori, harga, stok });
  cetakPesan("sukses", `Menu ${nama} (${kode}) berhasil ditambahkan.`);
}

// Meminta satu item (kode menu dan jumlah) lalu menambahkannya ke daftar item.
// Mengembalikan false bila pengguna menekan Enter (selesai memesan).
function tambahItem(items: ItemPesanan[]): boolean {
  const kode: string = bacaInput("Kode menu (Enter = selesai)").toUpperCase();

  // Enter kosong berarti pengguna selesai menambah item
  if (kode === "") {
    return false;
  }

  const menu: Menu | undefined = daftarMenu.find((m) => m.kode === kode);
  if (menu === undefined) {
    cetakPesan("error", `Kode menu ${kode} tidak ditemukan.`);
  } else if (menu.stok === 0) {
    cetakPesan("error", `${menu.nama} sedang habis.`);
  } else {
    const jumlah: number = Number(
      bacaDataValid(`Jumlah porsi ${menu.nama} (stok ${menu.stok})`, "angka")
    );
    if (jumlah > menu.stok) {
      cetakPesan("error", `Stok tidak cukup. ${menu.nama} tersisa ${menu.stok} porsi.`);
    } else {
      // Menu yang sama dijumlahkan pada baris yang sudah ada, bukan dibuat baris baru
      const itemAda: ItemPesanan | undefined = items.find((i) => i.kodeMenu === kode);
      if (itemAda !== undefined) {
        itemAda.jumlah += jumlah;
      } else {
        items.push({ kodeMenu: kode, jumlah });
      }
      // Stok langsung berkurang sebesar jumlah yang dipesan
      menu.stok -= jumlah;
      cetakPesan("sukses", `${jumlah} x ${menu.nama} ditambahkan.`);
    }
  }
  return true;
}

// Membuat pesanan baru: meja, nama pelanggan, lalu item berulang sampai selesai
function buatPesanan(): void {
  cetakJudul("BUAT PESANAN BARU");
  const noMeja: number = Number(bacaDataValid("Nomor meja", "angka"));
  const namaPelanggan: string = bacaDataValid("Nama pelanggan", "teks");

  tabelMenu(daftarMenu);
  const items: ItemPesanan[] = [];

  // Menambah item berulang sampai pengguna menekan Enter
  let lagi: boolean = true;
  while (lagi) {
    lagi = tambahItem(items);
  }

  // Pesanan tanpa item tidak disimpan
  if (items.length === 0) {
    cetakPesan("info", "Tidak ada item dipesan. Pesanan tidak dibuat.");
    return;
  }

  daftarPesanan.push({ id: idPesananBerikut, noMeja, namaPelanggan, items, status: "Diproses" });
  cetakPesan(
    "sukses",
    `Pesanan #${idPesananBerikut} dibuat. Subtotal ${formatRupiah(hitungSubtotal(items))}.`
  );
  // ID naik satu agar pesanan berikutnya memiliki ID unik
  idPesananBerikut += 1;
}

// ---------- Perhitungan subtotal ----------
// Menjumlahkan harga dikali jumlah untuk setiap item pesanan
function hitungSubtotal(items: ItemPesanan[]): number {
  let subtotal: number = 0;
  for (let i = 0; i < items.length; i++) {
    const menu: Menu | undefined = daftarMenu.find((m) => m.kode === items[i].kodeMenu);
    if (menu !== undefined) {
      subtotal += menu.harga * items[i].jumlah;
    }
  }
  return subtotal;
}

// Menjalankan program. Deklarasi fungsi di bawah ini ter-hoist sehingga aman dipanggil di sini.
main();
