// ============================================================================
// SISTEM LIFT INTERAKTIF GEDUNG BERTINGKAT (sistem/lift.js)
// Mengelola lift RYULAB CITY TOWER (Lantai 1 Lobi <-> Lantai Penthouse Ruangan Boss):
// - Pintu lift geser otomatis dua daun di setiap lantai
// - Kabin lift bergerak vertikal mulus beserta indikator lantai realtime
// - Interaksi tombol [E] saat pemain mendekati pintu lift di Lobi atau Ruangan Boss
// ============================================================================

const DAFTAR_LIFT = [];
let _perjalananLift = null;

function bersihkanLift() {
  DAFTAR_LIFT.length = 0;
  _perjalananLift = null;
}

function daftarkanLift(konfig) {
  if (!konfig || !Array.isArray(konfig.lantai) || konfig.lantai.length < 2) return null;
  const entri = {
    id: konfig.id || ('lift_' + (DAFTAR_LIFT.length + 1)),
    nama: konfig.nama || 'Lift Gedung',
    xDunia: konfig.xDunia || 0,
    zPintuDunia: konfig.zPintuDunia || 0,
    zKabinDunia: konfig.zKabinDunia !== undefined ? konfig.zKabinDunia : (konfig.zPintuDunia || 0) - 0.75,
    zKeluarDunia: konfig.zKeluarDunia !== undefined ? konfig.zKeluarDunia : (konfig.zPintuDunia || 0) + 1.25,
    geserMax: konfig.geserMax || 0.72,
    jarakInteraksi: konfig.jarakInteraksi || 3.1,
    kabin: konfig.kabin || null,
    indeksLantaiSaatIni: Number.isInteger(konfig.indeksLantaiSaatIni) ? konfig.indeksLantaiSaatIni : 0,
    yKabinSaatIni: konfig.lantai[0].y || 0,
    lantai: konfig.lantai.map(fl => ({
      nama: fl.nama || 'Lantai',
      nomor: fl.nomor || 1,
      y: Number.isFinite(fl.y) ? fl.y : 0,
      daunKiri: fl.daunKiri || null,
      daunKanan: fl.daunKanan || null,
      lampu: fl.lampu || null,
      xKiriAsal: fl.daunKiri && fl.daunKiri.position ? fl.daunKiri.position.x : -0.45,
      xKananAsal: fl.daunKanan && fl.daunKanan.position ? fl.daunKanan.position.x : 0.45,
      progresPintu: 0,
      timerTahanBuka: 0
    }))
  };
  const idxLama = DAFTAR_LIFT.findIndex(l => l.id === entri.id);
  if (idxLama >= 0) DAFTAR_LIFT[idxLama] = entri;
  else DAFTAR_LIFT.push(entri);
  if (entri.kabin && entri.kabin.position) {
    entri.kabin.position.y = entri.lantai[entri.indeksLantaiSaatIni].y;
  }
  return entri;
}

function apakahSedangNaikLift() {
  return !!_perjalananLift;
}

function ambilInfoLiftAktif() {
  if (!_perjalananLift) return null;
  const p = _perjalananLift;
  return {
    aktif: true,
    id: p.lift.id,
    namaLift: p.lift.nama,
    fase: p.fase,
    dari: p.lantaiAsal.nama,
    ke: p.lantaiTujuan.nama,
    nomorLantaiSaatIni: p.nomorLantaiSaatIni,
    progres: p.progresGerak
  };
}

function cariLiftTerdekat(posisi) {
  if (!posisi || !Number.isFinite(posisi.x) || !Number.isFinite(posisi.z)) return null;
  const py = Number.isFinite(posisi.y) ? posisi.y : 0;
  let terbaik = null;
  for (let i = 0; i < DAFTAR_LIFT.length; i++) {
    const lift = DAFTAR_LIFT[i];
    for (let j = 0; j < lift.lantai.length; j++) {
      const fl = lift.lantai[j];
      if (Math.abs(py - fl.y) > 2.4) continue;
      const jarak = Math.hypot(posisi.x - lift.xDunia, posisi.z - lift.zPintuDunia);
      if (jarak <= lift.jarakInteraksi && (!terbaik || jarak < terbaik.jarak)) {
        const idxTujuan = (j + 1) % lift.lantai.length;
        const flTujuan = lift.lantai[idxTujuan];
        const arahTeks = flTujuan.y > fl.y ? 'Naik' : 'Turun';
        terbaik = {
          lift,
          indeksAsal: j,
          indeksTujuan: idxTujuan,
          lantaiAsal: fl,
          lantaiTujuan: flTujuan,
          jarak,
          teksPetunjuk: `Tekan [E] ${arahTeks} Lift ke ${flTujuan.nama}`
        };
      }
    }
  }
  return terbaik;
}

function mulaiNaikLift(infoLift, pemain) {
  if (!infoLift || !infoLift.lift || !pemain || !pemain.position || _perjalananLift) return false;
  const lift = infoLift.lift;
  const flAsal = infoLift.lantaiAsal;
  const flTujuan = infoLift.lantaiTujuan;
  lift.indeksLantaiSaatIni = infoLift.indeksAsal;
  lift.yKabinSaatIni = flAsal.y;
  if (lift.kabin && lift.kabin.position) lift.kabin.position.y = flAsal.y;

  _perjalananLift = {
    lift,
    pemain,
    indeksAsal: infoLift.indeksAsal,
    indeksTujuan: infoLift.indeksTujuan,
    lantaiAsal: flAsal,
    lantaiTujuan: flTujuan,
    fase: 'buka_asal',
    waktuFase: 0,
    posAwalX: pemain.position.x,
    posAwalZ: pemain.position.z,
    nomorLantaiSaatIni: flAsal.nomor,
    progresGerak: 0
  };
  return true;
}

function _smoothstepLift(t) {
  const k = Math.max(0, Math.min(1, t));
  return k * k * (3 - 2 * k);
}

function _terapkanPintuLift(lift, fl, dt, targetBuka) {
  const langkah = Math.min(1, dt * 4.8);
  fl.progresPintu += (targetBuka - fl.progresPintu) * langkah;
  if (fl.progresPintu < 0.005 && targetBuka === 0) fl.progresPintu = 0;
  if (fl.progresPintu > 0.995 && targetBuka === 1) fl.progresPintu = 1;
  if (fl.daunKiri && fl.daunKiri.position) {
    fl.daunKiri.position.x = fl.xKiriAsal - fl.progresPintu * lift.geserMax;
  }
  if (fl.daunKanan && fl.daunKanan.position) {
    fl.daunKanan.position.x = fl.xKananAsal + fl.progresPintu * lift.geserMax;
  }
  if (fl.lampu && fl.lampu.material && fl.lampu.material.color) {
    fl.lampu.material.color.setHex(fl.progresPintu > 0.25 ? 0x22c55e : 0xf59e0b);
  }
}

function perbaruiSistemLift(dt = 0.016, opsi = {}) {
  const h = Math.min(0.1, Math.max(0.001, dt || 0.016));
  const pemain = opsi.pemain || null;

  // Perbarui animasi pintu & timer semua lift
  for (let i = 0; i < DAFTAR_LIFT.length; i++) {
    const lift = DAFTAR_LIFT[i];
    for (let j = 0; j < lift.lantai.length; j++) {
      const fl = lift.lantai[j];
      let targetBuka = 0;
      if (_perjalananLift && _perjalananLift.lift === lift) {
        if (j === _perjalananLift.indeksAsal && _perjalananLift.fase === 'buka_asal') targetBuka = 1;
        else if (j === _perjalananLift.indeksTujuan && _perjalananLift.fase === 'buka_tujuan') targetBuka = 1;
      } else {
        if (fl.timerTahanBuka > 0) {
          fl.timerTahanBuka = Math.max(0, fl.timerTahanBuka - h);
          targetBuka = 1;
        } else if (pemain && pemain.position && Math.abs(pemain.position.y - fl.y) < 1.8) {
          const dP = Math.hypot(pemain.position.x - lift.xDunia, pemain.position.z - lift.zPintuDunia);
          if (dP < 2.2) targetBuka = 0.22; // sedikit merespons panggilan saat pemain mendekat
        }
      }
      _terapkanPintuLift(lift, fl, h, targetBuka);
    }
  }

  if (!_perjalananLift) return null;

  const p = _perjalananLift;
  const lift = p.lift;
  const kar = p.pemain;
  p.waktuFase += h;

  if (p.fase === 'buka_asal') {
    const dur = 0.65;
    const t = _smoothstepLift(p.waktuFase / dur);
    const nx = p.posAwalX + (lift.xDunia - p.posAwalX) * t;
    const nz = p.posAwalZ + (lift.zKabinDunia - p.posAwalZ) * t;
    kar.position.set(nx, p.lantaiAsal.y, nz);
    kar.rotation.y = t < 0.72 ? Math.PI : 0;
    if (p.waktuFase >= dur) {
      p.fase = 'tutup_asal';
      p.waktuFase = 0;
    }
    return { aktif: true, gerak: t < 0.88 ? 'jalan' : 'diam', info: ambilInfoLiftAktif() };
  }

  if (p.fase === 'tutup_asal') {
    const dur = 0.45;
    kar.position.set(lift.xDunia, p.lantaiAsal.y, lift.zKabinDunia);
    kar.rotation.y = 0;
    if (p.waktuFase >= dur) {
      p.fase = 'bergerak';
      p.waktuFase = 0;
    }
    return { aktif: true, gerak: 'diam', info: ambilInfoLiftAktif() };
  }

  if (p.fase === 'bergerak') {
    const dur = 2.20;
    const f = Math.min(1, p.waktuFase / dur);
    const s = _smoothstepLift(f);
    p.progresGerak = f;
    const yNow = p.lantaiAsal.y + (p.lantaiTujuan.y - p.lantaiAsal.y) * s;
    lift.yKabinSaatIni = yNow;
    if (lift.kabin && lift.kabin.position) lift.kabin.position.y = yNow;
    kar.position.set(lift.xDunia, yNow, lift.zKabinDunia);
    kar.rotation.y = 0;
    p.nomorLantaiSaatIni = Math.round(p.lantaiAsal.nomor + (p.lantaiTujuan.nomor - p.lantaiAsal.nomor) * s);
    if (p.waktuFase >= dur) {
      lift.indeksLantaiSaatIni = p.indeksTujuan;
      lift.yKabinSaatIni = p.lantaiTujuan.y;
      if (lift.kabin && lift.kabin.position) lift.kabin.position.y = p.lantaiTujuan.y;
      p.fase = 'buka_tujuan';
      p.waktuFase = 0;
    }
    return { aktif: true, gerak: 'diam', info: ambilInfoLiftAktif() };
  }

  if (p.fase === 'buka_tujuan') {
    const dur = 0.70;
    const t = _smoothstepLift(p.waktuFase / dur);
    const nz = lift.zKabinDunia + (lift.zKeluarDunia - lift.zKabinDunia) * t;
    kar.position.set(lift.xDunia, p.lantaiTujuan.y, nz);
    kar.rotation.y = 0; // menghadap +Z (ke arah ruangan Boss Raden / ke arah Lobi utama)
    if (p.waktuFase >= dur) {
      p.lantaiTujuan.timerTahanBuka = 2.2;
      _perjalananLift = null;
      return { aktif: false, baruSelesai: true, gerak: 'diam', tujuan: p.lantaiTujuan };
    }
    return { aktif: true, gerak: 'jalan', info: ambilInfoLiftAktif() };
  }

  return null;
}

