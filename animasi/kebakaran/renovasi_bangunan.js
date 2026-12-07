// Animasi Tukang Bangunan Renovasi Gedung Hangus 3 Tahap (puing -> palu -> cat roll)
tambahAnimasi('renovasi_bangunan', (s, t = 0, k) => {
  const w = Number.isFinite(t) ? t : 0;
  const tahap = (k && k.userData && k.userData._tahapRenovasi) || (
    ['bersihkan_puing', 'perbaiki_struktur', 'cat_ulang'][Math.floor((((w % 15) + 15) % 15) / 5)]
  );

  if (tahap === 'bersihkan_puing') {
    const angkat = Math.sin(w * 2.8);
    const tekuk = 0.26 + Math.max(0, -angkat) * 0.22;
    s.pinggul.position.y = 0.12 + 0.88 * Math.cos(tekuk);
    s.badan.rotation.set(0.32 - angkat * 0.14, Math.sin(w * 1.4) * 0.20, 0);
    if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, 0.24, Math.sin(w * 1.4) * 0.20, 0);
    s.kakiKiri.paha.rotation.set(-tekuk, 0, 0.06);
    s.kakiKiri.lutut.rotation.set(tekuk * 2, 0, 0);
    s.kakiKanan.paha.rotation.set(-tekuk, 0, -0.06);
    s.kakiKanan.lutut.rotation.set(tekuk * 2, 0, 0);
    s.lenganKanan.bahu.rotation.set(-0.78 - angkat * 0.28, 0.14, -0.18);
    s.lenganKanan.siku.rotation.set(-0.62, 0, 0);
    s.lenganKiri.bahu.rotation.set(-0.78 - angkat * 0.28, -0.14, 0.18);
    s.lenganKiri.siku.rotation.set(-0.62, 0, 0);
  } else if (tahap === 'cat_ulang') {
    // Sapuan roller cat naik-turun merata di dinding
    const roll = Math.sin(w * 4.2);
    s.pinggul.position.y = 1.0 + roll * 0.018;
    s.badan.rotation.set(-0.04 - roll * 0.06, Math.sin(w * 0.9) * 0.12, 0);
    if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, -0.14 - roll * 0.14, Math.sin(w * 0.9) * 0.16, 0);
    s.lenganKanan.bahu.rotation.set(-1.55 - roll * 0.55, 0.06, -0.22);
    s.lenganKanan.siku.rotation.set(-0.42 + roll * 0.26, 0, 0);
    s.lenganKiri.bahu.rotation.set(-0.48, 0, 0.18);
    s.lenganKiri.siku.rotation.set(-0.88, 0, 0);
  } else {
    // perbaiki_struktur: ayunan palu konstruksi tegas
    const ketuk = Math.sin(w * 7.2);
    const hantam = ketuk > 0 ? Math.pow(ketuk, 0.65) : -Math.pow(-ketuk, 1.4);
    s.pinggul.position.y = 0.98 + Math.max(0, hantam) * 0.015;
    s.badan.rotation.set(0.10 - hantam * 0.08, Math.sin(w * 0.8) * 0.08, 0);
    if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, 0.06, Math.sin(w * 1.1) * 0.12, 0);
    s.lenganKanan.bahu.rotation.set(-1.32 - hantam * 0.62, 0.08, -0.22);
    s.lenganKanan.siku.rotation.set(-0.86 - hantam * 0.58, 0, 0);
    s.lenganKiri.bahu.rotation.set(-0.78, -0.14, 0.16);
    s.lenganKiri.siku.rotation.set(-0.76, 0, 0);
  }
});

