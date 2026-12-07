// Properti Fasilitas Papan Selancar ('papanSelancar', panjang ~2.25m)
// Mendukung mode 'datar' (mengapung dipakai peselancar di ombak) dan 'berdiri' (tertancap di pasir pantai).
tambahProperti('papanSelancar', (g, opsi, { kotak, tabung, bola }) => {
  const warna = opsi.warna || 0x06b6d4;
  const strip = opsi.warnaStrip || 0xfacc15;
  const berdiri = !!opsi.berdiri;

  const wadah = berdiri ? g : g;
  if (berdiri) {
    // Papan selancar tertancap agak miring di pasir putih
    const papan = kotak(wadah, 0.54, 2.05, 0.08, warna, 0, 1.02, 0);
    papan.rotation.z = 0.08;
    const garis = kotak(wadah, 0.14, 1.98, 0.092, strip, 0, 1.02, 0);
    garis.rotation.z = 0.08;
    const ujung = bola(wadah, 0.26, 8, 6, warna, -0.08, 2.04, 0);
    ujung.scale.set(1.0, 1.35, 0.18);
  } else {
    // Papan selancar horizontal siap dinaiki peselancar di atas ombak
    kotak(wadah, 0.56, 0.07, 1.75, warna, 0, 0.04, 0);
    kotak(wadah, 0.15, 0.082, 1.78, strip, 0, 0.042, 0.02);
    // Hidung papan meruncing (nose) di +Z & ekor (tail) di -Z
    const hidung = bola(wadah, 0.27, 8, 6, warna, 0, 0.055, 0.92);
    hidung.scale.set(1.0, 0.15, 1.55);
    const ekor = bola(wadah, 0.24, 8, 6, warna, 0, 0.04, -0.88);
    ekor.scale.set(1.0, 0.15, 0.9);
    // Sirip (fin) penstabil di bawah ekor papan
    kotak(wadah, 0.04, 0.18, 0.22, 0x0f172a, 0, -0.08, -0.78);
    // Pad anti-selip (traction pad) di tempat pijakan kaki belakang
    kotak(wadah, 0.36, 0.02, 0.42, 0x1e293b, 0, 0.082, -0.46);
  }
}, { tipe: 'fasilitas' });

