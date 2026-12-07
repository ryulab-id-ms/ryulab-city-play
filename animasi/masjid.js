// Animasi khusus Masjid:
// 1. 'bersih_kemoceng': Marbot mengelap debu di dalam Masjid menggunakan kemoceng mengarah ke depan
// 2. 'shalat': Siklus lengkap gerakan shalat berjamaah (Takbiratul Ihram -> Berdiri Sedekap -> Rukuk -> I'tidal -> Sujud -> Duduk Tasyahud -> Salam)
// 3. 'tabuh_bedug': Muadzin menabuh bedug & mengumandangkan adzan di serambi Masjid

tambahAnimasi('bersih_kemoceng', (s, t) => {
  const ayun = Math.sin(t * 5.6);
  const sapu = Math.cos(t * 2.8);
  const langkah = Math.sin(t * 3.0);

  s.pinggul.position.set(0, 0.99 + Math.abs(langkah) * 0.015, 0);
  s.pinggul.rotation.set(0.04, sapu * 0.12, 0);
  s.badan.rotation.set(0.12 + Math.sin(t * 2.0) * 0.04, sapu * 0.16, ayun * 0.03);
  s.kepala.rotation.set(0.10, sapu * 0.20, 0);

  // Tangan kanan menjulur ke depan menyapu debu kiri-kanan (kemoceng mengarah lurus ke depan, tidak mengenai wajah)
  s.lenganKanan.bahu.rotation.set(-0.78 + Math.sin(t * 2.8) * 0.14, 0.08, -0.26 + ayun * 0.28);
  s.lenganKanan.siku.rotation.set(-0.48 + Math.cos(t * 5.6) * 0.14, 0, -0.06);

  // Tangan kiri rileks menyeimbangkan langkah
  s.lenganKiri.bahu.rotation.set(-0.14 - langkah * 0.16, 0, 0.14);
  s.lenganKiri.siku.rotation.set(-0.28, 0, 0);

  // Langkah kaki perlahan menyusuri karpet Masjid
  s.kakiKiri.paha.rotation.set(langkah * 0.22, 0, 0);
  s.kakiKiri.lutut.rotation.set(Math.max(0, -langkah * 0.26), 0, 0);
  s.kakiKanan.paha.rotation.set(-langkah * 0.22, 0, 0);
  s.kakiKanan.lutut.rotation.set(Math.max(0, langkah * 0.26), 0, 0);
});

tambahAnimasi('shalat', (s, t) => {
  // Siklus 1 rakaat shalat berdurasi 24 detik dengan transisi halus antar rukun
  const siklus = 24.0;
  const u = ((t % siklus) + siklus) % siklus;
  const lerp = (a, b, k) => a + (b - a) * Math.max(0, Math.min(1, k));
  const halus = k => { const c = Math.max(0, Math.min(1, k)); return c * c * (3 - 2 * c); };

  // Pose target tiap rukun: [pinggulY, badanX, kepalaX, kepalaY, bahuL_X, bahuL_Z, sikuL_X, bahuR_X, bahuR_Z, sikuR_X, pahaX, lututX]
  const POSE = {
    takbir:  [1.00, 0.02, 0.10, 0, -1.35, 0.42, -1.45, -1.35, -0.42, -1.45, 0, 0],
    sedekap: [1.00, 0.02, 0.22, 0, -0.45, -0.22, -1.38, -0.52, 0.26, -1.42, 0, 0],
    rukuk:   [0.96, 1.35, -0.42, 0, -1.25, 0.06, -0.10, -1.25, -0.06, -0.10, -0.08, 0.12],
    itidal:  [1.00, 0.00, 0.16, 0, -0.06, 0.08, -0.10, -0.06, -0.08, -0.10, 0, 0],
    sujud:   [0.34, 1.48, -0.22, 0, -1.65, 0.28, -0.78, -1.65, -0.28, -0.78, -1.45, 2.35],
    duduk:   [0.42, 0.05, 0.24, 0, -0.42, 0.08, -0.68, -0.48, -0.08, -0.72, -1.48, 2.42],
    salamR:  [0.42, 0.05, 0.14, -0.76, -0.42, 0.08, -0.68, -0.42, -0.08, -0.68, -1.48, 2.42],
    salamL:  [0.42, 0.05, 0.14, 0.76, -0.42, 0.08, -0.68, -0.42, -0.08, -0.68, -1.48, 2.42]
  };

  let A = POSE.sedekap, B = POSE.sedekap, k = 0;
  if (u < 1.6) { A = POSE.itidal; B = POSE.takbir; k = u / 1.2; }
  else if (u < 6.0) { A = POSE.takbir; B = POSE.sedekap; k = (u - 1.6) / 1.0; }
  else if (u < 9.5) { A = POSE.sedekap; B = POSE.rukuk; k = (u - 6.0) / 1.1; }
  else if (u < 11.8) { A = POSE.rukuk; B = POSE.itidal; k = (u - 9.5) / 1.0; }
  else if (u < 16.0) { A = POSE.itidal; B = POSE.sujud; k = (u - 11.8) / 1.2; }
  else if (u < 19.6) { A = POSE.sujud; B = POSE.duduk; k = (u - 16.0) / 1.1; }
  else if (u < 21.6) { A = POSE.duduk; B = POSE.salamR; k = (u - 19.6) / 0.8; }
  else if (u < 23.2) { A = POSE.salamR; B = POSE.salamL; k = (u - 21.6) / 0.8; }
  else { A = POSE.salamL; B = POSE.itidal; k = (u - 23.2) / 0.8; }

  const f = halus(k);
  const v = idx => lerp(A[idx], B[idx], f);
  s.pinggul.position.set(0, v(0), 0);
  s.pinggul.rotation.set(0, 0, 0);
  s.badan.rotation.set(v(1), 0, 0);
  s.kepala.rotation.set(v(2), v(3), 0);

  s.lenganKiri.bahu.rotation.set(v(4), 0, v(5));
  s.lenganKiri.siku.rotation.set(v(6), 0, 0);
  s.lenganKanan.bahu.rotation.set(v(7), 0, v(8));
  s.lenganKanan.siku.rotation.set(v(9), 0, 0);

  s.kakiKiri.paha.rotation.set(v(10), 0, 0);
  s.kakiKiri.lutut.rotation.set(v(11), 0, 0);
  s.kakiKanan.paha.rotation.set(v(10), 0, 0);
  s.kakiKanan.lutut.rotation.set(v(11), 0, 0);
});

tambahAnimasi('tabuh_bedug', (s, t) => {
  const pukul = Math.pow(Math.max(0, Math.sin(t * 4.2)), 2);
  s.pinggul.position.set(0, 1.00, 0);
  s.pinggul.rotation.set(0, 0, 0);
  s.badan.rotation.set(0.06 + pukul * 0.08, -0.10 + pukul * 0.12, 0);
  s.kepala.rotation.set(-0.02, 0, 0);
  s.lenganKanan.bahu.rotation.set(-0.98 + pukul * 0.56, 0, -0.18);
  s.lenganKanan.siku.rotation.set(-0.62 - pukul * 0.28, 0, 0);
  s.lenganKiri.bahu.rotation.set(-0.72 + Math.sin(t * 4.2 + 1.5) * 0.22, 0, 0.16);
  s.lenganKiri.siku.rotation.set(-0.72, 0, 0);
  s.kakiKiri.paha.rotation.set(0, 0, 0);
  s.kakiKiri.lutut.rotation.set(0, 0, 0);
  s.kakiKanan.paha.rotation.set(0, 0, 0);
  s.kakiKanan.lutut.rotation.set(0, 0, 0);
});
