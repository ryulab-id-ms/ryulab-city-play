// Animasi Panik Melihat Kebakaran (tangan di kepala/dada, gelisah menunjuk api)
tambahAnimasi('panik_kebakaran', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const fase = Math.sin(w * 2.1);
  const getar = Math.sin(w * 11.5) * 0.04;
  const langkahPanik = Math.sin(w * 5.2);

  s.pinggul.position.y = 0.96 + Math.abs(langkahPanik) * 0.035;
  s.badan.rotation.set(-0.06 + fase * 0.05, Math.sin(w * 1.9) * 0.16, getar * 0.6);
  if (typeof aturTolehLeherKepala === 'function') {
    aturTolehLeherKepala(s, -0.10 + Math.sin(w * 3.2) * 0.06, Math.sin(w * 2.8) * 0.24, getar);
  }
  // Kaki sedikit jinjit / gelisah mundur-maju
  s.kakiKiri.paha.rotation.set(langkahPanik * 0.14, 0, 0.07);
  s.kakiKiri.lutut.rotation.set(Math.max(0, -langkahPanik) * 0.24, 0, 0);
  s.kakiKanan.paha.rotation.set(-langkahPanik * 0.14, 0, -0.07);
  s.kakiKanan.lutut.rotation.set(Math.max(0, langkahPanik) * 0.24, 0, 0);

  if (fase >= 0) {
    // Kedua tangan terangkat panik ke dekat kepala / pelipis
    s.lenganKanan.bahu.rotation.set(-2.25 + getar * 2, -0.18, -0.46);
    s.lenganKanan.siku.rotation.set(-1.35, 0, 0.22);
    s.lenganKiri.bahu.rotation.set(-2.20 - getar * 2, 0.18, 0.46);
    s.lenganKiri.siku.rotation.set(-1.32, 0, -0.22);
  } else {
    // Tangan kanan menunjuk ke arah api, tangan kiri memegangi dada cemas
    s.lenganKanan.bahu.rotation.set(-1.55 + Math.sin(w * 7.5) * 0.14, 0.08, -0.18);
    s.lenganKanan.siku.rotation.set(-0.18, 0, 0);
    s.lenganKiri.bahu.rotation.set(-0.92, -0.35, 0.34);
    s.lenganKiri.siku.rotation.set(-1.35, 0, -0.18);
  }
});

