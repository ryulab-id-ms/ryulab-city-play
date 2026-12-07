// Properti buah semangka realistis: bentuk oval hijau loreng bergaris alami & tangkai melingkar
tambahProperti('semangka', (g, opsi, { THREE, benda, tabung }) => {
  const r = 0.165;
  let matKulit = 0x266b32;
  if (typeof document !== 'undefined' && typeof THREE.CanvasTexture === 'function') {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#4e9e42';
    ctx.fillRect(0, 0, 256, 128);
    // Loreng hijau tua bergerigi memanjang dari kutub ke kutub
    ctx.fillStyle = '#1b4f26';
    for (let x = 0; x < 256; x += 28) {
      ctx.fillRect(x, 0, 14, 128);
      for (let y = 0; y < 128; y += 10) {
        ctx.fillRect(x + (y % 20 === 0 ? -3 : 11), y, 5, 6);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    matKulit = new THREE.MeshLambertMaterial({ map: tex });
  }
  const gSemangka = new THREE.SphereGeometry(r, 18, 14);
  benda(g, gSemangka, matKulit, 0, r * 0.92, 0).scale.set(1.18, 0.92, 0.96);

  // Tangkai kecil hijau-cokelat di kutub samping
  const tangkai = tabung(g, 0.010, 0.014, 0.052, 8, 0x3b6e28, r * 1.15, r * 0.94, 0);
  tangkai.rotation.z = -1.35;
});

