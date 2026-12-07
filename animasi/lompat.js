// Animasi melompat dinamis 3 fase (take-off -> mid-air -> landing prep)
// Mendukung pemanggilan tanpa argumen, dengan waktu `t`, atau objek `{ vy, t }`.
tambahAnimasi('lompat', (s, param) => {
  let faseUdara = 0.5;
  let w = 0;
  if (param && typeof param === 'object') {
    w = Number.isFinite(param.t) ? param.t : 0;
    const vy = Number.isFinite(param.vy) ? param.vy : 0;
    faseUdara = Math.max(0, Math.min(1, 0.5 - vy * 0.08));
  } else if (typeof param === 'number' && Number.isFinite(param)) {
    w = param;
    faseUdara = 0.5 + Math.sin(w * 3.2) * 0.42;
  }
  const fNaik = Math.max(0, 1 - faseUdara * 2);
  const fTurun = Math.max(0, (faseUdara - 0.5) * 2);
  const fPuncak = 1 - Math.abs(faseUdara - 0.5) * 2;
  const goyang = Math.sin(w * 6.0) * 0.04;

  s.pinggul.position.y = 1.01 + fPuncak * 0.04 - fTurun * 0.05;
  s.badan.rotation.set(0.06 + fTurun * 0.14 - fNaik * 0.04, 0, goyang * 0.4);
  if (typeof aturTolehLeherKepala === 'function') {
    aturTolehLeherKepala(s, -0.08 * fNaik - 0.04 * fPuncak + 0.10 * fTurun, 0, 0);
  } else {
    s.kepala.rotation.x = -0.05 + fTurun * 0.12;
  }

  s.kakiKiri.paha.rotation.x = -0.28 * fNaik - 0.52 * fPuncak - 0.48 * fTurun;
  s.kakiKiri.lutut.rotation.x = 0.42 * fNaik + 0.88 * fPuncak + 0.72 * fTurun;
  s.kakiKanan.paha.rotation.x = 0.30 * fNaik + 0.18 * fPuncak - 0.34 * fTurun;
  s.kakiKanan.lutut.rotation.x = 0.26 * fNaik + 0.52 * fPuncak + 0.64 * fTurun;

  s.lenganKiri.bahu.rotation.set(-0.92 * fNaik - 0.55 * fPuncak - 0.22 * fTurun, 0, 0.18 + fTurun * 0.16);
  s.lenganKiri.siku.rotation.set(-0.48 * fNaik - 0.78 * fPuncak - 0.58 * fTurun, 0, -0.05);
  s.lenganKanan.bahu.rotation.set(-0.72 * fNaik - 0.28 * fPuncak - 0.18 * fTurun, 0, -0.18 - fTurun * 0.16);
  s.lenganKanan.siku.rotation.set(-0.46 * fNaik - 0.68 * fPuncak - 0.58 * fTurun, 0, 0.05);
});
