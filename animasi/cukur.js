// Pose & animasi Barbershop: duduk di kursi cukur ('duduk_cukur'), duduk di kursi tunggu ('duduk_tunggu'),
// gerak Tukang Cukur mencukur rambut ('mencukur'), serta reaksi pelanggan saat dicukur ('dicukur').

(function () {
  const _halusCukur = (u) => {
    const c = Math.max(0, Math.min(1, u));
    return c * c * (3 - 2 * c);
  };

  const _panggilPoseKursi = (s, t, opsi) => {
    if (typeof poseDudukKursi === 'function') {
      poseDudukKursi(s, t, opsi);
    } else {
      const sm = opsi && opsi.faktor !== undefined ? opsi.faktor : 1;
      s.pinggul.position.y = 1.0 + ((opsi && opsi.pinggulY !== undefined ? opsi.pinggulY : 0.64) - 1.0) * sm;
      s.badan.rotation.set(-0.06 * sm, 0, 0);
      for (const [k, sisi] of [[s.kakiKiri, 1], [s.kakiKanan, -1]]) {
        k.paha.rotation.set(-1.42 * sm, sisi * 0.05 * sm, sisi * 0.04 * sm);
        k.lutut.rotation.set(1.42 * sm, 0, 0);
      }
      for (const [l, sisi] of [[s.lenganKiri, 1], [s.lenganKanan, -1]]) {
        l.bahu.rotation.set(-0.14 * sm, sisi * 0.06 * sm, sisi * (0.04 * (1 - sm) - 0.16 * sm));
        l.siku.rotation.set(-0.72 * sm, 0, -sisi * 0.24 * sm);
      }
    }
  };

  tambahAnimasi('duduk_cukur', (s, t = 0) => {
    _panggilPoseKursi(s, t, { pinggulY: 0.64, kepalaRx: 0.02, tengokKepala: Math.sin((t || 0) * 0.5) * 0.08 });
  });

  tambahAnimasi('duduk_cukur_masuk', (s, t = 0) => {
    _panggilPoseKursi(s, t, { pinggulY: 0.64, faktor: _halusCukur(t), tengokKepala: 0 });
  });

  tambahAnimasi('duduk_cukur_keluar', (s, t = 0) => {
    _panggilPoseKursi(s, t, { pinggulY: 0.64, faktor: 1 - _halusCukur(t), tengokKepala: 0 });
  });

  tambahAnimasi('duduk_tunggu', (s, t = 0) => {
    _panggilPoseKursi(s, t, { pinggulY: 0.55, badanRx: -0.08, kepalaRx: 0.10, tengokKepala: Math.sin((t || 0) * 0.7) * 0.14 });
  });

  tambahAnimasi('duduk_tunggu_masuk', (s, t = 0) => {
    _panggilPoseKursi(s, t, { pinggulY: 0.55, badanRx: -0.08, faktor: _halusCukur(t), tengokKepala: 0 });
  });

  tambahAnimasi('duduk_tunggu_keluar', (s, t = 0) => {
    _panggilPoseKursi(s, t, { pinggulY: 0.55, badanRx: -0.08, faktor: 1 - _halusCukur(t), tengokKepala: 0 });
  });

  // Gerak pelanggan saat sedang dicukur (tangan tetap rileks di paha, kepala sedikit menunduk & miring mengikuti clipper)
  tambahAnimasi('dicukur', (s, t = 0) => {
    const p = Math.max(0, Math.min(1, t));
    const miring = Math.sin(p * Math.PI * 3.0) * 0.14;
    const tunduk = p > 0.2 && p < 0.78 ? 0.18 : 0.04;
    _panggilPoseKursi(s, t, {
      pinggulY: 0.64,
      napas: false,
      tundukKepala: tunduk,
      tengokKepala: miring * 0.4,
      miringKepala: miring
    });
  });

  // Gerak Tukang Cukur mengayunkan mesin cukur (clipper) menyapu sisi kiri, belakang, kanan, & puncak kepala
  tambahAnimasi('mencukur', (s, t = 0) => {
    const p = Math.max(0, Math.min(1, t));
    s.pinggul.position.y = 0.97;
    if (p < 0.15) {
      const f = _halusCukur(p / 0.15);
      s.badan.rotation.set(f * 0.16, 0, 0);
      s.kepala.rotation.set(f * 0.22, 0, 0);
      s.lenganKanan.bahu.rotation.set(-f * 1.45, -f * 0.18, -0.06 - f * 0.12);
      s.lenganKanan.siku.rotation.set(-f * 0.78, 0, f * 0.16);
      s.lenganKiri.bahu.rotation.set(-f * 0.72, 0, 0.06 + f * 0.16);
      s.lenganKiri.siku.rotation.set(-f * 0.45, 0, 0);
    } else if (p < 0.86) {
      const f = (p - 0.15) / 0.71;
      const sapu = Math.sin(f * Math.PI * 6.0);
      const getarTangan = Math.sin(f * Math.PI * 26.0) * 0.07;
      const keAtas = f > 0.55 ? (f - 0.55) / 0.45 : 0;

      s.pinggul.position.y = 0.96 - Math.abs(sapu) * 0.025;
      s.badan.rotation.set(0.18 + Math.abs(sapu) * 0.04, -sapu * 0.20, sapu * 0.05);
      s.kepala.rotation.set(0.24 - keAtas * 0.06, -sapu * 0.15, 0);

      // Tangan kanan menyapu kepala pelanggan dengan mesin cukur
      s.lenganKanan.bahu.rotation.set(
        -1.52 - keAtas * 0.34 + Math.cos(f * Math.PI * 10) * 0.12,
        -0.18 - sapu * 0.38,
        -0.18 + sapu * 0.16
      );
      s.lenganKanan.siku.rotation.set(
        -0.84 + getarTangan - keAtas * 0.18,
        0,
        0.18 + sapu * 0.12
      );

      // Tangan kiri menahan/merapikan lembut di sisi lain kepala
      s.lenganKiri.bahu.rotation.set(-0.92, 0.16 - sapu * 0.12, 0.24);
      s.lenganKiri.siku.rotation.set(-0.56, 0, -0.14);

      s.kakiKiri.paha.rotation.set(-0.14, 0, 0.06);
      s.kakiKiri.lutut.rotation.set(0.24, 0, 0);
      s.kakiKanan.paha.rotation.set(0.10, 0, -0.06);
      s.kakiKanan.lutut.rotation.set(0.16, 0, 0);
    } else {
      const f = _halusCukur((p - 0.86) / 0.14);
      const sisa = 1 - f;
      s.badan.rotation.set(0.16 * sisa, 0, 0);
      s.kepala.rotation.set(0.22 * sisa, 0, 0);
      s.lenganKanan.bahu.rotation.set(-1.45 * sisa, -0.18 * sisa, -0.06 - 0.12 * sisa);
      s.lenganKanan.siku.rotation.set(-0.78 * sisa, 0, 0.16 * sisa);
      s.lenganKiri.bahu.rotation.set(-0.72 * sisa, 0, 0.06 + 0.16 * sisa);
      s.lenganKiri.siku.rotation.set(-0.45 * sisa, 0, 0);
    }
  });

  // Gerak Tukang Cukur menyapu tumpukan potongan rambut di lantai menuju pengki
  tambahAnimasi('menyapu_rambut', (s, t = 0) => {
    const p = Math.max(0, Math.min(1, t));
    const sapu = Math.sin(p * Math.PI * 6.0);
    s.pinggul.position.y = 0.96 - Math.abs(sapu) * 0.02;
    s.badan.rotation.set(0.22, sapu * 0.18, sapu * 0.05);
    s.kepala.rotation.set(0.26, sapu * 0.12, 0);
    s.lenganKanan.bahu.rotation.set(-0.72 + sapu * 0.24, -0.15 + sapu * 0.34, -0.12);
    s.lenganKanan.siku.rotation.set(-0.62 - Math.abs(sapu) * 0.14, 0, 0.12);
    s.lenganKiri.bahu.rotation.set(-0.88 - sapu * 0.16, 0.22 + sapu * 0.26, 0.14);
    s.lenganKiri.siku.rotation.set(-0.74, 0, -0.18);
    s.kakiKiri.paha.rotation.set(-0.18, 0, 0.06);
    s.kakiKiri.lutut.rotation.set(0.26, 0, 0);
    s.kakiKanan.paha.rotation.set(0.14, 0, -0.06);
    s.kakiKanan.lutut.rotation.set(0.18, 0, 0);
  });

  // Gerak Tukang Cukur memasukkan rambut yang telah disapu ke corong atas Wadah Bank Rambut
  tambahAnimasi('tuang_rambut', (s, t = 0) => {
    const f = Math.sin(Math.max(0, Math.min(1, t)) * Math.PI);
    s.pinggul.position.y = 0.99;
    s.badan.rotation.set(0.12 * f, 0, 0);
    s.kepala.rotation.set(0.14 * f, 0, 0);
    s.lenganKiri.bahu.rotation.set(-1.15 * f - 0.35, 0.20 * f, 0.12);
    s.lenganKiri.siku.rotation.set(-0.78, 0, -0.22 * f);
    s.lenganKanan.bahu.rotation.set(-0.92 * f - 0.25, -0.18 * f, -0.12);
    s.lenganKanan.siku.rotation.set(-0.68, 0, 0.16 * f);
  });
})();

