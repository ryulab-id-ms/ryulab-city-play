// Animasi khusus Hantu Tuyul ('hantu_tuyul'): mengendap cepat sambil celingukan lincah mencari sasaran
tambahAnimasi('hantu_tuyul', (s, t) => {
  const f = t * 9.5;
  const langkah = Math.sin(f);

  // Membungkuk rendah & memantul lincah saat lari mengendap
  s.pinggul.position.y = 0.78 + Math.abs(Math.cos(f)) * 0.08;
  s.pinggul.rotation.set(0.18, Math.sin(f * 0.5) * 0.12, 0);
  s.badan.rotation.set(0.32, Math.sin(t * 2.4) * 0.14, 0);
  s.kepala.rotation.set(-0.24, Math.sin(t * 3.4) * 0.42, Math.cos(t * 2.7) * 0.10);

  // Tangan mengendap lebar berayun cepat
  s.lenganKiri.bahu.rotation.set(-0.45 + langkah * 0.65, 0, 0.36);
  s.lenganKiri.siku.rotation.set(-0.92, 0, -0.15);
  s.lenganKanan.bahu.rotation.set(-0.45 - langkah * 0.65, 0, -0.36);
  s.lenganKanan.siku.rotation.set(-0.92, 0, 0.15);

  // Kaki pendek melangkah cepat dengan lutut ditekuk rendah
  s.kakiKiri.paha.rotation.set(-0.55 - langkah * 0.72, 0, 0.10);
  s.kakiKiri.lutut.rotation.set(0.95 + Math.max(0, langkah) * 0.35, 0, 0);
  s.kakiKanan.paha.rotation.set(-0.55 + langkah * 0.72, 0, -0.10);
  s.kakiKanan.lutut.rotation.set(0.95 + Math.max(0, -langkah) * 0.35, 0, 0);
});

