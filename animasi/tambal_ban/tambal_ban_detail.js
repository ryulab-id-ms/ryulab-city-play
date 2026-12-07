// Animasi Tukang Tambal Ban Detail 5 Tahap Dunia Nyata (animasi/tambal_ban/tambal_ban_detail.js)
// Membaca `karakter.userData._tahapTambal`: lepas_ban | celup_bak_air | press_tambal_panas | pasang_ban | isi_angin
tambahAnimasi('tambal_ban_detail', (s, t = 0, k) => {
  const w = Number.isFinite(t) ? t : 0;
  const tahap = (k && k.userData && k.userData._tahapTambal) || (
    ['lepas_ban', 'celup_bak_air', 'press_tambal_panas', 'pasang_ban', 'isi_angin'][Math.floor((((w % 20) + 20) % 20) / 4)]
  );

  if (tahap === 'celup_bak_air') {
    const celup = Math.sin(w * 3.8);
    s.pinggul.position.y = 0.86;
    s.badan.rotation.set(0.38 + celup * 0.05, Math.sin(w * 1.4) * 0.10, 0);
    if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, 0.30, Math.sin(w * 2.0) * 0.16, 0);
    s.kakiKiri.paha.rotation.set(-0.28, 0, 0.06);
    s.kakiKiri.lutut.rotation.set(0.56, 0, 0);
    s.kakiKanan.paha.rotation.set(-0.28, 0, -0.06);
    s.kakiKanan.lutut.rotation.set(0.56, 0, 0);
    // Menekan & memutar ban dalam di dalam bak air uji gelembung
    s.lenganKanan.bahu.rotation.set(-1.02 + celup * 0.14, 0.16, -0.16);
    s.lenganKanan.siku.rotation.set(-0.48 - celup * 0.16, 0, 0);
    s.lenganKiri.bahu.rotation.set(-1.02 - celup * 0.12, -0.16, 0.16);
    s.lenganKiri.siku.rotation.set(-0.48 + celup * 0.14, 0, 0);
  } else if (tahap === 'press_tambal_panas') {
    const putar = Math.sin(w * 5.2);
    s.pinggul.position.y = 0.98 + Math.sin(w * 2.0) * 0.006;
    s.badan.rotation.set(0.18, putar * 0.08, 0);
    if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, 0.24, putar * 0.10, 0);
    // Memutar ulir tuas tungku press tambal ban & mengamplas karet
    s.lenganKanan.bahu.rotation.set(-0.88 + putar * 0.16, 0.14, -0.18 + Math.cos(w * 5.2) * 0.16);
    s.lenganKanan.siku.rotation.set(-0.84, 0, 0);
    s.lenganKiri.bahu.rotation.set(-0.74, -0.14, 0.16);
    s.lenganKiri.siku.rotation.set(-0.92, 0, 0);
  } else if (tahap === 'isi_angin') {
    const cek = Math.sin(w * 3.0);
    s.pinggul.position.y = 0.72;
    s.badan.rotation.set(0.28, 0.08, 0);
    if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, 0.18, Math.sin(w * 1.4) * 0.18, 0);
    s.kakiKiri.paha.rotation.set(-0.48, 0, 0.06);
    s.kakiKiri.lutut.rotation.set(0.96, 0, 0);
    s.kakiKanan.paha.rotation.set(-0.48, 0, -0.06);
    s.kakiKanan.lutut.rotation.set(0.96, 0, 0);
    s.lenganKanan.bahu.rotation.set(-0.96 + cek * 0.06, 0.14, -0.14);
    s.lenganKanan.siku.rotation.set(-0.56, 0, 0);
    s.lenganKiri.bahu.rotation.set(-0.62, -0.10, 0.18);
    s.lenganKiri.siku.rotation.set(-0.92, 0, 0);
  } else {
    // lepas_ban / pasang_ban: jongkok mencungkil & mengetuk velg ban
    const cungkil = Math.sin(w * 6.4);
    s.pinggul.position.y = 0.66;
    s.badan.rotation.set(0.34 + cungkil * 0.05, 0, 0);
    if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, 0.24, Math.sin(w * 1.6) * 0.14, 0);
    s.kakiKiri.paha.rotation.set(-0.56, 0.05, 0.08);
    s.kakiKiri.lutut.rotation.set(1.10, 0, 0);
    s.kakiKanan.paha.rotation.set(-0.56, -0.05, -0.08);
    s.kakiKanan.lutut.rotation.set(1.10, 0, 0);
    s.lenganKanan.bahu.rotation.set(-0.84 + cungkil * 0.24, 0.12, -0.20);
    s.lenganKanan.siku.rotation.set(-0.78 - cungkil * 0.22, 0, 0);
    s.lenganKiri.bahu.rotation.set(-0.80 - cungkil * 0.16, -0.12, 0.20);
    s.lenganKiri.siku.rotation.set(-0.82, 0, 0);
  }
});

