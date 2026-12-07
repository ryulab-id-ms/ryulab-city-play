// ============================================================================
// SISTEM BULAN 3D REALISTIS & BINTANG MALAM (dunia/bulan.js)
// - Mengatur orbit bulan yang berlawanan dengan matahari:
//   * Terbit samar saat Sunset (17:45) -> bersinar terang di puncak Malam
//     (22:00-01:30) -> turun ke barat saat Dini Hari (02:00-05:15) ->
//     menghilang lembut saat Sunrise (05:45) dan tidak tampil saat Pagi/Siang/Sore.
// - Piringan bulan bertekstur kawah & maria lunar prosedural + halo perak
//   lembut + 120 bintang berkedip di kubah langit malam & dini hari.
// ============================================================================

const ATURAN_BULAN = {
  jamTerbit: 17.65,         // 17:39 WIB muncul rendah di ufuk timur saat senja
  jamTerbenam: 5.75,        // 05:45 WIB tenggelam di ufuk barat saat fajar
  elevasiMaksDerajat: 68,
  jarakPeta: 300,
  jarakDunia: 84,
  radiusPiringanPeta: 13.5,
  radiusPiringanDunia: 3.9,
  jumlahBintang: 110
};

const _cacheTexBulan = new WeakMap();

function _ambilTeksturBulan(THREE) {
  if (_cacheTexBulan.has(THREE)) return _cacheTexBulan.get(THREE);
  if (typeof document === 'undefined' || typeof THREE.CanvasTexture !== 'function') {
    _cacheTexBulan.set(THREE, { permukaan: null, halo: null });
    return _cacheTexBulan.get(THREE);
  }
  // 1. Tekstur permukaan bulan dengan maria gelap & kawah halus
  const cB = document.createElement('canvas');
  cB.width = 128; cB.height = 128;
  const gB = cB.getContext('2d');
  if (gB && typeof gB.createImageData === 'function') {
    const img = gB.createImageData(128, 128);
    const d = img.data;
    const kawah = [
      { x: 0.36, y: 0.38, r: 0.19, k: -0.20 },
      { x: 0.62, y: 0.44, r: 0.22, k: -0.22 },
      { x: 0.48, y: 0.65, r: 0.14, k: -0.16 },
      { x: 0.28, y: 0.62, r: 0.11, k: -0.14 },
      { x: 0.72, y: 0.28, r: 0.12, k: -0.15 },
      { x: 0.52, y: 0.26, r: 0.08, k: 0.08 }
    ];
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const u = x / 127, v = y / 127;
        let lum = 0.90 + 0.04 * Math.sin(u * 19 + v * 13);
        for (let i = 0; i < kawah.length; i++) {
          const kw = kawah[i];
          const dist = Math.hypot(u - kw.x, v - kw.y) / kw.r;
          if (dist < 1) lum += kw.k * Math.cos(dist * Math.PI * 0.5);
        }
        lum = Math.max(0.55, Math.min(1, lum));
        const idx = (y * 128 + x) * 4;
        d[idx] = Math.round(226 * lum);
        d[idx + 1] = Math.round(236 * lum);
        d[idx + 2] = Math.round(252 * lum);
        d[idx + 3] = 255;
      }
    }
    gB.putImageData(img, 0, 0);
  }
  const permukaan = new THREE.CanvasTexture(cB);
  permukaan.needsUpdate = true;

  // 2. Halo cahaya bulan perak-biru lembut
  const cH = document.createElement('canvas');
  cH.width = 128; cH.height = 128;
  const gH = cH.getContext('2d');
  if (gH && typeof gH.createImageData === 'function') {
    const imgH = gH.createImageData(128, 128);
    const dH = imgH.data;
    const mid = 63.5;
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const r = Math.hypot(x - mid, y - mid) / mid;
        const a = r >= 1 ? 0 : Math.exp(-r * r * 5.2) * Math.pow(1 - r, 1.35);
        const idx = (y * 128 + x) * 4;
        dH[idx] = 200;
        dH[idx + 1] = 224;
        dH[idx + 2] = 255;
        dH[idx + 3] = Math.round(a * 255);
      }
    }
    gH.putImageData(imgH, 0, 0);
  }
  const halo = new THREE.CanvasTexture(cH);
  halo.needsUpdate = true;

  const res = { permukaan, halo };
  _cacheTexBulan.set(THREE, res);
  return res;
}

function hitungPosisiBulan(jamDesimal = 21.5, jarak = ATURAN_BULAN.jarakPeta) {
  const jam = ((Number(jamDesimal) || 0) % 24 + 24) % 24;
  // Geser waktu malam agar kontinyu dari 17.65 -> 24 -> 5.75 (total 12.1 jam)
  const jamMalam = jam >= ATURAN_BULAN.jamTerbit ? (jam - ATURAN_BULAN.jamTerbit) : (jam + 24 - ATURAN_BULAN.jamTerbit);
  const durasiMalam = (24 - ATURAN_BULAN.jamTerbit) + ATURAN_BULAN.jamTerbenam;
  const t = jamMalam / durasiMalam;
  const terlihat = t >= 0 && t <= 1;
  const sudutBusur = Math.max(0, Math.min(1, t)) * Math.PI;
  const elevMaksRad = (ATURAN_BULAN.elevasiMaksDerajat * Math.PI) / 180;
  const elevRad = Math.sin(sudutBusur) * elevMaksRad;
  const ux = Math.cos(sudutBusur) * 0.95;
  const uy = Math.sin(elevRad);
  const uz = -0.34 - 0.14 * Math.sin(sudutBusur);
  const len = Math.hypot(ux, uy, uz) || 1;
  const nx = ux / len, ny = uy / len, nz = uz / len;
  return {
    jam,
    terlihat: terlihat && ny > 0.02,
    elevasiDerajat: Number(((Math.asin(Math.max(-1, Math.min(1, ny))) * 180) / Math.PI).toFixed(1)),
    progresMalam: terlihat ? t : 0,
    arah: [nx, ny, nz],
    posisi: { x: nx * jarak, y: ny * jarak, z: nz * jarak },
    arahCahaya: [nx * 50, Math.max(10, ny * 50), nz * 50]
  };
}

function buatSistemBulan(THREE, induk, opsi = {}) {
  const grup = new THREE.Group();
  grup.userData = { adalahLangit: true, jenisLangit: 'bulan', abaikanHangus: true };
  if (induk && typeof induk.add === 'function') induk.add(grup);

  const jarak = opsi.jarak || ATURAN_BULAN.jarakPeta;
  const rPiringan = opsi.radius || ATURAN_BULAN.radiusPiringanPeta;
  const tex = _ambilTeksturBulan(THREE);

  // Grup piringan bulan + halo perak
  const grupBulan = new THREE.Group();
  grup.add(grupBulan);

  const matBulan = new THREE.MeshBasicMaterial({
    color: 0xe8f1ff,
    map: tex.permukaan || undefined,
    fog: false
  });
  const bolaBulan = new THREE.Mesh(new THREE.SphereGeometry(rPiringan, 18, 14), matBulan);
  grupBulan.add(bolaBulan);

  let haloBulan = null;
  let matHalo = null;
  if (typeof THREE.Sprite === 'function' && typeof THREE.SpriteMaterial === 'function') {
    matHalo = new THREE.SpriteMaterial({
      map: tex.halo || undefined,
      color: 0x9ec5ff,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
      fog: false,
      blending: THREE.AdditiveBlending !== undefined ? THREE.AdditiveBlending : undefined
    });
    haloBulan = new THREE.Sprite(matHalo);
    haloBulan.scale.set(rPiringan * 5.2, rPiringan * 5.2, 1);
    grupBulan.add(haloBulan);
  }

  // Kubah bintang malam & dini hari (110 bintang dalam 1 InstancedMesh = hanya 1 Draw Call!)
  const kubahBintang = new THREE.Group();
  grup.add(kubahBintang);
  let benih = 91823;
  const acak = () => (benih = (benih * 16807) % 2147483647) / 2147483647;
  const geoBintang = new THREE.BoxGeometry(1.15, 1.15, 1.15);
  const matBintang = new THREE.MeshBasicMaterial({ color: 0xeef6ff, transparent: true, opacity: 0.85, fog: false });
  const jmlBintang = opsi.jumlahBintang || ATURAN_BULAN.jumlahBintang;
  const bintangInstanced = typeof THREE.InstancedMesh === 'function' && typeof THREE.Object3D === 'function';
  if (bintangInstanced) {
    const mBintang = new THREE.InstancedMesh(geoBintang, matBintang, jmlBintang);
    const bantuB = new THREE.Object3D();
    for (let i = 0; i < jmlBintang; i++) {
      const theta = acak() * Math.PI * 2;
      const phi = 0.16 + acak() * (Math.PI * 0.38);
      const r = jarak * 0.96;
      bantuB.position.set(Math.cos(theta) * Math.cos(phi) * r, Math.sin(phi) * r, Math.sin(theta) * Math.cos(phi) * r);
      const sk = 0.55 + acak() * 1.15;
      bantuB.scale.set(sk, sk, sk);
      bantuB.rotation.set(0, theta, 0);
      bantuB.updateMatrix();
      mBintang.setMatrixAt(i, bantuB.matrix);
    }
    if (mBintang.instanceMatrix) mBintang.instanceMatrix.needsUpdate = true;
    mBintang.frustumCulled = false;
    kubahBintang.add(mBintang);
  } else {
    for (let i = 0; i < jmlBintang; i++) {
      const theta = acak() * Math.PI * 2;
      const phi = 0.16 + acak() * (Math.PI * 0.38);
      const r = jarak * 0.96;
      const b = new THREE.Mesh(geoBintang, matBintang);
      b.position.set(Math.cos(theta) * Math.cos(phi) * r, Math.sin(phi) * r, Math.sin(theta) * Math.cos(phi) * r);
      const sk = 0.55 + acak() * 1.15;
      b.scale.set(sk, sk, sk);
      kubahBintang.add(b);
    }
  }

  let statusTerakhir = { terlihat: false, bintangAktif: false, elevasiDerajat: 0 };

  function perbarui(jamDesimal = 21.5, fase = 'malam', opsiU = {}) {
    const fokus = opsiU.fokus || { x: 0, y: 0, z: 0 };
    const hujan = Boolean(opsiU.hujan);
    const waktuAnim = Number(opsiU.waktuAnim) || 0;
    const jarakAktif = opsiU.jarak || jarak;
    const skalaMode = jarakAktif / jarak;
    const pos = hitungPosisiBulan(jamDesimal, jarakAktif);

    const modeGelap = fase === 'malam' || fase === 'dini_hari';
    const modeSenjaFajar = fase === 'sunset' || fase === 'sunrise';
    const tampilBulan = pos.terlihat && (modeGelap || modeSenjaFajar) && (opsiU.tampil !== false);
    const tampilBintang = (modeGelap || (fase === 'sunset' && !hujan) || (fase === 'sunrise' && !hujan)) && (opsiU.tampil !== false);

    grup.visible = tampilBulan || tampilBintang;
    grupBulan.visible = tampilBulan;
    if (tampilBulan) {
      grupBulan.position.set(
        (fokus.x || 0) + pos.posisi.x,
        Math.max(10, pos.posisi.y),
        (fokus.z || 0) + pos.posisi.z
      );
      grupBulan.scale.set(skalaMode, skalaMode, skalaMode);
      const faktorTerang = modeGelap ? 1.0 : 0.42;
      if (matHalo) matHalo.opacity = 0.58 * faktorTerang * (hujan ? 0.25 : 1.0);
    }

    kubahBintang.visible = tampilBintang;
    if (tampilBintang) {
      kubahBintang.position.set(fokus.x || 0, 0, fokus.z || 0);
      kubahBintang.scale.set(skalaMode, skalaMode, skalaMode);
      const kedip = 0.78 + 0.22 * Math.sin(waktuAnim * 2.4);
      const baseOp = modeGelap ? 0.88 : 0.26;
      matBintang.opacity = baseOp * kedip * (hujan ? 0.18 : 1.0);
    }

    statusTerakhir = {
      ...pos,
      fase,
      terlihat: tampilBulan,
      bintangAktif: tampilBintang,
      jumlahBintang: jmlBintang
    };
    return statusTerakhir;
  }

  return {
    grup,
    grupBulan,
    bolaBulan,
    kubahBintang,
    perbarui,
    ambilStatus: () => statusTerakhir
  };
}

