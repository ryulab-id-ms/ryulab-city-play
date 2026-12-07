// Animasi Tukang Ukir Nisan (jongkok/duduk mengetuk pahat halus mengukir nama almarhum)
tambahAnimasi('ukir_nisan', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const ketuk = Math.sin(w * 8.2);
  const palu = ketuk > 0 ? Math.pow(ketuk, 0.6) : -Math.pow(-ketuk, 1.3);

  // Berjongkok stabil di depan papan nisan
  const tekuk = 0.58;
  s.pinggul.position.y = 0.16 + 0.84 * Math.cos(tekuk);
  s.badan.rotation.set(0.32, Math.sin(w * 0.8) * 0.10, 0);
  if (typeof aturTolehLeherKepala === 'function') {
    aturTolehLeherKepala(s, 0.36, Math.sin(w * 0.8) * 0.12, 0);
  }
  s.kakiKiri.paha.rotation.set(-tekuk * 1.15, 0, 0.16);
  s.kakiKiri.lutut.rotation.set(tekuk * 2.1, 0, 0);
  s.kakiKanan.paha.rotation.set(-tekuk * 1.15, 0, -0.16);
  s.kakiKanan.lutut.rotation.set(tekuk * 2.1, 0, 0);

  // Tangan kanan mengetuk palu kayu berirama teliti, tangan kiri menahan pahat stabil
  s.lenganKanan.bahu.rotation.set(-1.12 - palu * 0.32, 0.12, -0.22);
  s.lenganKanan.siku.rotation.set(-0.98 - palu * 0.42, 0, 0);
  s.lenganKiri.bahu.rotation.set(-0.92, -0.22, 0.16);
  s.lenganKiri.siku.rotation.set(-0.95, 0, 0);
});

