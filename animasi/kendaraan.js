// Pose & animasi interaksi kendaraan: duduk menyetir, masuk ke kabin mobil, & keluar dari mobil

tambahAnimasi('duduk', (s) => {
  s.pinggul.position.y = 0.72;
  if (s.pinggul.rotation) s.pinggul.rotation.set(0, 0, 0);
  if (s.badan.rotation) s.badan.rotation.set(-0.08, 0, 0);
  if (s.leher && s.leher.rotation) s.leher.rotation.set(0, 0, 0);
  if (s.kepala && s.kepala.rotation) s.kepala.rotation.set(0, 0, 0);
  s.kakiKiri.paha.rotation.set(-1.42, 0, 0.05); s.kakiKiri.lutut.rotation.set(1.38, 0, 0);
  s.kakiKanan.paha.rotation.set(-1.42, 0, -0.05); s.kakiKanan.lutut.rotation.set(1.38, 0, 0);
  s.lenganKiri.bahu.rotation.set(-1.05, 0, 0.06); s.lenganKiri.siku.rotation.set(-0.45, 0, 0);
  s.lenganKanan.bahu.rotation.set(-1.05, 0, -0.06); s.lenganKanan.siku.rotation.set(-0.45, 0, 0);
});

tambahAnimasi('masuk_mobil', (s, t) => {
  // t = progres 0..1: raih gagang pintu -> menunduk melangkah masuk -> duduk & tutup pintu ke setir
  const p = Math.max(0, Math.min(1, t));
  const kiri = s.lenganKiri, kanan = s.lenganKanan, kakiKi = s.kakiKiri, kakiKa = s.kakiKanan;
  if (p < 0.32) {
    const f = p / 0.32;
    s.pinggul.position.y = 1.0 - f * 0.05;
    s.badan.rotation.set(f * 0.10, -f * 0.20, 0);
    kiri.bahu.rotation.set(-f * 0.95, 0, 0.05 + f * 0.18);
    kiri.siku.rotation.x = -f * 0.45;
    kanan.bahu.rotation.set(f * 0.15, 0, -0.06);
    kakiKi.paha.rotation.x = -f * 0.32; kakiKi.lutut.rotation.x = f * 0.55;
    kakiKa.paha.rotation.x = f * 0.15; kakiKa.lutut.rotation.x = f * 0.25;
  } else if (p < 0.74) {
    const f = (p - 0.32) / 0.42;
    s.pinggul.position.y = 0.95 - f * 0.25;
    s.badan.rotation.set(0.32 * Math.sin(f * Math.PI), -0.20 * (1 - f), 0.14 * Math.sin(f * Math.PI));
    s.kepala.rotation.x = 0.28 * Math.sin(f * Math.PI);
    kakiKi.paha.rotation.x = -0.32 - f * 1.15;
    kakiKi.lutut.rotation.x = 0.55 + f * 0.90;
    kakiKa.paha.rotation.x = 0.15 - f * 1.25;
    kakiKa.lutut.rotation.x = 0.25 + f * 1.10;
    kiri.bahu.rotation.set(-0.95 - f * 0.12, 0, 0.18 - f * 0.12);
    kiri.siku.rotation.x = -0.55;
    kanan.bahu.rotation.set(-f * 0.95, 0, -0.08 + f * 0.02);
    kanan.siku.rotation.x = -f * 0.45;
  } else {
    const f = (p - 0.74) / 0.26;
    s.pinggul.position.y = 0.70 + f * 0.02;
    s.badan.rotation.set(-f * 0.08, 0, 0);
    kakiKi.paha.rotation.x = -1.42; kakiKi.lutut.rotation.x = 1.38;
    kakiKa.paha.rotation.x = -1.10 - f * 0.32; kakiKa.lutut.rotation.x = 1.35 + f * 0.03;
    kiri.bahu.rotation.set(-1.05, 0, 0.06); kiri.siku.rotation.x = -0.45;
    kanan.bahu.rotation.set(-0.95 - f * 0.10, 0, -0.06 - (1 - f) * 0.32);
    kanan.siku.rotation.x = -0.45;
  }
});

tambahAnimasi('keluar_mobil', (s, t) => {
  // t = progres 0..1: dorong pintu & putar badan -> melangkah keluar -> berdiri tegak & tutup pintu
  const p = Math.max(0, Math.min(1, t));
  const kiri = s.lenganKiri, kanan = s.lenganKanan, kakiKi = s.kakiKiri, kakiKa = s.kakiKanan;
  if (p < 0.28) {
    const f = p / 0.28;
    s.pinggul.position.y = 0.72;
    s.badan.rotation.set(-0.08 + f * 0.18, f * 0.35, 0);
    s.kepala.rotation.y = f * 0.30;
    kakiKi.paha.rotation.x = -1.42 + f * 0.45; kakiKi.lutut.rotation.x = 1.38 - f * 0.25;
    kakiKa.paha.rotation.x = -1.42 + f * 0.20; kakiKa.lutut.rotation.x = 1.38;
    kanan.bahu.rotation.set(-1.05 + f * 0.35, 0, -0.06 - f * 0.44);
    kanan.siku.rotation.x = -0.45 + f * 0.20;
    kiri.bahu.rotation.set(-1.05 + f * 0.55, 0, 0.06);
  } else if (p < 0.72) {
    const f = (p - 0.28) / 0.44;
    s.pinggul.position.y = 0.72 + f * 0.26;
    s.badan.rotation.set(0.28 * Math.sin(f * Math.PI), 0.35 * (1 - f), 0);
    s.kepala.rotation.x = 0.26 * Math.sin(f * Math.PI);
    kakiKi.paha.rotation.x = -0.97 + f * 0.85; kakiKi.lutut.rotation.x = 1.13 - f * 0.85;
    kakiKa.paha.rotation.x = -1.22 + f * 1.10; kakiKa.lutut.rotation.x = 1.38 - f * 1.15;
    kanan.bahu.rotation.set(-0.70 + f * 0.45, 0, -0.28 + f * 0.20);
    kiri.bahu.rotation.set(-0.50 + f * 0.35, 0, 0.06);
  } else {
    const f = (p - 0.72) / 0.28;
    s.pinggul.position.y = 0.98 + f * 0.02;
    s.badan.rotation.set(0.06 * (1 - f), 0, 0);
    kakiKi.paha.rotation.x = -0.12 * (1 - f); kakiKi.lutut.rotation.x = 0.28 * (1 - f);
    kakiKa.paha.rotation.x = -0.12 * (1 - f); kakiKa.lutut.rotation.x = 0.23 * (1 - f);
    kanan.bahu.rotation.set(-0.75 * (1 - f), 0, -0.05);
    kanan.siku.rotation.x = -0.45 * (1 - f);
    kiri.bahu.rotation.set(-0.15 * (1 - f), 0, 0.05);
  }
});

// Pose & animasi naik, mengendarai (termasuk standing/wheelie terukur), & turun dari sepeda motor
tambahAnimasi('duduk_motor', (s, t = 0) => {
  const miring = Math.max(-0.28, Math.min(0.28, (typeof t === 'object' && t ? t.miring : t) || 0));
  const wheelie = Math.max(0, Math.min(0.6, (typeof t === 'object' && t ? t.wheelie : 0) || 0));
  s.pinggul.position.y = 0.40 - wheelie * 0.04;
  s.pinggul.rotation.z = miring * 0.45;
  s.badan.rotation.set(0.38 + wheelie * 0.36, 0, miring * 0.25);
  s.kepala.rotation.set(-0.26 - wheelie * 0.26, 0, -miring * 0.25);
  s.kakiKiri.paha.rotation.set(-0.94 - wheelie * 0.14, 0, 0.24);
  s.kakiKiri.lutut.rotation.x = 1.46 + wheelie * 0.14;
  s.kakiKanan.paha.rotation.set(-0.94 - wheelie * 0.14, 0, -0.24);
  s.kakiKanan.lutut.rotation.x = 1.46 + wheelie * 0.14;
  s.lenganKiri.bahu.rotation.set(-1.42 - wheelie * 0.12, -0.06, 0.02);
  s.lenganKiri.siku.rotation.x = -0.22 - wheelie * 0.10;
  s.lenganKanan.bahu.rotation.set(-1.42 - wheelie * 0.12, 0.06, -0.02);
  s.lenganKanan.siku.rotation.x = -0.22 - wheelie * 0.10;
});

// Pose pembonceng (kursiPenumpang) di jok belakang motor: duduk tegak ergonomis, lutut rapi di footpeg belakang,
// & kedua tangan berpegangan ringan di samping pinggang pengemudi tanpa menembus badan pengemudi
tambahAnimasi('duduk_bonceng', (s, t = 0) => {
  const miring = Math.max(-0.24, Math.min(0.24, (typeof t === 'object' && t ? t.miring : t) || 0));
  s.pinggul.position.y = 0.44;
  s.pinggul.rotation.set(0, 0, miring * 0.40);
  s.badan.rotation.set(0.14, 0, miring * 0.20);
  s.kepala.rotation.set(-0.08, 0, -miring * 0.20);
  s.kakiKiri.paha.rotation.set(-0.88, 0, 0.28);
  s.kakiKiri.lutut.rotation.x = 1.42;
  s.kakiKanan.paha.rotation.set(-0.88, 0, -0.28);
  s.kakiKanan.lutut.rotation.x = 1.42;
  s.lenganKiri.bahu.rotation.set(-0.62, 0.12, 0.22);
  s.lenganKiri.siku.rotation.set(-0.78, 0, -0.18);
  s.lenganKanan.bahu.rotation.set(-0.62, -0.12, -0.22);
  s.lenganKanan.siku.rotation.set(-0.78, 0, 0.18);
});

tambahAnimasi('masuk_motor', (s, t = 0) => {
  const p = Math.max(0, Math.min(1, t));
  if (p < 0.45) {
    const f = p / 0.45;
    s.pinggul.position.y = 1.0 - f * 0.14;
    s.badan.rotation.set(f * 0.18, 0, f * 0.10);
    s.lenganKiri.bahu.rotation.set(-f * 1.05, -f * 0.04, 0.05);
    s.lenganKiri.siku.rotation.x = -f * 0.28;
    s.lenganKanan.bahu.rotation.set(-f * 1.05, f * 0.04, -0.05);
    s.lenganKanan.siku.rotation.x = -f * 0.28;
    s.kakiKanan.paha.rotation.set(-f * 0.58, 0, -f * 0.65);
    s.kakiKanan.lutut.rotation.x = f * 1.20;
  } else {
    const f = (p - 0.45) / 0.55;
    const sm = f * f * (3 - 2 * f);
    s.pinggul.position.y = 0.86 - sm * 0.46;
    s.badan.rotation.set(0.18 + sm * 0.20, 0, 0.10 * (1 - sm));
    s.kepala.rotation.x = -sm * 0.26;
    s.lenganKiri.bahu.rotation.set(-1.05 - sm * 0.37, -0.04 - sm * 0.02, 0.05 - sm * 0.03);
    s.lenganKiri.siku.rotation.x = -0.28 + sm * 0.06;
    s.lenganKanan.bahu.rotation.set(-1.05 - sm * 0.37, 0.04 + sm * 0.02, -0.05 + sm * 0.03);
    s.lenganKanan.siku.rotation.x = -0.28 + sm * 0.06;
    s.kakiKiri.paha.rotation.set(-sm * 0.94, 0, sm * 0.24);
    s.kakiKiri.lutut.rotation.x = sm * 1.46;
    s.kakiKanan.paha.rotation.set(-0.58 - sm * 0.36, 0, -0.65 + sm * 0.41);
    s.kakiKanan.lutut.rotation.x = 1.20 + sm * 0.26;
  }
});

tambahAnimasi('keluar_motor', (s, t = 0) => {
  const p = Math.max(0, Math.min(1, t));
  if (p < 0.55) {
    const f = p / 0.55;
    s.pinggul.position.y = 0.40 + f * 0.48;
    s.badan.rotation.set(0.38 - f * 0.26, 0, -f * 0.10);
    s.kepala.rotation.x = -0.26 * (1 - f);
    s.kakiKiri.paha.rotation.set(-0.94 + f * 0.74, 0, 0.24 * (1 - f));
    s.kakiKiri.lutut.rotation.x = 1.46 * (1 - f * 0.8);
    s.kakiKanan.paha.rotation.set(-0.94 + f * 0.45, 0, -0.24 - f * 0.45);
    s.kakiKanan.lutut.rotation.x = 1.46 - f * 0.39;
    s.lenganKiri.bahu.rotation.set(-1.42 + f * 0.78, -0.06 * (1 - f), 0.05);
    s.lenganKanan.bahu.rotation.set(-1.42 + f * 0.78, 0.06 * (1 - f), -0.05);
  } else {
    const f = (p - 0.55) / 0.45;
    s.pinggul.position.y = 0.88 + f * 0.12;
    s.badan.rotation.set(0.12 * (1 - f), 0, -0.10 * (1 - f));
    s.kakiKiri.paha.rotation.set(-0.20 * (1 - f), 0, 0);
    s.kakiKiri.lutut.rotation.x = 0.26 * (1 - f);
    s.kakiKanan.paha.rotation.set(-0.49 * (1 - f), 0, -0.69 * (1 - f));
    s.kakiKanan.lutut.rotation.x = 1.07 * (1 - f);
    s.lenganKiri.bahu.rotation.set(-0.64 * (1 - f), 0, 0.05);
    s.lenganKanan.bahu.rotation.set(-0.64 * (1 - f), 0, -0.05);
  }
});

// Pose & animasi naik, duduk tegak di dek kaki (termasuk wheelie ringan), & turun dari skuter matic
tambahAnimasi('duduk_skuter', (s, t = 0) => {
  const miring = Math.max(-0.24, Math.min(0.24, (typeof t === 'object' && t ? t.miring : t) || 0));
  const wheelie = Math.max(0, Math.min(0.45, (typeof t === 'object' && t ? t.wheelie : 0) || 0));
  s.pinggul.position.y = 0.48 - wheelie * 0.03;
  s.pinggul.rotation.z = miring * 0.42;
  s.badan.rotation.set(0.16 + wheelie * 0.36, 0, miring * 0.22);
  s.kepala.rotation.set(-0.10 - wheelie * 0.24, 0, -miring * 0.22);
  s.kakiKiri.paha.rotation.set(-1.14 - wheelie * 0.08, 0, 0.10);
  s.kakiKiri.lutut.rotation.x = 1.24;
  s.kakiKanan.paha.rotation.set(-1.14 - wheelie * 0.08, 0, -0.10);
  s.kakiKanan.lutut.rotation.x = 1.24;
  s.lenganKiri.bahu.rotation.set(-0.95 - wheelie * 0.12, 0, 0.06);
  s.lenganKiri.siku.rotation.x = -0.35 - wheelie * 0.10;
  s.lenganKanan.bahu.rotation.set(-0.95 - wheelie * 0.12, 0, -0.06);
  s.lenganKanan.siku.rotation.x = -0.35 - wheelie * 0.10;
});

tambahAnimasi('masuk_skuter', (s, t = 0) => {
  const p = Math.max(0, Math.min(1, t));
  if (p < 0.45) {
    const f = p / 0.45;
    s.pinggul.position.y = 1.0 - f * 0.12;
    s.badan.rotation.set(f * 0.08, -f * 0.18, 0);
    s.lenganKiri.bahu.rotation.set(-f * 0.85, 0, 0.06);
    s.lenganKanan.bahu.rotation.set(-f * 0.85, 0, -0.06);
    s.kakiKanan.paha.rotation.set(-f * 0.72, 0, 0);
    s.kakiKanan.lutut.rotation.x = f * 0.95;
  } else {
    const f = (p - 0.45) / 0.55;
    const sm = f * f * (3 - 2 * f);
    s.pinggul.position.y = 0.88 - sm * 0.40;
    s.badan.rotation.set(0.08 + sm * 0.08, -0.18 * (1 - sm), 0);
    s.lenganKiri.bahu.rotation.set(-0.85 - sm * 0.10, 0, 0.06);
    s.lenganKiri.siku.rotation.x = -sm * 0.35;
    s.lenganKanan.bahu.rotation.set(-0.85 - sm * 0.10, 0, -0.06);
    s.lenganKanan.siku.rotation.x = -sm * 0.35;
    s.kakiKiri.paha.rotation.set(-sm * 1.14, 0, sm * 0.10);
    s.kakiKiri.lutut.rotation.x = sm * 1.24;
    s.kakiKanan.paha.rotation.set(-0.72 - sm * 0.42, 0, -sm * 0.10);
    s.kakiKanan.lutut.rotation.x = 0.95 + sm * 0.29;
  }
});

tambahAnimasi('keluar_skuter', (s, t = 0) => {
  const p = Math.max(0, Math.min(1, t));
  if (p < 0.55) {
    const f = p / 0.55;
    s.pinggul.position.y = 0.48 + f * 0.40;
    s.badan.rotation.set(0.06, f * 0.18, 0);
    s.kakiKiri.paha.rotation.set(-1.18 + f * 0.92, 0, 0.08 * (1 - f));
    s.kakiKiri.lutut.rotation.x = 1.24 - f * 0.85;
    s.kakiKanan.paha.rotation.set(-1.18 + f * 0.55, 0, -0.08 * (1 - f));
    s.kakiKanan.lutut.rotation.x = 1.24 - f * 0.35;
    s.lenganKiri.bahu.rotation.set(-0.96 + f * 0.48, 0, 0.08);
    s.lenganKanan.bahu.rotation.set(-0.96 + f * 0.48, 0, -0.08);
  } else {
    const f = (p - 0.55) / 0.45;
    s.pinggul.position.y = 0.88 + f * 0.12;
    s.badan.rotation.set(0.06 * (1 - f), 0.18 * (1 - f), 0);
    s.kakiKiri.paha.rotation.set(-0.26 * (1 - f), 0, 0);
    s.kakiKiri.lutut.rotation.x = 0.39 * (1 - f);
    s.kakiKanan.paha.rotation.set(-0.63 * (1 - f), 0, 0);
    s.kakiKanan.lutut.rotation.x = 0.89 * (1 - f);
    s.lenganKiri.bahu.rotation.set(-0.48 * (1 - f), 0, 0.05);
    s.lenganKanan.bahu.rotation.set(-0.48 * (1 - f), 0, -0.05);
  }
});

