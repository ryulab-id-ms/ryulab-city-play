// Properti Cangkul Petani (properti/peralatan/cangkul.js)
// Menggantikan pembuatan cangkul inline di sawah_kebun_sayur.js & kebun_jagung.js
tambahProperti('cangkul', (g, opsi, { kotak, tabung }) => {
  const kayu = opsi.warnaGagang ?? 0x8a5a37;
  const baja = opsi.warna ?? 0x475569;
  const tajam = 0xcbd5e1;
  tabung(g, 0.025, 0.027, 1.24, 8, kayu, 0, 0.62, 0);
  kotak(g, 0.09, 0.09, 0.09, 0x334155, 0, 1.20, 0); // kerah pengikat bilah
  const bilah = kotak(g, 0.28, 0.034, 0.26, baja, 0, 1.17, -0.14);
  bilah.rotation.x = 0.26;
  const mata = kotak(g, 0.28, 0.018, 0.055, tajam, 0, 1.14, -0.26);
  mata.rotation.x = 0.26;
}, { tipe: 'peralatan' });

