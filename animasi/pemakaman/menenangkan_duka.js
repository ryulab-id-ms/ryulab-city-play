// Animasi Menenangkan Keluarga yang Menangis (merangkul & menepuk bahu lembut)
tambahAnimasi('menenangkan_duka', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const tepuk = Math.sin(w * 3.6);
  const angguk = Math.sin(w * 1.6) * 0.06;

  s.pinggul.position.y = 0.99;
  s.badan.rotation.set(0.08, -0.18 + Math.sin(w * 0.9) * 0.05, -0.06);
  if (typeof aturTolehLeherKepala === 'function') {
    aturTolehLeherKepala(s, 0.14 + angguk, -0.28, -0.08);
  }
  s.kakiKiri.paha.rotation.set(0.03, 0, 0.05);
  s.kakiKiri.lutut.rotation.set(0.05, 0, 0);
  s.kakiKanan.paha.rotation.set(-0.03, 0, -0.05);
  s.kakiKanan.lutut.rotation.set(0.05, 0, 0);

  // Lengan kanan terulur merangkul & menepuk punggung/bahu lembut
  s.lenganKanan.bahu.rotation.set(-0.98 + tepuk * 0.08, 0.36, -0.42);
  s.lenganKanan.siku.rotation.set(-0.78 - tepuk * 0.14, 0, 0.12);
  // Lengan kiri menyentuh lengan depan memberi kekuatan
  s.lenganKiri.bahu.rotation.set(-0.62, -0.18, 0.20);
  s.lenganKiri.siku.rotation.set(-0.88, 0, 0);
});

