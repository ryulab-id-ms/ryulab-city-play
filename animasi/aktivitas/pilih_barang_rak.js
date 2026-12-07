// Animasi Memilih Barang di Rak Supermarket (animasi/aktivitas/pilih_barang_rak.js)
tambahAnimasi('pilih_barang_rak', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const raih = typeof kurvaHalus === 'function' ? kurvaHalus((Math.sin(w * 1.1) + 0.2) / 0.6) : 0.5;
  const lirik = Math.sin(w * 1.6);
  s.pinggul.position.y = 1.0 + Math.sin(w * 1.8) * 0.006;
  s.badan.rotation.set(0.04 - raih * 0.04, lirik * 0.08, 0);
  if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, -0.06 - raih * 0.12, lirik * 0.28, 0);
  s.lenganKanan.bahu.rotation.set(-0.45 - raih * 0.92, 0.06, -0.16 - raih * 0.10);
  s.lenganKanan.siku.rotation.set(-0.92 + raih * 0.52, 0, 0);
  s.lenganKiri.bahu.rotation.set(-0.36, 0, 0.14);
  s.lenganKiri.siku.rotation.set(-0.78, 0, 0);
});

