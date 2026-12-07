// Animasi Koordinasi Radio HT (Damkar, SAR, Security, Bandara, Polisi) (animasi/aktivitas/lapor_radio_ht.js)
tambahAnimasi('lapor_radio_ht', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const bicara = Math.sin(w * 3.8) * 0.03;
  const pantau = Math.sin(w * 0.9);
  s.pinggul.position.y = 1.0 + Math.sin(w * 1.9) * 0.005;
  s.badan.rotation.set(0.01, pantau * 0.08, 0);
  if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, 0.06 + bicara, pantau * 0.24 - 0.08, -0.05);
  // Tangan kanan mengangkat radio HT ke dekat mulut/bahu
  s.lenganKanan.bahu.rotation.set(-1.18 + bicara, 0.18, -0.22);
  s.lenganKanan.siku.rotation.set(-1.42, 0, 0.14);
  s.lenganKiri.bahu.rotation.set(-0.22, 0, 0.16);
  s.lenganKiri.siku.rotation.set(-0.52, 0, 0);
});

