// ============================================================================
// ANIMASI EVAKUASI MEDIS, AMBULAN, BLANKAR, & PASIEN BANGUN (animasi/evakuasi.js)
// Gerakan realistis mengangkat pasien ke tandu/blankar ('angkat_pasien', 'angkat_tandu'),
// tim medis naik ke dalam kabin ambulan ('naik_ambulan', 'tarik_masuk_tandu', 'dorong_tandu'),
// resepsionis mendorong blankar ('dorong_blankar'), & pasien bangun lalu turun berdiri ('pasien_bangun_blankar').
// ============================================================================

(function () {
  const _halus = (p) => {
    const x = Math.max(0, Math.min(1, p));
    return x * x * (3 - 2 * x);
  };

  // 1. Tim Medis membungkuk lalu mengangkat tubuh pasien ke tandu/blankar/ranjang
  tambahAnimasi('angkat_pasien', (s, t = 0) => {
    const p = _halus(t);
    const turun = p < 0.45 ? _halus(p / 0.45) : 1 - _halus((p - 0.45) / 0.55);
    const angkat = p >= 0.38 ? _halus((p - 0.38) / 0.62) : 0;
    s.pinggul.position.y = 0.98 - turun * 0.34;
    s.pinggul.rotation.set(0, 0, 0);
    s.badan.rotation.set(0.46 * turun + 0.14 * angkat, 0, 0);
    if (s.leher && s.leher.rotation) s.leher.rotation.set(0, 0, 0);
    s.kepala.rotation.set(0.28 * turun + 0.10 * angkat, 0, 0);
    s.kakiKiri.paha.rotation.set(-0.98 * turun - 0.14 * angkat, 0.06, 0.08);
    s.kakiKiri.lutut.rotation.set(1.28 * turun + 0.20 * angkat, 0, 0);
    s.kakiKanan.paha.rotation.set(-0.92 * turun - 0.10 * angkat, -0.06, -0.08);
    s.kakiKanan.lutut.rotation.set(1.22 * turun + 0.16 * angkat, 0, 0);
    for (const [l, sisi] of [[s.lenganKiri, 1], [s.lenganKanan, -1]]) {
      l.bahu.rotation.set(-0.92 - angkat * 0.32, sisi * 0.10, sisi * 0.10);
      l.siku.rotation.set(-0.48 - angkat * 0.62, 0, -sisi * 0.08);
    }
  });

  // 2. Tim Medis menekuk lutut lalu mengangkat/menurunkan gagang tandu serentak
  tambahAnimasi('angkat_tandu', (s, t = 0) => {
    const p = _halus(t);
    const jongkok = 1 - _halus(Math.min(1, p / 0.72));
    s.pinggul.position.y = 0.68 + _halus(p) * 0.30;
    s.pinggul.rotation.set(0, 0, 0);
    s.badan.rotation.set(0.32 * jongkok + 0.06, 0, 0);
    if (s.leher && s.leher.rotation) s.leher.rotation.set(0, 0, 0);
    s.kepala.rotation.set(0.18 * jongkok + 0.05, 0, 0);
    for (const [k, sisi] of [[s.kakiKiri, 1], [s.kakiKanan, -1]]) {
      k.paha.rotation.set(-0.88 * jongkok, 0, sisi * 0.06);
      k.lutut.rotation.set(1.18 * jongkok, 0, 0);
    }
    for (const [l, sisi] of [[s.lenganKiri, 1], [s.lenganKanan, -1]]) {
      l.bahu.rotation.set(-0.48 + 0.28 * _halus(p), 0, sisi * 0.10);
      l.siku.rotation.set(-0.20 - 0.24 * _halus(p), 0, -sisi * 0.06);
    }
  });

  // 3. Tim Medis melangkah naik/turun lantai kabin belakang Mobil Ambulan secara realistis
  tambahAnimasi('naik_ambulan', (s, t = 0) => {
    const langkah = Math.sin((t || 0) * Math.PI * 2);
    const panjat = Math.max(0, Math.sin((t || 0) * Math.PI));
    s.pinggul.position.y = 0.94 + Math.abs(langkah) * 0.05;
    s.pinggul.rotation.set(0, 0, 0);
    s.badan.rotation.set(0.24 * panjat, langkah * 0.06, 0);
    if (s.leher && s.leher.rotation) s.leher.rotation.set(0, 0, 0);
    s.kepala.rotation.set(-0.08 * panjat, 0, 0);
    s.kakiKiri.paha.rotation.set(langkah > 0 ? -1.18 * langkah : 0.26 * Math.abs(langkah), 0, 0.06);
    s.kakiKiri.lutut.rotation.set(langkah > 0 ? 1.32 * langkah : 0.20, 0, 0);
    s.kakiKanan.paha.rotation.set(langkah < 0 ? 1.18 * langkah : 0.26 * Math.abs(langkah), 0, -0.06);
    s.kakiKanan.lutut.rotation.set(langkah < 0 ? -1.32 * langkah : 0.20, 0, 0);
    for (const [l, sisi] of [[s.lenganKiri, 1], [s.lenganKanan, -1]]) {
      l.bahu.rotation.set(-0.92 * panjat - 0.20, 0, sisi * 0.14);
      l.siku.rotation.set(-0.78 * panjat - 0.22, 0, -sisi * 0.10);
    }
  });

  // 4. Tim Medis pertama yang sudah di dalam kabin menarik tandu masuk dari luar
  tambahAnimasi('tarik_masuk_tandu', (s, t = 0) => {
    const tarik = _halus(t);
    s.pinggul.position.y = 0.90;
    s.pinggul.rotation.set(0, 0, 0);
    s.badan.rotation.set(0.26 - tarik * 0.22, 0, 0);
    if (s.leher && s.leher.rotation) s.leher.rotation.set(0, 0, 0);
    s.kepala.rotation.set(0.14, 0, 0);
    s.kakiKiri.paha.rotation.set(-0.34, 0, 0.08);
    s.kakiKiri.lutut.rotation.set(0.52, 0, 0);
    s.kakiKanan.paha.rotation.set(0.28, 0, -0.08);
    s.kakiKanan.lutut.rotation.set(0.24, 0, 0);
    for (const [l, sisi] of [[s.lenganKiri, 1], [s.lenganKanan, -1]]) {
      l.bahu.rotation.set(-1.18 + tarik * 0.56, 0, sisi * 0.12);
      l.siku.rotation.set(-0.34 - tarik * 0.88, 0, -sisi * 0.08);
    }
  });

  // 5. Tim Medis luar mendorong masuk tandu ke kabin belakang ambulan
  tambahAnimasi('dorong_tandu', (s, t = 0) => {
    const dorong = Math.sin((t || 0) * Math.PI);
    const jalan = Math.sin((t || 0) * 6.0);
    s.pinggul.position.y = 0.96;
    s.pinggul.rotation.set(0, 0, 0);
    s.badan.rotation.set(0.20 * dorong + 0.08, 0, 0);
    if (s.leher && s.leher.rotation) s.leher.rotation.set(0, 0, 0);
    s.kepala.rotation.set(-0.04, 0, 0);
    s.kakiKiri.paha.rotation.set(jalan * 0.36, 0, 0.05);
    s.kakiKiri.lutut.rotation.set(Math.max(0, -jalan) * 0.42, 0, 0);
    s.kakiKanan.paha.rotation.set(-jalan * 0.36, 0, -0.05);
    s.kakiKanan.lutut.rotation.set(Math.max(0, jalan) * 0.42, 0, 0);
    for (const [l, sisi] of [[s.lenganKiri, 1], [s.lenganKanan, -1]]) {
      l.bahu.rotation.set(-1.05 - 0.24 * dorong, 0, sisi * 0.10);
      l.siku.rotation.set(-0.46 + 0.22 * dorong, 0, -sisi * 0.06);
    }
  });

  // 6. Resepsionis / Perawat berjalan sambil kedua tangan memegang & mendorong gagang blankar
  tambahAnimasi('dorong_blankar', (s, t = 0) => {
    const ayun = Math.sin((t || 0) * 5.6);
    s.pinggul.position.y = 0.99 + Math.abs(ayun) * 0.02;
    s.pinggul.rotation.set(0, 0, 0);
    s.badan.rotation.set(0.10, 0, 0);
    if (s.leher && s.leher.rotation) s.leher.rotation.set(0, 0, 0);
    s.kepala.rotation.set(0.06, 0, 0);
    s.kakiKiri.paha.rotation.set(ayun * 0.45, 0, 0.04);
    s.kakiKiri.lutut.rotation.set(Math.max(0, -ayun) * 0.56, 0, 0);
    s.kakiKanan.paha.rotation.set(-ayun * 0.45, 0, -0.04);
    s.kakiKanan.lutut.rotation.set(Math.max(0, ayun) * 0.56, 0, 0);
    for (const [l, sisi] of [[s.lenganKiri, 1], [s.lenganKanan, -1]]) {
      l.bahu.rotation.set(-0.98, 0, sisi * 0.08);
      l.siku.rotation.set(-0.34, 0, -sisi * 0.06);
    }
  });

  // 7. Pasien sadar, duduk bangkit dari posisi berbaring, memutar kaki ke sisi, & turun berdiri tegak
  tambahAnimasi('pasien_bangun_blankar', (s, t = 0) => {
    const p = Math.max(0, Math.min(1, t));
    if (p < 0.46) {
      // Duduk tegak perlahan dari posisi berbaring
      const f = _halus(p / 0.46);
      s.pinggul.position.y = 0.36 + f * 0.28;
      s.pinggul.rotation.set(-Math.PI / 2 * (1 - f), 0, 0);
      s.badan.rotation.set(0.18 * f, 0, 0);
      if (s.leher && s.leher.rotation) s.leher.rotation.set(0, 0, 0);
      s.kepala.rotation.set(0.16 * f, 0, 0);
      for (const [l, sisi] of [[s.lenganKiri, 1], [s.lenganKanan, -1]]) {
        l.bahu.rotation.set(-0.14 + f * 0.34, 0, sisi * (0.14 + 0.10 * f));
        l.siku.rotation.set(-0.20 - f * 0.45, 0, 0);
      }
      for (const [k, sisi] of [[s.kakiKiri, 1], [s.kakiKanan, -1]]) {
        k.paha.rotation.set(-0.08 - f * 1.15, 0, sisi * 0.04);
        k.lutut.rotation.set(0.08 + f * 1.24, 0, 0);
      }
    } else if (p < 0.80) {
      // Putar pinggul ke samping ranjang & turunkan kaki menyentuh lantai
      const f = _halus((p - 0.46) / 0.34);
      s.pinggul.position.y = 0.64 + f * 0.24;
      s.pinggul.rotation.set(0, f * (Math.PI * 0.5), 0);
      s.badan.rotation.set(0.18 * (1 - f * 0.4), 0, 0);
      if (s.leher && s.leher.rotation) s.leher.rotation.set(0, 0, 0);
      s.kepala.rotation.set(0.10 * (1 - f), 0, 0);
      for (const [l, sisi] of [[s.lenganKiri, 1], [s.lenganKanan, -1]]) {
        l.bahu.rotation.set(0.20 * (1 - f), 0, sisi * (0.24 - 0.14 * f));
        l.siku.rotation.set(-0.65 * (1 - f * 0.5), 0, 0);
      }
      for (const [k, sisi] of [[s.kakiKiri, 1], [s.kakiKanan, -1]]) {
        k.paha.rotation.set(-1.23 * (1 - f * 0.72), 0, sisi * 0.04);
        k.lutut.rotation.set(1.32 * (1 - f * 0.72), 0, 0);
      }
    } else {
      // Berdiri tegak siap melangkah keluar pintu RS
      const f = _halus((p - 0.80) / 0.20);
      s.pinggul.position.y = 0.88 + f * 0.12;
      s.pinggul.rotation.set(0, (Math.PI * 0.5) * (1 - f), 0);
      s.badan.rotation.set(0.10 * (1 - f), 0, 0);
      if (s.leher && s.leher.rotation) s.leher.rotation.set(0, 0, 0);
      s.kepala.rotation.set(0, 0, 0);
      for (const [l, sisi] of [[s.lenganKiri, 1], [s.lenganKanan, -1]]) {
        l.bahu.rotation.set(0, 0, sisi * (0.10 * (1 - f) + 0.04));
        l.siku.rotation.set(-0.32 * (1 - f), 0, 0);
      }
      for (const [k, sisi] of [[s.kakiKiri, 1], [s.kakiKanan, -1]]) {
        k.paha.rotation.set(-0.34 * (1 - f), 0, sisi * 0.04 * (1 - f));
        k.lutut.rotation.set(0.36 * (1 - f), 0, 0);
      }
    }
  });
})();
