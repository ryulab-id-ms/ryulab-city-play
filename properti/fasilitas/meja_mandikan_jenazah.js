// Properti Meja / Dipan Memandikan Jenazah + Tirai Privasi (Rumah Duka)
tambahProperti('mejaMandikanJenazah', (g, opsi, { kotak, tabung }) => {
  const baja = 0xd8dee4;
  const tirai = 0x166534;
  const alas = 0x94a3b8;
  // Rangka dipan stainless steel + saluran pembuangan bawah
  for (const sx of [-0.46, 0.46]) {
    for (const sz of [-0.96, 0.96]) {
      tabung(g, 0.032, 0.032, 0.78, 8, alas, sx, 0.39, sz);
    }
  }
  kotak(g, 1.04, 0.08, 2.16, baja, 0, 0.79, 0);
  // 4 bantalan melintang penyangga (pengganti batang pisang modern)
  for (const bz of [-0.72, -0.24, 0.24, 0.72]) {
    kotak(g, 0.96, 0.12, 0.14, 0xe2e8f0, 0, 0.88, bz);
  }
  // Tirai privasi setengah-tinggi di sisi belakang & kiri-kanan agar tetap terlihat sopan & jelas
  for (const sx of [-1.25, 1.25]) {
    for (const sz of [-1.35, 1.35]) {
      tabung(g, 0.028, 0.028, 1.75, 6, 0x64748b, sx, 0.88, sz);
    }
  }
  kotak(g, 2.50, 1.25, 0.05, tirai, 0, 1.12, -1.35);
  kotak(g, 0.05, 1.25, 2.70, tirai, -1.25, 1.12, 0);
  kotak(g, 0.05, 0.85, 2.70, tirai, 1.25, 0.88, 0);
}, { tipe: 'fasilitas' });

