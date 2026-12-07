// Properti Mesin Kompresor Angin Bengkel & Tambal Ban (properti/fasilitas/kompresor_angin.js)
// Menggantikan pembuatan kompresor inline di tambal_ban.js & bengkel_motor.js
tambahProperti('kompresorAngin', (g, opsi, { tabung, kotak, cincin }) => {
  const tangki = opsi.warna ?? 0xdc2626;
  const besi = 0x1e293b;
  const krom = 0xd4d8de;
  // Tangki udara bertekanan horizontal
  tabung(g, 0.33, 0.33, 1.16, 14, tangki, 0, 0.48, 0).rotation.z = Math.PI / 2;
  tabung(g, 0.30, 0.30, 0.10, 12, tangki, -0.59, 0.48, 0).rotation.z = Math.PI / 2;
  tabung(g, 0.30, 0.30, 0.10, 12, tangki, 0.59, 0.48, 0).rotation.z = Math.PI / 2;
  // Pelat dudukan & motor piston listrik
  kotak(g, 0.88, 0.05, 0.36, besi, 0, 0.83, 0);
  kotak(g, 0.40, 0.28, 0.30, 0x334155, -0.18, 0.99, 0);
  tabung(g, 0.13, 0.14, 0.28, 10, krom, 0.26, 0.99, 0);
  // Manometer PSI
  tabung(g, 0.06, 0.06, 0.03, 10, 0xf8fafc, 0.48, 0.88, 0.14).rotation.x = Math.PI / 2;
  cincin(g, 0.064, 0.012, 6, 10, 0xfacc15, 0.48, 0.88, 0.14);
  // 4 roda karet kecil & pegangan dorong
  for (const wx of [-0.40, 0.40]) {
    for (const wz of [-0.22, 0.22]) {
      tabung(g, 0.14, 0.14, 0.07, 10, besi, wx, 0.14, wz).rotation.x = Math.PI / 2;
    }
  }
  kotak(g, 0.04, 0.04, 0.38, besi, -0.68, 0.72, 0);
}, { tipe: 'fasilitas' });

