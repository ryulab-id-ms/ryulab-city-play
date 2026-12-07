// Animasi Pengurus Jenazah Memakaikan Kain Kafan (melipat & mengikat simpul rapi)
tambahAnimasi('kafani_jenazah', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const lipat = Math.sin(w * 2.8);
  const ikat = Math.cos(w * 4.2);

  s.pinggul.position.y = 0.93;
  s.badan.rotation.set(0.28 + lipat * 0.04, Math.sin(w * 1.1) * 0.10, 0);
  if (typeof aturTolehLeherKepala === 'function') {
    aturTolehLeherKepala(s, 0.30, Math.sin(w * 1.1) * 0.12, 0);
  }
  s.kakiKiri.paha.rotation.set(-0.15, 0, 0.06);
  s.kakiKiri.lutut.rotation.set(0.28, 0, 0);
  s.kakiKanan.paha.rotation.set(-0.15, 0, -0.06);
  s.kakiKanan.lutut.rotation.set(0.28, 0, 0);

  // Kedua tangan serempak melipat kain dari kanan-kiri & mengikat tali kafan
  s.lenganKanan.bahu.rotation.set(-0.92 - lipat * 0.14, 0.22 - ikat * 0.18, -0.18);
  s.lenganKanan.siku.rotation.set(-0.78 + ikat * 0.16, 0, 0);
  s.lenganKiri.bahu.rotation.set(-0.92 + lipat * 0.14, -0.22 + ikat * 0.18, 0.18);
  s.lenganKiri.siku.rotation.set(-0.78 - ikat * 0.16, 0, 0);
});

