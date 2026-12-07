// Animasi khusus Hantu Banaspati ('hantu_banaspati'): bola api realistis melayang, bergoyang, & berkobar di udara
tambahAnimasi('hantu_banaspati', (s, t, karakter) => {
  const f = t * 3.8;
  s.pinggul.position.y = 1.32 + Math.sin(f * 0.72) * 0.22;
  s.pinggul.rotation.set(Math.sin(f * 0.45) * 0.12, Math.sin(t * 1.4) * 0.28, Math.cos(f * 0.55) * 0.14);
  s.badan.rotation.set(0, 0, 0);
  s.kepala.rotation.set(Math.sin(f * 0.65) * 0.10, Math.sin(t * 1.5) * 0.18, 0);

  const api = karakter && karakter.userData && karakter.userData.apiBanaspati;
  if (api && api.lidah && api.lidah.rotation) {
    api.lidah.rotation.y = t * 2.2;
    const nyala = 1.0 + Math.sin(t * 11.0) * 0.06;
    if (api.lidah.scale && typeof api.lidah.scale.set === 'function') {
      api.lidah.scale.set(nyala, 1.0 + Math.cos(t * 13.5) * 0.08, nyala);
    }
    if (typeof api.perbarui === 'function' && !api._diperbaruiEksternal) {
      const dtAnim = api._tTerakhir !== undefined ? Math.min(0.08, Math.max(0.008, Math.abs(t - api._tTerakhir))) : 0.016;
      api._tTerakhir = t;
      api.perbarui(dtAnim, { waktu: t });
    }
  }
});
