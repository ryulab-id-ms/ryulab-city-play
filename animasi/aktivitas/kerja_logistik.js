// Animasi Pekerja Pabrik Mengangkat & Memeriksa Kardus Logistik (animasi/aktivitas/kerja_logistik.js)
tambahAnimasi('kerja_logistik', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const fAngkat = typeof kurvaHalus === 'function' ? kurvaHalus((Math.sin(w * 1.1) + 0.25) / 0.6) : 0.5;
  const putar = Math.sin(w * 0.55) * 0.22;
  const tekuk = 0.05 + (1 - fAngkat) * 0.22;
  s.pinggul.position.y = 0.12 + 0.88 * Math.cos(tekuk);
  s.pinggul.rotation.y = putar * 0.5;
  s.badan.rotation.set(0.06 + (1 - fAngkat) * 0.24, putar, 0);
  if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, 0.10 + (1 - fAngkat) * 0.12, putar * 0.4, 0);
  s.kakiKiri.paha.rotation.set(-tekuk, 0, 0.06);
  s.kakiKiri.lutut.rotation.set(tekuk * 2, 0, 0);
  s.kakiKanan.paha.rotation.set(-tekuk, 0, -0.06);
  s.kakiKanan.lutut.rotation.set(tekuk * 2, 0, 0);
  // Kedua tangan memeluk/mengangkat kardus logistik dari rak/konveyor
  s.lenganKanan.bahu.rotation.set(-0.58 - fAngkat * 0.34, 0.14, -0.22);
  s.lenganKanan.siku.rotation.set(-1.12 + (1 - fAngkat) * 0.36, 0, 0.12);
  s.lenganKiri.bahu.rotation.set(-0.58 - fAngkat * 0.34, -0.14, 0.22);
  s.lenganKiri.siku.rotation.set(-1.12 + (1 - fAngkat) * 0.36, 0, -0.12);
});

