// Properti Sekop Kubur (alat Tukang Gali Kubur menggali & menimbun tanah liang lahat)
tambahProperti('sekopKubur', (g, opsi, { tabung, kotak }) => {
  const kayu = 0x78492a;
  const baja = 0x475569;
  const gagang = 0x1f2937;
  // Gagang kayu panjang & handle D di atas
  tabung(g, 0.022, 0.024, 1.05, 7, kayu, 0, 0.56, 0);
  kotak(g, 0.14, 0.035, 0.032, gagang, 0, 1.12, 0);
  kotak(g, 0.025, 0.09, 0.028, gagang, -0.06, 1.08, 0);
  kotak(g, 0.025, 0.09, 0.028, gagang, 0.06, 1.08, 0);
  // Bilah sekop baja sedikit cekung + sedikit tanah
  tabung(g, 0.032, 0.028, 0.12, 7, baja, 0, 0.04, 0);
  const bilah = kotak(g, 0.24, 0.28, 0.024, baja, 0, -0.14, 0.02);
  if (bilah.rotation) bilah.rotation.x = 0.16;
  kotak(g, 0.16, 0.08, 0.028, 0x5c3a21, 0, -0.18, 0.035);
}, { tipe: 'peralatan' });

