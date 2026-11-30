// Konfigurasi toko Keysha Florist (data dari dokumen pemilik).
// Nilai kosong ('') = belum tersedia; halaman menyembunyikan/menandainya.
export const storeConfig = {
  name: 'Keysha Florist',
  tagline: 'Fresh Flowers, Brighter Moments.',
  // Nomor WhatsApp utama untuk checkout. Boleh "0812...", "+62 812...", atau "62812...".
  whatsappNumber: '085860352474',
}

// Profil toko untuk halaman Tentang. Satu string = satu paragraf.
export const aboutConfig = {
  story: [
    'Keysha Florist merupakan usaha yang bergerak di bidang penjualan bunga dan jasa pembuatan berbagai rangkaian bunga. Kami menyediakan berbagai pilihan produk, mulai dari bunga segar, bunga artificial, buket, papan bunga, karangan bunga duka cita, hingga rangkaian bunga untuk berbagai acara dan kebutuhan khusus.',
    'Dengan pengalaman dalam bidang penjualan bunga sejak tahun 2008, Keysha Florist berkomitmen untuk memberikan produk berkualitas, rangkaian yang menarik, serta pelayanan yang disesuaikan dengan kebutuhan pelanggan.',
    'Kami berlokasi di Bitung Jaya, Kecamatan Cikupa, Kabupaten Tangerang, dan melayani pemesanan untuk wilayah Tangerang dan sekitarnya.',
  ],
  address:
    'Jl. Raya Serang, Jl. Kp. Pulo No. 12, RT.12/RW.05, Bitung Jaya, Kecamatan Cikupa, Kabupaten Tangerang, Banten 15710.',
  mapsUrl: 'https://maps.app.goo.gl/Q4NsvPAisEKgLPzk9',
  // Koordinat toko untuk kotak peta kecil di halaman Tentang. null = peta tidak ditampilkan.
  // Cara ambil: Google Maps > klik kanan pada titik toko > klik angka koordinat (salin), mis. "-6.2012, 106.5123"
  // -> angka pertama = lat, angka kedua = lng.
  mapsCoords: { lat: null, lng: null },
  // Opsional: URL embed manual (Bagikan > Sematkan peta). Dipakai hanya bila mapsCoords kosong.
  mapsEmbedUrl:
    'https://www.google.com/maps/embed?pb=!1m13!1m8!1m3!1d412.5128569882408!2d106.5382742!3d-6.2213614!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zNsKwMTMnMTYuNyJTIDEwNsKwMzInMTguNSJF!5e1!3m2!1sid!2sid!4v1796046864817!5m2!1sid!2sid',
  hours: [{ day: 'Senin – Minggu', time: '08.00 – 23.00 WIB' }],
  // Nomor WhatsApp tambahan (hanya ditampilkan di halaman Tentang).
  extraWhatsappNumbers: ['088213057412'],
  email: '', // belum tersedia
  social: {
    instagram: 'https://www.instagram.com/keyshafloristbitung/',
    facebook: '', // belum tersedia
    tiktok: 'https://www.tiktok.com/@keyshaflorist_?_r=1&_t=ZS-9BlmB7eWGl6',
  },
}
