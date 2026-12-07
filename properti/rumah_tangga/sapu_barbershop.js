// Properti Sapu & Pengki Pembersih Barbershop: sapu ijuk bertangkai ergonomis
// beserta pengki penampung rambut untuk dikumpulkan ke Wadah Bank Rambut.

tambahProperti('sapuBarbershop', (g, opsi, { THREE, kotak, tabung }) => {
  const kayu = 0xb47b48;
  const kepala = opsi.warna || 0x1e293b;
  const bulu = 0x3b2f2f;
  const aksen = 0xe11d48;

  // 1. Sapu (dapat berdiri miring di ruangan atau dipegang langsung oleh Tukang Cukur)
  const sapu = new THREE.Group();
  sapu.position.set(opsi.tanpaPengki ? 0 : -0.10, 0, 0);
  if (!opsi.tanpaPengki) sapu.rotation.z = 0.06;
  g.add(sapu);

  // Kepala sapu miring + deretan bulu ijuk rapat
  kotak(sapu, 0.28, 0.048, 0.055, kepala, 0, 0.145, 0);
  kotak(sapu, 0.285, 0.016, 0.058, aksen, 0, 0.165, 0);
  for (let i = -3; i <= 3; i++) {
    kotak(sapu, 0.032, 0.125, 0.046, bulu, i * 0.038, 0.065, 0);
  }
  // Tangkai panjang & tutup gantung atas
  tabung(sapu, 0.014, 0.016, 1.12, 10, kayu, 0, 0.72, 0);
  tabung(sapu, 0.018, 0.016, 0.07, 10, aksen, 0, 1.29, 0);

  // 2. Pengki berdiri berpenampung (jika mode lengkap / etalase & interior)
  if (!opsi.tanpaPengki) {
    const pengki = new THREE.Group();
    pengki.position.set(0.14, 0, 0.04);
    g.add(pengki);

    // Bak pengki + bibir karet depan + pegangan vertikal
    kotak(pengki, 0.24, 0.016, 0.22, 0x334155, 0, 0.012, 0);
    kotak(pengki, 0.24, 0.010, 0.04, aksen, 0, 0.008, 0.12);
    kotak(pengki, 0.24, 0.085, 0.02, 0x1e293b, 0, 0.052, -0.105);
    for (const sx of [-0.115, 0.115]) {
      kotak(pengki, 0.018, 0.075, 0.22, 0x1e293b, sx, 0.046, 0);
    }
    tabung(pengki, 0.013, 0.013, 0.78, 8, 0xcbd5e1, 0, 0.44, -0.10);
    tabung(pengki, 0.018, 0.016, 0.08, 8, 0x0f172a, 0, 0.84, -0.10);
  }

  g.userData.sapuBarbershop = { sapu };
});

