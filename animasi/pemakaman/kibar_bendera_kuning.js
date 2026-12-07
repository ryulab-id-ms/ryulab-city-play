// Animasi Pembonceng Motor Mengibarkan Bendera Kuning di Konvoi Pemakaman!
tambahAnimasi('kibar_bendera_kuning', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const kibar = Math.sin(w * 5.8);
  const kibar2 = Math.cos(w * 4.1);

  // Duduk bonceng motor tegak
  s.pinggul.position.y = 0.62 + Math.sin(w * 12) * 0.012;
  s.badan.rotation.set(0.08, 0.08 + kibar * 0.06, kibar * 0.04);
  if (typeof aturTolehLeherKepala === 'function') {
    aturTolehLeherKepala(s, 0.02, Math.sin(w * 1.4) * 0.14, 0);
  }
  s.kakiKiri.paha.rotation.set(-1.18, 0.18, 0.28);
  s.kakiKiri.lutut.rotation.set(1.38, 0, 0);
  s.kakiKanan.paha.rotation.set(-1.18, -0.18, -0.28);
  s.kakiKanan.lutut.rotation.set(1.38, 0, 0);

  // Tangan kanan terangkat tinggi mengibar-ngibarkan bendera kuning!
  s.lenganKanan.bahu.rotation.set(-2.05 + kibar2 * 0.18, -0.10, -0.32 + kibar * 0.36);
  s.lenganKanan.siku.rotation.set(-0.34 - Math.abs(kibar) * 0.16, 0, kibar * 0.22);
  // Tangan kiri berpegangan stabil pada pengendara/pinggang depan
  s.lenganKiri.bahu.rotation.set(-0.68, -0.18, 0.14);
  s.lenganKiri.siku.rotation.set(-0.82, 0, 0);
});

