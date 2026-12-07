// Properti pasar: karung goni beras terbuka berisi beras putih + takaran liter aluminium
tambahProperti('berasKarung', (g, opsi, { THREE, kotak, tabung, bola }) => {
  const goniLuar = 0xa88454;
  const goniLipat = 0xc29e6d;
  const berasPutih = 0xfafaf9;
  const kalengTakar = 0xcbd5e1;

  // 1. Fungsi pembuat karung beras terbuka dengan lipatan mulut karung & takaran liter
  const buatKarung = (kx, kz, warnaBeras, warnaLabel, adaTakaran = false) => {
    const kr = new THREE.Group();
    kr.position.set(kx, 0, kz);
    g.add(kr);

    // Tubuh karung bulat menggelembung
    tabung(kr, 0.25, 0.28, 0.48, 14, goniLuar, 0, 0.24, 0).scale.set(1.05, 1, 0.88);
    // Bibir karung terlipat keluar
    tabung(kr, 0.285, 0.275, 0.09, 14, goniLipat, 0, 0.45, 0).scale.set(1.05, 1, 0.88);
    // Gundukan beras putih di atas bukaan karung
    const bukaan = bola(kr, 0.23, 14, 10, warnaBeras, 0, 0.46, 0);
    bukaan.scale.set(1.02, 0.45, 0.86);
    // Label kertas jenis beras di depan karung
    kotak(kr, 0.22, 0.11, 0.02, warnaLabel, 0, 0.26, 0.24);

    if (adaTakaran) {
      // Kaleng takaran liter aluminium + gagang bertengger di atas gundukan beras
      const takar = tabung(kr, 0.055, 0.055, 0.10, 12, kalengTakar, 0.07, 0.56, 0.04);
      takar.rotation.z = -0.35;
      kotak(kr, 0.015, 0.075, 0.02, 0x94a3b8, 0.125, 0.57, 0.04).rotation.z = -0.35;
    }
  };

  buatKarung(-0.34, -0.04, berasPutih, 0x2f7d47, true);
  buatKarung(0.32, 0.04, 0xf5f5f0, 0xd97706, false);
}, { tipe: 'pasar' });

