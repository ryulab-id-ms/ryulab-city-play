// Animasi Montir Mobil Memperbaiki Mesin di Kap Depan (putar kunci pas, cek oli)
tambahAnimasi('perbaiki_mobil_kap', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const putar = Math.sin(w * 5.8);
  const fSeka = typeof kurvaHalus === 'function' ? kurvaHalus((Math.sin(w * 0.42) - 0.74) / 0.22) : 0;
  const tekuk = 0.22 * (1 - fSeka) + 0.03 * fSeka;
  s.pinggul.position.y = 0.12 + 0.88 * Math.cos(tekuk);
  s.badan.rotation.set(0.46 * (1 - fSeka), Math.sin(w * 1.2) * 0.08, 0);
  if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, 0.24 * (1 - fSeka) - 0.08 * fSeka, Math.sin(w * 1.4) * 0.16, 0);
  s.kakiKiri.paha.rotation.set(-tekuk, 0, 0.05);
  s.kakiKiri.lutut.rotation.set(tekuk * 2, 0, 0);
  s.kakiKanan.paha.rotation.set(-tekuk, 0, -0.05);
  s.kakiKanan.lutut.rotation.set(tekuk * 2, 0, 0);
  s.lenganKanan.bahu.rotation.set((-1.02 + putar * 0.14) * (1 - fSeka) + (-1.62) * fSeka, 0.12, -0.18 + putar * 0.14 * (1 - fSeka));
  s.lenganKanan.siku.rotation.set((-0.78 - putar * 0.18) * (1 - fSeka) + (-1.35) * fSeka, 0, 0);
  s.lenganKiri.bahu.rotation.set(-0.92 * (1 - fSeka) - 0.22 * fSeka, -0.10, 0.18);
  s.lenganKiri.siku.rotation.set(-0.62, 0, 0);
});

