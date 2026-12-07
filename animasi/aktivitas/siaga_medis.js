// Animasi Standby Tim Medis Siaga di Rumah Sakit (animasi/aktivitas/siaga_medis.js)
tambahAnimasi('siaga_medis', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const napas = Math.sin(w * 1.9);
  const toleh = Math.sin(w * 0.78);
  s.pinggul.position.y = 1.005 + napas * 0.005;
  s.badan.rotation.set(0.01 + napas * 0.01, toleh * 0.05, 0);
  if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, napas * 0.02, toleh * 0.24, 0);
  s.lenganKiri.bahu.rotation.set(-0.26, 0.18, 0.12);
  s.lenganKiri.siku.rotation.set(-0.92, 0, 0.24);
  s.lenganKanan.bahu.rotation.set(-0.26, -0.18, -0.12);
  s.lenganKanan.siku.rotation.set(-0.92, 0, -0.24);
});

