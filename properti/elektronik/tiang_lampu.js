// Properti tiang lampu parkir & jalan LED: umpak beton berangkur, tiang tirus baja gelap, lengan lengkung,
// serta panel LED, berkas sorot ke bawah, pendar aspal, & sumber PointLight otonom di malam hari
tambahProperti('tiangLampu', (g, opsi, { THREE, benda, kotak, tabung }) => {
  const duaLengan = !!opsi.duaLengan;
  const tinggi = opsi.tinggi || 5.2;
  const besi = opsi.warna || 0x2a3138;
  const beton = 0x8e959c;

  // Umpak beton & pelat flensa berlubang baut
  kotak(g, 0.48, 0.34, 0.48, beton, 0, 0.17, 0);
  kotak(g, 0.34, 0.04, 0.34, 0x1c2126, 0, 0.36, 0);
  for (const bx of [-0.12, 0.12]) {
    for (const bz of [-0.12, 0.12]) {
      tabung(g, 0.018, 0.018, 0.04, 6, 0xcfd6dc, bx, 0.38, bz);
    }
  }

  // Tiang baja utama meruncing ke atas
  tabung(g, 0.065, 0.105, tinggi, 10, besi, 0, tinggi * 0.5 + 0.38, 0);

  const matLed = new THREE.MeshLambertMaterial({ color: 0xfff5d4, emissive: 0x262d38 });
  const geoPanelLed = new THREE.BoxGeometry(0.50, 0.025, 0.18);
  const berkas = [];
  const pendar = [];
  const posisiLokal = [];

  const pasangLengan = (arah) => {
    const pangkalY = tinggi + 0.25;
    const lengan = kotak(g, 1.05, 0.075, 0.075, besi, arah * 0.48, pangkalY + 0.14, 0);
    lengan.rotation.z = arah * 0.24;
    // Rumah lampu LED tipis & panel cahaya emissive menghadap bawah
    kotak(g, 0.62, 0.09, 0.26, besi, arah * 0.98, pangkalY + 0.26, 0);
    benda(g, geoPanelLed, matLed, arah * 0.98, pangkalY + 0.21, 0);
    posisiLokal.push({ x: arah * 1.05, y: pangkalY - 0.10, z: 0 });

    if (typeof buatBerkasVolumetrik === 'function') {
      const b = buatBerkasVolumetrik(THREE, g, {
        x: arah * 0.98,
        y: pangkalY + 0.19,
        z: 0,
        radiusDekat: 0.14,
        radiusJauh: 2.15,
        panjang: tinggi - 0.15,
        warna: 0xffe4ad,
        opacity: 0.105,
        kemiringan: Math.PI / 2
      });
      berkas.push(b);
    }
    if (typeof buatPendarTanahOtonom === 'function') {
      const pd = buatPendarTanahOtonom(THREE, g, {
        x: arah * 1.45,
        y: 0.045,
        z: 0,
        lebar: 4.2,
        panjang: 4.2,
        warna: 0xffd98e,
        opacity: 0.09
      });
      pendar.push(pd);
    }
  };

  pasangLengan(1);
  if (duaLengan) pasangLengan(-1);

  if (typeof daftarkanLampuOtonom === 'function') {
    daftarkanLampuOtonom({
      tipe: 'jalan',
      grup: g,
      posisiLokal,
      panelMaterial: [matLed],
      berkas,
      pendar,
      warnaNyala: 0xffe4a3,
      warnaSore: 0xffcb74,
      warnaMati: 0x262d38,
      warnaCahaya: 0xffdca3,
      jarak: 18,
      intensitasMalam: 1.25,
      intensitasSore: 0.60
    });
  }
});

