// Animasi duduk bersila santai memancing di atas tikar tepi danau ('memancing')
// Kaki terlipat horizontal di atas permukaan tikar (tidak tembus ke bawah), joran terarah ke depan air Danau.

tambahAnimasi('memancing', (s, t) => {
  const nafas = Math.sin(t * 1.6) * 0.012;
  const tarikan = Math.pow(Math.max(0, Math.sin(t * 0.72)), 6) * 0.18;

  // Duduk rendah di atas tikar dengan kaki bersila rapi di atas permukaan tikar
  s.pinggul.position.y = 0.24 + nafas * 0.35;
  s.pinggul.rotation.set(-0.04, 0, 0);
  s.badan.rotation.set(0.12 - tarikan * 0.22 + nafas, 0, 0);
  s.kepala.rotation.set(0.12 - tarikan * 0.15, Math.sin(t * 0.45) * 0.10, 0);

  // Kedua lengan terulur ke depan memegang gagang joran yang mengarah ke permukaan air Danau (+Z)
  s.lenganKanan.bahu.rotation.set(-0.78 - tarikan, 0.10, -0.14);
  s.lenganKanan.siku.rotation.set(-0.56 - tarikan * 0.30, 0, 0.08);
  s.lenganKiri.bahu.rotation.set(-0.72 - tarikan * 0.65, -0.18, 0.20);
  s.lenganKiri.siku.rotation.set(-0.68, 0, -0.16);

  // Duduk bersila rapi di atas tikar (paha miring keluar horizontal, betis terlipat masuk ke depan)
  s.kakiKiri.paha.rotation.set(-1.46, 0, 0.45);
  s.kakiKiri.lutut.rotation.set(0.08, 0, -1.44);
  s.kakiKanan.paha.rotation.set(-1.46, 0, -0.45);
  s.kakiKanan.lutut.rotation.set(0.08, 0, 1.44);
});
