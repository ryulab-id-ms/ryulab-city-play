// ============================================================================
// SISTEM VFX KENDARAAN 3D (sistem/vfx.js)
// Menangani efek visual berbasis pool ringan: asap knalpot tipis bergradasi
// lembut saat melaju, jejak ban halus bertepi lembut, percikan api/angin turbo
// aditif, debu/cipratan air, sorot lampu di permukaan tanah, pendar rem jalan,
// serta partikel debu bercahaya dalam berkas lampu.
// ============================================================================

const _cacheTeksturVFX = new WeakMap();

function _ambilTeksturVFX(THREE) {
  if (_cacheTeksturVFX.has(THREE)) return _cacheTeksturVFX.get(THREE);
  const res = { partikel: null, jejak: null, sorotTanah: null };
  if (typeof document !== 'undefined' && typeof THREE.CanvasTexture === 'function') {
    // 1. Tekstur partikel bulat radial lembut (asap, percikan, api turbo, debu cahaya)
    const cp = document.createElement('canvas');
    cp.width = 64; cp.height = 64;
    const gp = cp.getContext('2d');
    if (gp && typeof gp.createImageData === 'function') {
      const img = gp.createImageData(64, 64);
      const d = img.data;
      const mid = 31.5;
      for (let y = 0; y < 64; y++) {
        for (let x = 0; x < 64; x++) {
          const r = Math.hypot(x - mid, y - mid) / mid;
          const a = r >= 1 ? 0 : Math.pow(1 - r * r, 2.1);
          const idx = (y * 64 + x) * 4;
          d[idx] = 255; d[idx + 1] = 255; d[idx + 2] = 255;
          d[idx + 3] = Math.round(a * 255);
        }
      }
      gp.putImageData(img, 0, 0);
    }
    res.partikel = new THREE.CanvasTexture(cp);
    res.partikel.needsUpdate = true;

    // 2. Tekstur jejak ban lembut di kedua sisi tepi & ujung segmen
    const cj = document.createElement('canvas');
    cj.width = 32; cj.height = 64;
    const gj = cj.getContext('2d');
    if (gj && typeof gj.createImageData === 'function') {
      const imgJ = gj.createImageData(32, 64);
      const dJ = imgJ.data;
      for (let y = 0; y < 64; y++) {
        const v = y / 63;
        const fy = Math.min(1, Math.min(v / 0.18, (1 - v) / 0.18));
        for (let x = 0; x < 32; x++) {
          const u = Math.abs((x / 31) * 2 - 1);
          const fx = u >= 1 ? 0 : Math.pow(1 - u, 1.35);
          const idx = (y * 32 + x) * 4;
          dJ[idx] = 255; dJ[idx + 1] = 255; dJ[idx + 2] = 255;
          dJ[idx + 3] = Math.round(fx * fy * 255);
        }
      }
      gj.putImageData(imgJ, 0, 0);
    }
    res.jejak = new THREE.CanvasTexture(cj);
    res.jejak.needsUpdate = true;

    // 3. Tekstur genangan sorot lampu di permukaan aspal/rumput (lonjong lembut ke depan)
    const cs = document.createElement('canvas');
    cs.width = 128; cs.height = 128;
    const gs = cs.getContext('2d');
    if (gs && typeof gs.createImageData === 'function') {
      const imgS = gs.createImageData(128, 128);
      const dS = imgS.data;
      const midS = 63.5;
      for (let y = 0; y < 128; y++) {
        for (let x = 0; x < 128; x++) {
          const rx = (x - midS) / midS;
          const ry = (y - midS) / midS;
          const dist = Math.hypot(rx, ry);
          const core = dist >= 1 ? 0 : Math.exp(-dist * dist * 4.4) * Math.pow(1 - dist, 1.45);
          const idx = (y * 128 + x) * 4;
          dS[idx] = 255; dS[idx + 1] = 255; dS[idx + 2] = 255;
          dS[idx + 3] = Math.round(Math.max(0, Math.min(1, core)) * 255);
        }
      }
      gs.putImageData(imgS, 0, 0);
    }
    res.sorotTanah = new THREE.CanvasTexture(cs);
    res.sorotTanah.needsUpdate = true;
  }
  _cacheTeksturVFX.set(THREE, res);
  return res;
}

function buatSistemVFX(THREE, induk) {
  const tex = _ambilTeksturVFX(THREE);
  const poolAsap = [];
  const poolJejak = [];
  const poolTurbo = [];
  const poolPercikan = [];
  const poolDebuSorot = [];
  const poolApiBentur = [];
  const poolRambut = [];
  const maksAsap = 44;
  const maksJejak = 150;
  const maksTurbo = 28;
  const maksPercikan = 32;
  const maksDebuSorot = 18;
  const maksApiBentur = 36;
  const maksRambut = 48;
  let akumJarakJejak = 0;
  let timerAsap = 0;
  let timerTurbo = 0;
  let timerPercikan = 0;
  let timerDebuSorot = 0;
  let timerGesekJatuh = 0;
  let timerRambut = 0;
  let indeksAcak = 0;

  const geoBola = new THREE.SphereGeometry(0.11, 8, 6);
  const geoJejak = new THREE.PlaneGeometry(1, 1);
  const geoRambut = new THREE.BoxGeometry(0.055, 0.015, 0.018);

  function _buatPoolBola(pool, jumlah, warnaAwal, usiaDefault, aditif = false) {
    const pakaiSprite = !!(tex.partikel && typeof THREE.Sprite === 'function' && typeof THREE.SpriteMaterial === 'function');
    for (let i = 0; i < jumlah; i++) {
      const opsiMat = {
        color: warnaAwal,
        map: tex.partikel || null,
        transparent: true,
        opacity: 0,
        depthWrite: false
      };
      if (aditif && THREE.AdditiveBlending !== undefined) opsiMat.blending = THREE.AdditiveBlending;
      const mat = pakaiSprite ? new THREE.SpriteMaterial(opsiMat) : new THREE.MeshBasicMaterial(opsiMat);
      const m = pakaiSprite ? new THREE.Sprite(mat) : new THREE.Mesh(geoBola, mat);
      m.visible = false;
      induk.add(m);
      pool.push({ mesh: m, mat, aktif: false, usia: 0, maksUsia: usiaDefault, vx: 0, vy: 0, vz: 0, gravitasi: 0, skalaAwal: 0.6, adalahSprite: pakaiSprite });
    }
  }

  _buatPoolBola(poolAsap, maksAsap, 0xdbe2e8, 0.85, false);
  _buatPoolBola(poolTurbo, maksTurbo, 0x38bdf8, 0.35, true);
  _buatPoolBola(poolPercikan, maksPercikan, 0xcbd5e1, 0.45, false);
  _buatPoolBola(poolDebuSorot, maksDebuSorot, 0xfff3c4, 0.75, true);
  _buatPoolBola(poolApiBentur, maksApiBentur, 0xffa928, 0.40, true);

  for (let i = 0; i < maksRambut; i++) {
    const matR = new THREE.MeshBasicMaterial({ color: 0x1f1714, transparent: true, opacity: 0.92 });
    const mr = new THREE.Mesh(geoRambut, matR);
    mr.visible = false;
    induk.add(mr);
    poolRambut.push({ mesh: mr, mat: matR, aktif: false, usia: 0, maksUsia: 0.95, vx: 0, vy: 0, vz: 0, vr: 0, yLantai: 0.12 });
  }

  for (let i = 0; i < maksJejak; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0x111418,
      map: tex.jejak || null,
      transparent: true,
      opacity: 0,
      depthWrite: false
    });
    const m = new THREE.Mesh(geoJejak, mat);
    m.visible = false;
    if (m.rotation) m.rotation.order = 'YXZ';
    induk.add(m);
    poolJejak.push({ mesh: m, mat, aktif: false, usia: 0, maksUsia: 3.5, opacityAwal: 0.2 });
  }

  // Proyeksi pendar lampu depan & refleksi merah rem langsung menyapu kontur tanah
  const _buatPendarTanah = (warna, lebar, panjang) => {
    const mat = new THREE.MeshBasicMaterial({
      color: warna,
      map: tex.sorotTanah || null,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending !== undefined ? THREE.AdditiveBlending : undefined
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(lebar, panjang), mat);
    if (m.rotation) m.rotation.order = 'YXZ';
    m.visible = false;
    induk.add(m);
    return { mesh: m, mat };
  };

  const sorotTanah = {
    luar: _buatPendarTanah(0xffeeb5, 3.6, 8.2),
    inti: _buatPendarTanah(0xfff7dc, 1.85, 5.4)
  };
  const pendarTanahRem = _buatPendarTanah(0xff1e38, 2.3, 2.7);

  let idxAsap = 0, idxJejak = 0, idxTurbo = 0, idxPercikan = 0, idxDebuSorot = 0, idxApiBentur = 0, idxRambut = 0;

  function _setWarna(mat, hex) {
    if (mat && mat.color && typeof mat.color.setHex === 'function') mat.color.setHex(hex);
  }

  function _titikDunia(kendaraan, lx, ly, lz) {
    const ry = (kendaraan.rotation && kendaraan.rotation.y) || 0;
    const rx = (kendaraan.rotation && kendaraan.rotation.x) || 0;
    const rz = (kendaraan.rotation && kendaraan.rotation.z) || 0;
    const yTilt = ly * Math.cos(rx) - lz * Math.sin(rx) + lx * Math.sin(rz);
    const zTilt = ly * Math.sin(rx) + lz * Math.cos(rx);
    const xTilt = lx * Math.cos(rz) - ly * Math.sin(rz);
    const c = Math.cos(ry), s = Math.sin(ry);
    return {
      x: kendaraan.position.x + xTilt * c + zTilt * s,
      y: kendaraan.position.y + yTilt,
      z: kendaraan.position.z - xTilt * s + zTilt * c
    };
  }

  function _munculkanPartikel(pool, idxPtr, { x, y, z, vx, vy, vz, gravitasi = 0, skala = 0.55, maksUsia = 0.8, warna = 0xe2e8f0, opacity = 0.24 }) {
    const ent = pool[idxPtr];
    const skalaDasar = skala * (ent.adalahSprite ? 0.42 : 1);
    ent.aktif = true;
    ent.usia = 0;
    ent.maksUsia = maksUsia;
    ent.skalaAwal = skalaDasar;
    ent.vx = vx;
    ent.vy = vy;
    ent.vz = vz;
    ent.gravitasi = gravitasi;
    ent.mesh.position.set(x, y, z);
    ent.mesh.scale.setScalar(skalaDasar);
    ent.mesh.visible = true;
    _setWarna(ent.mat, warna);
    ent.mat.opacity = opacity;
    ent._opAwal = opacity;
  }

  function _munculkanJejak(x, y, z, ry, lebar, panjang, tebalRem, warnaGelap) {
    const ent = poolJejak[idxJejak];
    idxJejak = (idxJejak + 1) % maksJejak;
    ent.aktif = true;
    ent.usia = 0;
    ent.maksUsia = tebalRem ? 4.8 : 2.2;
    ent.opacityAwal = tebalRem ? 0.72 : 0.18;
    ent.mesh.position.set(x, y + 0.032, z);
    ent.mesh.rotation.set(-Math.PI / 2, ry, 0);
    ent.mesh.scale.set(lebar, panjang, 1);
    ent.mesh.visible = true;
    _setWarna(ent.mat, tebalRem ? 0x0b0d10 : (warnaGelap || 0x262c34));
    ent.mat.opacity = ent.opacityAwal;
  }

  function _orientasiPendar(pendar, x, z, ry, skalaX, skalaY, pijakanDasar, elevasi = 0.04) {
    const yT = typeof pijakanDasar === 'function' ? pijakanDasar(x, z) : null;
    const yDasar = (yT !== null && yT !== undefined) ? yT : 0;
    const dDep = 1.1;
    const yDep = typeof pijakanDasar === 'function' ? pijakanDasar(x + Math.sin(ry) * dDep, z + Math.cos(ry) * dDep) : yDasar;
    const pitch = (yDep !== null && yDep !== undefined) ? Math.atan2(yDep - yDasar, dDep) : 0;
    pendar.mesh.position.set(x, yDasar + elevasi, z);
    pendar.mesh.rotation.set(-Math.PI / 2 - pitch, ry, 0);
    pendar.mesh.scale.set(skalaX, skalaY, 1);
  }

  function _perbaruiPoolBola(pool, dt, skalaTumbuh) {
    for (let i = 0; i < pool.length; i++) {
      const a = pool[i];
      if (!a.aktif) continue;
      a.usia += dt;
      const p = a.usia / a.maksUsia;
      if (p >= 1) {
        a.aktif = false;
        a.mesh.visible = false;
        continue;
      }
      a.vy -= a.gravitasi * dt;
      a.mesh.position.x += a.vx * dt;
      a.mesh.position.y += a.vy * dt;
      a.mesh.position.z += a.vz * dt;
      a.vx *= Math.max(0, 1 - 2.2 * dt);
      a.vz *= Math.max(0, 1 - 2.2 * dt);
      a.mesh.scale.setScalar(a.skalaAwal * (1 + p * skalaTumbuh));
      a.mat.opacity = (1 - p) * (a._opAwal ?? 0.25);
    }
  }

  function picuBenturan({ x = 0, y = 0.5, z = 0, kekuatan = 8, nx = 0, nz = 1, jumlahPercikan = 12, jumlahDebu = 8, air = false } = {}) {
    const k = Math.max(2, Math.min(28, kekuatan || 8));
    for (let i = 0; i < jumlahPercikan; i++) {
      indeksAcak = (indeksAcak + 1) % 11;
      const a = (i / Math.max(1, jumlahPercikan)) * Math.PI * 2 + indeksAcak * 0.27;
      const spd = (1.8 + (indeksAcak % 5) * 0.85) * Math.min(2.2, k * 0.14);
      _munculkanPartikel(poolApiBentur, idxApiBentur, {
        x: x + Math.cos(a) * 0.18,
        y: y + 0.15 + (indeksAcak % 3) * 0.12,
        z: z + Math.sin(a) * 0.18,
        vx: Math.cos(a) * spd + nx * 1.4,
        vy: 1.8 + (indeksAcak % 4) * 0.9,
        vz: Math.sin(a) * spd + nz * 1.4,
        gravitasi: 14,
        skala: 0.36 + (indeksAcak % 3) * 0.10,
        maksUsia: 0.28 + (indeksAcak % 4) * 0.06,
        warna: air ? 0xe0f2fe : (i % 2 === 0 ? 0xffb020 : 0xfff08a),
        opacity: 0.92
      });
      idxApiBentur = (idxApiBentur + 1) % maksApiBentur;
    }
    for (let i = 0; i < jumlahDebu; i++) {
      indeksAcak = (indeksAcak + 1) % 11;
      const a = (i / Math.max(1, jumlahDebu)) * Math.PI * 2 + indeksAcak * 0.4;
      const spd = 1.2 + (indeksAcak % 4) * 0.55;
      _munculkanPartikel(poolPercikan, idxPercikan, {
        x: x + Math.cos(a) * 0.25,
        y: y + 0.08,
        z: z + Math.sin(a) * 0.25,
        vx: Math.cos(a) * spd,
        vy: air ? 2.6 : (0.9 + (indeksAcak % 3) * 0.4),
        vz: Math.sin(a) * spd,
        gravitasi: air ? 9.0 : 1.5,
        skala: 0.65 + (indeksAcak % 3) * 0.18,
        maksUsia: 0.46 + (indeksAcak % 3) * 0.12,
        warna: air ? 0xe0f2fe : 0xd1d5db,
        opacity: air ? 0.68 : 0.48
      });
      idxPercikan = (idxPercikan + 1) % maksPercikan;
    }
  }

  function picuPotonganRambut({ x = 0, y = 1.6, z = 0, warna = 0x1f1714, jumlah = 4, yLantai = 0.12 } = {}) {
    for (let i = 0; i < jumlah; i++) {
      indeksAcak = (indeksAcak + 1) % 13;
      const ent = poolRambut[idxRambut];
      idxRambut = (idxRambut + 1) % maksRambut;
      const a = (indeksAcak / 13) * Math.PI * 2 + i * 1.1;
      const spd = 0.45 + (indeksAcak % 4) * 0.25;
      ent.aktif = true;
      ent.usia = 0;
      ent.maksUsia = 0.9 + (indeksAcak % 3) * 0.18;
      ent.vx = Math.cos(a) * spd;
      ent.vy = 0.35 + (indeksAcak % 3) * 0.22;
      ent.vz = Math.sin(a) * spd;
      ent.vr = (indeksAcak - 6) * 1.8;
      ent.yLantai = yLantai;
      ent.mesh.position.set(x + Math.cos(a) * 0.18, y + (indeksAcak % 3) * 0.08, z + Math.sin(a) * 0.18);
      if (ent.mesh.rotation) ent.mesh.rotation.set(a, a * 0.7, 0);
      ent.mesh.visible = true;
      _setWarna(ent.mat, warna);
      ent.mat.opacity = 0.94;
    }
  }

  function picuDebuJatuh({ x = 0, y = 0.1, z = 0, kekuatan = 5, jumlah = 10, air = false } = {}) {
    picuBenturan({ x, y, z, kekuatan, jumlahPercikan: air ? 0 : Math.min(6, Math.floor(jumlah * 0.4)), jumlahDebu: jumlah, air });
  }

  function bersihkan() {
    for (const pool of [poolAsap, poolTurbo, poolPercikan, poolDebuSorot, poolApiBentur]) {
      for (let i = 0; i < pool.length; i++) { pool[i].aktif = false; pool[i].mesh.visible = false; }
    }
    for (let i = 0; i < poolRambut.length; i++) { poolRambut[i].aktif = false; poolRambut[i].mesh.visible = false; }
    for (let i = 0; i < poolJejak.length; i++) { poolJejak[i].aktif = false; poolJejak[i].mesh.visible = false; }
    sorotTanah.luar.mesh.visible = false;
    sorotTanah.inti.mesh.visible = false;
    pendarTanahRem.mesh.visible = false;
    akumJarakJejak = 0;
    timerAsap = 0;
    timerTurbo = 0;
    timerPercikan = 0;
    timerDebuSorot = 0;
    timerGesekJatuh = 0;
    timerRambut = 0;
  }

  function perbarui(dt, info = {}) {
    const langkah = Math.max(0, Math.min(0.1, dt || 0.016));
    _perbaruiPoolBola(poolAsap, langkah, 2.2);
    _perbaruiPoolBola(poolTurbo, langkah, 0.8);
    _perbaruiPoolBola(poolPercikan, langkah, 1.4);
    _perbaruiPoolBola(poolDebuSorot, langkah, 0.65);
    _perbaruiPoolBola(poolApiBentur, langkah, 0.45);

    for (let i = 0; i < poolRambut.length; i++) {
      const hr = poolRambut[i];
      if (!hr.aktif) continue;
      hr.usia += langkah;
      const p = hr.usia / hr.maksUsia;
      if (p >= 1) { hr.aktif = false; hr.mesh.visible = false; continue; }
      if (hr.mesh.position.y > hr.yLantai) {
        hr.vy -= 9.8 * langkah;
        hr.mesh.position.x += hr.vx * langkah;
        hr.mesh.position.y = Math.max(hr.yLantai, hr.mesh.position.y + hr.vy * langkah);
        hr.mesh.position.z += hr.vz * langkah;
        if (hr.mesh.rotation) {
          hr.mesh.rotation.x += hr.vr * langkah;
          hr.mesh.rotation.y += hr.vr * 0.7 * langkah;
        }
      }
      hr.mat.opacity = p > 0.7 ? (1 - p) / 0.3 : 0.94;
    }

    if (info.potongRambut) {
      timerRambut += langkah;
      if (timerRambut >= 0.065) {
        timerRambut = 0;
        picuPotonganRambut(info.potongRambut);
      }
    }

    for (let i = 0; i < poolJejak.length; i++) {
      const j = poolJejak[i];
      if (!j.aktif) continue;
      j.usia += langkah;
      const p = j.usia / j.maksUsia;
      if (p >= 1) { j.aktif = false; j.mesh.visible = false; continue; }
      j.mat.opacity = j.opacityAwal * (1 - p * p);
    }

    if (info.benturan) {
      picuBenturan(info.benturan);
    }

    // Efek gesekan motor/kendaraan yang terseret di aspal & debu karakter yang meluncur pasca jatuh
    if (Array.isArray(info.kendaraanDinamis) && info.kendaraanDinamis.length) {
      timerGesekJatuh += langkah;
      if (timerGesekJatuh >= 0.045) {
        timerGesekJatuh = 0;
        for (let i = 0; i < info.kendaraanDinamis.length; i++) {
          const item = info.kendaraanDinamis[i];
          if (!item || !item.kendaraan || !item.kendaraan.position || item.kecepatan < 0.7) continue;
          const pk = item.kendaraan.position;
          indeksAcak = (indeksAcak + 1) % 7;
          if (item.sedangJatuh && !item.diAir) {
            _munculkanPartikel(poolApiBentur, idxApiBentur, {
              x: pk.x + (indeksAcak - 3) * 0.08, y: pk.y + 0.16, z: pk.z + (3 - indeksAcak) * 0.08,
              vx: (indeksAcak - 3) * 0.7, vy: 1.5, vz: (3 - indeksAcak) * 0.7,
              gravitasi: 12, skala: 0.34, maksUsia: 0.25, warna: 0xffb020, opacity: 0.88
            });
            idxApiBentur = (idxApiBentur + 1) % maksApiBentur;
          }
          _munculkanPartikel(poolPercikan, idxPercikan, {
            x: pk.x, y: pk.y + 0.12, z: pk.z,
            vx: (indeksAcak - 3) * 0.35, vy: 0.65, vz: (3 - indeksAcak) * 0.35,
            gravitasi: item.diAir ? 7.5 : 1.0, skala: 0.62, maksUsia: 0.42,
            warna: item.diAir ? 0xe0f2fe : 0xd1d5db, opacity: 0.40
          });
          idxPercikan = (idxPercikan + 1) % maksPercikan;
        }
      }
    }
    if (info.efekJatuhKarakter && info.efekJatuhKarakter.meluncur) {
      timerPercikan += langkah;
      if (timerPercikan >= 0.05) {
        timerPercikan = 0;
        indeksAcak = (indeksAcak + 1) % 7;
        const pj = info.efekJatuhKarakter;
        _munculkanPartikel(poolPercikan, idxPercikan, {
          x: pj.x + (indeksAcak - 3) * 0.06, y: pj.y + 0.12, z: pj.z + (3 - indeksAcak) * 0.06,
          vx: (indeksAcak - 3) * 0.4, vy: 0.75, vz: (3 - indeksAcak) * 0.4,
          gravitasi: 1.4, skala: 0.60, maksUsia: 0.45, warna: 0xd6d3d1, opacity: 0.42
        });
        idxPercikan = (idxPercikan + 1) % maksPercikan;
      }
    }

    const kendaraan = info.kendaraan;
    if (!kendaraan || !kendaraan.position) {
      sorotTanah.luar.mesh.visible = false;
      sorotTanah.inti.mesh.visible = false;
      pendarTanahRem.mesh.visible = false;
      return;
    }
    const kd = (kendaraan.userData && kendaraan.userData.kendaraan) || {};
    const v = Math.abs(info.kecepatan || 0);
    const turbo = !!info.turbo;
    const rem = !!info.rem;
    const lampuRem = !!(info.lampuRem || rem);
    const lampuAktif = info.lampuAktif !== false;
    const faktorCahaya = Math.max(0.15, Math.min(1.2, info.faktorCahaya !== undefined ? info.faktorCahaya : 0.45));
    const diAir = !!info.diAir;
    const mengapung = !!info.mengapung;
    const selipTikung = Math.abs(info.sudutStir || 0) > 0.34 && v > 10.5;
    const ry = (kendaraan.rotation && kendaraan.rotation.y) || 0;
    const adalahRoda2 = kd.jenis === 'motor' || kd.jenis === 'skuter';

    // 0. Proyeksi cahaya lampu depan & pendar merah lampu rem langsung di atas jalan/medan
    if (lampuAktif) {
      const rySorot = ry + (info.sudutStir || 0) * 0.45;
      const wpLuar = _titikDunia(kendaraan, Math.sin(info.sudutStir || 0) * 1.4, 0, adalahRoda2 ? 3.8 : 5.4);
      const wpInti = _titikDunia(kendaraan, Math.sin(info.sudutStir || 0) * 0.9, 0, adalahRoda2 ? 2.6 : 3.9);
      const skalaMobil = adalahRoda2 ? 0.72 : 1.15;
      _orientasiPendar(sorotTanah.luar, wpLuar.x, wpLuar.z, rySorot, skalaMobil, skalaMobil, info.pijakanDasar || (() => kendaraan.position.y), 0.042);
      _orientasiPendar(sorotTanah.inti, wpInti.x, wpInti.z, rySorot, skalaMobil, skalaMobil, info.pijakanDasar || (() => kendaraan.position.y), 0.046);
      sorotTanah.luar.mat.opacity = 0.22 * faktorCahaya;
      sorotTanah.inti.mat.opacity = 0.28 * faktorCahaya;
      sorotTanah.luar.mesh.visible = faktorCahaya > 0.14;
      sorotTanah.inti.mesh.visible = faktorCahaya > 0.14;

      if (v > 1.5 || faktorCahaya > 0.6) {
        timerDebuSorot += langkah;
        if (timerDebuSorot >= 0.09) {
          timerDebuSorot = 0;
          indeksAcak = (indeksAcak + 1) % 7;
          const dev = (indeksAcak - 3) * 0.22;
          const wpDebu = _titikDunia(kendaraan, dev, 0.45 + (indeksAcak % 3) * 0.14, adalahRoda2 ? 2.2 : 3.4);
          _munculkanPartikel(poolDebuSorot, idxDebuSorot, {
            x: wpDebu.x, y: wpDebu.y, z: wpDebu.z,
            vx: (indeksAcak - 3) * 0.12, vy: 0.18, vz: (3 - indeksAcak) * 0.10,
            skala: 0.28, maksUsia: 0.55, warna: 0xfff5d6, opacity: 0.24 * faktorCahaya
          });
          idxDebuSorot = (idxDebuSorot + 1) % maksDebuSorot;
        }
      }
    } else {
      sorotTanah.luar.mesh.visible = false;
      sorotTanah.inti.mesh.visible = false;
    }

    if (lampuRem) {
      const wpRem = _titikDunia(kendaraan, 0, 0, adalahRoda2 ? -1.45 : -2.65);
      const skRem = adalahRoda2 ? 0.72 : 1.18;
      _orientasiPendar(pendarTanahRem, wpRem.x, wpRem.z, ry, skRem, skRem, info.pijakanDasar || (() => kendaraan.position.y), 0.048);
      pendarTanahRem.mat.opacity = Math.min(0.65, 0.36 + 0.28 * faktorCahaya);
      pendarTanahRem.mesh.visible = true;
    } else {
      pendarTanahRem.mesh.visible = false;
    }
    const tip = kd.ujungKnalpot || (kd.jenis === 'skuter'
      ? { x: 0.21, y: 0.46, z: -0.84 }
      : (kd.jenis === 'motor' ? { x: 0.20, y: 0.56, z: -0.94 } : { x: -0.58, y: 0.32, z: -2.14 }));

    // 1. Asap knalpot tipis saat melaju / akselerasi / turbo (kecuali tenggelam mengapung penuh)
    if (!mengapung && (v > 0.9 || turbo || info.gas > 0)) {
      timerAsap += langkah;
      const interval = turbo ? 0.032 : (v > 10 ? 0.068 : 0.11);
      if (timerAsap >= interval) {
        timerAsap = 0;
        indeksAcak = (indeksAcak + 1) % 7;
        const acak = (indeksAcak - 3) * 0.035;
        const wp = _titikDunia(kendaraan, tip.x, tip.y, tip.z);
        const buang = Math.min(2.6, 0.7 + v * 0.05);
        _munculkanPartikel(poolAsap, idxAsap, {
          x: wp.x + acak, y: wp.y, z: wp.z + acak,
          vx: -Math.sin(ry) * buang + acak * 1.4,
          vy: turbo ? 0.95 : 0.66,
          vz: -Math.cos(ry) * buang + acak * 1.4,
          skala: turbo ? 0.82 : 0.50,
          maksUsia: turbo ? 1.02 : 0.78,
          warna: turbo ? 0xcfdce6 : 0xe2e8f0,
          opacity: turbo ? 0.36 : 0.22
        });
        idxAsap = (idxAsap + 1) % maksAsap;
      }
    }

    // 2. Percikan boost / api turbo di belakang knalpot saat SPACE ditekan
    if (turbo && !mengapung) {
      timerTurbo += langkah;
      if (timerTurbo >= 0.028) {
        timerTurbo = 0;
        const wp = _titikDunia(kendaraan, tip.x, tip.y, tip.z);
        const warnaApi = (idxTurbo % 2 === 0) ? 0x38bdf8 : 0xfbbf24;
        _munculkanPartikel(poolTurbo, idxTurbo, {
          x: wp.x, y: wp.y, z: wp.z,
          vx: -Math.sin(ry) * 4.5, vy: 0.25, vz: -Math.cos(ry) * 4.5,
          skala: 0.44, maksUsia: 0.26, warna: warnaApi, opacity: 0.85
        });
        idxTurbo = (idxTurbo + 1) % maksTurbo;
      }
    }

    // 3. Cipratan air saat menerjang air & asap/debu ban saat pengereman keras / suspensi memantul
    if ((diAir && v > 1.5) || ((rem || selipTikung) && v > 2.2 && !mengapung)) {
      timerPercikan += langkah;
      if (timerPercikan >= (diAir ? 0.045 : 0.055)) {
        timerPercikan = 0;
        const sisiX = (idxPercikan % 2 === 0 ? -1 : 1) * (kd.jenis === 'mobil' ? 0.85 : 0.14);
        const wp = _titikDunia(kendaraan, sisiX, 0.08, kd.jenis === 'mobil' ? -1.32 : -0.68);
        _munculkanPartikel(poolPercikan, idxPercikan, {
          x: wp.x, y: wp.y, z: wp.z,
          vx: sisiX * 2.2 - Math.sin(ry) * 1.2,
          vy: diAir ? 2.4 : 0.85,
          vz: -Math.cos(ry) * 1.2,
          gravitasi: diAir ? 8.5 : 0.8,
          skala: diAir ? 0.65 : 0.72,
          maksUsia: diAir ? 0.48 : 0.42,
          warna: diAir ? 0xe0f2fe : 0xd1d5db,
          opacity: diAir ? 0.62 : 0.34
        });
        idxPercikan = (idxPercikan + 1) % maksPercikan;
      }
    }

    // 4. Jejak ban tipis saat dikendarai & jejak ban tegas gelap saat direm
    if (mengapung) return;
    const jejakJarak = v * langkah;
    if (jejakJarak > 0.005) {
      akumJarakJejak += jejakJarak;
      const langkahEmit = (rem || selipTikung) ? 0.25 : 0.42;
      if (akumJarakJejak >= langkahEmit) {
        const panjangSeg = Math.min(0.85, Math.max(0.32, akumJarakJejak * 1.15));
        akumJarakJejak = 0;
        const adalahRoda2 = kd.jenis === 'motor' || kd.jenis === 'skuter';
        const daftarTitik = Array.isArray(kd.titikRodaJejak)
          ? kd.titikRodaJejak
          : (adalahRoda2 ? [{ x: 0, z: -0.70, lebar: 0.15 }] : [{ x: -0.88, z: -1.32, lebar: 0.22 }, { x: 0.88, z: -1.32, lebar: 0.22 }]);
        const tebalRem = rem || selipTikung;
        for (let i = 0; i < daftarTitik.length; i++) {
          const tr = daftarTitik[i];
          if ((info.sudutWheelie || 0) > 0.06 && tr.z > 0) continue; // roda depan terangkat saat wheelie tidak meninggalkan jejak di aspal
          if (!tebalRem && i > 0 && adalahRoda2) continue;
          const wp = _titikDunia(kendaraan, tr.x, 0, tr.z);
          const yTanah = typeof info.pijakanDasar === 'function' ? info.pijakanDasar(wp.x, wp.z) : kendaraan.position.y;
          const yFinal = (yTanah !== null && yTanah !== undefined) ? yTanah : kendaraan.position.y;
          _munculkanJejak(wp.x, yFinal, wp.z, ry, tr.lebar * (tebalRem ? 1.18 : 0.85), panjangSeg, tebalRem);
        }
      }
    }
  }

  return {
    poolAsap,
    poolJejak,
    poolTurbo,
    poolPercikan,
    poolDebuSorot,
    poolApiBentur,
    poolRambut,
    sorotTanah,
    pendarTanahRem,
    picuBenturan,
    picuDebuJatuh,
    picuPotonganRambut,
    perbarui,
    bersihkan
  };
}

const buatPengelolaEfekKendaraan = buatSistemVFX;

