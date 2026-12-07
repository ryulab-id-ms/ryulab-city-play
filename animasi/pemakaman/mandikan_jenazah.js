// Animasi Pengurus Jenazah Memandikan Jenazah (menyiram air perlahan dengan gayung & mengusap lembut)
tambahAnimasi('mandikan_jenazah', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const siram = Math.sin(w * 2.4);
  const usap = Math.cos(w * 2.4);

  s.pinggul.position.y = 0.94 + siram * 0.015;
  s.badan.rotation.set(0.24 + siram * 0.05, usap * 0.12, 0);
  if (typeof aturTolehLeherKepala === 'function') {
    aturTolehLeherKepala(s, 0.28, usap * 0.14, 0);
  }
  s.kakiKiri.paha.rotation.set(-0.14, 0, 0.07);
  s.kakiKiri.lutut.rotation.set(0.26, 0, 0);
  s.kakiKanan.paha.rotation.set(-0.12, 0, -0.07);
  s.kakiKanan.lutut.rotation.set(0.24, 0, 0);

  // Tangan kanan menciduk & menuang air perlahan dari gayung
  s.lenganKanan.bahu.rotation.set(-0.98 - siram * 0.26, 0.12, -0.18);
  s.lenganKanan.siku.rotation.set(-0.72 + siram * 0.28, 0, siram * 0.24);
  // Tangan kiri mengusap lembut memanjang
  s.lenganKiri.bahu.rotation.set(-0.88 + usap * 0.18, -0.14, 0.16);
  s.lenganKiri.siku.rotation.set(-0.56, 0, 0);
});

