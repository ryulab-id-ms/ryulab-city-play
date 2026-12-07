// Properti fasilitas: Pembatas jalan 2 jalur (kanstin beton berreflektor & tanaman tengah jalan)
tambahProperti('pembatasJalan', (g, opsi, { kotak, tabung }) => {
  const panjang = opsi.panjang || 6.0;
  const beton = 0xcbd5e1;
  const dasar = 0x64748b;
  const kuning = 0xf59e0b;
  const hitam = 0x1e293b;
  const hijau = 0x2f855a;

  // 1. Alas kanstin beton miring bertangga pemisah jalur kiri & kanan
  kotak(g, 0.62, 0.14, panjang, dasar, 0, 0.07, 0);
  kotak(g, 0.44, 0.24, panjang - 0.06, beton, 0, 0.24, 0);

  // 2. Pola cat belang kuning-hitam agar terlihat jelas oleh pengendara siang & malam
  const seg = Math.max(4, Math.floor(panjang / 0.8));
  const stepZ = panjang / seg;
  for (let i = 0; i < seg; i++) {
    const cz = -panjang * 0.5 + stepZ * (i + 0.5);
    const w = i % 2 === 0 ? kuning : hitam;
    kotak(g, 0.46, 0.10, stepZ * 0.88, w, 0, 0.28, cz);
  }

  // 3. Tanaman penghias median + patok reflektor kecil di kedua ujung
  for (let i = 0; i < 3; i++) {
    const pz = -panjang * 0.30 + i * (panjang * 0.30);
    tabung(g, 0.16, 0.14, 0.26, 8, hijau, 0, 0.44, pz);
  }
  for (const sz of [-1, 1]) {
    tabung(g, 0.055, 0.055, 0.62, 8, kuning, 0, 0.36, sz * (panjang * 0.46));
    kotak(g, 0.09, 0.09, 0.09, 0xfef08a, 0, 0.66, sz * (panjang * 0.46));
  }
}, { tipe: 'fasilitas' });

