// Pose & animasi jatuh dari sepeda motor / skuter matic: terpelanting di udara,
// meluncur menahan benturan di aspal, terkapar kesakitan, hingga bangkit berdiri kembali.

tambahAnimasi('jatuh_terpelanting', (s, t = 0) => {
  const ayun = Math.sin((t || 0) * 14);
  s.pinggul.position.y = 0.92;
  s.pinggul.rotation.set(0.78 + ayun * 0.16, ayun * 0.12, 0.26 * ayun);
  s.badan.rotation.set(0.32, ayun * 0.14, -0.18 * ayun);
  s.kepala.rotation.set(-0.38, -ayun * 0.18, 0.12 * ayun);

  s.lenganKiri.bahu.rotation.set(-1.75 + ayun * 0.48, 0, 0.72);
  s.lenganKiri.siku.rotation.set(-0.55 - Math.abs(ayun) * 0.35, 0, 0);
  s.lenganKanan.bahu.rotation.set(-1.35 - ayun * 0.52, 0, -0.78);
  s.lenganKanan.siku.rotation.set(-0.48 - Math.abs(ayun) * 0.35, 0, 0);

  s.kakiKiri.paha.rotation.set(-0.62 + ayun * 0.38, 0, 0.24);
  s.kakiKiri.lutut.rotation.set(0.92 - ayun * 0.22, 0, 0);
  s.kakiKanan.paha.rotation.set(-0.28 - ayun * 0.42, 0, -0.24);
  s.kakiKanan.lutut.rotation.set(0.68 + ayun * 0.26, 0, 0);
});

tambahAnimasi('jatuh_meluncur', (s, t = 0) => {
  const getar = Math.sin((t || 0) * 20) * 0.05;
  s.pinggul.position.y = 0.26;
  s.pinggul.rotation.set(-1.42 + getar, 0, 0.28 + getar * 1.4);
  s.badan.rotation.set(0.24, 0.14, -0.18);
  s.kepala.rotation.set(0.45, -0.22, -0.12);

  // Tangan kiri melindungi kepala/muka sementara tangan kanan menahan gesekan aspal
  s.lenganKiri.bahu.rotation.set(-1.95, 0.25, 0.55);
  s.lenganKiri.siku.rotation.set(-1.45, 0, 0);
  s.lenganKanan.bahu.rotation.set(-0.62, 0, -0.78);
  s.lenganKanan.siku.rotation.set(-0.68, 0, 0);

  s.kakiKiri.paha.rotation.set(-0.32 + getar, 0, 0.22);
  s.kakiKiri.lutut.rotation.set(0.64, 0, 0);
  s.kakiKanan.paha.rotation.set(-0.12 - getar, 0, -0.20);
  s.kakiKanan.lutut.rotation.set(0.32, 0, 0);
});

tambahAnimasi('jatuh_terkapar', (s, t = 0) => {
  const napas = Math.sin((t || 0) * 4.2);
  s.pinggul.position.y = 0.22;
  s.pinggul.rotation.set(-1.50, 0, 0.22);
  s.badan.rotation.set(0.14 + napas * 0.025, 0.08, -0.10);
  s.kepala.rotation.set(0.32, -0.18 + Math.sin((t || 0) * 1.8) * 0.08, -0.14);

  // Satu tangan memegangi rusuk/dada, satu lengan terkulai di tanah
  s.lenganKiri.bahu.rotation.set(-1.05, 0.35, -0.42);
  s.lenganKiri.siku.rotation.set(-1.32, 0, 0);
  s.lenganKanan.bahu.rotation.set(-0.22, 0, -0.68);
  s.lenganKanan.siku.rotation.set(-0.35, 0, 0);

  s.kakiKiri.paha.rotation.set(-0.24, 0, 0.16);
  s.kakiKiri.lutut.rotation.set(0.56, 0, 0);
  s.kakiKanan.paha.rotation.set(-0.08, 0, -0.22);
  s.kakiKanan.lutut.rotation.set(0.24, 0, 0);
});

tambahAnimasi('bangkit_jatuh', (s, t = 0) => {
  const p = Math.max(0, Math.min(1, t));
  if (p < 0.42) {
    // Tahap 1: miring bertumpu kedua telapak tangan mendorong dada dari tanah
    const f = p / 0.42;
    const sm = f * f * (3 - 2 * f);
    s.pinggul.position.y = 0.22 + sm * 0.28;
    s.pinggul.rotation.set(-1.50 + sm * 1.15, 0, 0.22 * (1 - sm));
    s.badan.rotation.set(0.14 + sm * 0.46, 0.08 * (1 - sm), -0.10 * (1 - sm));
    s.kepala.rotation.set(0.32 - sm * 0.56, -0.18 * (1 - sm), 0);
    s.lenganKiri.bahu.rotation.set(-1.05 + sm * 0.10, 0, 0.24);
    s.lenganKiri.siku.rotation.set(-1.32 + sm * 0.90, 0, 0);
    s.lenganKanan.bahu.rotation.set(-0.22 - sm * 0.75, 0, -0.28);
    s.lenganKanan.siku.rotation.set(-0.35 - sm * 0.15, 0, 0);
    s.kakiKiri.paha.rotation.set(-0.24 - sm * 0.85, 0, 0.14);
    s.kakiKiri.lutut.rotation.set(0.56 + sm * 0.95, 0, 0);
    s.kakiKanan.paha.rotation.set(-0.08 - sm * 0.45, 0, -0.16);
    s.kakiKanan.lutut.rotation.set(0.24 + sm * 0.95, 0, 0);
  } else if (p < 0.78) {
    // Tahap 2: bertumpu satu lutut naik berdiri (semi-crouch)
    const f = (p - 0.42) / 0.36;
    const sm = f * f * (3 - 2 * f);
    s.pinggul.position.y = 0.50 + sm * 0.38;
    s.pinggul.rotation.set(-0.35 * (1 - sm), 0, 0);
    s.badan.rotation.set(0.60 - sm * 0.42, 0, 0);
    s.kepala.rotation.set(-0.24 + sm * 0.18, 0, 0);
    s.lenganKiri.bahu.rotation.set(-0.95 + sm * 0.65, 0, 0.22 - sm * 0.12);
    s.lenganKiri.siku.rotation.set(-0.42, 0, 0);
    s.lenganKanan.bahu.rotation.set(-0.97 + sm * 0.65, 0, -0.28 + sm * 0.16);
    s.lenganKanan.siku.rotation.set(-0.50, 0, 0);
    s.kakiKiri.paha.rotation.set(-1.09 + sm * 0.78, 0, 0.12 * (1 - sm));
    s.kakiKiri.lutut.rotation.set(1.51 - sm * 1.05, 0, 0);
    s.kakiKanan.paha.rotation.set(-0.53 + sm * 0.34, 0, -0.12 * (1 - sm));
    s.kakiKanan.lutut.rotation.set(1.19 - sm * 0.85, 0, 0);
  } else {
    // Tahap 3: tegak penuh sambil menepuk pelan & kembali ke pose diam netral
    const f = (p - 0.78) / 0.22;
    const sm = f * f * (3 - 2 * f);
    s.pinggul.position.y = 0.88 + sm * 0.12;
    s.pinggul.rotation.set(0, 0, 0);
    s.badan.rotation.set(0.18 * (1 - sm), 0, 0);
    s.kepala.rotation.set(-0.06 * (1 - sm), 0, 0);
    s.lenganKiri.bahu.rotation.set(-0.30 * (1 - sm), 0, 0.05);
    s.lenganKiri.siku.rotation.set(-0.42 * (1 - sm), 0, 0);
    s.lenganKanan.bahu.rotation.set(-0.32 * (1 - sm), 0, -0.05);
    s.lenganKanan.siku.rotation.set(-0.50 * (1 - sm), 0, 0);
    s.kakiKiri.paha.rotation.set(-0.31 * (1 - sm), 0, 0);
    s.kakiKiri.lutut.rotation.set(0.46 * (1 - sm), 0, 0);
    s.kakiKanan.paha.rotation.set(-0.19 * (1 - sm), 0, 0);
    s.kakiKanan.lutut.rotation.set(0.34 * (1 - sm), 0, 0);
  }
});

