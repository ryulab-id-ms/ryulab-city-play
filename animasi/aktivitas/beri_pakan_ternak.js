// Animasi Petani Memberi Pakan Ternak Sapi & Kambing (animasi/aktivitas/beri_pakan_ternak.js)
tambahAnimasi('beri_pakan_ternak', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const tabur = Math.sin(w * 3.0);
  s.pinggul.position.y = 0.96 + Math.abs(tabur) * 0.014;
  s.badan.rotation.set(0.18 + Math.max(0, tabur) * 0.08, tabur * 0.14, 0);
  if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, 0.18, tabur * 0.22, 0);
  s.kakiKiri.paha.rotation.set(-0.12, 0, 0.03);
  s.kakiKiri.lutut.rotation.set(0.24, 0, 0);
  s.kakiKanan.paha.rotation.set(-0.12, 0, -0.03);
  s.kakiKanan.lutut.rotation.set(0.24, 0, 0);
  // Tangan kiri menahan wadah pakan, tangan kanan menabur ke depan
  s.lenganKiri.bahu.rotation.set(-0.56, -0.12, 0.22);
  s.lenganKiri.siku.rotation.set(-1.12, 0, 0);
  s.lenganKanan.bahu.rotation.set(-0.74 - tabur * 0.36, 0.12, -0.20 + Math.cos(w * 3.0) * 0.18);
  s.lenganKanan.siku.rotation.set(-0.72 + Math.max(0, tabur) * 0.42, 0, 0);
});

