// Animasi Pemadam Kuda-Kuda Menyemprotkan Selang Air Bertekanan ke Api Kebakaran
tambahAnimasi('semprot_api_damkar', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const sapuY = Math.sin(w * 1.9) * 0.22;
  const sapuX = Math.sin(w * 2.7) * 0.14;
  const hentak = Math.sin(w * 14.0) * 0.018; // getaran tekanan pompa air!
  s.pinggul.position.set(0, 0.89 + hentak * 0.5, 0);
  s.pinggul.rotation.set(0.05, sapuY * 0.35, 0);
  // Kuda-kuda lebar & condong sedikit ke belakang menahan rekoil selang air
  s.kakiKiri.paha.rotation.set(-0.34, 0.08, 0.10);
  s.kakiKiri.lutut.rotation.set(0.54, 0, 0);
  s.kakiKanan.paha.rotation.set(0.24, -0.08, -0.10);
  s.kakiKanan.lutut.rotation.set(0.28, 0, 0);
  s.badan.rotation.set(-0.10 + sapuX * 0.3 + hentak, sapuY, 0);
  if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, -0.16 + sapuX * 0.5, sapuY * 0.45, 0);
  // Kedua tangan menggenggam kuat nozzle selangDamkar di depan pinggang/dada
  s.lenganKanan.bahu.rotation.set(-1.12 + sapuX + hentak, 0.20 + sapuY * 0.3, -0.14);
  s.lenganKanan.siku.rotation.set(-0.64, 0, 0.18);
  s.lenganKiri.bahu.rotation.set(-1.26 + sapuX - hentak, -0.26 + sapuY * 0.3, 0.12);
  s.lenganKiri.siku.rotation.set(-0.46, 0, -0.22);
});

