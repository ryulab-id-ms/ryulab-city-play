// Animasi khusus Hantu Suster Ngesot ('hantu_suster_ngesot'): merangkak menyeret tubuh rendah di tanah memakai kedua tangan
tambahAnimasi('hantu_suster_ngesot', (s, t) => {
  const f = t * 3.8;
  const seretKiri = Math.sin(f);
  const seretKanan = -Math.sin(f);

  // Duduk rendah menempel di permukaan tanah, tubuh condong ke depan menarik dengan tangan
  s.pinggul.position.y = 0.24 + Math.abs(Math.sin(f)) * 0.03;
  s.pinggul.rotation.set(-0.22, Math.sin(f) * 0.09, Math.cos(f) * 0.06);
  s.badan.rotation.set(0.56, Math.sin(f) * 0.14, 0);
  s.kepala.rotation.set(-0.42, Math.sin(t * 1.4) * 0.22, 0.14);

  // Kedua lengan menggapai ke depan tanah lalu mendorong menarik tubuh maju bergantian
  s.lenganKiri.bahu.rotation.set(-1.38 + seretKiri * 0.42, 0.12, 0.22);
  s.lenganKiri.siku.rotation.set(-0.48 - Math.max(0, seretKiri) * 0.35, 0, -0.10);
  s.lenganKanan.bahu.rotation.set(-1.38 + seretKanan * 0.42, -0.12, -0.22);
  s.lenganKanan.siku.rotation.set(-0.48 - Math.max(0, seretKanan) * 0.35, 0, 0.10);

  // Kedua kaki lemas terseret lurus di belakang di permukaan tanah
  s.kakiKiri.paha.rotation.set(-1.18, 0.08, 0.08);
  s.kakiKiri.lutut.rotation.set(0.18, 0, 0);
  s.kakiKanan.paha.rotation.set(-1.22, -0.08, -0.08);
  s.kakiKanan.lutut.rotation.set(0.24, 0, 0);
});

