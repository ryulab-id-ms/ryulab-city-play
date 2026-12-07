// Animasi Sholat Jenazah Berjamaah di Masjid (berdiri 4 takbir + sedekap + salam, TANPA rukuk/sujud!)
tambahAnimasi('sholat_jenazah', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const siklus = ((w % 12) + 12) % 12; // 4 takbir tiap 2.5d + salam 2d

  s.pinggul.position.y = 1.0;
  s.badan.rotation.set(0.02, 0, 0);
  s.kakiKiri.paha.rotation.set(0, 0, 0.03);
  s.kakiKiri.lutut.rotation.set(0.02, 0, 0);
  s.kakiKanan.paha.rotation.set(0, 0, -0.03);
  s.kakiKanan.lutut.rotation.set(0.02, 0, 0);

  if (siklus >= 10.0) {
    // Salam: menoleh kanan lalu kiri sambil tangan tetap sedekap tenang
    const faseSalam = siklus - 10.0;
    const toleh = faseSalam < 1.0
      ? Math.sin(faseSalam * Math.PI) * -0.58
      : Math.sin((faseSalam - 1.0) * Math.PI) * 0.58;
    if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, 0.08, toleh, 0);
    s.lenganKanan.bahu.rotation.set(-0.62, -0.34, -0.14);
    s.lenganKanan.siku.rotation.set(-1.32, 0, 0.15);
    s.lenganKiri.bahu.rotation.set(-0.58, 0.34, 0.14);
    s.lenganKiri.siku.rotation.set(-1.28, 0, -0.15);
    return;
  }

  const sub = siklus % 2.5;
  if (sub < 0.65) {
    // Mengangkat kedua tangan untuk takbir (sejajar telinga/bahu)
    const u = Math.sin((sub / 0.65) * Math.PI);
    if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, 0.12 * (1 - u * 0.4), 0, 0);
    s.lenganKanan.bahu.rotation.set(-0.62 - u * 1.15, -0.22 * (1 - u), -0.14 - u * 0.24);
    s.lenganKanan.siku.rotation.set(-1.32 - u * 0.28, 0, 0);
    s.lenganKiri.bahu.rotation.set(-0.58 - u * 1.15, 0.22 * (1 - u), 0.14 + u * 0.24);
    s.lenganKiri.siku.rotation.set(-1.28 - u * 0.28, 0, 0);
  } else {
    // Bersedekap khusyuk membaca doa (pandangan menunduk)
    if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, 0.18, 0, 0);
    s.lenganKanan.bahu.rotation.set(-0.62, -0.36, -0.14);
    s.lenganKanan.siku.rotation.set(-1.34, 0, 0.18);
    s.lenganKiri.bahu.rotation.set(-0.58, 0.36, 0.14);
    s.lenganKiri.siku.rotation.set(-1.30, 0, -0.18);
  }
});

