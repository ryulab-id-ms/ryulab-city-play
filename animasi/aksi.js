// ============================================================================
// ANIMASI PERTARUNGAN KOMBO ('X') & PENANGANAN MEDIS (animasi/aksi.js)
// Mencakup pukul kanan/kiri, tendang kombinasi, injak & tendang target jatuh,
// reaksi terkena pukulan, terkapar pingsan/tewas/di tandu, periksa medis, & gotong tandu.
// ============================================================================

(function () {
  const _klamp = (v) => Math.max(0, Math.min(1, v));
  const _halus = (v) => {
    const x = _klamp(v);
    return x * x * (3 - 2 * x);
  };
  const _serangF = (t) => {
    const p = _klamp(t);
    if (p < 0.22) return -0.22 * _halus(p / 0.22); // awalan (tarik bahu)
    if (p < 0.44) return -0.22 + 1.22 * _halus((p - 0.22) / 0.22); // lecutan pukulan cepat
    if (p < 0.58) return 1.0 - 0.08 * _halus((p - 0.44) / 0.14); // kontak benturan
    return 0.92 * (1 - _halus((p - 0.58) / 0.42)); // tarik kembali ke posisi siaga
  };

  // 1. Pukulan tangan kanan realistis (tarik bahu -> putar pinggul & lecut jab/straight -> kembali siaga)
  tambahAnimasi('pukul_kanan', (s, t = 0) => {
    const f = _serangF(t);
    const maju = Math.max(0, f);
    const tarik = Math.max(0, -f);
    s.pinggul.position.y = 1.0 - maju * 0.06 - tarik * 0.03;
    s.pinggul.rotation.set(0, maju * 0.48 - tarik * 0.65, 0);
    s.badan.rotation.set(maju * 0.16, maju * 0.42 - tarik * 0.50, -maju * 0.06);
    if (s.leher && s.leher.rotation) s.leher.rotation.set(0, 0, 0);
    s.kepala.rotation.set(0.06 * maju, -maju * 0.34 + tarik * 0.22, 0);
    s.lenganKanan.bahu.rotation.set(-maju * 1.56 + tarik * 0.42, 0.16 * maju, -0.10 - 0.08 * tarik);
    s.lenganKanan.siku.rotation.set(-1.35 + maju * 1.25 - tarik * 0.25, 0, 0);
    s.lenganKiri.bahu.rotation.set(-0.96 - 0.18 * maju, -0.28, 0.18);
    s.lenganKiri.siku.rotation.set(-1.55, 0, -0.22);
    s.kakiKiri.paha.rotation.set(-0.34 * maju, 0, 0.07);
    s.kakiKiri.lutut.rotation.set(0.38 * maju + 0.10, 0, 0);
    s.kakiKanan.paha.rotation.set(0.32 * maju - 0.12 * tarik, 0, -0.07);
    s.kakiKanan.lutut.rotation.set(0.24 * maju + 0.14, 0, 0);
  });

  // 2. Pukulan tangan kiri lanjutan (Hook / Cross kiri dengan torsi bahu & pinggul penuh)
  tambahAnimasi('pukul_kiri', (s, t = 0) => {
    const f = _serangF(t);
    const maju = Math.max(0, f);
    const tarik = Math.max(0, -f);
    s.pinggul.position.y = 1.0 - maju * 0.07 - tarik * 0.03;
    s.pinggul.rotation.set(0, -maju * 0.52 + tarik * 0.68, 0);
    s.badan.rotation.set(maju * 0.18, -maju * 0.46 + tarik * 0.52, maju * 0.07);
    if (s.leher && s.leher.rotation) s.leher.rotation.set(0, 0, 0);
    s.kepala.rotation.set(0.06 * maju, maju * 0.38 - tarik * 0.22, 0);
    s.lenganKiri.bahu.rotation.set(-maju * 1.60 + tarik * 0.44, -0.22 * maju, 0.12 + 0.08 * tarik);
    s.lenganKiri.siku.rotation.set(-1.38 + maju * 1.24 - tarik * 0.24, 0, 0);
    s.lenganKanan.bahu.rotation.set(-0.98 - 0.18 * maju, 0.28, -0.18);
    s.lenganKanan.siku.rotation.set(-1.55, 0, 0.22);
    s.kakiKanan.paha.rotation.set(-0.36 * maju, 0, -0.07);
    s.kakiKanan.lutut.rotation.set(0.38 * maju + 0.10, 0, 0);
    s.kakiKiri.paha.rotation.set(0.32 * maju - 0.12 * tarik, 0, 0.07);
    s.kakiKiri.lutut.rotation.set(0.24 * maju + 0.14, 0, 0);
  });

  // 3. Tendangan snap kick realistis (angkat lutut tinggi -> lecutan betis lurus ke depan -> tarik lutut turun)
  tambahAnimasi('tendang', (s, t = 0) => {
    const p = _klamp(t);
    let angkat = 0, lurus = 0;
    if (p < 0.30) {
      angkat = _halus(p / 0.30);
      lurus = 0;
    } else if (p < 0.54) {
      angkat = 1.0;
      lurus = _halus((p - 0.30) / 0.24);
    } else if (p < 0.78) {
      angkat = 1.0 - 0.20 * _halus((p - 0.54) / 0.24);
      lurus = 1.0 - _halus((p - 0.54) / 0.24);
    } else {
      angkat = 0.80 * (1 - _halus((p - 0.78) / 0.22));
      lurus = 0;
    }
    const lecut = angkat * (0.65 + 0.35 * lurus);
    s.pinggul.position.y = 1.0 - angkat * 0.05;
    s.pinggul.rotation.set(0, 0.30 * angkat + 0.14 * lurus, 0);
    s.badan.rotation.set(-0.24 * lecut, -0.22 * lecut, -0.10 * lecut);
    if (s.leher && s.leher.rotation) s.leher.rotation.set(0, 0, 0);
    s.kepala.rotation.set(0.18 * lecut, -0.10 * lurus, 0);
    s.kakiKanan.paha.rotation.set(-1.18 * angkat - 0.36 * lurus, 0, -0.08 * angkat);
    s.kakiKanan.lutut.rotation.set(1.62 * angkat * (1 - 0.94 * lurus), 0, 0);
    s.kakiKiri.paha.rotation.set(-0.08 * angkat, 0, 0.07);
    s.kakiKiri.lutut.rotation.set(0.18 * angkat, 0, 0);
    for (const [l, sisi] of [[s.lenganKiri, 1], [s.lenganKanan, -1]]) {
      l.bahu.rotation.set(-0.88 * angkat, sisi * 0.14, sisi * (0.18 + 0.26 * angkat));
      l.siku.rotation.set(-1.38 * angkat, 0, -sisi * 0.20 * angkat);
    }
  });

  // 4. Menginjak target jatuh di tanah (tekuk lutut tinggi -> hentak tumit ke bawah -> kembali)
  tambahAnimasi('injak', (s, t = 0) => {
    const p = _klamp(t);
    const angkat = p < 0.38 ? _halus(p / 0.38) : (p < 0.62 ? 1 - _halus((p - 0.38) / 0.24) : 0);
    const hentak = (p >= 0.34 && p <= 0.74) ? Math.sin(((p - 0.34) / 0.40) * Math.PI) : 0;
    s.pinggul.position.y = 1.0 - hentak * 0.09;
    s.pinggul.rotation.set(0, 0.08 * angkat, 0);
    s.badan.rotation.set(0.20 * angkat + 0.24 * hentak, 0, 0);
    if (s.leher && s.leher.rotation) s.leher.rotation.set(0, 0, 0);
    s.kepala.rotation.set(0.34 * Math.max(angkat, hentak), 0, 0);
    s.kakiKanan.paha.rotation.set(-1.26 * angkat - 0.34 * hentak, 0, -0.05);
    s.kakiKanan.lutut.rotation.set(1.52 * angkat + 0.12 * hentak, 0, 0);
    s.kakiKiri.paha.rotation.set(-0.10 * hentak, 0, 0.08);
    s.kakiKiri.lutut.rotation.set(0.22 * Math.max(angkat, hentak), 0, 0);
    for (const [l, sisi] of [[s.lenganKiri, 1], [s.lenganKanan, -1]]) {
      l.bahu.rotation.set(-0.42 * Math.max(angkat, hentak), 0, sisi * (0.16 + 0.22 * hentak));
      l.siku.rotation.set(-0.78, 0, 0);
    }
  });

  // 5. Tendangan rendah realistis ke target tergeletak (tarik ke belakang -> ayun penuh -> tahan & kembali)
  tambahAnimasi('tendang_bawah', (s, t = 0) => {
    const p = _klamp(t);
    const tarik = p < 0.32 ? _halus(p / 0.32) : (p < 0.42 ? 1 - _halus((p - 0.32) / 0.10) : 0);
    const ayun = p >= 0.32 && p < 0.64 ? _halus((p - 0.32) / 0.32) : (p >= 0.64 ? 1 - _halus((p - 0.64) / 0.36) : 0);
    s.pinggul.position.y = 1.0 - ayun * 0.06;
    s.pinggul.rotation.set(0, -0.32 * tarik + 0.44 * ayun, 0);
    s.badan.rotation.set(0.18 * ayun, 0.28 * ayun - 0.16 * tarik, -0.10 * ayun);
    if (s.leher && s.leher.rotation) s.leher.rotation.set(0, 0, 0);
    s.kepala.rotation.set(0.30 * Math.max(tarik, ayun), 0, 0);
    s.kakiKanan.paha.rotation.set(0.56 * tarik - 0.92 * ayun, 0, -0.16 * ayun);
    s.kakiKanan.lutut.rotation.set(0.86 * tarik + 0.14 * ayun, 0, 0);
    s.kakiKiri.paha.rotation.set(0.10 * ayun, 0, 0.09);
    s.kakiKiri.lutut.rotation.set(0.22 * ayun, 0, 0);
    for (const [l, sisi] of [[s.lenganKiri, 1], [s.lenganKanan, -1]]) {
      l.bahu.rotation.set(-0.44 * ayun + 0.16 * tarik, 0, sisi * (0.14 + 0.26 * ayun));
      l.siku.rotation.set(-0.82, 0, 0);
    }
  });

  // 6. Reaksi target saat terkena pukulan atau tendangan berdiri (kepala terhenti alami tanpa berputar aneh)
  tambahAnimasi('kena_pukul', (s, t = 0) => {
    const f = Math.sin(_klamp(t) * Math.PI);
    s.pinggul.position.y = 1.0 - f * 0.06;
    s.pinggul.rotation.set(0, 0, 0);
    s.badan.rotation.set(-0.24 * f, 0.14 * f, 0.08 * f);
    if (s.leher && s.leher.rotation) s.leher.rotation.set(0, 0, 0);
    s.kepala.rotation.set(-0.22 * f, -0.14 * f, 0.10 * f);
    for (const [l, sisi] of [[s.lenganKiri, 1], [s.lenganKanan, -1]]) {
      l.bahu.rotation.set(-0.42 * f, 0, sisi * (0.24 + 0.36 * f));
      l.siku.rotation.set(-0.68 * f, 0, 0);
    }
    for (const [k, sisi] of [[s.kakiKiri, 1], [s.kakiKanan, -1]]) {
      k.paha.rotation.set(0.14 * f * sisi, 0, sisi * 0.08);
      k.lutut.rotation.set(0.22 * f, 0, 0);
    }
  });

  // 7. Korban terkapar pingsan, tewas, & berbaring datar di atas tandu medis
  tambahAnimasi('terkapar_pingsan', (s, t = 0) => {
    const napas = Math.sin((t || 0) * 1.4);
    s.pinggul.position.y = 0.24;
    s.pinggul.rotation.set(-Math.PI / 2, 0, 0.12);
    s.badan.rotation.set(napas * 0.018, 0, 0);
    s.kepala.rotation.set(0.08, 0.34, 0.16);
    s.lenganKiri.bahu.rotation.set(0.18, 0, 0.56);
    s.lenganKiri.siku.rotation.set(-0.32, 0, 0);
    s.lenganKanan.bahu.rotation.set(-0.12, 0, -0.44);
    s.lenganKanan.siku.rotation.set(-0.48, 0, 0);
    s.kakiKiri.paha.rotation.set(0.08, 0, 0.14);
    s.kakiKiri.lutut.rotation.set(0.22, 0, 0);
    s.kakiKanan.paha.rotation.set(-0.04, 0, -0.10);
    s.kakiKanan.lutut.rotation.set(0.08, 0, 0);
  });

  tambahAnimasi('terkapar_tewas', (s) => {
    s.pinggul.position.y = 0.24;
    s.pinggul.rotation.set(-Math.PI / 2, 0, -0.16);
    s.badan.rotation.set(0, 0, 0.08);
    s.kepala.rotation.set(0.10, -0.42, -0.22);
    s.lenganKiri.bahu.rotation.set(0.24, 0, 0.72);
    s.lenganKiri.siku.rotation.set(-0.18, 0, 0);
    s.lenganKanan.bahu.rotation.set(-0.22, 0, -0.66);
    s.lenganKanan.siku.rotation.set(-0.22, 0, 0);
    s.kakiKiri.paha.rotation.set(0.04, 0, 0.20);
    s.kakiKiri.lutut.rotation.set(0.10, 0, 0);
    s.kakiKanan.paha.rotation.set(0.06, 0, -0.18);
    s.kakiKanan.lutut.rotation.set(0.14, 0, 0);
  });

  tambahAnimasi('terkapar_tandu', (s, t = 0) => {
    const napas = Math.sin((t || 0) * 1.6);
    s.pinggul.position.y = 0.36;
    s.pinggul.rotation.set(-Math.PI / 2, 0, 0);
    s.badan.rotation.set(napas * 0.012, 0, 0);
    s.kepala.rotation.set(-0.04, 0, 0);
    for (const [l, sisi] of [[s.lenganKiri, 1], [s.lenganKanan, -1]]) {
      l.bahu.rotation.set(-0.14, 0, sisi * 0.14);
      l.siku.rotation.set(-0.20, 0, 0);
    }
    for (const [k, sisi] of [[s.kakiKiri, 1], [s.kakiKanan, -1]]) {
      k.paha.rotation.set(-0.08, 0, sisi * 0.04);
      k.lutut.rotation.set(0.08, 0, 0);
    }
  });

  // 8. Gerak Perawat memeriksa & mengobati korban, serta Tim Medis mengotong tandu
  tambahAnimasi('periksa_medis', (s, t = 0) => {
    const ayun = Math.sin((t || 0) * 4.5);
    s.pinggul.position.y = 0.56;
    s.badan.rotation.set(0.38, ayun * 0.06, 0);
    s.kepala.rotation.set(0.28, ayun * 0.08, 0);
    s.kakiKiri.paha.rotation.set(-1.18, 0.08, 0.06);
    s.kakiKiri.lutut.rotation.set(1.75, 0, 0);
    s.kakiKanan.paha.rotation.set(-0.92, -0.08, -0.06);
    s.kakiKanan.lutut.rotation.set(1.55, 0, 0);
    s.lenganKiri.bahu.rotation.set(-0.88 + ayun * 0.14, 0.14, 0.08);
    s.lenganKiri.siku.rotation.set(-0.56, 0, -0.10);
    s.lenganKanan.bahu.rotation.set(-0.94 - ayun * 0.16, -0.14, -0.08);
    s.lenganKanan.siku.rotation.set(-0.62, 0, 0.10);
  });

  tambahAnimasi('gotong_tandu', (s, t = 0) => {
    const langkah = Math.sin((t || 0) * 5.2);
    s.pinggul.position.y = 0.98 + Math.abs(langkah) * 0.02;
    s.badan.rotation.set(0.06, 0, 0);
    s.kepala.rotation.set(0.05, 0, 0);
    s.kakiKiri.paha.rotation.set(langkah * 0.42, 0, 0.04);
    s.kakiKiri.lutut.rotation.set(Math.max(0, -langkah) * 0.55, 0, 0);
    s.kakiKanan.paha.rotation.set(-langkah * 0.42, 0, -0.04);
    s.kakiKanan.lutut.rotation.set(Math.max(0, langkah) * 0.55, 0, 0);
    for (const [l, sisi] of [[s.lenganKiri, 1], [s.lenganKanan, -1]]) {
      l.bahu.rotation.set(-0.18, 0, sisi * 0.08);
      l.siku.rotation.set(-0.42, 0, -sisi * 0.06);
    }
  });
})();

