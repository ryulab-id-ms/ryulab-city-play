// Pose melambai ramah: condong badan hangat, distribusi leher+kepala,
// dan ayunan pergelangan/siku alami.
tambahAnimasi('lambai', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const napas = Math.sin(w * 2.1);
  const ayun = Math.sin(w * 7.6);
  s.pinggul.position.y = 1.0 + napas * 0.006;
  s.pinggul.rotation.z = -0.022;
  s.badan.rotation.set(-0.02 + napas * 0.01, -0.05, 0.055 + ayun * 0.012);

  if (typeof aturTolehLeherKepala === 'function') {
    aturTolehLeherKepala(s, -0.02 + napas * 0.015, Math.sin(w * 0.72) * 0.18, -0.09);
  } else {
    s.kepala.rotation.set(-0.02, Math.sin(w * 0.72) * 0.18, -0.09);
  }

  s.lenganKiri.bahu.rotation.set(0.04 + napas * 0.015, 0, 0.05);
  s.lenganKiri.siku.rotation.set(-0.20, 0, -0.03);

  s.lenganKanan.bahu.rotation.set(-0.20, 0.08, -1.92 + ayun * 0.06);
  s.lenganKanan.siku.rotation.set(-0.24, 0, -0.94 + ayun * 0.40);
});
