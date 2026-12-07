// ============================================================================
// SISTEM DUDUK & TEMPAT DUDUK (animasi/duduk.js)
// Mengelola pose duduk santai dengan kaki terlentang ('duduk_santai'),
// duduk di bangku Pos Ronda ('duduk_pos'), serta animasi transisi mekanika
// gerak manusia alami diam -> duduk -> berdiri -> diam (pemicu tombol Z).
// ============================================================================

const DAFTAR_TEMPAT_DUDUK = [];

function bersihkanTempatDuduk() {
  DAFTAR_TEMPAT_DUDUK.length = 0;
}

function tambahTempatDuduk(opsi = {}) {
  const x = opsi.x || 0;
  const y = opsi.y || 0;
  const yDasar = opsi.yDasar !== undefined ? opsi.yDasar : y;
  const z = opsi.z || 0;
  const rotY = opsi.rotY || 0;
  const kursi = Array.isArray(opsi.kursi) && opsi.kursi.length
    ? opsi.kursi.map((k, idx) => ({
        indeks: idx,
        x: k.x !== undefined ? k.x : x,
        y: k.y !== undefined ? k.y : y,
        z: k.z !== undefined ? k.z : z,
        rotY: k.rotY !== undefined ? k.rotY : rotY,
        asal: k.asal || opsi.asal || null,
        penghuni: k.penghuni || null
      }))
    : [{ indeks: 0, x, y, z, rotY, asal: opsi.asal || null, penghuni: null }];
  const entri = {
    id: opsi.id || `kursi_${DAFTAR_TEMPAT_DUDUK.length + 1}`,
    nama: opsi.nama || 'Tempat Duduk',
    pose: opsi.pose || 'duduk_pos',
    khususSupir: !!opsi.khususSupir,
    x,
    y,
    yDasar,
    z,
    rotY,
    radius: opsi.radius || 3.6,
    kursi
  };
  DAFTAR_TEMPAT_DUDUK.push(entri);
  return entri;
}

function ambilInfoTempatDuduk(idTempat, indeksSlot = 0) {
  if (!idTempat) return null;
  const tempat = DAFTAR_TEMPAT_DUDUK.find(t => t.id === idTempat);
  if (!tempat || !tempat.kursi.length) return null;
  const slot = tempat.kursi[Math.max(0, Math.min(tempat.kursi.length - 1, indeksSlot || 0))];
  return { tempat, slot };
}

function aturPenghuniTempatDuduk(idTempat, penghuni, indeksSlot = 0) {
  const info = ambilInfoTempatDuduk(idTempat, indeksSlot);
  if (!info || !info.slot) return false;
  info.slot.penghuni = penghuni || null;
  return true;
}

function apakahSlotKursiPenuh(slot, opsi = {}) {
  if (!slot) return false;
  const abaikan = opsi.abaikan || opsi.karakter || null;
  if (slot.penghuni && slot.penghuni !== abaikan && slot.penghuni.visible !== false) {
    const pp = slot.penghuni.position;
    if (pp && typeof pp.x === 'number' && Number.isFinite(pp.x)) {
      if (Math.hypot(pp.x - slot.x, (pp.z || 0) - slot.z) <= 3.8 && Math.abs((pp.y || 0) - slot.y) <= 2.2) {
        return true;
      }
      slot.penghuni = null;
    } else if (!pp) {
      return true;
    } else {
      slot.penghuni = null;
    }
  }
  const daftarAktor = Array.isArray(opsi.aktor)
    ? opsi.aktor
    : (typeof AKTOR_BANGUNAN !== 'undefined' ? AKTOR_BANGUNAN : null);
  if (Array.isArray(daftarAktor)) {
    for (let i = 0; i < daftarAktor.length; i++) {
      const a = daftarAktor[i];
      if (!a || a === abaikan || a.visible === false || !a.position || typeof a.position.x !== 'number') continue;
      if (Math.hypot(a.position.x - slot.x, (a.position.z || 0) - slot.z) <= 0.45 &&
          Math.abs((a.position.y || 0) - slot.y) <= 0.45) {
        return true;
      }
    }
  }
  return false;
}

function cariTempatDudukTerdekat(pos, opsi = {}) {
  if (!pos || !DAFTAR_TEMPAT_DUDUK.length) return null;
  let terbaik = null;
  let jarakMin = Infinity;
  for (let i = 0; i < DAFTAR_TEMPAT_DUDUK.length; i++) {
    const t = DAFTAR_TEMPAT_DUDUK[i];
    const d = Math.hypot((pos.x || 0) - t.x, (pos.z || 0) - t.z);
    if (d > t.radius || Math.abs((pos.y || 0) - t.yDasar) > 1.8) continue;
    let slotTerbaik = null;
    let indeksTerbaik = -1;
    let distSlot = Infinity;
    for (let s = 0; s < t.kursi.length; s++) {
      const k = t.kursi[s];
      if (apakahSlotKursiPenuh(k, opsi)) continue;
      const dk = Math.hypot((pos.x || 0) - k.x, (pos.z || 0) - k.z);
      if (dk < distSlot) {
        distSlot = dk;
        slotTerbaik = k;
        indeksTerbaik = s;
      }
    }
    if (slotTerbaik && d < jarakMin) {
      jarakMin = d;
      terbaik = { tempat: t, slot: slotTerbaik, indeksSlot: indeksTerbaik, jarak: d };
    }
  }
  return terbaik;
}

function cariKursiPenuhTerdekat(pos, opsi = {}) {
  if (!pos || !DAFTAR_TEMPAT_DUDUK.length) return null;
  let terdekat = null;
  let jMin = Infinity;
  for (let i = 0; i < DAFTAR_TEMPAT_DUDUK.length; i++) {
    const t = DAFTAR_TEMPAT_DUDUK[i];
    const d = Math.hypot((pos.x || 0) - t.x, (pos.z || 0) - t.z);
    if (d > t.radius || Math.abs((pos.y || 0) - t.yDasar) > 1.8) continue;
    const adaKosong = t.kursi.some(k => !apakahSlotKursiPenuh(k, opsi));
    if (!adaKosong && d < jMin) {
      jMin = d;
      terdekat = { tempat: t, jarak: d };
    }
  }
  return terdekat;
}

function _halus(u) {
  const c = Math.max(0, Math.min(1, u));
  return c * c * (3 - 2 * c);
}

// 1. Duduk santai di rumput atau jalan dengan kedua kaki terlentang lurus ke depan
tambahAnimasi('duduk_santai', (s, t = 0) => {
  const napas = Math.sin(t * 1.9);
  s.pinggul.position.y = 0.20 + napas * 0.004;
  s.pinggul.rotation.set(0, 0, 0);
  s.badan.rotation.set(-0.14 + napas * 0.014, 0, 0);
  s.kepala.rotation.set(0.10 - napas * 0.01, Math.sin(t * 0.55) * 0.16, 0);

  for (const [k, sisi] of [[s.kakiKiri, 1], [s.kakiKanan, -1]]) {
    k.paha.rotation.set(-1.48, sisi * 0.05, sisi * 0.09);
    k.lutut.rotation.set(0.04, 0, 0);
  }
  for (const [l, sisi] of [[s.lenganKiri, 1], [s.lenganKanan, -1]]) {
    l.bahu.rotation.set(0.28 + napas * 0.015, 0, sisi * 0.24);
    l.siku.rotation.set(-0.22, 0, -sisi * 0.06);
  }
});

// Transisi alami manusia: Berdiri -> menekuk lutut -> menumpu tangan -> duduk kaki terlentang
tambahAnimasi('duduk_santai_masuk', (s, t = 0) => {
  const p = Math.max(0, Math.min(1, t));
  if (p < 0.38) {
    const f = _halus(p / 0.38);
    s.pinggul.position.y = 1.0 - f * 0.44;
    s.badan.rotation.set(f * 0.34, 0, 0);
    s.kepala.rotation.set(-f * 0.20, 0, 0);
    for (const [k, sisi] of [[s.kakiKiri, 1], [s.kakiKanan, -1]]) {
      k.paha.rotation.set(-f * 1.05, sisi * f * 0.02, sisi * f * 0.05);
      k.lutut.rotation.set(f * 1.54, 0, 0);
    }
    for (const [l, sisi] of [[s.lenganKiri, 1], [s.lenganKanan, -1]]) {
      l.bahu.rotation.set(f * 0.34, 0, sisi * (0.04 + f * 0.18));
      l.siku.rotation.set(-f * 0.32, 0, 0);
    }
  } else if (p < 0.72) {
    const f = _halus((p - 0.38) / 0.34);
    s.pinggul.position.y = 0.56 - f * 0.36;
    s.badan.rotation.set(0.34 - f * 0.44, 0, 0);
    s.kepala.rotation.set(-0.20 + f * 0.28, 0, 0);
    for (const [k, sisi] of [[s.kakiKiri, 1], [s.kakiKanan, -1]]) {
      k.paha.rotation.set(-1.05 - f * 0.42, sisi * (0.02 + f * 0.03), sisi * (0.05 + f * 0.04));
      k.lutut.rotation.set(1.54 - f * 1.04, 0, 0);
    }
    for (const [l, sisi] of [[s.lenganKiri, 1], [s.lenganKanan, -1]]) {
      l.bahu.rotation.set(0.34 - f * 0.02, 0, sisi * 0.22);
      l.siku.rotation.set(-0.32 + f * 0.08, 0, -sisi * f * 0.04);
    }
  } else {
    const f = _halus((p - 0.72) / 0.28);
    s.pinggul.position.y = 0.20 - f * 0.04;
    s.badan.rotation.set(-0.10 - f * 0.04, 0, 0);
    s.kepala.rotation.set(0.08 + f * 0.02, 0, 0);
    for (const [k, sisi] of [[s.kakiKiri, 1], [s.kakiKanan, -1]]) {
      k.paha.rotation.set(-1.47 - f * 0.05, sisi * 0.05, sisi * 0.09);
      k.lutut.rotation.set(0.50 - f * 0.44, 0, 0);
    }
    for (const [l, sisi] of [[s.lenganKiri, 1], [s.lenganKanan, -1]]) {
      l.bahu.rotation.set(0.32 - f * 0.02, 0, sisi * (0.22 + f * 0.02));
      l.siku.rotation.set(-0.24 + f * 0.02, 0, -sisi * 0.06);
    }
  }
});

// Transisi alami manusia: Duduk kaki terlentang -> tarik lutut -> condong depan -> dorong berdiri tegak
tambahAnimasi('duduk_santai_keluar', (s, t = 0) => {
  const p = Math.max(0, Math.min(1, t));
  if (p < 0.36) {
    const f = _halus(p / 0.36);
    s.pinggul.position.y = 0.16 + f * 0.08;
    s.badan.rotation.set(-0.14 + f * 0.52, 0, 0);
    s.kepala.rotation.set(0.10 - f * 0.34, 0, 0);
    for (const [k, sisi] of [[s.kakiKiri, 1], [s.kakiKanan, -1]]) {
      k.paha.rotation.set(-1.52 + f * 0.34, sisi * 0.05 * (1 - f), sisi * (0.09 - f * 0.04));
      k.lutut.rotation.set(0.06 + f * 1.56, 0, 0);
    }
    for (const [l, sisi] of [[s.lenganKiri, 1], [s.lenganKanan, -1]]) {
      l.bahu.rotation.set(0.30 - f * 0.65, 0, sisi * (0.24 - f * 0.12));
      l.siku.rotation.set(-0.22 - f * 0.30, 0, 0);
    }
  } else if (p < 0.72) {
    const f = _halus((p - 0.36) / 0.36);
    s.pinggul.position.y = 0.24 + f * 0.42;
    s.badan.rotation.set(0.38 - f * 0.20, 0, 0);
    s.kepala.rotation.set(-0.24 + f * 0.14, 0, 0);
    for (const [k, sisi] of [[s.kakiKiri, 1], [s.kakiKanan, -1]]) {
      k.paha.rotation.set(-1.18 + f * 0.66, 0, sisi * 0.05 * (1 - f));
      k.lutut.rotation.set(1.62 - f * 0.80, 0, 0);
    }
    for (const [l, sisi] of [[s.lenganKiri, 1], [s.lenganKanan, -1]]) {
      l.bahu.rotation.set(-0.35 + f * 0.18, 0, sisi * (0.12 - f * 0.06));
      l.siku.rotation.set(-0.52 + f * 0.32, 0, 0);
    }
  } else {
    const f = _halus((p - 0.72) / 0.28);
    s.pinggul.position.y = 0.66 + f * 0.34;
    s.badan.rotation.set(0.18 * (1 - f), 0, 0);
    s.kepala.rotation.set(-0.10 * (1 - f), 0, 0);
    for (const [k] of [[s.kakiKiri], [s.kakiKanan]]) {
      k.paha.rotation.set(-0.52 * (1 - f), 0, 0);
      k.lutut.rotation.set(0.82 * (1 - f), 0, 0);
    }
    for (const [l, sisi] of [[s.lenganKiri, 1], [s.lenganKanan, -1]]) {
      l.bahu.rotation.set(-0.17 * (1 - f), 0, sisi * (0.06 - f * 0.02));
      l.siku.rotation.set(-0.20 * (1 - f), 0, 0);
    }
  }
});

// 2. Duduk di atas bangku kayu Pos Ronda (kaki menekuk turun alami ke geladak papan & tangan di paha)
tambahAnimasi('duduk_pos', (s, t = 0) => {
  if (typeof poseDudukKursi === 'function') {
    poseDudukKursi(s, t, {
      pinggulY: 0.65,
      badanRx: -0.08,
      pahaRx: -1.48,
      lututRx: 1.46,
      kepalaRx: 0.05,
      tengokKepala: Math.sin(t * 0.6) * 0.18
    });
    return;
  }
  const napas = Math.sin(t * 1.7);
  s.pinggul.position.y = 0.65 + napas * 0.005;
  s.pinggul.rotation.set(0, 0, 0);
  s.badan.rotation.set(-0.08 + napas * 0.012, 0, 0);
  s.kepala.rotation.set(0.05, Math.sin(t * 0.6) * 0.18, 0);

  for (const [k, sisi] of [[s.kakiKiri, 1], [s.kakiKanan, -1]]) {
    k.paha.rotation.set(-1.48, 0, sisi * 0.07);
    k.lutut.rotation.set(1.46, 0, 0);
  }
  for (const [l, sisi] of [[s.lenganKiri, 1], [s.lenganKanan, -1]]) {
    l.bahu.rotation.set(-0.14 + napas * 0.012, sisi * 0.06, -sisi * 0.16);
    l.siku.rotation.set(-0.72, 0, -sisi * 0.24);
  }
});

tambahAnimasi('duduk_pos_masuk', (s, t = 0) => {
  const p = Math.max(0, Math.min(1, t));
  if (p < 0.45) {
    const f = _halus(p / 0.45);
    s.pinggul.position.y = 1.0 - f * 0.28;
    s.badan.rotation.set(f * 0.24, 0, 0);
    s.kepala.rotation.set(-f * 0.14, 0, 0);
    for (const [k, sisi] of [[s.kakiKiri, 1], [s.kakiKanan, -1]]) {
      k.paha.rotation.set(-f * 1.12, 0, sisi * f * 0.05);
      k.lutut.rotation.set(f * 1.28, 0, 0);
    }
    for (const [l, sisi] of [[s.lenganKiri, 1], [s.lenganKanan, -1]]) {
      l.bahu.rotation.set(-f * 0.24, 0, sisi * (0.04 + f * 0.10));
      l.siku.rotation.set(-f * 0.45, 0, 0);
    }
  } else {
    const f = _halus((p - 0.45) / 0.55);
    s.pinggul.position.y = 0.72 - f * 0.07;
    s.badan.rotation.set(0.24 - f * 0.32, 0, 0);
    s.kepala.rotation.set(-0.14 + f * 0.19, 0, 0);
    for (const [k, sisi] of [[s.kakiKiri, 1], [s.kakiKanan, -1]]) {
      k.paha.rotation.set(-1.12 - f * 0.36, 0, sisi * (0.05 + f * 0.02));
      k.lutut.rotation.set(1.28 + f * 0.18, 0, 0);
    }
    for (const [l, sisi] of [[s.lenganKiri, 1], [s.lenganKanan, -1]]) {
      l.bahu.rotation.set(-0.24 - f * 0.12, 0, sisi * (0.14 - f * 0.02));
      l.siku.rotation.set(-0.45 - f * 0.31, 0, -sisi * f * 0.08);
    }
  }
});

tambahAnimasi('duduk_pos_keluar', (s, t = 0) => {
  const p = Math.max(0, Math.min(1, t));
  if (p < 0.40) {
    const f = _halus(p / 0.40);
    s.pinggul.position.y = 0.65 + f * 0.08;
    s.badan.rotation.set(-0.08 + f * 0.40, 0, 0);
    s.kepala.rotation.set(0.05 - f * 0.24, 0, 0);
    for (const [k, sisi] of [[s.kakiKiri, 1], [s.kakiKanan, -1]]) {
      k.paha.rotation.set(-1.48 + f * 0.38, 0, sisi * 0.07);
      k.lutut.rotation.set(1.46 - f * 0.14, 0, 0);
    }
    for (const [l, sisi] of [[s.lenganKiri, 1], [s.lenganKanan, -1]]) {
      l.bahu.rotation.set(-0.36 - f * 0.14, 0, sisi * 0.12);
      l.siku.rotation.set(-0.76 + f * 0.32, 0, 0);
    }
  } else {
    const f = _halus((p - 0.40) / 0.60);
    s.pinggul.position.y = 0.73 + f * 0.27;
    s.badan.rotation.set(0.32 * (1 - f), 0, 0);
    s.kepala.rotation.set(-0.19 * (1 - f), 0, 0);
    for (const [k, sisi] of [[s.kakiKiri, 1], [s.kakiKanan, -1]]) {
      k.paha.rotation.set(-1.10 * (1 - f), 0, sisi * 0.07 * (1 - f));
      k.lutut.rotation.set(1.32 * (1 - f), 0, 0);
    }
    for (const [l, sisi] of [[s.lenganKiri, 1], [s.lenganKanan, -1]]) {
      l.bahu.rotation.set(-0.50 * (1 - f), 0, sisi * (0.12 - f * 0.08));
      l.siku.rotation.set(-0.44 * (1 - f), 0, 0);
    }
  }
});
