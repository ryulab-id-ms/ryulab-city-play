// Animasi khusus aktivitas Pantai: berjemur di kursi pantai, berselancar di ombak, & penjaga pantai memantau laut

tambahAnimasi('berjemur', (s, t) => {
  // Posisi rebahan santai di atas kursi berjemur (menghadap langit + laut)
  const nafas = Math.sin(t * 1.7) * 0.015;
  s.pinggul.position.y = 0.44 + nafas;
  s.pinggul.rotation.set(-1.18, 0, 0);
  s.badan.rotation.set(0.28 + nafas, 0, 0);
  s.kepala.rotation.set(0.26, Math.sin(t * 0.55) * 0.16, 0);

  // Lengan santai di samping badan / satu tangan rileks dekat kepala
  s.lenganKiri.bahu.rotation.set(-0.22, 0, 0.22);
  s.lenganKiri.siku.rotation.set(-0.35, 0, -0.08);
  s.lenganKanan.bahu.rotation.set(-2.25, 0, -0.34);
  s.lenganKanan.siku.rotation.set(-1.12, 0, 0.28);

  // Kaki lurus santai dengan sedikit menekuk lutut
  s.kakiKiri.paha.rotation.x = 0.12;
  s.kakiKiri.lutut.rotation.x = 0.14;
  s.kakiKanan.paha.rotation.x = -0.08;
  s.kakiKanan.lutut.rotation.x = 0.34;
});

tambahAnimasi('berselancar', (s, t) => {
  // Kuda-kuda atletis peselancar di atas papan selancar: lutut ditekuk, badan sedikit miring, tangan menjaga keseimbangan
  const imbang = Math.sin(t * 3.2);
  s.pinggul.position.y = 0.78 + Math.sin(t * 4.4) * 0.03;
  s.pinggul.rotation.set(0.14, 0.58, imbang * 0.08);
  s.badan.rotation.set(0.22, -0.24, -imbang * 0.06);
  s.kepala.rotation.set(-0.14, -0.34 + imbang * 0.08, 0);

  // Kedua lengan terbentang dinamis menyeimbangkan ombak
  s.lenganKiri.bahu.rotation.set(-0.32 + imbang * 0.14, 0, 1.05 + imbang * 0.14);
  s.lenganKiri.siku.rotation.set(-0.38, 0, -0.12);
  s.lenganKanan.bahu.rotation.set(-0.42 - imbang * 0.14, 0, -1.02 + imbang * 0.14);
  s.lenganKanan.siku.rotation.set(-0.44, 0, 0.12);

  // Kuda-kuda kaki melebar & lutut menekuk menahan guncangan ombak
  s.kakiKiri.paha.rotation.set(-0.52, 0, 0.16);
  s.kakiKiri.lutut.rotation.x = 0.68;
  s.kakiKanan.paha.rotation.set(0.32, 0, -0.16);
  s.kakiKanan.lutut.rotation.x = 0.56;
});

tambahAnimasi('jaga_pantai', (s, t) => {
  // Penjaga Pantai siaga memantau perenang & peselancar: menoleh kiri-kanan dengan tangan kanan menaungi mata
  const pantau = Math.sin(t * 0.85);
  s.pinggul.position.y = 0.98 + Math.sin(t * 2.0) * 0.01;
  s.pinggul.rotation.set(0, pantau * 0.12, 0);
  s.badan.rotation.set(0.03, pantau * 0.18, 0);
  s.kepala.rotation.set(0.04, pantau * 0.42, 0);

  // Tangan kanan diangkat ke dahi memantau laut, tangan kiri bertolak pinggang / siap siaga
  s.lenganKanan.bahu.rotation.set(-2.05, 0, -0.32);
  s.lenganKanan.siku.rotation.set(-1.35, 0, 0.38);
  s.lenganKiri.bahu.rotation.set(0.10, 0, 0.24);
  s.lenganKiri.siku.rotation.set(-0.55, 0, -0.18);

  s.kakiKiri.paha.rotation.set(0, 0, 0.06);
  s.kakiKiri.lutut.rotation.x = 0.04;
  s.kakiKanan.paha.rotation.set(0, 0, -0.06);
  s.kakiKanan.lutut.rotation.x = 0.04;
});

