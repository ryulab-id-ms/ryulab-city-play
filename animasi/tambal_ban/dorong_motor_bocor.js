// Animasi Menuntun / Mendorong Motor Ban Bocor Menuju Kios Tambal Ban
tambahAnimasi('dorong_motor_bocor', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const fase = w * 4.6;
  const a = Math.sin(fase);
  const c = Math.cos(fase);
  s.pinggul.position.y = 0.96 + Math.abs(c) * 0.025;
  s.badan.rotation.set(0.24, -0.12, 0.04);
  if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, 0.08, 0.14, 0);
  s.kakiKiri.paha.rotation.x = -a * 0.36;
  s.kakiKiri.lutut.rotation.x = Math.max(0, c) * 0.52 + 0.10;
  s.kakiKanan.paha.rotation.x = a * 0.36;
  s.kakiKanan.lutut.rotation.x = Math.max(0, -c) * 0.52 + 0.10;
  // Kedua tangan memegang & mendorong stang motor di samping kanan
  s.lenganKanan.bahu.rotation.set(-0.94, 0.22, -0.28);
  s.lenganKanan.siku.rotation.set(-0.36, 0, 0);
  s.lenganKiri.bahu.rotation.set(-0.88, 0.28, 0.08);
  s.lenganKiri.siku.rotation.set(-0.44, 0, 0);
});

