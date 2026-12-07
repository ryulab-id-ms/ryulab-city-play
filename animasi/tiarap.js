// Pose & animasi tiarap tengkurap rendah di atas tanah ('tiarap' diam & 'jalan_tiarap' merayap, pemicu tombol T)

tambahAnimasi('tiarap', (s, t) => {
  const napas = Math.sin(t * 2.0);
  // Pinggul berbaring rata tepat di atas tanah (y=0.22) menghadap ke depan (+Z) dengan kepala terangkat menatap lurus
  s.pinggul.position.y = 0.22 + napas * 0.005;
  s.pinggul.rotation.set(1.50, 0, 0);
  s.badan.rotation.set(-0.08 + napas * 0.015, 0, 0);
  s.kepala.rotation.set(-1.18, Math.sin(t * 0.65) * 0.12, 0);

  for (const [k, sisi] of [[s.kakiKiri, 1], [s.kakiKanan, -1]]) {
    k.paha.rotation.set(-0.04, 0, sisi * 0.08);
    k.lutut.rotation.set(0.12, 0, 0);
  }
  // Lengan depan bertumpu siku di tanah menopang bahu & dada
  for (const [l, sisi] of [[s.lenganKiri, 1], [s.lenganKanan, -1]]) {
    l.bahu.rotation.set(-2.22, 0, sisi * 0.16);
    l.siku.rotation.set(-1.26, 0, -sisi * 0.12);
  }
});

tambahAnimasi('jalan_tiarap', (s, t) => {
  // Gerakan merayap (army crawl) menggunakan tarikan siku & dorongan lutut bergantian
  const fase = t * 5.2;
  s.pinggul.position.y = 0.23 + Math.abs(Math.sin(fase)) * 0.015;
  s.pinggul.rotation.set(1.50, Math.sin(fase) * 0.06, Math.sin(fase) * 0.04);
  s.badan.rotation.set(-0.08, Math.sin(fase) * 0.08, 0);
  s.kepala.rotation.set(-1.18, -Math.sin(fase) * 0.06, 0);

  for (const [k, l, sisi, geser] of [
    [s.kakiKiri, s.lenganKanan, 1, 0],
    [s.kakiKanan, s.lenganKiri, -1, Math.PI]
  ]) {
    const a = Math.sin(fase + geser);
    const dorong = Math.max(0, a);
    l.bahu.rotation.set(-2.12 + a * 0.44, 0, (-sisi) * 0.18);
    l.siku.rotation.set(-1.22 - dorong * 0.34, 0, sisi * 0.12);

    k.paha.rotation.set(-0.08 - dorong * 0.36, 0, sisi * (0.10 + dorong * 0.22));
    k.lutut.rotation.set(0.16 + dorong * 0.68, 0, 0);
  }
});

