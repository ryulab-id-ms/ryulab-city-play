// Properti Tenda Kemah Realistis ('tenda') lengkap dengan kanvas pelindung hujan (rainfly),
// rangka tiang silang fiberglass, pasak & tali pancang, pintu depan terbuka dengan tirai gulung,
// alas matras + bantal tidur, serta lentera kemah hangat di dalam tenda.

tambahProperti('tenda', (g, opsi, { THREE, benda, bahan, kotak, tabung }) => {
  const warnaUtama = opsi.warna || 0xd9473f;
  const warnaAksen = 0x1e293b;
  const warnaAtap = 0xf8fafc;
  const matUtama = bahan(warnaUtama);
  const matAksen = bahan(warnaAksen);
  const matAlas = bahan(0x334155);
  const matTiang = bahan(0x94a3b8);

  // 1. Terpal dasar tahan air (groundsheet)
  kotak(g, 3.35, 0.08, 3.65, matAlas, 0, 0.04, 0);

  // 2. Dinding & atap tenda kemah berbentuk prisma/A-frame lebar dengan rainfly atas
  const tinggiPuncak = 2.15;
  const lebarDasar = 3.05;
  const panjangTenda = 3.25;
  const setengahL = lebarDasar * 0.5;
  const miringSudut = Math.atan2(setengahL, tinggiPuncak);
  const panjangSisi = Math.hypot(setengahL, tinggiPuncak);

  for (const s of [-1, 1]) {
    // Dinding kanvas samping miring
    const sisi = kotak(g, 0.08, panjangSisi, panjangTenda, matUtama, s * setengahL * 0.5, tinggiPuncak * 0.5 + 0.04, 0);
    sisi.rotation.z = s * miringSudut;

    // Lapisan rainfly penutup hujan di puncak
    const fly = kotak(g, 0.07, panjangSisi * 0.54, panjangTenda + 0.24, matAksen, s * setengahL * 0.27, tinggiPuncak * 0.74 + 0.05, 0);
    fly.rotation.z = s * miringSudut;

    // Tiang rangka eksternal fiberglass & pasak pancang sudut
    const tiang = tabung(g, 0.032, 0.032, panjangSisi + 0.2, 8, matTiang, s * setengahL * 0.54, tinggiPuncak * 0.5 + 0.04, 0);
    tiang.rotation.z = s * miringSudut;
    for (const pz of [-panjangTenda * 0.48, panjangTenda * 0.48]) {
      const pasak = tabung(g, 0.025, 0.015, 0.34, 6, 0xeab308, s * (setengahL + 0.22), 0.14, pz);
      pasak.rotation.z = -s * 0.35;
      // Tali pancang miring
      const tali = tabung(g, 0.008, 0.008, 0.72, 5, warnaAtap, s * (setengahL + 0.02), 0.42, pz);
      tali.rotation.z = s * 0.55;
    }
  }

  // Bubungan atas & dinding belakang segitiga rapat
  tabung(g, 0.042, 0.042, panjangTenda + 0.28, 8, matTiang, 0, tinggiPuncak + 0.05, 0).rotation.x = Math.PI / 2;
  kotak(g, lebarDasar * 0.72, tinggiPuncak * 0.58, 0.08, matUtama, 0, tinggiPuncak * 0.32, -panjangTenda * 0.5 + 0.02);
  kotak(g, lebarDasar * 0.36, tinggiPuncak * 0.44, 0.08, matAksen, 0, tinggiPuncak * 0.66, -panjangTenda * 0.5 + 0.02);

  // 3. Pintu depan terbuka, tirai lipat kanan-kiri, matras tidur & bantal, plus lentera gantung hangat
  kotak(g, 1.38, 1.46, 0.08, 0x0f172a, 0, 0.76, panjangTenda * 0.5 - 0.14); // bayangan interior tenda
  for (const s of [-1, 1]) {
    const tirai = kotak(g, 0.48, 1.50, 0.12, matAksen, s * 0.72, 0.78, panjangTenda * 0.5 + 0.02);
    tirai.rotation.z = -s * 0.22;
    tirai.rotation.y = s * 0.32;
  }
  // Karpet/matras tidur + bantal empuk di dalam tenda
  kotak(g, 1.05, 0.09, 2.25, 0x3b82f6, 0, 0.13, -0.18);
  kotak(g, 0.76, 0.12, 0.42, 0xf1f5f9, 0, 0.21, -1.02);

  // Lentera gantung hangat di langit-langit pintu tenda
  const lentera = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.92 })
  );
  lentera.position.set(0, 1.62, panjangTenda * 0.30);
  g.add(lentera);
  tabung(g, 0.012, 0.012, 0.42, 6, matTiang, 0, 1.85, panjangTenda * 0.30);
}, { tipe: 'perkemahan' });

