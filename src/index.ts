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

// Menjalankan program.
main();

// ---------- Input dan validasi ----------
// Membaca satu baris teks dari keyboard lalu memangkas spasi di tepi
function bacaInput(pertanyaan: string): string {
  return readlineSync.question(`  ${warna("›", "sian")} ${pertanyaan}: `).trim();
}

// Teks dianggap valid bila tidak kosong
function validasiTeks(teks: string): boolean {
  return teks !== "";
}

// Angka dianggap valid bila bilangan bulat dan tidak kurang dari batas minimal
function validasiAngka(teks: string, minimal: number): boolean {
  const angka: number = Number(teks);
  const bukanAngka: boolean = teks === "" || isNaN(angka);
  return !bukanAngka && Number.isInteger(angka) && angka >= minimal;
}

// Membaca input dan mengulang pertanyaan sampai valid.
// jenis "teks": tidak boleh kosong, "angka": bulat >= 1, "stok": bulat >= 0.
// Bila bolehKosong bernilai true, Enter kosong diterima dan mengembalikan "".
function bacaDataValid(
  pertanyaan: string,
  jenis: "teks" | "angka" | "stok",
  bolehKosong: boolean = false
): string {
  const minimal: number = jenis === "stok" ? 0 : 1;
  let teks: string = "";
  let valid: boolean;

  do {
    valid = true;
    teks = bacaInput(pertanyaan);

    if (bolehKosong && teks === "") {
      return "";
    }
    // Pemeriksaan isian teks
    if (jenis === "teks" && !validasiTeks(teks)) {
      cetakPesan("error", "Isian tidak boleh kosong.");
      valid = false;
    }
    // Pemeriksaan isian angka
    if (jenis !== "teks" && !validasiAngka(teks, minimal)) {
      cetakPesan("error", `Masukkan bilangan bulat minimal ${minimal}.`);
      valid = false;
    }
  } while (!valid);

  return teks;
}

// Membaca konfirmasi Y/N; mengembalikan true bila pengguna menjawab Y
function bacaKonfirmasi(pertanyaan: string): boolean {
  let jawaban: string = "";
  while (jawaban !== "Y" && jawaban !== "N") {
    jawaban = bacaInput(`${pertanyaan} (Y/N)`).toUpperCase();
    if (jawaban !== "Y" && jawaban !== "N") {
      cetakPesan("error", "Jawab dengan Y atau N.");
    }
  }
  return jawaban === "Y";
}

// Membaca kategori menu dari tiga pilihan; Enter kosong diterima bila bolehKosong true
function bacaKategori(bolehKosong: boolean): string {
  let hasil: string = "";
  let selesai: boolean = false;

  while (!selesai) {
    const catatan: string = bolehKosong ? ", Enter = tetap" : "";
    const pilihan: string = bacaInput(`Kategori [1] Makanan [2] Minuman [3] Camilan${catatan}`);
    selesai = true;

    switch (pilihan) {
      case "1":
        hasil = "Makanan";
        break;
      case "2":
        hasil = "Minuman";
        break;
      case "3":
        hasil = "Camilan";
        break;
      case "":
        // Enter kosong hanya sah pada mode opsional
        if (!bolehKosong) {
          cetakPesan("error", "Kategori wajib dipilih.");
          selesai = false;
        }
        break;
      default:
        cetakPesan("error", "Pilihan kategori tidak valid.");
        selesai = false;
    }
  }
  return hasil;
}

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

// ---------- Read ----------
// Mencetak daftar menu sebagai tabel; stok 0 ditandai Habis
function tabelMenu(daftar: Menu[]): void {
  const baris: string[][] = [];
  for (let i = 0; i < daftar.length; i++) {
    const m: Menu = daftar[i];
    const stok: string = m.stok === 0 ? warna("Habis", "merah") : String(m.stok);
    baris.push([String(i + 1), m.kode, m.nama, m.kategori, formatRupiah(m.harga), stok]);
  }
  cetakTabel(["No", "Kode", "Nama Menu", "Kategori", "Harga", "Stok"], baris, [0, 4, 5]);
}

// Mencetak daftar pesanan sebagai tabel
function tabelPesanan(daftar: Pesanan[]): void {
  const baris: string[][] = [];
  for (const p of daftar) {
    const porsi: number = p.items.reduce((jumlah, i) => jumlah + i.jumlah, 0);
    baris.push([
      String(p.id),
      String(p.noMeja),
      p.namaPelanggan,
      String(porsi),
      formatRupiah(hitungTagihan(p.items).total),
      warnaStatus(p.status),
    ]);
  }
  cetakTabel(["ID", "Meja", "Pelanggan", "Porsi", "Total", "Status"], baris, [0, 1, 3, 4]);
}

// Mencetak detail lengkap satu menu
function tampilkanDetailMenu(menu: Menu): void {
  cetakJudul(`DETAIL MENU ${menu.kode}`);
  cetakDetail([
    ["Nama", menu.nama],
    ["Kategori", menu.kategori],
    ["Harga", formatRupiah(menu.harga)],
    ["Stok", `${menu.stok} porsi`],
  ]);
}

// Mencetak detail lengkap satu pesanan beserta rincian tagihan
function tampilkanDetailPesanan(pesanan: Pesanan): void {
  cetakJudul(`DETAIL PESANAN #${pesanan.id}`);
  cetakDetail([
    ["Nomor meja", String(pesanan.noMeja)],
    ["Pelanggan", pesanan.namaPelanggan],
    ["Status", warnaStatus(pesanan.status)],
  ]);

  // Satu baris tabel untuk setiap item pesanan
  const baris: string[][] = [];
  pesanan.items.forEach((item) => {
    const menu: Menu | undefined = daftarMenu.find((m) => m.kode === item.kodeMenu);
    const harga: number = menu === undefined ? 0 : menu.harga;
    const nama: string = menu === undefined ? "(menu tidak ditemukan)" : menu.nama;
    baris.push([item.kodeMenu, nama, formatRupiah(harga), String(item.jumlah), formatRupiah(harga * item.jumlah)]);
  });
  cetakTabel(["Kode", "Menu", "Harga", "Jumlah", "Subtotal"], baris, [2, 3, 4]);

  const t: Tagihan = hitungTagihan(pesanan.items);
  cetakDetail([
    ["Subtotal", formatRupiah(t.subtotal)],
    [`Diskon ${PERSEN_DISKON}%`, formatDiskon(t.diskon)],
    [`Pajak ${PERSEN_PAJAK}%`, formatRupiah(t.pajak)],
    ["Total", warna(formatRupiah(t.total), "tebal")],
  ]);
}

// Menampilkan seluruh menu, lalu detail satu menu berdasarkan kode
function tampilkanMenu(): void {
  cetakJudul("DAFTAR MENU");

  // Pesan khusus bila data kosong
  if (daftarMenu.length === 0) {
    cetakPesan("info", "Data menu masih kosong.");
    return;
  }
  tabelMenu(daftarMenu);
  cetakPesan("info", `Total ${daftarMenu.length} menu.`);

  // Detail opsional: Enter kosong kembali ke menu utama
  const kode: string = bacaInput("Kode menu untuk melihat detail (Enter = kembali)").toUpperCase();
  if (kode !== "") {
    const menu: Menu | undefined = daftarMenu.find((m) => m.kode === kode);
    if (menu === undefined) {
      cetakPesan("error", `Kode menu ${kode} tidak ditemukan.`);
    } else {
      tampilkanDetailMenu(menu);
    }
  }
}

// Menampilkan seluruh pesanan, lalu detail satu pesanan berdasarkan ID
function tampilkanPesanan(): void {
  cetakJudul("DAFTAR PESANAN");

  // Pesan khusus bila belum ada pesanan
  if (daftarPesanan.length === 0) {
    cetakPesan("info", "Belum ada pesanan.");
    return;
  }
  tabelPesanan(daftarPesanan);
  cetakPesan("info", `Total ${daftarPesanan.length} pesanan.`);

  // Detail opsional: Enter kosong kembali ke menu utama
  const idTeks: string = bacaInput("ID pesanan untuk melihat detail (Enter = kembali)");
  if (idTeks !== "") {
    const pesanan: Pesanan | undefined = daftarPesanan.find((p) => p.id === Number(idTeks));
    if (pesanan === undefined) {
      cetakPesan("error", `Pesanan dengan ID ${idTeks} tidak ditemukan.`);
    } else {
      tampilkanDetailPesanan(pesanan);
    }
  }
}

// ---------- Delete ----------
// Mengembalikan stok menu sebesar jumlah item pada pesanan
function kembalikanStok(pesanan: Pesanan): void {
  for (const item of pesanan.items) {
    const menu: Menu | undefined = daftarMenu.find((m) => m.kode === item.kodeMenu);
    if (menu !== undefined) {
      menu.stok += item.jumlah;
    }
  }
}

// Menghapus menu berdasarkan kode setelah konfirmasi
function hapusMenu(): void {
  cetakJudul("HAPUS MENU");
  if (daftarMenu.length === 0) {
    cetakPesan("info", "Data menu masih kosong.");
    return;
  }
  tabelMenu(daftarMenu);

  const kode: string = bacaDataValid("Kode menu yang dihapus", "teks").toUpperCase();
  const indeks: number = daftarMenu.findIndex((m) => m.kode === kode);
  if (indeks === -1) {
    cetakPesan("error", `Kode menu ${kode} tidak ditemukan.`);
    return;
  }

  // Menu yang masih tercatat pada pesanan tidak boleh dihapus agar tagihan tetap benar
  const dipakai: Pesanan | undefined = daftarPesanan.find((p) => p.items.some((i) => i.kodeMenu === kode));
  if (dipakai !== undefined) {
    cetakPesan("error", `Menu masih tercatat pada pesanan #${dipakai.id} dan tidak dapat dihapus.`);
    return;
  }

  if (bacaKonfirmasi(`Hapus menu ${daftarMenu[indeks].nama}?`)) {
    daftarMenu.splice(indeks, 1);
    cetakPesan("sukses", `Menu ${kode} berhasil dihapus.`);
  } else {
    cetakPesan("info", "Penghapusan dibatalkan.");
  }
}

// Membatalkan dan menghapus pesanan berdasarkan ID setelah konfirmasi.
// Stok dikembalikan bila pesanan masih berstatus Diproses.
function hapusPesanan(): void {
  cetakJudul("BATALKAN / HAPUS PESANAN");
  if (daftarPesanan.length === 0) {
    cetakPesan("info", "Belum ada pesanan.");
    return;
  }
  tabelPesanan(daftarPesanan);

  const id: number = Number(bacaDataValid("ID pesanan yang dihapus", "angka"));
  const indeks: number = daftarPesanan.findIndex((p) => p.id === id);
  if (indeks === -1) {
    cetakPesan("error", `Pesanan dengan ID ${id} tidak ditemukan.`);
    return;
  }

  const pesanan: Pesanan = daftarPesanan[indeks];
  if (bacaKonfirmasi(`Hapus pesanan #${id} atas nama ${pesanan.namaPelanggan}?`)) {
    // Hanya pesanan Diproses yang stoknya dikembalikan; pesanan Lunas sudah terjual
    if (pesanan.status === "Diproses") {
      kembalikanStok(pesanan);
      cetakPesan("info", "Stok menu dikembalikan.");
    }
    daftarPesanan.splice(indeks, 1);
    cetakPesan("sukses", `Pesanan #${id} berhasil dihapus.`);
  } else {
    cetakPesan("info", "Penghapusan dibatalkan.");
  }
}

// ---------- Update ---------
// Mengubah data menu; pengguna memilih kolom yang diubah sampai memilih selesai
function ubahMenu(): void {
  cetakJudul("UBAH MENU");
  if (daftarMenu.length === 0) {
    cetakPesan("info", "Data menu masih kosong.");
    return;
  }
  tabelMenu(daftarMenu);

  const kode: string = bacaDataValid("Kode menu yang diubah", "teks").toUpperCase();
  const menu: Menu | undefined = daftarMenu.find((m) => m.kode === kode);
  if (menu === undefined) {
    cetakPesan("error", `Kode menu ${kode} tidak ditemukan.`);
    return;
  }

  let selesai: boolean = false;
  while (!selesai) {
    // Nilai saat ini ditampilkan sebelum pengguna memilih kolom
    tampilkanDetailMenu(menu);
    const pilihan: string = bacaInput("Ubah [1] Nama [2] Kategori [3] Harga [4] Stok [0] Selesai");

    switch (pilihan) {
      case "1":
        menu.nama = bacaDataValid(`Nama baru (lama: ${menu.nama})`, "teks");
        cetakPesan("sukses", "Nama menu diperbarui.");
        break;
      case "2":
        menu.kategori = bacaKategori(false);
        cetakPesan("sukses", "Kategori menu diperbarui.");
        break;
      case "3":
        menu.harga = Number(bacaDataValid(`Harga baru (lama: ${formatRupiah(menu.harga)})`, "angka"));
        cetakPesan("sukses", "Harga menu diperbarui.");
        break;
      case "4":
        menu.stok = Number(bacaDataValid(`Stok baru (lama: ${menu.stok})`, "stok"));
        cetakPesan("sukses", "Stok menu diperbarui.");
        break;
      case "0":
        selesai = true;
        break;
      default:
        cetakPesan("error", "Pilihan tidak valid. Masukkan 0 sampai 4.");
    }
  }
}

// Mengubah jumlah satu item pada pesanan dan menyesuaikan stok menu
function ubahJumlahItem(pesanan: Pesanan): void {
  const kode: string = bacaDataValid("Kode menu pada pesanan", "teks").toUpperCase();
  const item: ItemPesanan | undefined = pesanan.items.find((i) => i.kodeMenu === kode);
  const menu: Menu | undefined = daftarMenu.find((m) => m.kode === kode);
  if (item === undefined || menu === undefined) {
    cetakPesan("error", `Menu ${kode} tidak ada pada pesanan ini.`);
    return;
  }

  const baru: number = Number(bacaDataValid(`Jumlah baru (lama: ${item.jumlah}, 0 = hapus item)`, "stok"));
  // Selisih positif berarti porsi bertambah dan memakai stok; negatif mengembalikan stok
  const selisih: number = baru - item.jumlah;

  if (selisih > menu.stok) {
    cetakPesan("error", `Stok tidak cukup. ${menu.nama} tersisa ${menu.stok} porsi.`);
  } else if (baru === 0 && pesanan.items.length === 1) {
    cetakPesan("error", "Pesanan harus memiliki minimal satu item. Gunakan pilihan batalkan pesanan.");
  } else {
    menu.stok -= selisih;
    if (baru === 0) {
      // Item dengan jumlah 0 dibuang dari pesanan
      pesanan.items.splice(pesanan.items.indexOf(item), 1);
    } else {
      item.jumlah = baru;
    }
    cetakPesan("sukses", "Jumlah item diperbarui.");
  }
}

// Mengubah pesanan berstatus Diproses: tambah item, ubah jumlah, atau batalkan
function ubahPesanan(): void {
  cetakJudul("UBAH PESANAN");
  if (daftarPesanan.length === 0) {
    cetakPesan("info", "Belum ada pesanan.");
    return;
  }
  tabelPesanan(daftarPesanan);

  const id: number = Number(bacaDataValid("ID pesanan yang diubah", "angka"));
  const pesanan: Pesanan | undefined = daftarPesanan.find((p) => p.id === id);
  if (pesanan === undefined) {
    cetakPesan("error", `Pesanan dengan ID ${id} tidak ditemukan.`);
    return;
  }
  // Pesanan Lunas atau Dibatalkan tidak boleh diubah lagi
  if (pesanan.status !== "Diproses") {
    cetakPesan("error", `Pesanan berstatus ${pesanan.status} tidak dapat diubah.`);
    return;
  }

  let selesai: boolean = false;
  while (!selesai) {
    tampilkanDetailPesanan(pesanan);
    const pilihan: string = bacaInput("[1] Tambah item [2] Ubah jumlah [3] Batalkan pesanan [0] Selesai");

    switch (pilihan) {
      case "1": {
        // Menambah item berulang sampai pengguna menekan Enter
        let lagi: boolean = true;
        while (lagi) {
          lagi = tambahItem(pesanan.items);
        }
        break;
      }
      case "2":
        ubahJumlahItem(pesanan);
        break;
      case "3":
        if (bacaKonfirmasi("Batalkan pesanan ini?")) {
          kembalikanStok(pesanan);
          pesanan.status = "Dibatalkan";
          cetakPesan("sukses", "Pesanan dibatalkan dan stok dikembalikan.");
          selesai = true;
        }
        break;
      case "0":
        selesai = true;
        break;
      default:
        cetakPesan("error", "Pilihan tidak valid. Masukkan 0 sampai 3.");
    }
  }
}

// ---------- Search ----------
// Mencari menu berdasarkan kata kunci nama (tidak sensitif huruf besar/kecil) dan filter kategori
function cariMenu(): void {
  cetakJudul("CARI MENU");
  const kataKunci: string = bacaInput("Kata kunci nama menu (Enter = semua)").toLowerCase();
  const pilihan: string = bacaInput("Filter kategori [1] Semua [2] Makanan [3] Minuman [4] Camilan");

  // Kategori kosong berarti semua kategori diterima
  let kategori: string = "";
  switch (pilihan) {
    case "2":
      kategori = "Makanan";
      break;
    case "3":
      kategori = "Minuman";
      break;
    case "4":
      kategori = "Camilan";
      break;
    case "1":
      break;
    default:
      cetakPesan("peringatan", "Pilihan filter tidak dikenal. Semua kategori dipakai.");
  }

  const hasil: Menu[] = daftarMenu.filter(
    (m) => m.nama.toLowerCase().includes(kataKunci) && (kategori === "" || m.kategori === kategori)
  );

  if (hasil.length === 0) {
    cetakPesan("info", "Tidak ada menu yang cocok.");
  } else {
    tabelMenu(hasil);
    cetakPesan("info", `Ditemukan ${hasil.length} menu.`);
  }
}

// Mencari pesanan berdasarkan ID, nomor meja, atau nama pelanggan, dengan filter status
function cariPesanan(): void {
  cetakJudul("CARI PESANAN");
  const jenis: string = bacaInput("Cari berdasarkan [1] ID [2] Nomor meja [3] Nama pelanggan");
  const kataKunci: string = bacaDataValid("Kata kunci", "teks").toLowerCase();
  const status: string = bacaInput("Filter status Diproses/Lunas/Dibatalkan (Enter = semua)").toLowerCase();

  let hasil: Pesanan[] = [];
  switch (jenis) {
    case "1":
      hasil = daftarPesanan.filter((p) => String(p.id) === kataKunci);
      break;
    case "2":
      hasil = daftarPesanan.filter((p) => String(p.noMeja) === kataKunci);
      break;
    case "3":
      hasil = daftarPesanan.filter((p) => p.namaPelanggan.toLowerCase().includes(kataKunci));
      break;
    default:
      cetakPesan("error", "Jenis pencarian tidak valid.");
      return;
  }
// Filter status diterapkan setelah pencarian utama
  if (status !== "") {
    hasil = hasil.filter((p) => p.status.toLowerCase() === status);
  }

  if (hasil.length === 0) {
    cetakPesan("info", "Tidak ada pesanan yang cocok.");
  } else {
    tabelPesanan(hasil);
    cetakPesan("info", `Ditemukan ${hasil.length} pesanan.`);
  }
}

// ---------- Perhitungan tagihan ----------
// Diskon berlaku bila subtotal mencapai BATAS_DISKON
function hitungDiskon(subtotal: number): number {
  let diskon: number = 0;
  if (subtotal >= BATAS_DISKON) {
    let tarif: number = PERSEN_DISKON;
    tarif /= 100;
    diskon = subtotal;
    diskon *= tarif;
  }
  return Math.round(diskon);
}

// Pajak dihitung dari nilai setelah diskon
function hitungPajak(kenaPajak: number): number {
  return Math.round((kenaPajak * PERSEN_PAJAK) / 100);
}

// Total = subtotal - diskon + pajak, dibulatkan ke atas pada kelipatan Rp100
function hitungTotal(subtotal: number, diskon: number, pajak: number): number {
  let total: number = subtotal;
  total -= diskon;
  total += pajak;
  // Sisa bagi 100 yang tidak nol dibulatkan ke atas
  const sisa: number = total % 100;
  if (sisa !== 0) {
    total += 100 - sisa;
  }
  return total;
}

// Kembalian = uang dibayar - total tagihan
function hitungKembalian(dibayar: number, total: number): number {
  return dibayar - total;
}

// Menggabungkan seluruh perhitungan menjadi satu rincian tagihan
function hitungTagihan(items: ItemPesanan[]): Tagihan {
  const subtotal: number = hitungSubtotal(items);
  const diskon: number = hitungDiskon(subtotal);
  const pajak: number = hitungPajak(subtotal - diskon);
  return { subtotal, diskon, pajak, total: hitungTotal(subtotal, diskon, pajak) };
}

// ---------- Pembayaran ----------
// Mencetak struk pembayaran
function cetakStruk(pesanan: Pesanan, t: Tagihan, dibayar: number, kembalian: number): void {
  const garis: string = "─".repeat(LEBAR_LAYAR);
  const baris = (kiri: string, kanan: string): string =>
    `  ${kiri}${" ".repeat(Math.max(1, LEBAR_LAYAR - 4 - panjangTampil(kiri) - panjangTampil(kanan)))}${kanan}`;

  console.log("");
  cetakBanner([warna(NAMA_RESTORAN, "tebal"), "STRUK PEMBAYARAN"]);
  console.log(`  ${new Date().toLocaleString("id-ID")}`);
  console.log(`  Pesanan #${pesanan.id}  |  Meja ${pesanan.noMeja}  |  ${pesanan.namaPelanggan}`);
  console.log(warna(garis, "abu"));
  pesanan.items.forEach((item) => {
    const menu: Menu | undefined = daftarMenu.find((m) => m.kode === item.kodeMenu);
    const harga: number = menu === undefined ? 0 : menu.harga;
    const nama: string = menu === undefined ? item.kodeMenu : menu.nama;
    console.log(baris(`${nama} x${item.jumlah}`, formatRupiah(harga * item.jumlah)));
  });
  console.log(warna(garis, "abu"));
  console.log(baris("Subtotal", formatRupiah(t.subtotal)));
  console.log(baris(`Diskon ${PERSEN_DISKON}%`, formatDiskon(t.diskon)));
  console.log(baris(`Pajak ${PERSEN_PAJAK}%`, formatRupiah(t.pajak)));
  console.log(baris(warna("TOTAL", "tebal"), warna(formatRupiah(t.total), "tebal")));
  console.log(baris("Tunai", formatRupiah(dibayar)));
  console.log(baris("Kembalian", formatRupiah(kembalian)));
  console.log(warna(garis, "abu"));
  console.log(warna("  Terima kasih atas kunjungan Anda.", "abu"));
}

// Memproses pembayaran tunai pesanan berstatus Diproses
function prosesPembayaran(): void {
  cetakJudul("PEMBAYARAN PESANAN");
  const belumLunas: Pesanan[] = daftarPesanan.filter((p) => p.status === "Diproses");
  if (belumLunas.length === 0) {
    cetakPesan("info", "Tidak ada pesanan yang menunggu pembayaran.");
    return;
  }
  tabelPesanan(belumLunas);

  const id: number = Number(bacaDataValid("ID pesanan yang dibayar", "angka"));
  const pesanan: Pesanan | undefined = daftarPesanan.find((p) => p.id === id);

  // Tiga tingkat pemeriksaan: pesanan ada, status Diproses, lalu uang cukup
  if (pesanan !== undefined) {
    if (pesanan.status === "Diproses") {
      const tagihan: Tagihan = hitungTagihan(pesanan.items);
      tampilkanDetailPesanan(pesanan);
      const dibayar: number = Number(bacaDataValid("Uang dibayar (Rp)", "angka"));

      if (dibayar >= tagihan.total) {
        const kembalian: number = hitungKembalian(dibayar, tagihan.total);
        pesanan.status = "Lunas";
        cetakStruk(pesanan, tagihan, dibayar, kembalian);
        cetakPesan("sukses", `Pesanan #${pesanan.id} lunas.`);
      } else {
        const kurang: number = tagihan.total - dibayar;
        cetakPesan("error", `Uang kurang ${formatRupiah(kurang)}. Pembayaran dibatalkan.`);
      }
    } else {
      cetakPesan("error", `Pesanan #${id} berstatus ${pesanan.status} dan tidak dapat dibayar.`);
    }
  } else {
    cetakPesan("error", `Pesanan dengan ID ${id} tidak ditemukan.`);
  }
}