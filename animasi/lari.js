// Animasi berlari atletis biomekanis: pelvic/thoracic counter-rotation,
// ayunan siku dinamis, condong ke depan, & stabilisasi kepala melalui leher.
tambahAnimasi('lari', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const fase = w * 11.2;
  const ayun = 0.92;

  for (const [k, l, sisiLengan, geser] of [
    [s.kakiKiri, s.lenganKanan, -1, 0],
    [s.kakiKanan, s.lenganKiri, 1, Math.PI]
  ]) {
    const a = Math.sin(fase + geser);
    const c = Math.cos(fase + geser);
    k.paha.rotation.x = -a * ayun;
    k.lutut.rotation.x = Math.max(0, c) * 1.48 + Math.max(0, -a) * 0.14 + 0.08;

    l.bahu.rotation.set(-a * 0.95, sisiLengan * Math.max(0, a) * 0.14, sisiLengan * 0.055);
    l.siku.rotation.set(-1.38 - Math.max(0, a) * 0.14 + Math.max(0, -a) * 0.24, 0, -sisiLengan * 0.05);
  }

  const sinF = Math.sin(fase);
  const cosAbs = Math.abs(Math.cos(fase));
  if (s.pinggul.position && typeof s.pinggul.position.set === 'function') {
    s.pinggul.position.set(sinF * 0.018, 1.0 + cosAbs * 0.09 - 0.03, 0);
  } else {
    s.pinggul.position.y = 1.0 + cosAbs * 0.09 - 0.03;
  }
  s.pinggul.rotation.set(0.03, -sinF * 0.09, sinF * 0.036);
  s.badan.rotation.set(0.21 + cosAbs * 0.02, sinF * 0.18, -sinF * 0.025);

  if (typeof aturTolehLeherKepala === 'function') {
    aturTolehLeherKepala(s, -0.14, -sinF * 0.09, -sinF * 0.012);
  } else {
    s.kepala.rotation.set(-0.10, -sinF * 0.09, 0);
  }
});
