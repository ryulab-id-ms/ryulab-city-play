// Animasi khusus Hantu Lampor ('hantu_lampor'): keranda mayat berbalut kain hijau-emas yang melayang & mengayun terbawa angin malam
tambahAnimasi('hantu_lampor', (s, t, karakter) => {
  const tiup = Math.sin(t * 2.8);
  const miring = Math.cos(t * 2.1) * 0.12;
  // Keranda melayang setinggi ~1.2m di atas tanah dan bergoyang mistis
  s.pinggul.position.y = 1.18 + Math.sin(t * 2.4) * 0.18;
  s.pinggul.rotation.set(0.08 + tiup * 0.08, Math.sin(t * 1.1) * 0.16, miring);
  s.badan.rotation.set(0, 0, 0);
  s.kepala.rotation.set(0, 0, 0);

  const keranda = karakter && karakter.userData && karakter.userData.kerandaLampor;
  if (keranda && keranda.rotation) {
    keranda.rotation.z = Math.sin(t * 2.2) * 0.05;
  }
});
