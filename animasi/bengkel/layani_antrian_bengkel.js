// Animasi Resepsionis Bengkel Mencatat Keluhan, Ketik POS, & Panggil Nomor Antrian
tambahAnimasi('layani_antrian_bengkel', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const ketik = Math.sin(w * 6.0);
  const fPanggil = typeof kurvaHalus === 'function' ? kurvaHalus((Math.sin(w * 0.75) - 0.25) / 0.45) : 0;
  s.pinggul.position.y = 1.0 + Math.sin(w * 1.8) * 0.005;
  s.badan.rotation.set(0.09 * (1 - fPanggil) + 0.02 * fPanggil, Math.sin(w * 0.8) * 0.08, 0);
  if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, 0.16 * (1 - fPanggil), Math.sin(w * 1.1) * 0.20, 0);
  s.lenganKiri.bahu.rotation.set(-0.56 - ketik * 0.04, -0.10, 0.16);
  s.lenganKiri.siku.rotation.set(-1.12, 0, 0);
  s.lenganKanan.bahu.rotation.set((-0.56 + ketik * 0.04) * (1 - fPanggil) + (-0.98) * fPanggil, 0.10, -0.14 - fPanggil * 0.20);
  s.lenganKanan.siku.rotation.set((-1.08 - ketik * 0.06) * (1 - fPanggil) + (-0.52) * fPanggil, 0, 0);
});

