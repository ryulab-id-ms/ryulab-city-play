// Animasi Pengendara Menunggu Antrian Isi Bensin SPBU (animasi/spbu/antri_bensin.js)
tambahAnimasi('antri_bensin', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const napas = Math.sin(w * 1.9);
  const toleh = Math.sin(w * 0.9) * 0.24;
  s.pinggul.position.y = 1.0 + napas * 0.005;
  s.badan.rotation.set(0.03, Math.sin(w * 0.5) * 0.05, 0);
  if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, 0.02 + napas * 0.02, toleh, 0);
  s.lenganKiri.bahu.rotation.set(-0.22, 0.12, 0.14);
  s.lenganKiri.siku.rotation.set(-0.68, 0, 0.12);
  s.lenganKanan.bahu.rotation.set(-0.48 + Math.sin(w * 1.4) * 0.06, -0.10, -0.16);
  s.lenganKanan.siku.rotation.set(-1.05, 0, -0.08); // sesekali cek jam/antrian
});

