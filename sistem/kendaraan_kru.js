// ============================================================================
// MESIN NAIK-TURUN PINTU KABIN & MENGEMUDI KRU KENDARAAN (sistem/kendaraan_kru.js)
// - Dipakai bersama oleh unit Damkar (`mobilPemadam` di sistem/kebakaran.js)
//   dan unit Konstruksi (`mobilMolen` di sistem/tukang_bangunan.js).
// - Menjamin seluruh kru:
//   1. Berjalan menuju pintu kabin kanan/kiri, membuka pintu berengsel asli,
//      memainkan animasi `masuk_mobil` secara realistis, duduk terlihat di
//      kursi kabin (skala supir), lalu menutup pintu sebelum melaju.
//   2. Mengemudi mengikuti jaringan jalan raya & jembatan (`cariRuteJalan`)
//      dengan roda berputar + stir berbelok + drum molen berputar (jika ada),
//      serta selalu menyinkronkan posisi seluruh kru di dalam kabin tiap frame
//      sehingga tidak ada kru yang tertinggal atau berlari menyeberangi sungai!
//   3. Saat tiba di lokasi / pulang ke markas, membuka pintu kabin, memainkan
//      animasi `keluar_mobil` realistis, turun menapak tanah di sisi pintu
//      (skala penuh pulih), lalu menutup pintu kabin kembali.
// ============================================================================

function _sudutKru(dari, ke) {
  let d = ke - dari;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function _posLokalTrukKru(truk, lx, ly, lz) {
  if (!truk || !truk.position) return { x: lx, y: ly, z: lz };
  const ry = (truk.rotation && truk.rotation.y) || 0;
  const c = Math.cos(ry), s = Math.sin(ry);
  return {
    x: truk.position.x + lx * c + lz * s,
    y: (truk.position.y || 0) + ly,
    z: truk.position.z - lx * s + lz * c
  };
}

function _tinggiTanahKru(x, z) {
  const yFn = typeof tinggiPermukaanPeta === 'function' ? tinggiPermukaanPeta : (() => 0.14);
  const v = yFn(x, z);
  return Math.max(0.12, Number.isFinite(v) ? v : 0.14);
}

function _ambilSkalaAsliKru(ak) {
  if (!ak) return 0.72;
  ak.userData = ak.userData || {};
  if (typeof ak.userData._skalaAsliKru === 'number' && ak.userData._skalaAsliKru > 0.2) {
    return ak.userData._skalaAsliKru;
  }
  const s = (ak.scale && Number.isFinite(ak.scale.y) && ak.scale.y > 0.2) ? ak.scale.y : 0.72;
  ak.userData._skalaAsliKru = s;
  return s;
}

function _slotKursiKru(truk, idx) {
  const kd = (truk && truk.userData && truk.userData.kendaraan) || {};
  if (idx === 0) {
    return {
      sisi: 'kanan',
      kursi: kd.kursiSupir || { x: -0.52, y: 1.02, z: 2.30 },
      terlihat: true
    };
  }
  const pen = Array.isArray(kd.kursiPenumpang) ? kd.kursiPenumpang : [];
  if (idx - 1 < pen.length) {
    return {
      sisi: 'kiri',
      kursi: pen[idx - 1],
      terlihat: true
    };
  }
  // Penumpang tambahan duduk di belakang kabin penumpang (tetap ikut posisi truk tiap frame!)
  const fallback = pen[0] || { x: 0.52, y: 1.02, z: 2.30 };
  return {
    sisi: 'kiri',
    kursi: { x: fallback.x, y: fallback.y, z: fallback.z - 0.55 },
    terlihat: false
  };
}

function buatJalurJalanTruk(posAwal, posTujuan) {
  const ax = Number(posAwal && posAwal.x) || 0;
  const az = Number(posAwal && posAwal.z) || 0;
  const tx = Number(posTujuan && posTujuan.x) || 0;
  const tz = Number(posTujuan && posTujuan.z) || 0;
  const hasil = [];
  const tambah = (x, z) => {
    if (!Number.isFinite(x) || !Number.isFinite(z)) return;
    const prev = hasil[hasil.length - 1];
    if (prev && Math.hypot(prev.x - x, prev.z - z) < 1.2) return;
    hasil.push({ x, z });
  };
  if (typeof cariRuteJalan === 'function') {
    try {
      const r = cariRuteJalan({ x: ax, z: az }, { x: tx, z: tz });
      if (r && Array.isArray(r.titik) && r.titik.length > 0) {
        for (let i = 0; i < r.titik.length; i++) {
          tambah(r.titik[i].x, r.titik[i].z);
        }
      }
    } catch (_) {}
  }
  tambah(tx, tz);
  return hasil;
}

function gerakTrukIkutiJalur(truk, jalur, stateJalur, kecepatan, dt, rotAkhir = null, opsi = {}) {
  if (!truk || !truk.position) return true;
  if (!Array.isArray(jalur) || !jalur.length) return true;
  if (!stateJalur) stateJalur = { idx: 0 };
  const idx = Math.min(stateJalur.idx || 0, jalur.length - 1);
  const wp = jalur[idx];
  const akhir = idx >= jalur.length - 1;
  const dx = wp.x - truk.position.x;
  const dz = wp.z - truk.position.z;
  const dist = Math.hypot(dx, dz);
  const tol = akhir ? 0.55 : 2.2;

  if (dist <= tol) {
    if (!akhir) {
      stateJalur.idx = idx + 1;
      return false;
    }
    truk.position.x = wp.x;
    truk.position.z = wp.z;
    truk.position.y = _tinggiTanahKru(wp.x, wp.z);
    if (typeof rotAkhir === 'number' && truk.rotation) {
      const dr = _sudutKru(truk.rotation.y, rotAkhir);
      if (Math.abs(dr) > 0.04) {
        truk.rotation.y += dr * Math.min(1, dt * 7.5);
      } else {
        truk.rotation.y = rotAkhir;
      }
    }
    if (typeof putarRodaMobil === 'function' && truk.userData && truk.userData.kendaraan) {
      putarRodaMobil(truk, 0, 0, { kecepatan: 0, aktif: true, lampuAktif: false, sedangCor: !!opsi.sedangCor });
    }
    if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(truk);
    return true;
  }

  const step = Math.min(dist, kecepatan * dt);
  const rotTarget = Math.atan2(dx, dz);
  let sudutStir = 0;
  if (truk.rotation) {
    const dr = _sudutKru(truk.rotation.y, rotTarget);
    sudutStir = Math.max(-0.48, Math.min(0.48, dr * 1.4));
    truk.rotation.y += dr * Math.min(1, dt * 6.8);
  }
  truk.position.x += (dx / dist) * step;
  truk.position.z += (dz / dist) * step;
  truk.position.y = _tinggiTanahKru(truk.position.x, truk.position.z);

  if (typeof putarRodaMobil === 'function' && truk.userData && truk.userData.kendaraan) {
    putarRodaMobil(truk, step, sudutStir, {
      kecepatan,
      aktif: true,
      lampuAktif: !!opsi.lampuAktif,
      sedangCor: !!opsi.sedangCor
    });
  } else {
    const dk = truk.userData && truk.userData.damkar;
    if (dk && Array.isArray(dk.roda)) {
      for (const r of dk.roda) if (r && r.rotation) r.rotation.x += step * 1.9;
    }
  }
  if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(truk);
  return false;
}

// Sinkronkan seluruh kru agar TERLIHAT duduk di dalam kabin & selalu mengikuti posisi truk tiap frame!
function _setPosKru(obj, x, y, z) {
  if (!obj || !obj.position) return;
  if (typeof obj.position.set === 'function') obj.position.set(x, y, z);
  obj.position.x = x;
  obj.position.y = y;
  obj.position.z = z;
}

function sinkronKruDiDalamTruk(truk, daftarKru, waktu = 0, dt = 0.016) {
  if (!truk || !truk.position || !Array.isArray(daftarKru)) return;
  const kd = (truk.userData && truk.userData.kendaraan) || {};
  const skalaSupir = kd.skalaSupir || 0.56;
  const ry = (truk.rotation && truk.rotation.y) || 0;
  for (let i = 0; i < daftarKru.length; i++) {
    const ak = daftarKru[i];
    if (!ak || !ak.position) continue;
    _ambilSkalaAsliKru(ak);
    const slot = _slotKursiKru(truk, i);
    const wp = _posLokalTrukKru(truk, slot.kursi.x, slot.kursi.y, slot.kursi.z);
    ak.visible = slot.terlihat;
    _setPosKru(ak, wp.x, wp.y, wp.z);
    if (ak.rotation) {
      ak.rotation.x = 0;
      ak.rotation.z = 0;
      ak.rotation.y = ry;
    }
    if (ak.scale && typeof ak.scale.setScalar === 'function') {
      ak.scale.setScalar(Math.min(_ambilSkalaAsliKru(ak), skalaSupir));
    }
    if (slot.terlihat && typeof animasikan === 'function') {
      animasikan(ak, 'duduk', waktu + i * 0.2, dt);
    }
  }
}

function mulaiTransisiNaikTruk(truk, daftarKru) {
  const kruValid = Array.isArray(daftarKru) ? daftarKru.filter(ak => ak && ak.position) : [];
  for (const ak of kruValid) _ambilSkalaAsliKru(ak);
  return {
    tahap: 'jalan_ke_pintu', // 'jalan_ke_pintu' -> 'buka_masuk' -> 'selesai'
    progres: 0,
    durasi: 1.05,
    awalPos: []
  };
}

function perbaruiTransisiNaikTruk(truk, daftarKru, st, dt, waktu = 0) {
  const kru = Array.isArray(daftarKru) ? daftarKru.filter(ak => ak && ak.position) : [];
  if (!truk || !truk.position || !kru.length) return true;
  if (!st) return true;
  const kd = (truk.userData && truk.userData.kendaraan) || {};
  const offsetAmbang = kd.offsetAmbang || 1.72;
  const ambangZ = typeof kd.ambangZ === 'number' ? kd.ambangZ : 2.30;
  const skalaSupir = kd.skalaSupir || 0.56;
  const ry = (truk.rotation && truk.rotation.y) || 0;

  if (st.tahap === 'jalan_ke_pintu') {
    let semuaSampai = true;
    for (let i = 0; i < kru.length; i++) {
      const ak = kru[i];
      ak.visible = true;
      const skAsli = _ambilSkalaAsliKru(ak);
      if (ak.scale && typeof ak.scale.setScalar === 'function') ak.scale.setScalar(skAsli);
      const slot = _slotKursiKru(truk, i);
      const ambX = slot.sisi === 'kiri' ? offsetAmbang : -offsetAmbang;
      const ambZ = ambangZ - (i >= 2 ? 0.55 : 0);
      const wpAmb = _posLokalTrukKru(truk, ambX, 0, ambZ);
      const dx = wpAmb.x - ak.position.x;
      const dz = wpAmb.z - ak.position.z;
      const d = Math.hypot(dx, dz);
      if (d > 0.38) {
        semuaSampai = false;
        const maju = Math.min(d, 5.4 * dt);
        ak.position.x += (dx / d) * maju;
        ak.position.z += (dz / d) * maju;
        ak.position.y = _tinggiTanahKru(ak.position.x, ak.position.z);
        if (ak.rotation) ak.rotation.y += _sudutKru(ak.rotation.y, Math.atan2(dx, dz)) * Math.min(1, dt * 11);
        if (typeof animasikan === 'function') animasikan(ak, 'lari', waktu * 1.15 + i * 0.4, dt);
      } else {
        _setPosKru(ak, wpAmb.x, _tinggiTanahKru(wpAmb.x, wpAmb.z), wpAmb.z);
        const rotPintu = ry + (slot.sisi === 'kiri' ? -Math.PI * 0.5 : Math.PI * 0.5);
        if (ak.rotation) ak.rotation.y = rotPintu;
        if (typeof animasikan === 'function') animasikan(ak, 'diam', waktu + i * 0.2, dt);
      }
    }
    if (semuaSampai) {
      st.tahap = 'buka_masuk';
      st.progres = 0;
      st.awalPos = kru.map(ak => ({ x: ak.position.x, y: ak.position.y, z: ak.position.z }));
    }
    return false;
  }

  // Tahap 'buka_masuk': buka pintu kabin kanan & kiri -> animasi `masuk_mobil` -> duduk di kabin -> tutup pintu!
  st.progres = Math.min(1, (st.progres || 0) + dt / (st.durasi || 1.05));
  const p = st.progres;
  if (kd.pintu) {
    const tPintu = p < 0.76 ? 1 : 0;
    if (kd.pintu.kanan) kd.pintu.kanan.target = tPintu;
    if (kd.pintu.kiri) kd.pintu.kiri.target = kru.length > 1 ? tPintu : 0;
    if (typeof perbaruiPintuMobil === 'function') perbaruiPintuMobil(truk, dt, 5.4);
  }
  for (let i = 0; i < kru.length; i++) {
    const ak = kru[i];
    const slot = _slotKursiKru(truk, i);
    const skAsli = _ambilSkalaAsliKru(ak);
    const skTarget = Math.min(skAsli, skalaSupir);
    const aw = st.awalPos[i] || { x: ak.position.x, y: ak.position.y, z: ak.position.z };
    const wpKursi = _posLokalTrukKru(truk, slot.kursi.x, slot.kursi.y, slot.kursi.z);
    if (p < 0.26) {
      ak.visible = true;
      if (typeof animasikan === 'function') animasikan(ak, 'masuk_mobil', p);
    } else if (p < 0.78) {
      const f = (p - 0.26) / 0.52;
      const sm = f * f * (3 - 2 * f);
      ak.visible = true;
      _setPosKru(
        ak,
        aw.x + (wpKursi.x - aw.x) * sm,
        aw.y + (wpKursi.y - aw.y) * sm + Math.sin(f * Math.PI) * 0.10,
        aw.z + (wpKursi.z - aw.z) * sm
      );
      if (ak.scale && typeof ak.scale.setScalar === 'function') ak.scale.setScalar(skAsli + (skTarget - skAsli) * sm);
      const rotPintu = ry + (slot.sisi === 'kiri' ? -Math.PI * 0.5 : Math.PI * 0.5);
      if (ak.rotation) ak.rotation.y = rotPintu + _sudutKru(rotPintu, ry) * sm;
      if (typeof animasikan === 'function') animasikan(ak, 'masuk_mobil', p);
    } else {
      ak.visible = slot.terlihat;
      _setPosKru(ak, wpKursi.x, wpKursi.y, wpKursi.z);
      if (ak.scale && typeof ak.scale.setScalar === 'function') ak.scale.setScalar(skTarget);
      if (ak.rotation) ak.rotation.y = ry;
      if (slot.terlihat && typeof animasikan === 'function') animasikan(ak, 'duduk', waktu, dt);
    }
  }
  if (p >= 1) {
    if (typeof aturPintuMobil === 'function') aturPintuMobil(truk, 'semua', 0);
    sinkronKruDiDalamTruk(truk, kru, waktu, dt);
    st.tahap = 'selesai';
    return true;
  }
  return false;
}

function mulaiTransisiTurunTruk(truk, daftarKru) {
  const kruValid = Array.isArray(daftarKru) ? daftarKru.filter(ak => ak && ak.position) : [];
  for (const ak of kruValid) _ambilSkalaAsliKru(ak);
  return {
    tahap: 'buka_keluar',
    progres: 0,
    durasi: 1.00
  };
}

function perbaruiTransisiTurunTruk(truk, daftarKru, st, dt, waktu = 0) {
  const kru = Array.isArray(daftarKru) ? daftarKru.filter(ak => ak && ak.position) : [];
  if (!truk || !truk.position || !kru.length) return true;
  if (!st) return true;
  const kd = (truk.userData && truk.userData.kendaraan) || {};
  const offsetAmbang = kd.offsetAmbang || 1.72;
  const ambangZ = typeof kd.ambangZ === 'number' ? kd.ambangZ : 2.30;
  const skalaSupir = kd.skalaSupir || 0.56;
  const ry = (truk.rotation && truk.rotation.y) || 0;

  st.progres = Math.min(1, (st.progres || 0) + dt / (st.durasi || 1.00));
  const p = st.progres;

  if (kd.pintu) {
    const tPintu = p < 0.74 ? 1 : 0;
    if (kd.pintu.kanan) kd.pintu.kanan.target = tPintu;
    if (kd.pintu.kiri) kd.pintu.kiri.target = kru.length > 1 ? tPintu : 0;
    if (typeof perbaruiPintuMobil === 'function') perbaruiPintuMobil(truk, dt, 5.4);
  }

  for (let i = 0; i < kru.length; i++) {
    const ak = kru[i];
    const slot = _slotKursiKru(truk, i);
    const skAsli = _ambilSkalaAsliKru(ak);
    const skSup = Math.min(skAsli, skalaSupir);
    const wpKursi = _posLokalTrukKru(truk, slot.kursi.x, slot.kursi.y, slot.kursi.z);
    const ambX = slot.sisi === 'kiri' ? offsetAmbang : -offsetAmbang;
    const ambZ = ambangZ - (i >= 2 ? 0.70 : 0);
    const wpTurun = _posLokalTrukKru(truk, ambX, 0, ambZ);
    wpTurun.y = _tinggiTanahKru(wpTurun.x, wpTurun.z);

    if (p < 0.24) {
      ak.visible = slot.terlihat;
      _setPosKru(ak, wpKursi.x, wpKursi.y, wpKursi.z);
      if (ak.scale && typeof ak.scale.setScalar === 'function') ak.scale.setScalar(skSup);
      if (typeof animasikan === 'function') animasikan(ak, 'keluar_mobil', p);
    } else if (p < 0.74) {
      const f = (p - 0.24) / 0.50;
      const sm = f * f * (3 - 2 * f);
      ak.visible = true;
      _setPosKru(
        ak,
        wpKursi.x + (wpTurun.x - wpKursi.x) * sm,
        wpKursi.y + (wpTurun.y - wpKursi.y) * sm + Math.sin(f * Math.PI) * 0.08,
        wpKursi.z + (wpTurun.z - wpKursi.z) * sm
      );
      if (ak.scale && typeof ak.scale.setScalar === 'function') ak.scale.setScalar(skSup + (skAsli - skSup) * sm);
      const rotKeluar = ry + (slot.sisi === 'kiri' ? Math.PI * 0.45 : -Math.PI * 0.45);
      if (ak.rotation) ak.rotation.y = ry + _sudutKru(ry, rotKeluar) * sm;
      if (typeof animasikan === 'function') animasikan(ak, 'keluar_mobil', p);
    } else {
      ak.visible = true;
      _setPosKru(ak, wpTurun.x, wpTurun.y, wpTurun.z);
      if (ak.scale && typeof ak.scale.setScalar === 'function') ak.scale.setScalar(skAsli);
      if (ak.rotation) {
        ak.rotation.x = 0;
        ak.rotation.z = 0;
        ak.rotation.y = ry;
      }
      if (typeof animasikan === 'function') animasikan(ak, 'keluar_mobil', p);
    }
  }

  if (p >= 1) {
    if (typeof aturPintuMobil === 'function') aturPintuMobil(truk, 'semua', 0);
    st.tahap = 'selesai';
    return true;
  }
  return false;
}

