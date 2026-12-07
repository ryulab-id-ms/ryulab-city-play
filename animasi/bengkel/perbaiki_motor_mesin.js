// Animasi Montir Motor Jongkok Memperbaiki Mesin, Rantai, & CVT Motor
tambahAnimasi('perbaiki_motor_mesin', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const putar = Math.sin(w * 6.4);
  const fCek = typeof kurvaHalus === 'function' ? kurvaHalus((Math.sin(w * 0.55) - 0.65) / 0.28) : 0;
  const tekuk = 0.62 * (1 - fCek) + 0.18 * fCek;
  s.pinggul.position.y = Math.max(0.56, 0.12 + 0.88 * Math.cos(tekuk));
  s.badan.rotation.set(0.32 * (1 - fCek) + 0.14 * fCek, Math.sin(w * 1.1) * 0.10, 0);
  if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, 0.22 * (1 - fCek), Math.sin(w * 1.5) * 0.18, 0);
  s.kakiKiri.paha.rotation.set(-tekuk, 0.06, 0.08);
  s.kakiKiri.lutut.rotation.set(tekuk * 1.95, 0, 0);
  s.kakiKanan.paha.rotation.set(-tekuk, -0.06, -0.08);
  s.kakiKanan.lutut.rotation.set(tekuk * 1.95, 0, 0);
  s.lenganKanan.bahu.rotation.set(-0.92 + putar * 0.14, 0.12, -0.18 + putar * 0.16 * (1 - fCek));
  s.lenganKanan.siku.rotation.set(-0.88 - putar * 0.18, 0, 0);
  s.lenganKiri.bahu.rotation.set(-0.78, -0.10, 0.18);
  s.lenganKiri.siku.rotation.set(-0.74, 0, 0);
});

