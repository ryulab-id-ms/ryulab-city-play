// Animasi Menangis Duka (digunakan pemilik bangunan saat kebakaran & keluarga duka pemakaman)
tambahAnimasi('menangis_duka', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const isak = Math.sin(w * 6.4);
  const sesengguk = Math.max(0, isak) * 0.04;
  const usap = Math.sin(w * 3.1);

  s.pinggul.position.y = 0.94 - sesengguk * 0.35;
  s.badan.rotation.set(0.18 + sesengguk * 1.4, Math.sin(w * 1.1) * 0.06, Math.sin(w * 1.8) * 0.05);
  if (typeof aturTolehLeherKepala === 'function') {
    aturTolehLeherKepala(s, 0.24 + sesengguk * 1.8, Math.sin(w * 1.5) * 0.12, Math.sin(w * 2.2) * 0.08);
  }
  s.kakiKiri.paha.rotation.set(-0.08, 0, 0.04);
  s.kakiKiri.lutut.rotation.set(0.16, 0, 0);
  s.kakiKanan.paha.rotation.set(-0.08, 0, -0.04);
  s.kakiKanan.lutut.rotation.set(0.16, 0, 0);

  // Kedua tangan naik menutupi/mengusap air mata di wajah bergantian halus
  s.lenganKanan.bahu.rotation.set(-1.68 + usap * 0.10, -0.34, -0.26);
  s.lenganKanan.siku.rotation.set(-1.58 - usap * 0.14, 0, 0.24);
  s.lenganKiri.bahu.rotation.set(-1.58 - usap * 0.08, 0.32, 0.26);
  s.lenganKiri.siku.rotation.set(-1.52 + usap * 0.12, 0, -0.24);
});

