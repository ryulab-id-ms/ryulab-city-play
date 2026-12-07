// Animasi Hormat Bendera Upacara Sekolah / Kedinasan (animasi/aktivitas/hormat_upacara.js)
tambahAnimasi('hormat_upacara', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const napas = Math.sin(w * 1.6);
  s.pinggul.position.y = 1.01 + napas * 0.003;
  s.badan.rotation.set(-0.025 + napas * 0.006, 0, 0);
  if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, -0.06, 0, 0);
  // Tangan kiri lurus sikap sempurna, tangan kanan hormat tegas di pelipis
  s.lenganKiri.bahu.rotation.set(0.02, 0, 0.045);
  s.lenganKiri.siku.rotation.set(-0.06, 0, -0.02);
  s.lenganKanan.bahu.rotation.set(-1.46, 0.08, -0.44);
  s.lenganKanan.siku.rotation.set(-1.58, 0, 0.16);
});

