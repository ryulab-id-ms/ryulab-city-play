// Properti pasar: tray karton bertumpuk berisi butiran telur ayam cokelat segar
tambahProperti('telurTray', (g, opsi, { THREE, kotak, bola }) => {
  const kartonAbu = 0x94a3b8;
  const kartonKrem = 0xcab999;
  const telurCokelat = 0xd69e72;
  const telurCream = 0xe8c39e;

  // 1. Fungsi satu susunan tray telur isi 3 x 4 butir telur realistis
  const buatSatuTray = (tx, ty, tz, warnaTray, warnaTelur) => {
    const tr = new THREE.Group();
    tr.position.set(tx, ty, tz);
    g.add(tr);

    kotak(tr, 0.54, 0.042, 0.44, warnaTray, 0, 0.021, 0);
    for (let ix = 0; ix < 4; ix++) {
      for (let iz = 0; iz < 3; iz++) {
        const px = -0.18 + ix * 0.12;
        const pz = -0.13 + iz * 0.13;
        const tl = bola(tr, 0.042, 10, 8, (ix + iz) % 2 ? warnaTelur : telurCream, px, 0.068, pz);
        tl.scale.set(0.86, 1.24, 0.86);
      }
    }
  };

  // Tumpukan dua tray di kiri & satu tray segar di kanan
  buatSatuTray(-0.30, 0, 0, kartonAbu, telurCokelat);
  buatSatuTray(-0.30, 0.098, 0, kartonKrem, telurCokelat);
  buatSatuTray(0.32, 0, 0.04, kartonAbu, telurCokelat);
}, { tipe: 'pasar' });

