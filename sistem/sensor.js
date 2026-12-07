// ============================================================================
// SISTEM OTOMATISASI SENSOR PALANG PARKIR KHUSUS KENDARAAN (sistem/sensor.js)
// Mengelola deteksi sensor palang parkir masuk & keluar: otomatis membuka
// palang dan menonaktifkan kolisi palang saat kendaraan mendekati, tetap mati
// (tertutup & mengunci kolisi) jika hanya karakter manusia pejalan kaki.
// ============================================================================

const ATURAN_SENSOR = {
  radiusDeteksiKendaraan: 7.2,
  radiusLepasKendaraan: 8.6,
  kecepatanGerakPalang: 6.8,
  ambangBebasKolisi: 0.65,
  tinggiKolisiPalang: 1.45,
  tebalKolisiPalang: 0.55,
  warnaLampuBuka: 0x2fc96a,
  warnaLampuEmisiBuka: 0x1e8f48,
  warnaLampuTutup: 0xe0483e,
  warnaLampuEmisiTutup: 0x8f1e1e
};

const DAFTAR_PALANG_SENSOR = [];

function bersihkanSensor() {
  DAFTAR_PALANG_SENSOR.length = 0;
}

function _transformDuniaSensor(obj, batasRoot) {
  const num = (v, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
  let x = num(obj && obj.position && obj.position.x, 0);
  let y = num(obj && obj.position && obj.position.y, 0);
  let z = num(obj && obj.position && obj.position.z, 0);
  let rotY = num(obj && obj.rotation && obj.rotation.y, 0);
  let cur = obj && obj.parent;
  let langkah = 0;
  while (cur && cur !== batasRoot && typeof cur !== 'function' && langkah++ < 16) {
    const pry = num(cur.rotation && cur.rotation.y, 0);
    const psk = num(cur.scale && cur.scale.y, 1);
    const c = Math.cos(pry), s = Math.sin(pry);
    const nx = (x * c + z * s) * psk + num(cur.position && cur.position.x, 0);
    const ny = y * psk + num(cur.position && cur.position.y, 0);
    const nz = (-x * s + z * c) * psk + num(cur.position && cur.position.z, 0);
    x = nx; y = ny; z = nz;
    rotY += pry;
    cur = cur.parent;
  }
  return { x, y, z, rotY };
}

function daftarkanPalangSensor(objPalang, indukDunia = null) {
  const ud = objPalang && objPalang.userData && objPalang.userData.palang;
  if (!ud) return null;
  const sudah = DAFTAR_PALANG_SENSOR.find(s => s.obj === objPalang);
  if (sudah) return sudah;

  const tr = _transformDuniaSensor(objPalang, indukDunia);
  const offsetLokal = ud.arah * (0.28 + ud.panjang * 0.5);
  const cosR = Math.cos(tr.rotY), sinR = Math.sin(tr.rotY);
  const bx = tr.x + offsetLokal * cosR;
  const bz = tr.z - offsetLokal * sinR;

  let kotakPalang = null;
  if (typeof tambahKolisi3D === 'function') {
    // Kolisi kabinet motor palang (jika belum didaftarkan bangunan induk)
    const adaKabinet = typeof RINTANGAN_3D !== 'undefined' &&
      RINTANGAN_3D.some(b => !b.kendaraan && Math.hypot(b.x - tr.x, b.z - tr.z) < 0.8 && b.h >= 1.1);
    if (!adaKabinet) {
      tambahKolisi3D(tr.x, tr.y, tr.z, 0.72, 1.45, 0.72, { kategori: 'objek', rotY: tr.rotY });
    }
    // Kolisi dinamis lengan palang merah-putih (solid memblokir saat palang tertutup)
    kotakPalang = tambahKolisi3D(
      bx,
      tr.y,
      bz,
      ud.panjang,
      ATURAN_SENSOR.tinggiKolisiPalang,
      ATURAN_SENSOR.tebalKolisiPalang,
      {
        kategori: 'objek',
        rotY: tr.rotY,
        dinamis: true,
        aktif: !ud.terbukaAwal
      }
    );
  }

  const entri = {
    obj: objPalang,
    palang: ud,
    x: bx,
    y: tr.y,
    z: bz,
    xKabinet: tr.x,
    zKabinet: tr.z,
    rotY: tr.rotY,
    kotakPalang,
    progres: ud.terbukaAwal ? 1 : 0,
    terbuka: !!ud.terbukaAwal,
    sensorAktif: false
  };
  DAFTAR_PALANG_SENSOR.push(entri);
  return entri;
}

function daftarkanSemuaPalangSensor(indukDunia) {
  bersihkanSensor();
  if (!indukDunia) return DAFTAR_PALANG_SENSOR;
  const kunjungi = (node) => {
    if (!node || typeof node === 'function') return;
    if (node.userData && node.userData.palang) {
      daftarkanPalangSensor(node, indukDunia);
      return;
    }
    if (Array.isArray(node.children)) {
      for (let i = 0; i < node.children.length; i++) kunjungi(node.children[i]);
    }
  };
  kunjungi(indukDunia);
  return DAFTAR_PALANG_SENSOR;
}

// Cek apakah ada kendaraan yang memicu sensor; karakter manusia pejalan kaki sengaja diabaikan (sensor mati)
function apakahKendaraanMemicuSensor(entri, konteks = {}) {
  const radius = entri.terbuka ? ATURAN_SENSOR.radiusLepasKendaraan : ATURAN_SENSOR.radiusDeteksiKendaraan;
  const cekJarak = (pos) => {
    if (!pos) return false;
    const dPusat = Math.hypot((pos.x || 0) - entri.x, (pos.z || 0) - entri.z);
    const dKab = Math.hypot((pos.x || 0) - entri.xKabinet, (pos.z || 0) - entri.zKabinet);
    return Math.min(dPusat, dKab) <= radius;
  };

  // 1. Kendaraan yang sedang dikendarai (mobil, motor, atau skuter matic)
  if (konteks.kendaraanAktif && konteks.sedangMengemudi !== false) {
    const posK = konteks.kendaraanAktif.position || konteks.kendaraanAktif;
    if (cekJarak(posK)) return true;
  }

  // 2. Kendaraan lain yang sedang bergerak mendekati sensor (kendaraan terparkir diam tidak memicu)
  const daftarK = konteks.daftarKendaraan || (typeof DAFTAR_KENDARAAN !== 'undefined' ? DAFTAR_KENDARAAN : null);
  if (Array.isArray(daftarK)) {
    for (let i = 0; i < daftarK.length; i++) {
      const m = daftarK[i];
      if (!m || !m.position) continue;
      const kd = m.userData && m.userData.kendaraan;
      const bergerak = kd && Math.abs(kd.kecepatan || 0) > 0.25;
      if (bergerak && cekJarak(m.position)) return true;
    }
  }

  return false;
}

function perbaruiSensor(dt = 0.016, konteks = {}) {
  const langkah = Math.min(1, Math.max(0.001, dt) * ATURAN_SENSOR.kecepatanGerakPalang);
  let jmlTerbuka = 0;
  let jmlSensorAktif = 0;

  for (let i = 0; i < DAFTAR_PALANG_SENSOR.length; i++) {
    const s = DAFTAR_PALANG_SENSOR[i];
    const terpicu = apakahKendaraanMemicuSensor(s, konteks);
    const target = terpicu ? 1 : 0;
    s.progres += (target - s.progres) * langkah;
    if (s.progres < 0.005 && target === 0) s.progres = 0;
    if (s.progres > 0.995 && target === 1) s.progres = 1;

    s.sensorAktif = terpicu;
    s.terbuka = s.progres > 0.5;
    if (s.terbuka) jmlTerbuka++;
    if (s.sensorAktif) jmlSensorAktif++;

    if (s.palang && s.palang.lengan && s.palang.lengan.rotation) {
      s.palang.lengan.rotation.z = s.palang.sudutBuka * s.progres;
    }
    if (s.kotakPalang) {
      s.kotakPalang.aktif = s.progres < ATURAN_SENSOR.ambangBebasKolisi;
    }
    const matLampu = s.palang && s.palang.lampu && s.palang.lampu.material;
    if (matLampu) {
      const nyalaHijau = terpicu || s.progres > 0.5;
      if (matLampu.color && typeof matLampu.color.setHex === 'function') {
        matLampu.color.setHex(nyalaHijau ? ATURAN_SENSOR.warnaLampuBuka : ATURAN_SENSOR.warnaLampuTutup);
      }
      if (matLampu.emissive && typeof matLampu.emissive.setHex === 'function') {
        matLampu.emissive.setHex(nyalaHijau ? ATURAN_SENSOR.warnaLampuEmisiBuka : ATURAN_SENSOR.warnaLampuEmisiTutup);
      }
    }
  }

  return {
    jumlah: DAFTAR_PALANG_SENSOR.length,
    terbuka: jmlTerbuka,
    sensorAktif: jmlSensorAktif
  };
}
