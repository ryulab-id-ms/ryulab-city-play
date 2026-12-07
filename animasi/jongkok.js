// Pose & animasi jongkok mendalam ('jongkok' diam & 'jalan_jongkok' melangkah merendah, pemicu tombol J)

tambahAnimasi('jongkok', (s, t) => {
  const napas = Math.sin(t * 2.2);
  // Pinggul turun rendah (0.45) dengan betis hampir tegak (+0.24 rad) agar telapak sepatu rata menapak tanah
  s.pinggul.position.y = 0.45 + napas * 0.008;
  s.badan.rotation.x = 0.34 + napas * 0.015;
  s.kepala.rotation.x = -0.28 - napas * 0.01;
  s.kepala.rotation.y = Math.sin(t * 0.7) * 0.14;

  for (const k of [s.kakiKiri, s.kakiKanan]) {
    k.paha.rotation.set(-1.78, 0, 0);
    k.lutut.rotation.set(2.02, 0, 0);
  }
  for (const [l, sisi] of [[s.lenganKiri, 1], [s.lenganKanan, -1]]) {
    l.bahu.rotation.set(-0.62 + napas * 0.02, 0, sisi * 0.08);
    l.siku.rotation.set(-0.86 - napas * 0.02, 0, -sisi * 0.05);
  }
});

tambahAnimasi('jalan_jongkok', (s, t) => {
  const fase = t * 5.6;
  const ayun = 0.24;
  for (const [k, l, sisiLengan, geser] of [
    [s.kakiKiri, s.lenganKanan, -1, 0],
    [s.kakiKanan, s.lenganKiri, 1, Math.PI]
  ]) {
    const a = Math.sin(fase + geser);
    const c = Math.cos(fase + geser);
    k.paha.rotation.x = -1.66 - a * ayun;
    k.lutut.rotation.x = 1.94 + Math.max(0, c) * 0.26;

    l.bahu.rotation.set(-0.60 - a * 0.22, 0, sisiLengan * 0.08);
    l.siku.rotation.set(-0.84 - Math.max(0, a) * 0.14, 0, -sisiLengan * 0.05);
  }
  s.pinggul.position.y = 0.48 + Math.abs(Math.cos(fase)) * 0.022;
  s.pinggul.rotation.z = Math.sin(fase) * 0.03;
  s.badan.rotation.x = 0.36;
  s.badan.rotation.y = Math.sin(fase) * 0.07;
  s.kepala.rotation.x = -0.30;
});
