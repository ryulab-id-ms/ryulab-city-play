// Properti Tenda Terop Duka Pelayat (putih-hitam-hijau di depan Rumah Duka)
tambahProperti('tendaDuka', (g, opsi, { kotak, tabung }) => {
  const w = opsi.w || 8.4;
  const d = opsi.d || 5.2;
  const h = 3.05;
  const besi = 0xcbd5e1;
  const putih = 0xf8fafc;
  const hijau = 0x15803d;
  const kuning = 0xfacc15;
  // 4 tiang besi sudut (+ 2 tengah jika lebar)
  for (const sx of [-w / 2 + 0.15, 0, w / 2 - 0.15]) {
    for (const sz of [-d / 2 + 0.15, d / 2 - 0.15]) {
      tabung(g, 0.055, 0.055, h, 8, besi, sx, h / 2, sz);
      kotak(g, 0.22, 0.06, 0.22, 0x334155, sx, 0.03, sz);
    }
  }
  // Atap terop melengkung sederhana (2 bidang miring + bubungan)
  const atapKiri = kotak(g, w + 0.2, 0.10, d * 0.56, putih, 0, h + 0.26, -d * 0.25);
  if (atapKiri.rotation) atapKiri.rotation.x = -0.22;
  const atapKanan = kotak(g, w + 0.2, 0.10, d * 0.56, putih, 0, h + 0.26, d * 0.25);
  if (atapKanan.rotation) atapKanan.rotation.x = 0.22;
  // Rumbai tirai duka hijau-putih-kuning di sekeliling lis atap
  kotak(g, w + 0.22, 0.34, 0.08, hijau, 0, h - 0.08, d / 2);
  kotak(g, w + 0.22, 0.08, 0.10, kuning, 0, h - 0.24, d / 2);
  kotak(g, w + 0.22, 0.34, 0.08, hijau, 0, h - 0.08, -d / 2);
  kotak(g, 0.08, 0.34, d + 0.16, hijau, -w / 2, h - 0.08, 0);
  kotak(g, 0.08, 0.34, d + 0.16, hijau, w / 2, h - 0.08, 0);
  // Tikar/karpet alas di tengah tenda
  kotak(g, w - 0.8, 0.025, d - 0.8, 0x166534, 0, 0.015, 0);
}, { tipe: 'fasilitas' });

