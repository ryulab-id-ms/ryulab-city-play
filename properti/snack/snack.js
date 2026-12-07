// Properti kemasan snack/keripik kantong bantal (pillow pouch):
// bodi foil menggelembung, segel tipis bergerigi, label grafis lengkung depan, dan info gizi belakang
tambahProperti('snack', (g, opsi, { THREE, benda, kotak }) => {
  const warna = opsi.warna || 0xd9473f;
  const pita = opsi.pita || 0xf2c14e;
  const segel = opsi.segel || warna;
  const judul = opsi.nama || 'KRIPIK';

  const w = 0.22;
  const h = 0.285;
  const d = 0.098;
  const hexWarna = '#' + (typeof warna === 'number' ? warna.toString(16).padStart(6, '0') : 'd9473f');
  const hexPita = '#' + (typeof pita === 'number' ? pita.toString(16).padStart(6, '0') : 'f2c14e');

  function ketebalanKantong(px, py) {
    const yn = Math.max(-1, Math.min(1, py / (h * 0.5)));
    const xn = Math.max(-1, Math.min(1, px / (w * 0.5)));
    if (Math.abs(yn) >= 0.86) return 0.065;
    const ny = yn / 0.86;
    const lengkungY = Math.pow(Math.max(0, Math.cos(ny * Math.PI * 0.5)), 0.62);
    const lengkungX = Math.pow(Math.max(0, Math.cos(xn * Math.PI * 0.45)), 0.52);
    return 0.075 + 0.925 * lengkungY * lengkungX;
  }

  // Bodi utama pillow pouch
  const gKantong = new THREE.BoxGeometry(w, h, d, 12, 16, 4);
  const posK = gKantong.attributes && gKantong.attributes.position;
  if (posK && typeof posK.getX === 'function' && Number.isFinite(posK.getX(0))) {
    for (let i = 0; i < posK.count; i++) {
      const px = posK.getX(i);
      const py = posK.getY(i);
      const pz = posK.getZ(i);
      const faktorZ = ketebalanKantong(px, py);
      const yn = py / (h * 0.5);
      const lebarSegel = Math.abs(yn) > 0.82 ? 1.03 : 0.96 + 0.04 * (1 - Math.abs(yn));
      posK.setXYZ(i, px * lebarSegel, py, pz * faktorZ);
    }
    if (typeof gKantong.computeVertexNormals === 'function') gKantong.computeVertexNormals();
  }
  benda(g, gKantong, warna, 0, h * 0.5 + 0.012, 0);

  // Segel foil tipis atas & bawah dengan alur gerigi halus (tidak kaku/tebal)
  for (const [sy, tinggiSegel] of [[h + 0.012, 0.018], [0.010, 0.016]]) {
    kotak(g, w * 1.03, tinggiSegel, 0.007, segel, 0, sy, 0);
    for (let rx = -0.10; rx <= 0.10; rx += 0.016) {
      kotak(g, 0.004, tinggiSegel * 0.9, 0.0085, 0xe6ebef, rx, sy, 0);
    }
  }
  kotak(g, 0.024, 0.006, 0.010, 0x262d33, 0, h + 0.014, 0); // lubang gantung tipis

  // Fungsi tempel label lengkung (depan +Z atau belakang -Z) mengikuti kurva gelembung persis
  const tempelLabel = (adalahBelakang, gambarFn) => {
    if (typeof document === 'undefined' || typeof THREE.CanvasTexture !== 'function') return;
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 224;
    const ctx = c.getContext('2d');
    gambarFn(ctx, 256, 224);
    const tex = new THREE.CanvasTexture(c);
    const matLabel = new THREE.MeshBasicMaterial({ map: tex });
    const lw = w * 0.84;
    const lh = h * 0.66;
    const gLabel = new THREE.PlaneGeometry(lw, lh, 10, 12);
    const posL = gLabel.attributes && gLabel.attributes.position;
    if (posL && typeof posL.getX === 'function' && Number.isFinite(posL.getX(0))) {
      for (let i = 0; i < posL.count; i++) {
        const lx = posL.getX(i);
        const ly = posL.getY(i);
        const zMuka = (d * 0.5) * ketebalanKantong(lx, ly) + 0.0022;
        posL.setZ(i, zMuka);
      }
      if (typeof gLabel.computeVertexNormals === 'function') gLabel.computeVertexNormals();
    }
    const mesh = benda(g, gLabel, matLabel, 0, h * 0.5 + 0.012, 0);
    if (adalahBelakang) mesh.rotation.y = Math.PI;
  };

  // Label grafis depan
  tempelLabel(false, (ctx, cw, ch) => {
    ctx.fillStyle = hexWarna;
    ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = hexPita;
    ctx.fillRect(0, 34, cw, 74);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 108, cw, 8);
    ctx.fillStyle = '#1f2933';
    ctx.font = 'bold 42px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(judul.slice(0, 8), cw / 2, 71);
    ctx.fillStyle = '#f8d26a';
    for (const [cx, cy] of [[84, 160], [128, 170], [172, 158]]) {
      ctx.fillRect(cx - 22, cy - 11, 44, 22);
    }
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('RENYAH 75g', cw / 2, 202);
  });

  // Sisi belakang: info nilai gizi, komposisi, barcode, & garis lipatan tengah rapi (tidak tembus)
  tempelLabel(true, (ctx, cw, ch) => {
    ctx.fillStyle = hexWarna;
    ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.fillRect(22, 24, 92, 128);
    ctx.fillStyle = '#222b32';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('NILAI GIZI', 30, 42);
    for (let ry = 56; ry < 140; ry += 16) ctx.fillRect(30, ry, 76, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(148, 96, 82, 56);
    ctx.fillStyle = '#1c242b';
    for (let bx = 154; bx < 224; bx += 6) ctx.fillRect(bx, 104, bx % 12 === 0 ? 4 : 2, 38);
    // Lipatan segel vertikal rapi di tengah belakang
    ctx.fillStyle = 'rgba(235,240,245,0.45)';
    ctx.fillRect(cw / 2 - 4, 0, 8, ch);
  });
});
