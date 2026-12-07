// Animasi 4 Orang Menggotong Keranda Jenazah di Bahu Secara Serempak & Khidmat
tambahAnimasi('gotong_keranda', (s, t = 0, k) => {
  const w = Number.isFinite(t) ? t : 0;
  const langkah = Math.sin(w * 3.8);
  const sisi = (k && k.userData && k.userData._sisiKeranda) || 1; // 1 = kiri keranda (bahu kanan), -1 = kanan keranda (bahu kiri)

  s.pinggul.position.y = 0.96 + Math.abs(langkah) * 0.022;
  s.badan.rotation.set(0.06, 0, sisi * -0.04);
  if (typeof aturTolehLeherKepala === 'function') {
    aturTolehLeherKepala(s, 0.12, 0, sisi * 0.04);
  }
  // Langkah kaki pelan & sinkron membawa beban
  s.kakiKiri.paha.rotation.set(langkah * 0.34, 0, 0.04);
  s.kakiKiri.lutut.rotation.set(Math.max(0, -langkah) * 0.42 + 0.06, 0, 0);
  s.kakiKanan.paha.rotation.set(-langkah * 0.34, 0, -0.04);
  s.kakiKanan.lutut.rotation.set(Math.max(0, langkah) * 0.42 + 0.06, 0, 0);

  if (sisi >= 0) {
    // Bahu kanan menopang gagang keranda, tangan kiri membantu menyangga / rileks
    s.lenganKanan.bahu.rotation.set(-1.38, -0.12, -0.18);
    s.lenganKanan.siku.rotation.set(-1.55, 0, 0);
    s.lenganKiri.bahu.rotation.set(-0.22 - langkah * 0.12, 0, 0.12);
    s.lenganKiri.siku.rotation.set(-0.35, 0, 0);
  } else {
    s.lenganKiri.bahu.rotation.set(-1.38, 0.12, 0.18);
    s.lenganKiri.siku.rotation.set(-1.55, 0, 0);
    s.lenganKanan.bahu.rotation.set(-0.22 + langkah * 0.12, 0, -0.12);
    s.lenganKanan.siku.rotation.set(-0.35, 0, 0);
  }
});

