// Animasi khusus Hantu Kuyang ('hantu_kuyang'): kepala berukuran jelas melayang bebas angka delapan dengan organ dalam menjuntai
tambahAnimasi('hantu_kuyang', (s, t, karakter) => {
  const f = t * 2.6;
  s.pinggul.position.y = 1.42 + Math.sin(f) * 0.28;
  s.pinggul.rotation.set(0.08 + Math.sin(f * 0.7) * 0.08, Math.sin(t * 1.3) * 0.32, Math.cos(f) * 0.14);
  s.badan.rotation.set(0, 0, 0);
  s.kepala.rotation.set(Math.sin(f * 1.1) * 0.16, Math.sin(t * 2.0) * 0.38, Math.cos(f * 0.9) * 0.12);

  const organ = karakter && karakter.userData && karakter.userData.organKuyang;
  if (organ && organ.rotation) {
    organ.rotation.x = 0.20 + Math.sin(f * 1.4) * 0.18;
    organ.rotation.z = Math.cos(f * 1.2) * 0.22;
  }
});
