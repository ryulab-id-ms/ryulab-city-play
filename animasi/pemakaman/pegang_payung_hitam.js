// Animasi Pelayat Memegang Payung Hitam Khidmat (menunduk tenang)
tambahAnimasi('pegang_payung_hitam', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const napas = Math.sin(w * 1.5);

  s.pinggul.position.y = 1.0 + napas * 0.008;
  s.badan.rotation.set(0.05 + napas * 0.015, Math.sin(w * 0.45) * 0.05, 0);
  if (typeof aturTolehLeherKepala === 'function') {
    aturTolehLeherKepala(s, 0.16 + napas * 0.02, Math.sin(w * 0.55) * 0.09, 0);
  }
  s.kakiKiri.paha.rotation.set(0, 0, 0.04);
  s.kakiKiri.lutut.rotation.set(0.04, 0, 0);
  s.kakiKanan.paha.rotation.set(0, 0, -0.04);
  s.kakiKanan.lutut.rotation.set(0.04, 0, 0);

  // Tangan kiri mengangkat gagang payung hitam tegak melindungi kepala
  s.lenganKiri.bahu.rotation.set(-0.92, -0.06, 0.16);
  s.lenganKiri.siku.rotation.set(-1.12, 0, -0.06);
  // Tangan kanan tenang bersedekap rendah di depan perut (khidmat)
  s.lenganKanan.bahu.rotation.set(-0.42, -0.26, -0.12);
  s.lenganKanan.siku.rotation.set(-0.95, 0, 0);
});

