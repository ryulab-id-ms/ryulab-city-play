// Animasi khusus Hantu Pocong ('hantu_pocong'): melompat-lompat dengan tubuh terbungkus kafan kaku
tambahAnimasi('hantu_pocong', (s, t) => {
  const f = t * 5.2;
  const lompat = Math.abs(Math.sin(f));
  const condong = Math.sin(f) * 0.16;

  s.pinggul.position.y = 1.0 + lompat * 0.42;
  s.pinggul.rotation.set(0.14 + condong * 0.4, 0, Math.sin(t * 1.4) * 0.06);
  s.badan.rotation.set(0.08 + condong * 0.25, 0, 0);
  s.kepala.rotation.set(-0.08 + Math.sin(t * 2.1) * 0.08, Math.sin(t * 0.9) * 0.12, 0.06);

  // Kedua lengan terikat rapat menyilang di depan dada
  s.lenganKiri.bahu.rotation.set(-0.32, 0.28, 0.08);
  s.lenganKiri.siku.rotation.set(-1.18, 0, -0.45);
  s.lenganKanan.bahu.rotation.set(-0.32, -0.28, -0.08);
  s.lenganKanan.siku.rotation.set(-1.18, 0, 0.45);

  // Kaki terikat rapat sedikit menekuk saat mendarat lalu lurus ketika melompat
  const tekuk = (1 - lompat) * 0.26;
  s.kakiKiri.paha.rotation.set(-tekuk * 0.5, 0, 0);
  s.kakiKiri.lutut.rotation.set(tekuk, 0, 0);
  s.kakiKanan.paha.rotation.set(-tekuk * 0.5, 0, 0);
  s.kakiKanan.lutut.rotation.set(tekuk, 0, 0);
});

