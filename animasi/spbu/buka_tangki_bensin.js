// Animasi Membuka Tutup Tangki & Salam Mulai Dari Nol SPBU (animasi/spbu/buka_tangki_bensin.js)
tambahAnimasi('buka_tangki_bensin', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const putar = Math.sin(w * 6.0);
  s.pinggul.position.y = 0.94 + Math.sin(w * 2.0) * 0.006;
  s.badan.rotation.set(0.22, -0.08, 0);
  if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, 0.20, -0.12, 0);
  s.kakiKiri.paha.rotation.set(-0.14, 0, 0.04);
  s.kakiKiri.lutut.rotation.set(0.28, 0, 0);
  s.kakiKanan.paha.rotation.set(-0.14, 0, -0.04);
  s.kakiKanan.lutut.rotation.set(0.28, 0, 0);
  s.lenganKanan.bahu.rotation.set(-0.88 + putar * 0.06, 0.14, -0.16);
  s.lenganKanan.siku.rotation.set(-0.56 + putar * 0.14, 0, 0);
  s.lenganKiri.bahu.rotation.set(-0.45, -0.06, 0.18);
  s.lenganKiri.siku.rotation.set(-0.88, 0, 0);
});

