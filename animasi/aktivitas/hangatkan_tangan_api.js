// Animasi Pendaki Menghangatkan Tangan di Api Unggun (animasi/aktivitas/hangatkan_tangan_api.js)
tambahAnimasi('hangatkan_tangan_api', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const gosok = Math.sin(w * 5.4);
  const napas = Math.sin(w * 1.7);
  s.pinggul.position.y = 0.90 + napas * 0.008;
  s.badan.rotation.set(0.24 + napas * 0.02, 0, 0);
  if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, 0.16, Math.sin(w * 0.8) * 0.12, 0);
  s.kakiKiri.paha.rotation.set(-0.24, 0, 0.05);
  s.kakiKiri.lutut.rotation.set(0.48, 0, 0);
  s.kakiKanan.paha.rotation.set(-0.24, 0, -0.05);
  s.kakiKanan.lutut.rotation.set(0.48, 0, 0);
  // Kedua telapak tangan diulurkan & saling digosok dekat kehangatan api unggun
  s.lenganKanan.bahu.rotation.set(-0.92 + gosok * 0.05, 0.22, -0.14);
  s.lenganKanan.siku.rotation.set(-0.74 - gosok * 0.08, 0, 0.16);
  s.lenganKiri.bahu.rotation.set(-0.92 - gosok * 0.05, -0.22, 0.14);
  s.lenganKiri.siku.rotation.set(-0.74 + gosok * 0.08, 0, -0.16);
});

