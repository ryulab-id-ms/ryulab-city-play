// Animasi Tukang Parkir Mengarahkan Kendaraan (maju / belok / stop + peluit)
tambahAnimasi('atur_parkir', (s, t = 0, k) => {
  const w = Number.isFinite(t) ? t : 0;
  const mode = (k && k.userData && k.userData._abaParkir) || 'maju';
  const lambaian = Math.sin(w * 6.8);
  if (s.pinggul.position && typeof s.pinggul.position.set === 'function') {
    s.pinggul.position.set(0, 1.0 + Math.sin(w * 2.2) * 0.008, 0);
  } else {
    s.pinggul.position.y = 1.0 + Math.sin(w * 2.2) * 0.008;
  }
  if (s.pinggul.rotation && typeof s.pinggul.rotation.set === 'function') {
    s.pinggul.rotation.set(0, 0, 0);
  }
  s.kakiKiri.paha.rotation.set(-0.04, 0, 0.06);
  s.kakiKiri.lutut.rotation.set(0.08, 0, 0);
  s.kakiKanan.paha.rotation.set(-0.04, 0, -0.06);
  s.kakiKanan.lutut.rotation.set(0.08, 0, 0);

  if (mode === 'stop') {
    // Kedua tangan diangkat tegas lurus ke depan: "STOP! PAS!"
    s.badan.rotation.set(-0.04, 0, 0);
    if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, 0, 0, 0);
    s.lenganKanan.bahu.rotation.set(-1.58, 0, -0.28);
    s.lenganKanan.siku.rotation.set(-0.18, 0, 0);
    s.lenganKiri.bahu.rotation.set(-1.45, 0, 0.28);
    s.lenganKiri.siku.rotation.set(-0.22, 0, 0);
  } else if (mode === 'belok') {
    s.badan.rotation.set(0.02, 0.16, -0.04);
    if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, 0, 0.18, 0);
    s.lenganKanan.bahu.rotation.set(-1.25, 0.20, -0.85 + lambaian * 0.30);
    s.lenganKanan.siku.rotation.set(-0.35 + lambaian * 0.25, 0, 0);
    s.lenganKiri.bahu.rotation.set(-0.55, 0, 0.35);
    s.lenganKiri.siku.rotation.set(-0.90, 0, 0);
  } else {
    // "Terus.. terus.." melambaikan stikParkir LED ke arah badan & cek kanan-kiri
    s.badan.rotation.set(0.02, Math.sin(w * 1.1) * 0.08, 0);
    if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, -0.02, Math.sin(w * 1.3) * 0.26, 0);
    s.lenganKanan.bahu.rotation.set(-1.42 + lambaian * 0.18, 0.12, -0.52);
    s.lenganKanan.siku.rotation.set(-0.88 + lambaian * 0.56, 0, 0);
    s.lenganKiri.bahu.rotation.set(-0.36 - lambaian * 0.10, 0, 0.18);
    s.lenganKiri.siku.rotation.set(-0.78, 0, 0);
  }
});

