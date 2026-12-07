// ============================================================================
// ANIMASI PENGANGKUTAN KENDARAAN KECELAKAAN OLEH POLISI LALU LINTAS
// (animasi/angkut_kendaraan.js)
// Terdiri dari 4 gerakan realistis:
// 1. 'angkat_kendaraan'  : menekuk lutut, memegang stang/rangka & menegakkan motor yang terjatuh.
// 2. 'dorong_naik_ramp'  : melangkah condong maju mendorong kendaraan menaiki ramp hidrolik ke bak.
// 3. 'ikat_kendaraan'    : membungkuk mengencangkan tali pengikat & mengecek pengunci bak flatbed.
// 4. 'turunkan_ramp'     : menarik tuas hidrolik ramp & menahan mundur menuntun kendaraan turun ramp.
// ============================================================================

tambahAnimasi('angkat_kendaraan', (s, t = 0) => {
  // t = progres 0..1: jongkok meraih motor -> mengangkat & menegakkan beban dengan kedua tangan
  const p = Math.max(0, Math.min(1, t));
  const tekuk = Math.sin(p * Math.PI); // puncak membungkuk di t=0.5 lalu tegak mengangkat
  s.pinggul.position.y = 1.0 - tekuk * 0.28;
  s.badan.rotation.set(0.18 + tekuk * 0.42, 0, 0);
  s.kepala.rotation.set(0.10 + tekuk * 0.14, 0, 0);

  s.kakiKiri.paha.rotation.set(-0.22 - tekuk * 0.72, 0, 0.10);
  s.kakiKiri.lutut.rotation.set(0.32 + tekuk * 1.05, 0, 0);
  s.kakiKanan.paha.rotation.set(-0.18 - tekuk * 0.68, 0, -0.10);
  s.kakiKanan.lutut.rotation.set(0.28 + tekuk * 1.00, 0, 0);

  // Kedua lengan meraih ke bawah lalu menarik naik menegakkan motor
  const angkatLengan = -0.82 - p * 0.48;
  s.lenganKiri.bahu.rotation.set(angkatLengan, 0.08, 0.14);
  s.lenganKiri.siku.rotation.set(-0.35 - (1 - tekuk) * 0.45, 0, 0);
  s.lenganKanan.bahu.rotation.set(angkatLengan, -0.08, -0.14);
  s.lenganKanan.siku.rotation.set(-0.35 - (1 - tekuk) * 0.45, 0, 0);
});

tambahAnimasi('dorong_naik_ramp', (s, t = 0) => {
  // t = waktu kontinu (detik): melangkah mantap condong ke depan mendorong motor menaiki ramp miring
  const ayun = Math.sin((t || 0) * 6.5);
  const absAyun = Math.abs(ayun);
  s.pinggul.position.y = 0.94 + absAyun * 0.03;
  s.badan.rotation.set(0.32 + absAyun * 0.04, ayun * 0.06, 0);
  s.kepala.rotation.set(-0.12, 0, 0);

  s.kakiKiri.paha.rotation.set(-0.25 + ayun * 0.48, 0, 0.04);
  s.kakiKiri.lutut.rotation.set(0.32 + Math.max(0, -ayun) * 0.58, 0, 0);
  s.kakiKanan.paha.rotation.set(-0.25 - ayun * 0.48, 0, -0.04);
  s.kakiKanan.lutut.rotation.set(0.32 + Math.max(0, ayun) * 0.58, 0, 0);

  // Kedua tangan lurus mendorong stang/ekor kendaraan ke atas ramp
  s.lenganKiri.bahu.rotation.set(-1.38 + absAyun * 0.06, 0.05, 0.08);
  s.lenganKiri.siku.rotation.set(-0.26, 0, 0);
  s.lenganKanan.bahu.rotation.set(-1.38 + absAyun * 0.06, -0.05, -0.08);
  s.lenganKanan.siku.rotation.set(-0.26, 0, 0);
});

tambahAnimasi('ikat_kendaraan', (s, t = 0) => {
  // t = progres 0..1: membungkuk mengencangkan tali strap kiri-kanan ke kait bak flatbed
  const p = Math.max(0, Math.min(1, t));
  const tarik = Math.sin(p * Math.PI * 3.0);
  s.pinggul.position.y = 0.90;
  s.badan.rotation.set(0.28, tarik * 0.16, 0);
  s.kepala.rotation.set(0.22, tarik * 0.18, 0);

  s.kakiKiri.paha.rotation.set(-0.34, 0, 0.08);
  s.kakiKiri.lutut.rotation.set(0.56, 0, 0);
  s.kakiKanan.paha.rotation.set(-0.34, 0, -0.08);
  s.kakiKanan.lutut.rotation.set(0.56, 0, 0);

  s.lenganKiri.bahu.rotation.set(-0.98 + tarik * 0.20, 0.12, 0.10);
  s.lenganKiri.siku.rotation.set(-0.78 - Math.abs(tarik) * 0.22, 0, 0);
  s.lenganKanan.bahu.rotation.set(-0.98 - tarik * 0.20, -0.12, -0.10);
  s.lenganKanan.siku.rotation.set(-0.78 - Math.abs(tarik) * 0.22, 0, 0);
});

tambahAnimasi('turunkan_ramp', (s, t = 0) => {
  // t = waktu kontinu / progres: menuntun mundur hati-hati kendaraan turun melintasi ramp hidrolik
  const ayun = Math.sin((t || 0) * 5.2);
  s.pinggul.position.y = 0.95 + Math.abs(ayun) * 0.025;
  s.badan.rotation.set(-0.08 + Math.abs(ayun) * 0.04, ayun * 0.05, 0);
  s.kepala.rotation.set(0.14, 0, 0);

  s.kakiKiri.paha.rotation.set(-0.14 - ayun * 0.36, 0, 0.06);
  s.kakiKiri.lutut.rotation.set(0.26 + Math.max(0, ayun) * 0.42, 0, 0);
  s.kakiKanan.paha.rotation.set(-0.14 + ayun * 0.36, 0, -0.06);
  s.kakiKanan.lutut.rotation.set(0.26 + Math.max(0, -ayun) * 0.42, 0, 0);

  // Kedua tangan menahan berat kendaraan agar turun pelan dan stabil di atas ramp
  s.lenganKiri.bahu.rotation.set(-1.12, 0.06, 0.12);
  s.lenganKiri.siku.rotation.set(-0.52, 0, 0);
  s.lenganKanan.bahu.rotation.set(-1.12, -0.06, -0.12);
  s.lenganKanan.siku.rotation.set(-0.52, 0, 0);
});

