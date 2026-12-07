// Animasi Pemilik Kendaraan Mendaftar Servis & Terima Nomor Antrian di Resepsionis Bengkel
tambahAnimasi('daftar_resepsionis', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const jelas = Math.sin(w * 2.8);
  const fTerima = typeof kurvaHalus === 'function' ? kurvaHalus((Math.sin(w * 1.0) - 0.3) / 0.5) : 0;
  s.pinggul.position.y = 1.0 + Math.sin(w * 1.9) * 0.005;
  s.badan.rotation.set(0.08, Math.sin(w * 1.1) * 0.08, 0);
  if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, 0.06 + Math.sin(w * 2.4) * 0.06, Math.sin(w * 1.0) * 0.14, 0);
  s.lenganKanan.bahu.rotation.set(-0.62 + jelas * 0.18 - fTerima * 0.36, 0.10, -0.20);
  s.lenganKanan.siku.rotation.set(-0.82 + fTerima * 0.42, 0, 0);
  s.lenganKiri.bahu.rotation.set(-0.46 - jelas * 0.12, -0.08, 0.18);
  s.lenganKiri.siku.rotation.set(-0.92, 0, 0);
});

