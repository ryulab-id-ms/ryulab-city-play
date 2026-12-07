// Animasi Tukang Gali Kubur (menggali dengan cangkul/sekop & menimbun tanah liang lahat)
tambahAnimasi('gali_kubur', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const siklus = ((w * 0.72) % 1 + 1) % 1; // 0..0.45 angkat, 0.45..0.65 tancap, 0.65..1 lempar ke samping
  let ayun = 0, putar = 0, bungkuk = 0.25;

  if (siklus < 0.42) {
    const u = siklus / 0.42;
    ayun = -u * 1.1;
    bungkuk = 0.12 - u * 0.18;
    putar = -0.12 * u;
  } else if (siklus < 0.64) {
    const u = (siklus - 0.42) / 0.22;
    ayun = -1.1 + u * 1.85;
    bungkuk = -0.06 + u * 0.56;
    putar = -0.12 + u * 0.14;
  } else {
    const u = (siklus - 0.64) / 0.36;
    ayun = 0.75 * (1 - u);
    bungkuk = 0.50 - u * 0.38;
    putar = 0.02 + Math.sin(u * Math.PI) * 0.58; // lempar tanah ke gundukan samping
  }

  s.pinggul.position.y = 0.92 - Math.max(0, bungkuk) * 0.18;
  s.badan.rotation.set(bungkuk, putar, 0);
  if (typeof aturTolehLeherKepala === 'function') {
    aturTolehLeherKepala(s, bungkuk * 0.65, putar * 0.7, 0);
  }
  s.kakiKiri.paha.rotation.set(-0.24 - Math.max(0, bungkuk) * 0.25, 0, 0.12);
  s.kakiKiri.lutut.rotation.set(0.42 + Math.max(0, bungkuk) * 0.35, 0, 0);
  s.kakiKanan.paha.rotation.set(0.14, 0, -0.12);
  s.kakiKanan.lutut.rotation.set(0.18, 0, 0);

  s.lenganKanan.bahu.rotation.set(-1.05 + ayun * 0.78, 0.18, -0.22);
  s.lenganKanan.siku.rotation.set(-0.62 - Math.max(0, -ayun) * 0.45, 0, 0);
  s.lenganKiri.bahu.rotation.set(-0.92 + ayun * 0.68, -0.24, 0.18);
  s.lenganKiri.siku.rotation.set(-0.55 - Math.max(0, -ayun) * 0.35, 0, 0);
});

