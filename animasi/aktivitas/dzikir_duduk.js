// Animasi Dzikir Duduk Khusyuk di Atas Sajadah Masjid (animasi/aktivitas/dzikir_duduk.js)
tambahAnimasi('dzikir_duduk', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const napas = Math.sin(w * 1.5);
  const doa = typeof kurvaHalus === 'function' ? kurvaHalus((Math.sin(w * 0.42) + 0.1) / 0.5) : 0.5;
  s.pinggul.position.set(0, 0.40 + napas * 0.004, 0);
  s.badan.rotation.set(0.06 + napas * 0.015, 0, 0);
  if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, 0.22 + napas * 0.03, Math.sin(w * 0.4) * 0.04, 0);
  // Duduk bersimpuh tenang di sajadah
  s.kakiKiri.paha.rotation.set(-1.25, 0.28, 0.18);
  s.kakiKiri.lutut.rotation.set(2.35, 0, 0);
  s.kakiKanan.paha.rotation.set(-1.25, -0.28, -0.18);
  s.kakiKanan.lutut.rotation.set(2.35, 0, 0);
  // Menengadahkan tangan berdoa / bertasbih
  s.lenganKanan.bahu.rotation.set(-0.46 - doa * 0.34, 0.18, -0.14);
  s.lenganKanan.siku.rotation.set(-0.98 - doa * 0.18, 0, 0.16);
  s.lenganKiri.bahu.rotation.set(-0.46 - doa * 0.34, -0.18, 0.14);
  s.lenganKiri.siku.rotation.set(-0.98 - doa * 0.18, 0, -0.16);
});

