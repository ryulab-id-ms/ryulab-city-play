// Animasi khusus Hantu Genderewo ('hantu_genderewo'): langkah raksasa berat & mengayun lengan besar menepuk dada
tambahAnimasi('hantu_genderewo', (s, t) => {
  const f = t * 2.6;
  const langkah = Math.sin(f);
  const aum = Math.pow(Math.max(0, Math.sin(t * 0.55)), 6);

  s.pinggul.position.y = 1.0 + Math.abs(Math.cos(f)) * 0.05;
  s.pinggul.rotation.set(0.06, langkah * 0.08, langkah * 0.07);
  s.badan.rotation.set(0.22 - aum * 0.32, -langkah * 0.10, 0);
  s.kepala.rotation.set(-0.10 - aum * 0.28, Math.sin(t * 1.1) * 0.18, 0);

  if (aum > 0.25) {
    // Menepuk dada & mengangkat tangan mengaum menakut-nakuti di hutan
    const tepuk = Math.abs(Math.sin(t * 12.0));
    s.lenganKiri.bahu.rotation.set(-1.05 - tepuk * 0.3, 0.45, 0.65);
    s.lenganKiri.siku.rotation.set(-1.35, 0, -0.45);
    s.lenganKanan.bahu.rotation.set(-1.05 - tepuk * 0.3, -0.45, -0.65);
    s.lenganKanan.siku.rotation.set(-1.35, 0, 0.45);
  } else {
    s.lenganKiri.bahu.rotation.set(-0.22 + langkah * 0.48, 0, 0.32);
    s.lenganKiri.siku.rotation.set(-0.46, 0, 0);
    s.lenganKanan.bahu.rotation.set(-0.22 - langkah * 0.48, 0, -0.32);
    s.lenganKanan.siku.rotation.set(-0.46, 0, 0);
  }

  s.kakiKiri.paha.rotation.set(-0.12 - langkah * 0.42, 0, 0.10);
  s.kakiKiri.lutut.rotation.set(0.24 + Math.max(0, langkah) * 0.36, 0, 0);
  s.kakiKanan.paha.rotation.set(-0.12 + langkah * 0.42, 0, -0.10);
  s.kakiKanan.lutut.rotation.set(0.24 + Math.max(0, -langkah) * 0.36, 0, 0);
});

