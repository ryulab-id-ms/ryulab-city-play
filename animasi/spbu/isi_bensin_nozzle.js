// Animasi Petugas SPBU Menahan Nozzle Isi Bensin ke Tangki & Pantau Meteran
tambahAnimasi('isi_bensin_nozzle', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const pantau = Math.sin(w * 1.15);
  const tekan = Math.sin(w * 3.0) * 0.04;
  s.pinggul.position.y = 0.99 + Math.sin(w * 1.8) * 0.005;
  s.badan.rotation.set(0.10, 0.14 + pantau * 0.05, 0);
  // Menengok bergantian antara mulut tangki & layar liter dispenser
  if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, 0.10 - Math.max(0, pantau) * 0.12, pantau * 0.34, 0);
  s.lenganKanan.bahu.rotation.set(-0.98 + tekan, 0.10, -0.14);
  s.lenganKanan.siku.rotation.set(-0.48 - tekan, 0, 0);
  s.lenganKiri.bahu.rotation.set(-0.56, -0.12, 0.16);
  s.lenganKiri.siku.rotation.set(-0.95, 0, 0);
});

