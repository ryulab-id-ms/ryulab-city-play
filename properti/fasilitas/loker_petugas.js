// Properti Lemari Loker Petugas / Atlet (properti/fasilitas/loker_petugas.js)
tambahProperti('lokerPetugas', (g, opsi, { kotak }) => {
  const warna = opsi.warna ?? 0x475569;
  const pintu = opsi.warnaPintu ?? 0x64748b;
  const pintuCount = opsi.jumlah ?? 4;
  const lebarPintu = 0.46;
  const w = pintuCount * lebarPintu + 0.12;
  kotak(g, w, 1.95, 0.52, warna, 0, 0.975, 0);
  for (let i = 0; i < pintuCount; i++) {
    const px = -w / 2 + 0.06 + lebarPintu / 2 + i * lebarPintu;
    kotak(g, lebarPintu - 0.04, 1.78, 0.04, pintu, px, 0.98, 0.255);
    // Kisi ventilasi atas & bawah
    for (const vy of [1.66, 1.58, 0.32]) {
      kotak(g, 0.24, 0.024, 0.015, 0x1e293b, px, vy, 0.28);
    }
    kotak(g, 0.025, 0.16, 0.03, 0xd4d8de, px + lebarPintu * 0.32, 1.02, 0.285); // gagang
  }
}, { tipe: 'fasilitas' });

