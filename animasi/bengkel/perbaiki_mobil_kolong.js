// Animasi Montir Mobil Memperbaiki Kolong Mobil di Bawah Lift Hidrolik
tambahAnimasi('perbaiki_mobil_kolong', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const kencang = Math.sin(w * 5.2);
  s.pinggul.position.y = 0.99 + Math.sin(w * 2.0) * 0.008;
  s.badan.rotation.set(-0.10, Math.sin(w * 1.0) * 0.10, Math.sin(w * 0.7) * 0.04);
  if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, -0.44, Math.sin(w * 1.3) * 0.20, 0);
  s.kakiKiri.paha.rotation.set(-0.04, 0, 0.06);
  s.kakiKiri.lutut.rotation.set(0.08, 0, 0);
  s.kakiKanan.paha.rotation.set(-0.04, 0, -0.06);
  s.kakiKanan.lutut.rotation.set(0.08, 0, 0);
  // Kedua tangan menjangkau ke atas memutar baut kolong sasis
  s.lenganKanan.bahu.rotation.set(-2.22 + kencang * 0.16, 0.08, -0.22 + kencang * 0.10);
  s.lenganKanan.siku.rotation.set(-0.56 + kencang * 0.22, 0, 0);
  s.lenganKiri.bahu.rotation.set(-2.02 - kencang * 0.08, -0.08, 0.22);
  s.lenganKiri.siku.rotation.set(-0.64, 0, 0);
});

