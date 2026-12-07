// Pose & animasi diam alami: weight shift pinggul, nafas 2-harmonik,
// micro-knee bend asimetris, dan distribusi toleh leher + kepala tanpa A-pose.
tambahAnimasi('diam', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const napas = Math.sin(w * 1.9) * 0.78 + Math.sin(w * 3.8 + 0.4) * 0.22;
  const geser = Math.sin(w * 0.48);
  const lirik = Math.sin(w * 0.62) * 0.14 + Math.sin(w * 0.27 + 1.1) * 0.05;

  if (s.pinggul.position && typeof s.pinggul.position.set === 'function') {
    s.pinggul.position.set(geser * 0.013, 1.012 + napas * 0.005 - Math.abs(geser) * 0.004, 0);
  } else {
    s.pinggul.position.y = 1.012 + napas * 0.005;
  }
  s.pinggul.rotation.set(0, geser * 0.018, geser * 0.018);
  s.badan.rotation.set(0.015 + napas * 0.012, -geser * 0.014, -geser * 0.015);

  if (typeof aturTolehLeherKepala === 'function') {
    aturTolehLeherKepala(s, napas * 0.022, lirik, -geser * 0.012);
  } else {
    s.kepala.rotation.set(napas * 0.022, lirik, -geser * 0.012);
  }

  // Micro-knee bend asimetris mengikuti perpindahan berat badan
  const tekukKiri = 0.032 + Math.max(0, -geser) * 0.032;
  const tekukKanan = 0.032 + Math.max(0, geser) * 0.032;
  s.kakiKiri.paha.rotation.set(-tekukKiri * 0.5, 0.02, 0.012);
  s.kakiKiri.lutut.rotation.set(tekukKiri, 0, 0);
  s.kakiKanan.paha.rotation.set(-tekukKanan * 0.5, -0.02, -0.012);
  s.kakiKanan.lutut.rotation.set(tekukKanan, 0, 0);

  for (const [l, sisi] of [[s.lenganKiri, 1], [s.lenganKanan, -1]]) {
    l.bahu.rotation.set(0.028 + napas * 0.018 + sisi * geser * 0.012, 0, sisi * (0.04 + napas * 0.008));
    l.siku.rotation.set(-0.14 - napas * 0.022, 0, -sisi * 0.03);
  }
});
