// Animasi Tabur Bunga di Atas Gundukan Makam Baru (jongkok khidmat & menabur perlahan)
tambahAnimasi('tabur_bunga', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const tabur = Math.sin(w * 3.2);
  const geser = Math.cos(w * 1.6);

  const tekuk = 0.48;
  s.pinggul.position.y = 0.22 + 0.78 * Math.cos(tekuk);
  s.badan.rotation.set(0.34, geser * 0.16, 0);
  if (typeof aturTolehLeherKepala === 'function') {
    aturTolehLeherKepala(s, 0.36, geser * 0.18, 0);
  }
  s.kakiKiri.paha.rotation.set(-tekuk * 1.1, 0, 0.12);
  s.kakiKiri.lutut.rotation.set(tekuk * 1.95, 0, 0);
  s.kakiKanan.paha.rotation.set(-tekuk * 0.95, 0, -0.12);
  s.kakiKanan.lutut.rotation.set(tekuk * 1.75, 0, 0);

  // Tangan kiri memegangi bakul keranjang bunga, tangan kanan mengambil & menabur melingkar
  s.lenganKiri.bahu.rotation.set(-0.68, -0.24, 0.18);
  s.lenganKiri.siku.rotation.set(-1.12, 0, 0);
  s.lenganKanan.bahu.rotation.set(-0.95 + tabur * 0.22, geser * 0.38, -0.18);
  s.lenganKanan.siku.rotation.set(-0.48 - Math.max(0, -tabur) * 0.55, 0, tabur * 0.20);
});

