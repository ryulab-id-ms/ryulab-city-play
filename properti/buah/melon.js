// Properti buah melon madu realistis: kulit berpola jaring tipis & tangkai huruf-T khas melon
tambahProperti('melon', (g, opsi, { THREE, benda, tabung }) => {
  const r = 0.145;
  let matKulit = 0x7ab855;
  if (typeof document !== 'undefined' && typeof THREE.CanvasTexture === 'function') {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#8cc468';
    ctx.fillRect(0, 0, 256, 128);
    // Jaring retikulasi halus khas melon
    ctx.fillStyle = 'rgba(222, 212, 165, 0.65)';
    for (let x = 0; x < 256; x += 16) ctx.fillRect(x, 0, 2, 128);
    for (let y = 0; y < 128; y += 16) ctx.fillRect(0, y, 256, 2);
    for (let x = 0; x < 256; x += 24) {
      for (let y = 0; y < 128; y += 20) ctx.fillRect((x + y) % 256, y, 3, 6);
    }
    const tex = new THREE.CanvasTexture(c);
    matKulit = new THREE.MeshLambertMaterial({ map: tex });
  }
  const gMelon = new THREE.SphereGeometry(r, 16, 14);
  benda(g, gMelon, matKulit, 0, r * 0.96, 0).scale.set(1.03, 0.96, 1.03);

  // Tangkai T khas melon
  tabung(g, 0.014, 0.018, 0.042, 8, 0x765a37, 0, r * 1.92, 0);
  const tangkaiT = tabung(g, 0.011, 0.011, 0.095, 8, 0x85673f, 0, r * 2.08, 0);
  tangkaiT.rotation.z = Math.PI / 2;
});

