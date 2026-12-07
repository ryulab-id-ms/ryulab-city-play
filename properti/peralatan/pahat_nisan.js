// Properti Pahat & Palu Ukir Nisan (alat Tukang Ukir Nisan)
tambahProperti('pahatNisan', (g, opsi, { tabung, kotak }) => {
  // Palu kayu pengrajin
  tabung(g, 0.018, 0.020, 0.28, 7, 0x8a5a37, 0, 0.12, 0);
  kotak(g, 0.16, 0.085, 0.085, 0x5c3a21, 0, 0.27, 0);
  // Pahat baja runcing
  tabung(g, 0.016, 0.016, 0.12, 6, 0x92400e, 0.09, 0.06, 0.05);
  kotak(g, 0.022, 0.14, 0.014, 0x94a3b8, 0.09, -0.05, 0.05);
}, { tipe: 'peralatan' });

