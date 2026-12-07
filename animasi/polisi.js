// ============================================================================
// ANIMASI KRIMINAL, BORGOL, PENGEJARAN, & TAHANAN POLISI (animasi/polisi.js)
// Mencakup lari kabur ke hutan ('kabur_hutan'), sembunyi membungkuk di hutan ('sembunyi_hutan'),
// gerakan polisi menangkap & memborgol ('tangkap_borgol'), serta jalan & diam dalam kondisi
// tangan diborgol ('terborgol_jalan', 'terborgol_diam').
// ============================================================================

(function () {
  const _halus = (v) => {
    const x = Math.max(0, Math.min(1, v));
    return x * x * (3 - 2 * x);
  };

  // 1. Penjahat berlari panik & berat ke hutan sambil menoleh awas ke belakang
  tambahAnimasi('kabur_hutan', (s, t = 0) => {
    const ayun = Math.sin((t || 0) * 10.5);
    const toleh = Math.sin((t || 0) * 3.2);
    s.pinggul.position.y = 0.96 + Math.abs(ayun) * 0.07;
    s.pinggul.rotation.set(0, ayun * 0.10, 0);
    s.badan.rotation.set(0.28, -ayun * 0.14, 0);
    if (s.leher && s.leher.rotation) s.leher.rotation.set(0, 0, 0);
    s.kepala.rotation.set(-0.10, toleh * 0.65, 0);
    for (const [k, sisi, f] of [[s.kakiKiri, 1, ayun], [s.kakiKanan, -1, -ayun]]) {
      k.paha.rotation.set(f * 0.88, 0, sisi * 0.06);
      k.lutut.rotation.set(Math.max(0.08, -f * 1.05 + 0.28), 0, 0);
    }
    for (const [l, sisi, f] of [[s.lenganKiri, 1, -ayun], [s.lenganKanan, -1, ayun]]) {
      l.bahu.rotation.set(f * 0.95 - 0.15, 0, sisi * 0.18);
      l.siku.rotation.set(-1.18, 0, -sisi * 0.14);
    }
  });

  // 2. Penjahat bersembunyi membungkuk di balik pepohonan hutan
  tambahAnimasi('sembunyi_hutan', (s, t = 0) => {
    const napas = Math.sin((t || 0) * 3.0);
    const intip = Math.sin((t || 0) * 1.9);
    s.pinggul.position.y = 0.56 + napas * 0.012;
    s.pinggul.rotation.set(0, 0, 0);
    s.badan.rotation.set(0.36, intip * 0.10, 0);
    if (s.leher && s.leher.rotation) s.leher.rotation.set(0, 0, 0);
    s.kepala.rotation.set(-0.18, intip * 0.55, 0);
    for (const [k, sisi] of [[s.kakiKiri, 1], [s.kakiKanan, -1]]) {
      k.paha.rotation.set(-1.12, sisi * 0.08, sisi * 0.10);
      k.lutut.rotation.set(1.48, 0, 0);
    }
    for (const [l, sisi] of [[s.lenganKiri, 1], [s.lenganKanan, -1]]) {
      l.bahu.rotation.set(-0.62, -sisi * 0.18, sisi * 0.12);
      l.siku.rotation.set(-1.05, 0, -sisi * 0.18);
    }
  });

  // 3. Polisi menangkap & memasangkan borgol pada kedua pergelangan tangan penjahat
  tambahAnimasi('tangkap_borgol', (s, t = 0) => {
    const p = _halus(t);
    const tekan = Math.sin(p * Math.PI);
    s.pinggul.position.y = 0.95 - tekan * 0.06;
    s.pinggul.rotation.set(0, 0, 0);
    s.badan.rotation.set(0.30 * tekan + 0.12, 0, 0);
    if (s.leher && s.leher.rotation) s.leher.rotation.set(0, 0, 0);
    s.kepala.rotation.set(0.24 * tekan + 0.08, 0, 0);
    s.kakiKiri.paha.rotation.set(-0.34 * tekan, 0, 0.08);
    s.kakiKiri.lutut.rotation.set(0.46 * tekan, 0, 0);
    s.kakiKanan.paha.rotation.set(0.28 * tekan, 0, -0.08);
    s.kakiKanan.lutut.rotation.set(0.22 * tekan, 0, 0);
    for (const [l, sisi] of [[s.lenganKiri, 1], [s.lenganKanan, -1]]) {
      l.bahu.rotation.set(-1.08 - tekan * 0.24, -sisi * 0.24, sisi * 0.08);
      l.siku.rotation.set(-0.56 - tekan * 0.45, 0, -sisi * 0.16);
    }
  });

  // 4. Penjahat berjalan pasrah dengan kedua tangan terborgol rapat di depan badan
  tambahAnimasi('terborgol_jalan', (s, t = 0) => {
    const ayun = Math.sin((t || 0) * 5.4);
    s.pinggul.position.y = 0.98 + Math.abs(ayun) * 0.02;
    s.pinggul.rotation.set(0, 0, 0);
    s.badan.rotation.set(0.12, 0, 0);
    if (s.leher && s.leher.rotation) s.leher.rotation.set(0, 0, 0);
    s.kepala.rotation.set(0.22, Math.sin((t || 0) * 1.4) * 0.12, 0);
    s.kakiKiri.paha.rotation.set(ayun * 0.42, 0, 0.06);
    s.kakiKiri.lutut.rotation.set(Math.max(0, -ayun) * 0.50, 0, 0);
    s.kakiKanan.paha.rotation.set(-ayun * 0.42, 0, -0.06);
    s.kakiKanan.lutut.rotation.set(Math.max(0, ayun) * 0.50, 0, 0);
    for (const [l, sisi] of [[s.lenganKiri, 1], [s.lenganKanan, -1]]) {
      l.bahu.rotation.set(-0.62, -sisi * 0.36, -sisi * 0.22);
      l.siku.rotation.set(-1.12, 0, -sisi * 0.24);
    }
  });

  // 5. Penjahat diam tertunduk terborgol di dalam sel penjara Kantor Polisi
  tambahAnimasi('terborgol_diam', (s, t = 0) => {
    const napas = Math.sin((t || 0) * 1.8);
    s.pinggul.position.y = 1.0 + napas * 0.004;
    s.pinggul.rotation.set(0, 0, 0);
    s.badan.rotation.set(0.14 + napas * 0.012, 0, 0);
    if (s.leher && s.leher.rotation) s.leher.rotation.set(0, 0, 0);
    s.kepala.rotation.set(0.28, Math.sin((t || 0) * 0.7) * 0.10, 0);
    for (const [k, sisi] of [[s.kakiKiri, 1], [s.kakiKanan, -1]]) {
      k.paha.rotation.set(0, 0, sisi * 0.05);
      k.lutut.rotation.set(0.05, 0, 0);
    }
    for (const [l, sisi] of [[s.lenganKiri, 1], [s.lenganKanan, -1]]) {
      l.bahu.rotation.set(-0.60, -sisi * 0.36, -sisi * 0.22);
      l.siku.rotation.set(-1.14, 0, -sisi * 0.24);
    }
  });

  // 6. Polisi berjalan tepat di belakang penjahat sambil memegang kedua bahunya dari belakang
  tambahAnimasi('giring_polisi', (s, t = 0) => {
    const ayun = Math.sin((t || 0) * 6.0);
    s.pinggul.position.y = 0.99 + Math.abs(ayun) * 0.022;
    s.pinggul.rotation.set(0, ayun * 0.03, 0);
    s.badan.rotation.set(0.10, 0, 0);
    if (s.leher && s.leher.rotation) s.leher.rotation.set(0, 0, 0);
    s.kepala.rotation.set(0.04, 0, 0);
    s.kakiKiri.paha.rotation.set(ayun * 0.48, 0, 0.05);
    s.kakiKiri.lutut.rotation.set(Math.max(0, -ayun) * 0.54, 0, 0);
    s.kakiKanan.paha.rotation.set(-ayun * 0.48, 0, -0.05);
    s.kakiKanan.lutut.rotation.set(Math.max(0, ayun) * 0.54, 0, 0);
    // Kedua tangan menjulur ke depan memegang kedua bahu penjahat dari belakang
    for (const [l, sisi] of [[s.lenganKiri, 1], [s.lenganKanan, -1]]) {
      l.bahu.rotation.set(-0.98, sisi * 0.10, -sisi * 0.06);
      l.siku.rotation.set(-0.34, 0, -sisi * 0.08);
    }
  });

  // 7. Polisi membukakan pintu belakang kiri mobil patroli & menundukkan kepala tahanan masuk kabin
  tambahAnimasi('masukkan_tahanan', (s, t = 0) => {
    const p = _halus(t);
    const bungkuk = Math.sin(p * Math.PI);
    s.pinggul.position.y = 0.96 - bungkuk * 0.06;
    s.pinggul.rotation.set(0, 0.18 * bungkuk, 0);
    s.badan.rotation.set(0.24 * bungkuk + 0.10, 0.14 * bungkuk, 0);
    if (s.leher && s.leher.rotation) s.leher.rotation.set(0, 0, 0);
    s.kepala.rotation.set(0.14 * bungkuk + 0.06, -0.12 * bungkuk, 0);
    s.kakiKiri.paha.rotation.set(-0.26 * bungkuk, 0, 0.08);
    s.kakiKiri.lutut.rotation.set(0.36 * bungkuk, 0, 0);
    s.kakiKanan.paha.rotation.set(0.20 * bungkuk, 0, -0.08);
    s.kakiKanan.lutut.rotation.set(0.18 * bungkuk, 0, 0);
    // Tangan kiri menahan daun pintu mobil, tangan kanan membimbing punggung/kepala penjahat masuk
    s.lenganKiri.bahu.rotation.set(-0.92 - 0.18 * bungkuk, 0.48, 0.34);
    s.lenganKiri.siku.rotation.set(-0.55, 0, 0.12);
    s.lenganKanan.bahu.rotation.set(-1.12 - 0.25 * bungkuk, -0.28, -0.12);
    s.lenganKanan.siku.rotation.set(-0.42 - 0.30 * bungkuk, 0, 0.16);
  });

  // 8. Penjahat terborgol menundukkan kepala & menekuk lutut melangkah masuk ke kursi tahanan belakang
  tambahAnimasi('masuk_mobil_tahanan', (s, t = 0) => {
    const p = _halus(t);
    const tunduk = Math.sin(p * Math.PI);
    const dudukProg = Math.max(0, (p - 0.32) / 0.68);
    const dudukHalus = dudukProg * dudukProg * (3 - 2 * dudukProg);
    s.pinggul.position.y = 0.96 - tunduk * 0.16 - dudukHalus * 0.18;
    s.pinggul.rotation.set(0, 0, 0);
    s.badan.rotation.set(0.46 * tunduk + dudukHalus * 0.08, 0, 0);
    if (s.leher && s.leher.rotation) s.leher.rotation.set(0, 0, 0);
    // Menundukkan kepala agar tidak membentur kusen atap pintu belakang mobil polisi
    s.kepala.rotation.set(0.44 * tunduk + 0.16, 0, 0);
    s.kakiKiri.paha.rotation.set(-0.65 * tunduk - dudukHalus * 0.92, 0, 0.08);
    s.kakiKiri.lutut.rotation.set(0.85 * tunduk + dudukHalus * 0.72, 0, 0);
    s.kakiKanan.paha.rotation.set(-0.32 * tunduk - dudukHalus * 1.18, 0, -0.08);
    s.kakiKanan.lutut.rotation.set(0.54 * tunduk + dudukHalus * 0.96, 0, 0);
    for (const [l, sisi] of [[s.lenganKiri, 1], [s.lenganKanan, -1]]) {
      l.bahu.rotation.set(-0.68 - 0.15 * tunduk, -sisi * 0.36, -sisi * 0.22);
      l.siku.rotation.set(-1.16, 0, -sisi * 0.24);
    }
  });
})();

