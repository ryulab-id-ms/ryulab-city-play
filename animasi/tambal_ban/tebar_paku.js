// Animasi Penjahat Menengok Curiga & Menebar Ranjau Paku di Aspal
tambahAnimasi('tebar_paku', (s, t = 0) => {
  const w = Number.isFinite(t) ? t : 0;
  const lirik = Math.sin(w * 5.2);
  const tabur = Math.sin(w * 7.4);
  const tekuk = 0.56;
  s.pinggul.position.y = 0.64;
  s.badan.rotation.set(0.46, lirik * 0.16, 0);
  if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, -0.05, lirik * 0.52, 0);
  s.kakiKiri.paha.rotation.set(-tekuk, 0.06, 0.08);
  s.kakiKiri.lutut.rotation.set(tekuk * 1.9, 0, 0);
  s.kakiKanan.paha.rotation.set(-tekuk * 0.7, -0.06, -0.08);
  s.kakiKanan.lutut.rotation.set(tekuk * 1.5, 0, 0);
  // Tangan kanan menabur paku cepat ke permukaan jalan, tangan kiri pegang kantong paku
  s.lenganKanan.bahu.rotation.set(-0.86 + tabur * 0.34, 0.20, -0.22 + Math.cos(w * 7.4) * 0.28);
  s.lenganKanan.siku.rotation.set(-0.46 - Math.max(0, -tabur) * 0.35, 0, 0);
  s.lenganKiri.bahu.rotation.set(-0.56, -0.16, 0.18);
  s.lenganKiri.siku.rotation.set(-1.12, 0, 0);
});

