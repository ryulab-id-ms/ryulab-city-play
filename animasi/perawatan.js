// ============================================================================
// ANIMASI PERAWATAN MEDIS DI RUMAH SAKIT (animasi/perawatan.js)
// Gerakan nyata Dokter menempelkan stetoskop ke dada pasien ('dokter_stetoskop'),
// Suster/Perawat memasang & mengatur tetesan infus ('suster_infus'),
// serta pasien berbaring dirawat di ranjang pemeriksaan ('pasien_dirawat').
// ============================================================================

(function () {
  // 1. Dokter menempelkan kepala stetoskop ke beberapa titik dada pasien secara nyata
  tambahAnimasi('dokter_stetoskop', (s, t = 0) => {
    const p = t || 0;
    const geserTitik = Math.sin(p * 2.6);
    const tekan = Math.sin(p * 5.2) * 0.08;
    s.pinggul.position.y = 0.94;
    s.pinggul.rotation.set(0, 0, 0);
    s.badan.rotation.set(0.28, geserTitik * 0.12, 0);
    s.kepala.rotation.set(0.32, geserTitik * 0.10, 0.06);

    // Tangan kanan menjulur & menempelkan stetoskop pada dada pasien
    s.lenganKanan.bahu.rotation.set(-1.12 + tekan, -0.22 + geserTitik * 0.18, -0.06);
    s.lenganKanan.siku.rotation.set(-0.46 - tekan * 0.8, 0, 0.12);

    // Tangan kiri menahan/memegang stetoskop atau nadi pergelangan tangan
    s.lenganKiri.bahu.rotation.set(-0.62, 0.18, 0.16);
    s.lenganKiri.siku.rotation.set(-0.78, 0, -0.14);

    s.kakiKiri.paha.rotation.set(-0.12, 0, 0.05);
    s.kakiKiri.lutut.rotation.set(0.20, 0, 0);
    s.kakiKanan.paha.rotation.set(0.10, 0, -0.05);
    s.kakiKanan.lutut.rotation.set(0.14, 0, 0);
  });

  // 2. Suster/Perawat menempelkan jarum/selang infus ke lengan pasien lalu menyetel botol infus
  tambahAnimasi('suster_infus', (s, t = 0) => {
    const fase = ((t || 0) * 0.55) % 1;
    const pasangDiTangan = fase < 0.65;
    const ayunPasang = Math.sin((fase / 0.65) * Math.PI * 2) * 0.10;
    const aturTiang = !pasangDiTangan ? Math.sin(((fase - 0.65) / 0.35) * Math.PI) : 0;

    s.pinggul.position.y = 0.95;
    s.pinggul.rotation.set(0, 0, 0);
    s.badan.rotation.set(0.22 - aturTiang * 0.14, -0.10 + aturTiang * 0.24, 0);
    s.kepala.rotation.set(0.26 - aturTiang * 0.36, -0.10 + aturTiang * 0.20, 0);

    // Tangan kanan menempelkan plester & selang infus di lengan pasien / menyetel klep botol infus
    s.lenganKanan.bahu.rotation.set(
      pasangDiTangan ? (-0.98 + ayunPasang) : (-1.62 * aturTiang - 0.55),
      pasangDiTangan ? -0.18 : 0.14,
      -0.08 - aturTiang * 0.10
    );
    s.lenganKanan.siku.rotation.set(pasangDiTangan ? -0.58 : (-0.32 - aturTiang * 0.45), 0, 0.10);

    // Tangan kiri menyangga lembut lengan pasien saat infus ditempelkan
    s.lenganKiri.bahu.rotation.set(-0.78 + ayunPasang * 0.5, 0.22, 0.12);
    s.lenganKiri.siku.rotation.set(-0.64, 0, -0.14);

    s.kakiKiri.paha.rotation.set(-0.10, 0, 0.05);
    s.kakiKiri.lutut.rotation.set(0.18, 0, 0);
    s.kakiKanan.paha.rotation.set(0.08, 0, -0.05);
    s.kakiKanan.lutut.rotation.set(0.12, 0, 0);
  });

  // 3. Pasien berbaring nyaman di atas ranjang pemeriksaan saat diperiksa Dokter & Suster
  tambahAnimasi('pasien_dirawat', (s, t = 0) => {
    const napas = Math.sin((t || 0) * 1.8);
    s.pinggul.position.y = 0.34;
    s.pinggul.rotation.set(-Math.PI / 2, 0, 0);
    s.badan.rotation.set(napas * 0.012, 0, 0);
    s.kepala.rotation.set(0.05, Math.sin((t || 0) * 0.6) * 0.08, 0);
    for (const [l, sisi] of [[s.lenganKiri, 1], [s.lenganKanan, -1]]) {
      l.bahu.rotation.set(0.18, 0, sisi * 0.18);
      l.siku.rotation.set(-0.20, 0, 0);
    }
    for (const [k, sisi] of [[s.kakiKiri, 1], [s.kakiKanan, -1]]) {
      k.paha.rotation.set(-0.08, 0, sisi * 0.04);
      k.lutut.rotation.set(0.14, 0, 0);
    }
  });
})();

