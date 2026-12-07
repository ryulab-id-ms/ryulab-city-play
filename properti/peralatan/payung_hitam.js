// Properti Payung Hitam Duka (dibawa NPC pelayat saat prosesi pemakaman)
tambahProperti('payungHitam', (g, opsi, { tabung, kerucut, bola }) => {
  const hitam = 0x111318;
  const besi = 0x475569;
  const kayu = 0x3b2618;
  // Tangkai panjang payung & pegangan bawah
  tabung(g, 0.014, 0.014, 0.96, 6, besi, 0, 0.48, 0);
  tabung(g, 0.026, 0.024, 0.14, 6, kayu, 0, 0.06, 0);
  // Kanopi payung hitam melebar 8 sisi (melindungi kepala pelayat)
  kerucut(g, 0.58, 0.24, 8, hitam, 0, 0.96, 0);
  kerucut(g, 0.54, 0.18, 8, 0x1f242d, 0, 0.94, 0);
  // Ujung ferrule runcing di atas
  tabung(g, 0.008, 0.016, 0.09, 6, besi, 0, 1.11, 0);
  bola(g, 0.022, 6, 5, besi, 0, 0.85, 0);
}, { tipe: 'peralatan' });

