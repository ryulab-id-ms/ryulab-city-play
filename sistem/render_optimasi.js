// ============================================================================
// PENGELOLA OPTIMASI RENDER WEBGL & FPS ADAPTIF (sistem/render_optimasi.js)
// - Mengatur resolusi Shadow Map adaptif per preset LOD (Seimbang 1024px,
//   Tinggi/Ultra 2048px, Performa OFF) serta Shadow Map Frame-Cadence
//   (`shadowMap.autoUpdate = false` pada preset hemat agar tidak me-render
//   ulang seluruh shadow pass 60x/detik bila fokus tidak berpindah jauh).
// - Culling `castShadow` aktor yang berada di luar frustum bayangan (> 28m)
//   untuk mengurangi traversal & draw call pada shadow pass secara drastis.
// - Adaptive DPR Scaler otomatis menjaga FPS tetap tinggi (45-60 FPS) pada
//   perangkat laptop/GPU terintegrasi tanpa mengorbankan ketajaman visual.
// ============================================================================

const ATURAN_RENDER_OPTIMASI = {
  aktif: true,
  shadowMapPerPreset: {
    ultra: 2048,
    tinggi: 2048,
    seimbang: 1024,
    performa: 512
  },
  intervalFrameShadow: {
    ultra: 1,
    tinggi: 1,
    seimbang: 2,
    performa: 4
  },
  jarakBayanganAktorMaks: {
    ultra: 48,
    tinggi: 38,
    seimbang: 28,
    performa: 0
  },
  dprAdaptifAktif: true,
  dprMin: 0.78,
  dprMinHP: 0.65,
  ambangFpsTurunDpr: 34,
  ambangFpsNaikDpr: 52,
  intervalCekAktorDetik: 0.45
};

// Bekukan matriks dunia (`matrixAutoUpdate = false`) pada seluruh node statis bangunan, jalan,
// dinding, rak, & prop tak bergerak agar Three.js tidak mengalikan 40.000+ matriks 4x4 tiap frame!
function _apakahSubtreeDinamis(node) {
  if (!node) return true;
  if (node.isInstancedMesh || node.isSprite || node.isLight) return true;
  const ud = node.userData;
  if (!ud) return false;
  if (
    ud.sendi || ud.wajah || ud.kendaraan || ud.apiUnggun || ud.apiBanaspati ||
    ud.lampuLaluLintas || ud.palangSensor || ud.lift || ud.dapatDigeser ||
    ud.pintu || ud.daunKiri || ud.daunKanan || ud.adalahLangit || ud.tipeVfx ||
    ud.ikan || ud.perahu || ud.papanSelancar || ud.bendera || ud.efekPartikel ||
    ud.dinamis === true
  ) return true;
  return false;
}

function bekukanMatriksStatis(root) {
  if (!root) return 0;
  const setDinamis = new Set();
  if (typeof DAFTAR_PINTU !== 'undefined' && Array.isArray(DAFTAR_PINTU)) {
    for (let i = 0; i < DAFTAR_PINTU.length; i++) {
      const p = DAFTAR_PINTU[i];
      if (!p) continue;
      if (p.daunKiri) setDinamis.add(p.daunKiri);
      if (p.daunKanan) setDinamis.add(p.daunKanan);
      if (p.lampu) setDinamis.add(p.lampu);
    }
  }
  if (typeof DAFTAR_PALANG_SENSOR !== 'undefined' && Array.isArray(DAFTAR_PALANG_SENSOR)) {
    for (let i = 0; i < DAFTAR_PALANG_SENSOR.length; i++) {
      const pl = DAFTAR_PALANG_SENSOR[i];
      if (pl && pl.grup) setDinamis.add(pl.grup);
      if (pl && pl.palang) setDinamis.add(pl.palang);
    }
  }
  if (typeof DAFTAR_LIFT !== 'undefined' && Array.isArray(DAFTAR_LIFT)) {
    for (let i = 0; i < DAFTAR_LIFT.length; i++) {
      const lf = DAFTAR_LIFT[i];
      if (lf && lf.kabin) setDinamis.add(lf.kabin);
    }
  }
  let jumlahBeku = 0;
  const jalan = (node, diDalamDinamis) => {
    if (!node) return;
    const dinamis = diDalamDinamis || setDinamis.has(node) || _apakahSubtreeDinamis(node);
    if (Array.isArray(node.children)) {
      for (let i = 0; i < node.children.length; i++) {
        jalan(node.children[i], dinamis);
      }
    }
    if (!dinamis && node !== root && !node.isGroup && (node.isMesh || node.geometry)) {
      if (typeof node.updateMatrix === 'function') node.updateMatrix();
      node.matrixAutoUpdate = false;
      jumlahBeku++;
    }
  };
  jalan(root, false);
  return jumlahBeku;
}

function _aturCastShadowAktor(aktor, aktif) {
  if (!aktor) return;
  if (aktor.userData && aktor.userData._castShadowAktif === aktif) return;
  if (aktor.userData) aktor.userData._castShadowAktif = aktif;
  const setRec = (node) => {
    if (!node) return;
    if (node.isMesh || node.geometry) {
      const adalahOutline = node.material && node.material.side === 1; // THREE.BackSide = 1
      node.castShadow = !adalahOutline && aktif;
    }
    if (Array.isArray(node.children)) {
      for (let i = 0; i < node.children.length; i++) setRec(node.children[i]);
    }
  };
  setRec(aktor);
}

function buatPengelolaOptimasiRender(renderer, sistemLighting, opsiInit = {}) {
  const adalahHP = Boolean(opsiInit.adalahHP);
  const dprLantai = adalahHP ? ATURAN_RENDER_OPTIMASI.dprMinHP : ATURAN_RENDER_OPTIMASI.dprMin;
  let presetKini = (typeof ATURAN_LOD !== 'undefined' && ATURAN_LOD.presetAktif) || (adalahHP ? 'performa' : 'seimbang');
  let shadowSizeAktif = 1024;
  let shadowCadence = 2;
  let frameKe = 0;
  let shadowKotor = true;
  let shadowPassDilewati = 0;
  let shadowPassTotal = 0;
  let lastFx = NaN;
  let lastFz = NaN;
  let dprSkalaAdaptif = 1.0;
  let dprAktif = 1.0;
  let durasiFpsRendah = 0;
  let durasiFpsTinggi = 0;
  let akumCekAktor = 99;
  let aktorBayanganAktif = 0;
  let nodeStatisBeku = 0;

  function _hitungDprTarget() {
    const devDpr = (typeof window !== 'undefined' && window.devicePixelRatio) ? window.devicePixelRatio : 1;
    const pr = typeof ambilPresetLOD === 'function' ? ambilPresetLOD(presetKini) : { maxDpr: 1.25 };
    const lodAktif = typeof ATURAN_LOD === 'undefined' ? true : !!ATURAN_LOD.aktif;
    const batas = lodAktif ? (pr.maxDpr || 1.25) : 2.0;
    const faktor = (ATURAN_RENDER_OPTIMASI.dprAdaptifAktif && (typeof ATURAN_LOD === 'undefined' || ATURAN_LOD.autoFps))
      ? dprSkalaAdaptif
      : 1.0;
    return Math.max(dprLantai, Math.min(devDpr, batas) * faktor);
  }

  function _terapkanDpr() {
    const baru = Number(_hitungDprTarget().toFixed(2));
    if (Math.abs(baru - dprAktif) >= 0.04 || dprAktif <= 0) {
      dprAktif = baru;
      if (renderer && typeof renderer.setPixelRatio === 'function') {
        renderer.setPixelRatio(dprAktif);
      }
    }
  }

  function terapkanPreset(presetId = null, paksa = false) {
    const target = presetId || ((typeof ATURAN_LOD !== 'undefined' && ATURAN_LOD.presetAktif) || 'seimbang');
    if (!paksa && target === presetKini && dprAktif > 0) return ambilStatistik();
    presetKini = target;
    dprSkalaAdaptif = 1.0;
    _terapkanDpr();

    const ukuranBaru = ATURAN_RENDER_OPTIMASI.shadowMapPerPreset[presetKini] || 1024;
    shadowCadence = ATURAN_RENDER_OPTIMASI.intervalFrameShadow[presetKini] || 2;
    const bayanganOn = typeof ATURAN_LOD === 'undefined' ? true : !!ATURAN_LOD.bayanganAktif;

    if (renderer && renderer.shadowMap) {
      renderer.shadowMap.enabled = bayanganOn;
      renderer.shadowMap.autoUpdate = shadowCadence <= 1;
      renderer.shadowMap.needsUpdate = bayanganOn;
    }

    const matahari = sistemLighting && sistemLighting.matahari;
    if (matahari && matahari.shadow && matahari.shadow.mapSize) {
      if (ukuranBaru !== shadowSizeAktif || paksa) {
        shadowSizeAktif = ukuranBaru;
        if (typeof matahari.shadow.mapSize.set === 'function') {
          matahari.shadow.mapSize.set(ukuranBaru, ukuranBaru);
        }
        if (matahari.shadow.map && typeof matahari.shadow.map.dispose === 'function') {
          matahari.shadow.map.dispose();
          matahari.shadow.map = null;
        }
      }
    }
    shadowKotor = true;
    akumCekAktor = 99;
    return ambilStatistik();
  }

  function tandaiBayanganKotor() {
    shadowKotor = true;
  }

  function sebelumRender(opsi = {}) {
    if (!ATURAN_RENDER_OPTIMASI.aktif) return;
    frameKe = (frameKe + 1) | 0;
    const dt = Number.isFinite(opsi.dt) && opsi.dt > 0 ? opsi.dt : 0.016;
    const fokus = opsi.fokus || null;
    const bayanganOn = typeof ATURAN_LOD === 'undefined' ? true : !!ATURAN_LOD.bayanganAktif;

    // 1. Adaptive DPR Scaler berdasarkan rata-rata FPS real-time
    if (ATURAN_RENDER_OPTIMASI.dprAdaptifAktif && typeof ATURAN_LOD !== 'undefined' && ATURAN_LOD.autoFps && ATURAN_LOD.aktif) {
      const fps = ATURAN_LOD.fpsRata || 60;
      if (fps < ATURAN_RENDER_OPTIMASI.ambangFpsTurunDpr) {
        durasiFpsRendah += dt;
        durasiFpsTinggi = 0;
        if (durasiFpsRendah >= 2.2 && dprSkalaAdaptif > dprLantai) {
          dprSkalaAdaptif = Math.max(dprLantai, Number((dprSkalaAdaptif - 0.08).toFixed(2)));
          durasiFpsRendah = 0;
          _terapkanDpr();
        }
      } else if (fps > ATURAN_RENDER_OPTIMASI.ambangFpsNaikDpr && dprSkalaAdaptif < 1.0) {
        durasiFpsTinggi += dt;
        durasiFpsRendah = 0;
        if (durasiFpsTinggi >= 5.0) {
          dprSkalaAdaptif = Math.min(1.0, Number((dprSkalaAdaptif + 0.05).toFixed(2)));
          durasiFpsTinggi = 0;
          _terapkanDpr();
        }
      } else {
        durasiFpsRendah = Math.max(0, durasiFpsRendah - dt * 0.4);
      }
    }

    // 2. Shadow Map Frame-Cadence: hindari re-render shadow map setiap frame pada preset Seimbang/Performa
    if (renderer && renderer.shadowMap && bayanganOn && shadowCadence > 1) {
      const fx = fokus && Number.isFinite(fokus.x) ? fokus.x : 0;
      const fz = fokus && Number.isFinite(fokus.z) ? fokus.z : 0;
      const gerakSq = Number.isFinite(lastFx) ? ((fx - lastFx) * (fx - lastFx) + (fz - lastFz) * (fz - lastFz)) : Infinity;
      const perluUpdate = shadowKotor || gerakSq > 0.16 || (frameKe % shadowCadence === 0);
      if (perluUpdate) {
        renderer.shadowMap.needsUpdate = true;
        shadowKotor = false;
        lastFx = fx;
        lastFz = fz;
        shadowPassTotal++;
      } else {
        shadowPassDilewati++;
      }
    } else if (bayanganOn) {
      shadowPassTotal++;
    }

    // 3. Distance-based Shadow Culling untuk ratusan aktor NPC (matikan castShadow di luar frustum bayangan)
    if (opsi.diPeta && Array.isArray(opsi.aktor) && fokus) {
      akumCekAktor += dt;
      if (akumCekAktor >= ATURAN_RENDER_OPTIMASI.intervalCekAktorDetik) {
        akumCekAktor = 0;
        const jarakMaks = bayanganOn ? (ATURAN_RENDER_OPTIMASI.jarakBayanganAktorMaks[presetKini] ?? 28) : 0;
        const jSq = jarakMaks * jarakMaks;
        const fx = fokus.x || 0, fz = fokus.z || 0;
        let aktifCnt = 0;
        for (let i = 0; i < opsi.aktor.length; i++) {
          const ak = opsi.aktor[i];
          if (!ak || !ak.position) continue;
          if (!bayanganOn || !ak.visible) {
            _aturCastShadowAktor(ak, false);
            continue;
          }
          const ind = ak.parent && ak.parent.position ? ak.parent.position : null;
          const ax = (ind && Number.isFinite(ind.x) ? ind.x : 0) + (Number.isFinite(ak.position.x) ? ak.position.x : 0);
          const az = (ind && Number.isFinite(ind.z) ? ind.z : 0) + (Number.isFinite(ak.position.z) ? ak.position.z : 0);
          const dekat = ((ax - fx) * (ax - fx) + (az - fz) * (az - fz)) <= jSq;
          _aturCastShadowAktor(ak, dekat);
          if (dekat) aktifCnt++;
        }
        aktorBayanganAktif = aktifCnt;
      }
    }
  }

  function bekukanAdegan(root) {
    nodeStatisBeku = bekukanMatriksStatis(root);
    return nodeStatisBeku;
  }

  function ambilStatistik() {
    const infoGrid = typeof ambilStatistikGridKolisi === 'function' ? ambilStatistikGridKolisi() : null;
    return {
      preset: presetKini,
      adalahHP,
      shadowSize: shadowSizeAktif,
      shadowCadence,
      dprAktif,
      dprSkalaAdaptif,
      shadowPassTotal,
      shadowPassDilewati,
      aktorBayanganAktif,
      nodeStatisBeku,
      gridKolisiSel: infoGrid ? infoGrid.jumlahSel : 0,
      gridKolisiStatis: infoGrid ? infoGrid.jumlahStatis : 0,
      gridKolisiDinamis: infoGrid ? infoGrid.jumlahDinamis : 0
    };
  }

  terapkanPreset(presetKini, true);

  return {
    terapkanPreset,
    tandaiBayanganKotor,
    bekukanAdegan,
    sebelumRender,
    ambilStatistik
  };
}

