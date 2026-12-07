// Animasi berjalan biomekanis alami: pelvic yaw berlawanan thoracic counter-yaw,
// stabilisasi kepala-leher, ayunan tangan rapat samping badan (bebas A-pose), & kurva lutut natural.
tambahAnimasi('jalan', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const fase = w * 6.4;
  const ayunKaki = 0.50;
  const ayunTangan = 0.42;

  for (const [k, l, sisiLengan, geser] of [
    [s.kakiKiri, s.lenganKanan, -1, 0],
    [s.kakiKanan, s.lenganKiri, 1, Math.PI]
  ]) {
    const a = Math.sin(fase + geser);
    const c = Math.cos(fase + geser);
    k.paha.rotation.x = -a * ayunKaki;
    k.paha.rotation.z = -sisiLengan * 0.012;
    k.lutut.rotation.x = Math.max(0, c) * 0.72 + Math.max(0, -a) * 0.08 + 0.05;

    // Lengan rapat di sisi tubuh (|bahu.z| <= 0.05) + cross-swing halus pada sumbu Y
    l.bahu.rotation.set(-a * ayunTangan, sisiLengan * Math.max(0, a) * 0.08, sisiLengan * 0.045);
    l.siku.rotation.set(-0.26 - Math.max(0, a) * 0.28, 0, -sisiLengan * 0.035);
  }

  const sinF = Math.sin(fase);
  const cosAbs = Math.abs(Math.cos(fase));
  if (s.pinggul.position && typeof s.pinggul.position.set === 'function') {
    s.pinggul.position.set(sinF * 0.014, 1.0 + cosAbs * 0.035 - 0.015, 0);
  } else {
    s.pinggul.position.y = 1.0 + cosAbs * 0.035 - 0.015;
  }
  // Pelvic counter-yaw & tilt halus berlawanan bahu/dada
  s.pinggul.rotation.set(0, -sinF * 0.062, sinF * 0.026);
  s.badan.rotation.set(0.048 + cosAbs * 0.012, sinF * 0.115, -sinF * 0.018);

  // Stabilisasi pandangan kepala melalui sendi leher + kepala
  if (typeof aturTolehLeherKepala === 'function') {
    aturTolehLeherKepala(s, -0.028 - cosAbs * 0.010, -sinF * 0.055, -sinF * 0.008);
  } else {
    s.kepala.rotation.set(-0.028, -sinF * 0.055, 0);
  }
});
