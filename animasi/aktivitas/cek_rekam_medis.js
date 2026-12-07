// Animasi Standby Dokter / Perawat / Resepsionis RS Cek Rekam Medis (animasi/aktivitas/cek_rekam_medis.js)
tambahAnimasi('cek_rekam_medis', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const catat = Math.sin(w * 4.6);
  const lirik = Math.sin(w * 0.85);
  s.pinggul.position.y = 1.0 + Math.sin(w * 1.8) * 0.005;
  s.badan.rotation.set(0.05, lirik * 0.06, 0);
  if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, 0.20 + Math.sin(w * 1.4) * 0.04, lirik * 0.16, 0);
  // Tangan kiri pegang clipboardMedis, tangan kanan mencatat rapi
  s.lenganKiri.bahu.rotation.set(-0.62, -0.16, 0.16);
  s.lenganKiri.siku.rotation.set(-1.26, 0, -0.10);
  s.lenganKanan.bahu.rotation.set(-0.58 + catat * 0.04, 0.16, -0.16 + catat * 0.04);
  s.lenganKanan.siku.rotation.set(-1.22 - catat * 0.06, 0, 0.10);
});

