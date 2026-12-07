// ============================================================================
// SISTEM AWAN 3D REALISTIS & DINAMIS (dunia/awan.js)
// - Mengatur lapisan awan realistis (Cumulus, Stratocumulus, & Cirrus tinggi)
//   yang melayang alami mengikuti kecepatan angin, berubah warna secara akurat
//   pada 7 fase waktu (Dini Hari, Sunrise, Pagi, Siang, Sore, Sunset, Malam),
//   serta menebal, menggelap, dan bergerak lebih cepat saat hujan!
// - Ringan (LOD-friendly, tanpa menambah RINTANGAN/kolisi) & wrap-around halus.
// ============================================================================

const ATURAN_AWAN = {
  rentangPeta: 370,
  rentangDunia: 72,
  kecepatanAnginCerah: 3.4,
  kecepatanAnginHujan: 6.8,
  arahAngin: { x: 0.92, z: 0.39 },
  ketinggian: {
    cumulusMin: 62,
    cumulusMaks: 86,
    cirrusMin: 102,
    cirrusMaks: 124
  },
  warnaPerFase: {
    dini_hari: { atas: 0x1e2c48, bawah: 0x111a2e, opacity: 0.72 },
    sunrise: { atas: 0xffd2b3, bawah: 0xe6846e, opacity: 0.88 },
    pagi: { atas: 0xf7fbff, bawah: 0xdbeafe, opacity: 0.90 },
    siang: { atas: 0xffffff, bawah: 0xe2eef8, opacity: 0.92 },
    sore: { atas: 0xffe4bd, bawah: 0xe5a474, opacity: 0.90 },
    sunset: { atas: 0xffa675, bawah: 0xc2545d, opacity: 0.92 },
    malam: { atas: 0x2c4268, bawah: 0x18253d, opacity: 0.76 }
  },
  warnaHujanSiang: { atas: 0x6b7785, bawah: 0x434d59, opacity: 0.96 },
  warnaHujanMalam: { atas: 0x1b2434, bawah: 0x0f1622, opacity: 0.95 }
};

function buatSistemAwan(THREE, induk, opsi = {}) {
  const grup = new THREE.Group();
  grup.userData = { adalahLangit: true, jenisLangit: 'awan', abaikanHangus: true };
  if (induk && typeof induk.add === 'function') induk.add(grup);

  const modeDunia = Boolean(opsi.modeDunia);
  const rentang = opsi.rentang || (modeDunia ? ATURAN_AWAN.rentangDunia : ATURAN_AWAN.rentangPeta);
  const jumlahCumulus = opsi.jumlahCumulus || (modeDunia ? 14 : 30);
  const jumlahCirrus = opsi.jumlahCirrus || (modeDunia ? 6 : 12);

  let benih = modeDunia ? 41927 : 83291;
  const acak = () => (benih = (benih * 16807) % 2147483647) / 2147483647;

  const matAtas = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.92 });
  const matBawah = new THREE.MeshLambertMaterial({ color: 0xe2eef8, transparent: true, opacity: 0.90 });
  const matCirrus = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.42, depthWrite: false });

  const geoPuff = typeof THREE.IcosahedronGeometry === 'function'
    ? new THREE.IcosahedronGeometry(1.0, 1)
    : new THREE.SphereGeometry(1.0, 8, 6);
  const geoCirrus = new THREE.BoxGeometry(1.0, 0.16, 0.34);

  const daftarAwan = [];
  const skalaDasar = modeDunia ? 0.34 : 1.0;
  const pakaiInstanced = typeof THREE.InstancedMesh === 'function' && typeof THREE.Object3D === 'function';
  const puffsAtas = [];
  const puffsBawah = [];
  const puffsCirrus = [];

  // 1. Awan Cumulus & Stratocumulus berlapis (dasar rata lembut + puncak bergumpal)
  for (let i = 0; i < jumlahCumulus; i++) {
    const x = (acak() * 2 - 1) * rentang;
    const z = (acak() * 2 - 1) * rentang;
    const yBase = modeDunia
      ? (24 + acak() * 10)
      : (ATURAN_AWAN.ketinggian.cumulusMin + acak() * (ATURAN_AWAN.ketinggian.cumulusMaks - ATURAN_AWAN.ketinggian.cumulusMin));
    const rotY = acak() * Math.PI * 2;
    const cosR = Math.cos(rotY), sinR = Math.sin(rotY);
    const klaster = pakaiInstanced ? { position: { x, y: yBase, z }, scale: { x: 1, y: 1, z: 1, set(a, b, c) { this.x = a; this.y = b; this.z = c; } }, rotation: { y: rotY } } : new THREE.Group();
    if (!pakaiInstanced) {
      klaster.position.set(x, yBase, z);
      klaster.rotation.y = rotY;
    }

    const ukuran = (8.0 + acak() * 9.5) * skalaDasar;
    const jmlPuff = 5 + (i % 3);
    const anakAtas = [];
    const anakBawah = [];
    for (let j = 0; j < jmlPuff; j++) {
      const rasio = (j / (jmlPuff - 1)) - 0.5;
      const px = rasio * ukuran * 1.45 + (acak() - 0.5) * ukuran * 0.25;
      const pz = (acak() - 0.5) * ukuran * 0.55;
      const py = (1 - Math.abs(rasio) * 1.6) * ukuran * 0.24;
      const rx = ukuran * (0.48 + (1 - Math.abs(rasio)) * 0.30);
      const ry = rx * (0.46 + acak() * 0.16);
      const rz = rx * (0.72 + acak() * 0.22);

      if (pakaiInstanced) {
        const wx = px * cosR + pz * sinR;
        const wz = -px * sinR + pz * cosR;
        anakAtas.push({ idx: puffsAtas.length, ox: wx, oy: py + ry * 0.22, oz: wz, sx: rx, sy: ry, sz: rz, rotY });
        puffsAtas.push(1);
        if (j % 2 === 0) {
          anakBawah.push({ idx: puffsBawah.length, ox: wx, oy: py - ry * 0.22, oz: wz, sx: rx * 0.94, sy: ry * 0.55, sz: rz * 0.90, rotY });
          puffsBawah.push(1);
        }
      } else {
        const mAtas = new THREE.Mesh(geoPuff, matAtas);
        mAtas.position.set(px, py + ry * 0.22, pz);
        mAtas.scale.set(rx, ry, rz);
        klaster.add(mAtas);
        if (j % 2 === 0) {
          const mBawah = new THREE.Mesh(geoPuff, matBawah);
          mBawah.position.set(px, py - ry * 0.22, pz);
          mBawah.scale.set(rx * 0.94, ry * 0.55, rz * 0.90);
          klaster.add(mBawah);
        }
      }
    }

    if (!pakaiInstanced) grup.add(klaster);
    daftarAwan.push({
      grup: klaster,
      tipe: 'cumulus',
      yAsli: yBase,
      pengaliKec: 0.72 + acak() * 0.56,
      skalaAsli: 1.0,
      faseBob: acak() * Math.PI * 2,
      anakAtas,
      anakBawah
    });
  }

  // 2. Awan Cirrus tipis di ketinggian tinggi
  for (let i = 0; i < jumlahCirrus; i++) {
    const x = (acak() * 2 - 1) * rentang;
    const z = (acak() * 2 - 1) * rentang;
    const yBase = modeDunia
      ? (34 + acak() * 7)
      : (ATURAN_AWAN.ketinggian.cirrusMin + acak() * (ATURAN_AWAN.ketinggian.cirrusMaks - ATURAN_AWAN.ketinggian.cirrusMin));
    const rotY = 0.25 + acak() * 0.6;
    const cosR = Math.cos(rotY), sinR = Math.sin(rotY);
    const klaster = pakaiInstanced ? { position: { x, y: yBase, z }, scale: { x: 1, y: 1, z: 1, set(a, b, c) { this.x = a; this.y = b; this.z = c; } }, rotation: { y: rotY } } : new THREE.Group();
    if (!pakaiInstanced) {
      klaster.position.set(x, yBase, z);
      klaster.rotation.y = rotY;
    }

    const panjang = (26 + acak() * 22) * skalaDasar;
    const anakCirrus = [];
    for (let s = 0; s < 3; s++) {
      const lx = (s - 1) * panjang * 0.28;
      const ly = (s % 2) * 0.4;
      const lz = (s - 1) * panjang * 0.14;
      if (pakaiInstanced) {
        anakCirrus.push({
          idx: puffsCirrus.length,
          ox: lx * cosR + lz * sinR,
          oy: ly,
          oz: -lx * sinR + lz * cosR,
          sx: panjang * (0.7 + s * 0.12),
          sy: 1,
          sz: panjang * 0.28,
          rotY
        });
        puffsCirrus.push(1);
      } else {
        const m = new THREE.Mesh(geoCirrus, matCirrus);
        m.position.set(lx, ly, lz);
        m.scale.set(panjang * (0.7 + s * 0.12), 1, panjang * 0.28);
        klaster.add(m);
      }
    }
    if (!pakaiInstanced) grup.add(klaster);
    daftarAwan.push({
      grup: klaster,
      tipe: 'cirrus',
      yAsli: yBase,
      pengaliKec: 0.42 + acak() * 0.28,
      skalaAsli: 1.0,
      faseBob: acak() * Math.PI * 2,
      anakCirrus
    });
  }

  let meshCumulusAtas = null, meshCumulusBawah = null, meshCirrus = null, bantuAwan = null;
  if (pakaiInstanced) {
    bantuAwan = new THREE.Object3D();
    meshCumulusAtas = new THREE.InstancedMesh(geoPuff, matAtas, Math.max(1, puffsAtas.length));
    meshCumulusBawah = new THREE.InstancedMesh(geoPuff, matBawah, Math.max(1, puffsBawah.length));
    meshCirrus = new THREE.InstancedMesh(geoCirrus, matCirrus, Math.max(1, puffsCirrus.length));
    meshCumulusAtas.frustumCulled = false;
    meshCumulusBawah.frustumCulled = false;
    meshCirrus.frustumCulled = false;
    grup.add(meshCumulusAtas, meshCumulusBawah, meshCirrus);
  }

  let _akumUploadAwan = 99;
  let ringkasan = {
    jumlahAwan: daftarAwan.length,
    fase: 'siang',
    hujan: false,
    kecepatanAngin: ATURAN_AWAN.kecepatanAnginCerah,
    warnaAtas: 0xffffff,
    modeInstanced: pakaiInstanced
  };

  function perbarui(dt = 0.016, waktu = 0, opsiU = {}) {
    const step = Math.min(Math.max(dt || 0, 0), 0.12);
    const fase = opsiU.fase || 'siang';
    const hujan = Boolean(opsiU.hujan);
    const tampil = opsiU.tampil !== false;
    grup.visible = tampil;
    if (!tampil) return ringkasan;

    const gelap = fase === 'malam' || fase === 'dini_hari';
    const palFase = ATURAN_AWAN.warnaPerFase[fase] || ATURAN_AWAN.warnaPerFase.siang;
    const pal = hujan ? (gelap ? ATURAN_AWAN.warnaHujanMalam : ATURAN_AWAN.warnaHujanSiang) : palFase;

    if (matAtas.color && typeof matAtas.color.setHex === 'function') matAtas.color.setHex(pal.atas);
    if (matBawah.color && typeof matBawah.color.setHex === 'function') matBawah.color.setHex(pal.bawah);
    if (matCirrus.color && typeof matCirrus.color.setHex === 'function') matCirrus.color.setHex(pal.atas);
    matAtas.opacity = pal.opacity;
    matBawah.opacity = Math.min(0.96, pal.opacity * 0.96);
    matCirrus.opacity = hujan ? 0.18 : (gelap ? 0.24 : 0.46);

    const kecAngin = (hujan ? ATURAN_AWAN.kecepatanAnginHujan : ATURAN_AWAN.kecepatanAnginCerah) * (modeDunia ? 0.32 : 1.0);
    const ax = ATURAN_AWAN.arahAngin.x * kecAngin;
    const az = ATURAN_AWAN.arahAngin.z * kecAngin;
    const targetSkala = hujan ? 1.28 : 1.0;
    const turunHujanY = hujan ? (modeDunia ? -3.0 : -8.5) : 0;

    _akumUploadAwan += step;
    const perluUploadAwan = pakaiInstanced && _akumUploadAwan >= 0.05;
    if (perluUploadAwan) _akumUploadAwan = 0;

    for (let i = 0; i < daftarAwan.length; i++) {
      const aw = daftarAwan[i];
      const g = aw.grup;
      g.position.x += ax * aw.pengaliKec * step;
      g.position.z += az * aw.pengaliKec * step;
      if (g.position.x > rentang) g.position.x -= rentang * 2;
      if (g.position.x < -rentang) g.position.x += rentang * 2;
      if (g.position.z > rentang) g.position.z -= rentang * 2;
      if (g.position.z < -rentang) g.position.z += rentang * 2;

      const yTarget = aw.yAsli + turunHujanY + Math.sin(waktu * 0.35 + aw.faseBob) * (modeDunia ? 0.25 : 0.75);
      g.position.y += (yTarget - g.position.y) * Math.min(1, step * 2.5);

      let skXZ = 1.0, skY = 1.0;
      if (aw.tipe === 'cumulus') {
        aw.skalaAsli += (targetSkala - aw.skalaAsli) * Math.min(1, step * 2.2);
        skXZ = aw.skalaAsli;
        skY = aw.skalaAsli * (hujan ? 1.15 : 1.0);
        g.scale.set(skXZ, skY, skXZ);
      }

      if (perluUploadAwan) {
        const gx = g.position.x, gy = g.position.y, gz = g.position.z;
        if (aw.anakAtas) {
          for (let j = 0; j < aw.anakAtas.length; j++) {
            const p = aw.anakAtas[j];
            bantuAwan.position.set(gx + p.ox * skXZ, gy + p.oy * skY, gz + p.oz * skXZ);
            bantuAwan.scale.set(p.sx * skXZ, p.sy * skY, p.sz * skXZ);
            bantuAwan.rotation.set(0, p.rotY, 0);
            bantuAwan.updateMatrix();
            meshCumulusAtas.setMatrixAt(p.idx, bantuAwan.matrix);
          }
        }
        if (aw.anakBawah) {
          for (let j = 0; j < aw.anakBawah.length; j++) {
            const p = aw.anakBawah[j];
            bantuAwan.position.set(gx + p.ox * skXZ, gy + p.oy * skY, gz + p.oz * skXZ);
            bantuAwan.scale.set(p.sx * skXZ, p.sy * skY, p.sz * skXZ);
            bantuAwan.rotation.set(0, p.rotY, 0);
            bantuAwan.updateMatrix();
            meshCumulusBawah.setMatrixAt(p.idx, bantuAwan.matrix);
          }
        }
        if (aw.anakCirrus) {
          for (let j = 0; j < aw.anakCirrus.length; j++) {
            const p = aw.anakCirrus[j];
            bantuAwan.position.set(gx + p.ox, gy + p.oy, gz + p.oz);
            bantuAwan.scale.set(p.sx, p.sy, p.sz);
            bantuAwan.rotation.set(0, p.rotY, 0);
            bantuAwan.updateMatrix();
            meshCirrus.setMatrixAt(p.idx, bantuAwan.matrix);
          }
        }
      }
    }

    if (perluUploadAwan) {
      if (meshCumulusAtas.instanceMatrix) meshCumulusAtas.instanceMatrix.needsUpdate = true;
      if (meshCumulusBawah.instanceMatrix) meshCumulusBawah.instanceMatrix.needsUpdate = true;
      if (meshCirrus.instanceMatrix) meshCirrus.instanceMatrix.needsUpdate = true;
    }

    ringkasan = {
      jumlahAwan: daftarAwan.length,
      fase,
      hujan,
      kecepatanAngin: kecAngin,
      warnaAtas: pal.atas,
      modeInstanced: pakaiInstanced
    };
    return ringkasan;
  }

  return {
    grup,
    daftarAwan,
    perbarui,
    ambilRingkasan: () => ringkasan
  };
}
