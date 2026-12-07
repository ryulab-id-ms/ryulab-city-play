// Properti halaman parkir lengkap supermarket: aspal parkir, trotoar paving, zebra cross, kanopi motor,
// shelter troli, palang parkir masuk/keluar, rambu, pot tanaman, tiang lampu, mobil & motor terparkir
tambahProperti('halamanParkir', (g, opsi, { THREE, kotak, tabung }) => {
  const aspal = 0x3b4047;
  const paving = 0xd6d2c7;
  const kanstin = 0x8d9399;
  const garisPutih = 0xf4f6f7;
  const kuningStop = 0xf2c14e;
  const gelap = 0x20252b;

  // 1. Lapisan aspal parkir utama (w=34, d=13.6) & apron sambungan ke jalan raya depan (+Z)
  kotak(g, 34.0, 0.06, 13.6, aspal, 0, 0.03, 0);
  kotak(g, 6.2, 0.06, 1.4, aspal, -13.2, 0.03, 7.3);  // jalur masuk kiri ke jalan raya
  kotak(g, 6.2, 0.06, 1.4, aspal, 13.2, 0.03, 7.3);   // jalur keluar kanan ke jalan raya

  // 2. Trotoar pejalan kaki di depan Supermarket (-Z) + kanstin kuning-hitam berselang
  kotak(g, 34.0, 0.14, 2.5, paving, 0, 0.07, -5.55);
  for (let kx = -16.5; kx <= 16.5; kx += 1.0) {
    kotak(g, 0.96, 0.16, 0.22, Math.abs(Math.round(kx)) % 2 === 0 ? kuningStop : gelap, kx, 0.08, -4.32);
  }
  // Kanstin pembatas tepi halaman kiri & kanan
  for (const sx of [-1, 1]) {
    kotak(g, 0.28, 0.18, 13.6, kanstin, sx * 16.9, 0.09, 0);
  }
  kotak(g, 20.0, 0.18, 0.28, kanstin, 0, 0.09, 6.72); // pembatas taman depan antara gerbang masuk & keluar

  // 3. Zebra Cross penyeberangan depan pintu masuk Supermarket (x = -2.2 .. +2.2)
  for (let zx = -1.8; zx <= 1.8; zx += 0.72) {
    kotak(g, 0.40, 0.018, 2.7, garisPutih, zx, 0.069, -2.7);
  }

  // Panah arah lalu lintas di jalur sirkulasi (z = -2.6)
  for (const [ax, dir] of [[-12.5, 1], [12.5, 1], [0, 1]]) {
    kotak(g, 1.5, 0.016, 0.22, garisPutih, ax, 0.068, -1.2);
    kotak(g, 0.45, 0.016, 0.45, garisPutih, ax + dir * 0.65, 0.068, -1.2).rotation.y = Math.PI / 4;
  }

  // 4. Marka 5 slot parkir mobil di sisi depan kanan/tengah (x = -4.0, 0, +3.6, +7.2, +10.8) + wheel stop
  const posisiSlotMobil = [-4.0, 0, 3.6, 7.2, 10.8];
  for (const sx of posisiSlotMobil) {
    for (const dx of [-1.68, 1.68]) {
      kotak(g, 0.11, 0.018, 4.8, garisPutih, sx + dx, 0.069, 3.6);
    }
    kotak(g, 1.9, 0.11, 0.18, Math.round(sx) % 2 === 0 ? kuningStop : gelap, sx, 0.115, 5.55); // stopper ban
  }

  // 5. Zona parkir motor berkanopi biru transparan digeser ke kanan (x = -11.1 .. -5.3) agar lajur gerbang masuk kiri (-16.1..-11.2) lapang lurus
  kotak(g, 5.8, 0.020, 4.6, 0x354759, -8.2, 0.070, 2.6);
  kotak(g, 5.8, 0.022, 0.12, garisPutih, -8.2, 0.074, 0.32);
  for (const tx of [-10.8, -5.6]) {
    for (const tz of [0.6, 4.5]) {
      tabung(g, 0.06, 0.07, 2.85, 8, gelap, tx, 1.42, tz);
    }
  }
  kotak(g, 5.9, 0.08, 4.5, 0x2665a8, -8.2, 2.86, 2.55, { opacity: 0.72, depthWrite: false });
  kotak(g, 6.0, 0.12, 0.12, gelap, -8.2, 2.84, 0.30);
  kotak(g, 6.0, 0.12, 0.12, gelap, -8.2, 2.84, 4.80);

  // 6. Shelter tempat troli belanja berteduh di sebelah kanan pintu (x = +6.8, z = -5.4)
  for (const tx of [5.4, 8.2]) {
    for (const tz of [-6.2, -4.6]) {
      tabung(g, 0.035, 0.035, 1.75, 8, 0x1e5ca8, tx, 0.92, tz);
    }
  }
  kotak(g, 3.0, 0.06, 1.85, 0x8ad0eb, 6.8, 1.80, -5.4, { opacity: 0.36, depthWrite: false });
  kotak(g, 3.04, 0.08, 0.08, 0x1e5ca8, 6.8, 1.78, -6.30);
  kotak(g, 3.04, 0.08, 0.08, 0x1e5ca8, 6.8, 1.78, -4.50);

  // 7. Penempatan objek properti detail dari file terpisah masing-masing
  if (typeof buatProperti === 'function') {
    // Mobil terparkir di 3 slot (slot x=0 tengah sengaja kosong untuk jalur lalu-lalang/uji)
    buatProperti('mobilParkir', THREE, g, { x: -4.0, y: 0.04, z: 3.4, warna: 0x2f6fb3, putarY: Math.PI });
    buatProperti('mobilParkir', THREE, g, { x: 3.6, y: 0.04, z: 3.4, warna: 0xf0f2f4, putarY: Math.PI });
    buatProperti('mobilParkir', THREE, g, { x: 10.8, y: 0.04, z: 3.4, warna: 0xc0392b, putarY: Math.PI });

    // 2 motor sport & 2 skuter matic terparkir rapi di bawah kanopi kiri
    const daftarParkirRoda2 = [
      { jenis: 'motorParkir', warna: 0xd9473f },
      { jenis: 'skuterMatic', warna: 0xf1f5f9, aksen: 0x2563eb },
      { jenis: 'motorParkir', warna: 0x2f6fb3 },
      { jenis: 'skuterMatic', warna: 0x222933, aksen: 0xe67e22 }
    ];
    daftarParkirRoda2.forEach((m, idx) => {
      buatProperti(m.jenis, THREE, g, { x: -10.15 + idx * 1.30, y: 0.04, z: 2.5, warna: m.warna, aksen: m.aksen, putarY: Math.PI });
    });

    // 4 troli belanja di shelter troli (saling bersarang rapi)
    for (let t = 0; t < 4; t++) {
      buatProperti('troli', THREE, g, { x: 5.9 + t * 0.58, y: 0.12, z: -5.4, putarY: -Math.PI / 2, warna: t % 2 ? 0x1e5ca8 : 0xc0392b });
    }

    // Pot tanaman hijau penghias trotoar depan
    for (const px of [-15.2, -5.2, 10.6, 15.2]) {
      buatProperti('potTanaman', THREE, g, { x: px, y: 0.12, z: -5.4 });
    }

    // Palang parkir otomatis gerbang masuk (kiri) & keluar (kanan) — tertutup awal, terbuka otomatis hanya oleh sensor kendaraan
    buatProperti('palangParkir', THREE, g, { x: -16.1, y: 0.04, z: 5.9, arah: 1, panjang: 3.1, terbuka: false });
    buatProperti('palangParkir', THREE, g, { x: 16.1, y: 0.04, z: 5.9, arah: -1, panjang: 3.1, terbuka: false });

    // Rambu P ditempatkan di tepi kanstin pembatas depan agar lajur masuk/keluar bebas hambatan
    buatProperti('rambuParkir', THREE, g, { x: -9.6, y: 0.04, z: 6.5, teks: 'MOTOR', sub: 'KHUSUS RODA 2' });
    buatProperti('rambuParkir', THREE, g, { x: 9.4, y: 0.04, z: 6.5, teks: 'PARKIR', sub: 'MOBIL GRATIS' });

    // 2 Tiang lampu LED ganda di sisi kiri & kanan trotoar parkir
    buatProperti('tiangLampu', THREE, g, { x: -11.4, y: 0.12, z: -4.4, duaLengan: true, tinggi: 5.0 });
    buatProperti('tiangLampu', THREE, g, { x: 12.2, y: 0.12, z: -4.4, duaLengan: true, tinggi: 5.0 });
  }
});

