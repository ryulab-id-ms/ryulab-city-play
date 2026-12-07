// Properti Alam Pohon Kelapa Pantai Tropis ('pohonKelapa', tinggi ~6.8m)
// Batang melengkung beruas-ruas alami, 10 pelepah daun kelapa melengkung 3 segmen meruncing, & tandan kelapa hijau.
tambahProperti('pohonKelapa', (g, opsi, { kotak, tabung, bola }) => {
  const skala = opsi.skala || 1.0;
  const batang = 0x8c6239;
  const batangGelap = 0x6b4724;
  const daun = 0x2a7d34;
  const daunMuda = 0x4ca644;
  const daunUjung = 0x66bb52;
  const kelapa = 0x4d7c0f;

  // Pangkal akar sedikit melebar & 7 ruas batang melengkung anggun
  tabung(g, 0.29 * skala, 0.38 * skala, 0.48 * skala, 7, batangGelap, 0, 0.22 * skala, 0);
  let cx = 0, cy = 0.28 * skala, cz = 0;
  const segTinggi = 0.86 * skala;
  for (let i = 0; i < 7; i++) {
    const miring = 0.05 + i * 0.044;
    const rBawah = (0.28 - i * 0.022) * skala;
    const rAtas = (0.24 - i * 0.021) * skala;
    const seg = tabung(g, rAtas, rBawah, segTinggi * 1.10, 7, i % 2 === 0 ? batang : batangGelap, cx, cy + segTinggi * 0.5, cz);
    seg.rotation.x = miring;
    cy += segTinggi * Math.cos(miring);
    cz += segTinggi * Math.sin(miring);
  }

  // Tandan 5 buah kelapa hijau di bawah mahkota pelepah
  for (let k = 0; k < 5; k++) {
    const ang = k * (Math.PI * 0.4) + 0.35;
    bola(g, 0.16 * skala, 6, 5, kelapa, cx + Math.cos(ang) * 0.25 * skala, cy - 0.16 * skala, cz + Math.sin(ang) * 0.25 * skala);
  }

  // 10 pelepah daun kelapa melengkung alami (3 segmen meruncing + tajuk puncak atas)
  for (let d = 0; d < 10; d++) {
    const ang = (d / 10) * Math.PI * 2 + (d % 2) * 0.12;
    const tingkatAtas = d % 2 === 1;
    const warnaBase = tingkatAtas ? daunMuda : daun;
    const sinA = Math.sin(ang), cosA = Math.cos(ang);
    const y0 = cy + (tingkatAtas ? 0.28 : 0.08) * skala;

    const p1 = kotak(g, 0.42 * skala, 0.06 * skala, 1.25 * skala, warnaBase,
      cx + sinA * 0.62 * skala, y0 + (tingkatAtas ? 0.26 : 0.08) * skala, cz + cosA * 0.62 * skala);
    p1.rotation.y = ang;
    p1.rotation.x = tingkatAtas ? -0.18 : 0.16;

    const p2 = kotak(g, 0.56 * skala, 0.05 * skala, 1.30 * skala, warnaBase,
      cx + sinA * 1.72 * skala, y0 + (tingkatAtas ? 0.18 : -0.26) * skala, cz + cosA * 1.72 * skala);
    p2.rotation.y = ang;
    p2.rotation.x = tingkatAtas ? 0.24 : 0.54;

    const p3 = kotak(g, 0.26 * skala, 0.04 * skala, 1.05 * skala, daunUjung,
      cx + sinA * 2.68 * skala, y0 + (tingkatAtas ? -0.22 : -0.94) * skala, cz + cosA * 2.68 * skala);
    p3.rotation.y = ang;
    p3.rotation.x = tingkatAtas ? 0.68 : 0.96;
  }
}, { tipe: 'alam' });

