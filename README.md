# Keysha Florist — Website Katalog & Pemesanan

Website toko bunga **Keysha Florist** (Bitung Jaya, Cikupa, Kabupaten Tangerang): landing page,
katalog produk, keranjang, dan checkout lewat WhatsApp. Tidak memakai backend, database, atau
payment gateway — pesanan dikirim sebagai pesan WhatsApp yang sudah terisi otomatis.

## Fitur

- **Katalog produk** dengan filter kategori (Buket, Papan Bunga, Duka Cita, Dekorasi, Kalung Bunga).
- **Keranjang** yang tersimpan di LocalStorage (tetap ada saat halaman ditutup).
- **Catatan kustom per produk**: teks ucapan, nama pengirim, warna, dan permintaan lain ikut masuk ke pesan WhatsApp.
- **Checkout via WhatsApp** dengan pesan pesanan otomatis. Produk tanpa harga tetap bisa dipesan
  dan tampil sebagai "Hubungi untuk harga".
- **Halaman Tentang**: profil toko, alamat, jam operasional, kontak, dan media sosial.
- Animasi halus saat pindah halaman dan saat di-scroll (otomatis nonaktif jika perangkat memilih *reduce motion*) tampilan responsif.

## Teknologi

React 19 · Vite · React Router · Lucide Icons · oxlint · Node test runner

## Memulai

Prasyarat: **Node.js `^20.19` atau `>=22.12`**.

## Catatan

Logo, banner, foto produk, dan data toko adalah milik Keysha Florist. Gunakan hanya dengan izin pemilik.
