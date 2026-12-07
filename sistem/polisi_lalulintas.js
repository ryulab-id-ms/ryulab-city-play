// ============================================================================
// SISTEM AI POLISI LALU LINTAS & MOBIL PENGANGKUT KECELAKAAN (sistem/polisi_lalulintas.js)
// Tugas khusus Polisi Lalu Lintas:
// 1. Siaga di Kantor Polisi & memantau laporan kecelakaan lalu lintas (TKP Laka).
// 2. Mengemudikan Mobil Polisi Lalu Lintas (carrier flatbed + ramp hidrolik) ke TKP.
// 3. Mencatat kronologi kecelakaan, menurunkan ramp hidrolik, memuat kendaraan kecelakaan
//    ke bak angkut mobil pengangkut, membawanya pulang ke Kantor Polisi, lalu menurunkan
//    kendaraan tersebut di area parkir barang bukti Kantor Polisi.
// ============================================================================

const DAFTAR_POLISI_LALULINTAS = [];

function bersihkanPolisiLaluLintas() {
  DAFTAR_POLISI_LALULINTAS.length = 0;
}

function daftarkanPolisiLaluLintas(opsi = {}) {
  const entri = {
    id: opsi.id || `polantas_${DAFTAR_POLISI_LALULINTAS.length + 1}`,
    polisi: opsi.polisi || null,
    mobilCarrier: opsi.mobilCarrier || null,
    posKantorStandby: opsi.posKantorStandby || { x: 142.4, y: 0.1, z: -183.4, rotY: 0 },
    posPintuPolisi: opsi.posPintuPolisi || { x: 145.0, z: -176.2 },
    posMobilAwal: opsi.posMobilAwal || { x: 139.5, y: 0.1, z: -166.5, rotY: 0 },
    fase: 'siaga', // 'siaga' | 'lari_ke_mobil' | 'naik_mobil' | 'menuju_tkp' | 'keluar_mobil_tkp' | 'catat_tkp' | 'muat_kendaraan' | 'naik_mobil_pulang' | 'bawa_kendaraan_ke_kantor' | 'turunkan_kendaraan'
    waktuFase: 0,
    polPulangMeja: false,
    rutePulangMeja: [],
    idxPulangMeja: 0,
    rute: [],
    idxRute: 0,
    jalurMobil: [],
    idxMobil: 0,
    navState: { arahHindar: 1, timerDetour: 0, jalurDetour: [], posCheck: null, timerStuck: 0 },
    misiLaka: null,
    lokasiTKP: null,
    titikParkirTKP: null,
    kendaraanDiangkut: null,
    slotImpoundBerikutnya: 0,
    totalLakaDitangani: 0,
    totalKendaraanDiangkut: 0,
    totalLaporanAmbilMotor: 0,
    tahapMuat: '',
    catatanStatus: '',
    statusTugas: 'aktif',
    dijedaMedis: false,
    _sudahTurunMedis: false
  };
  DAFTAR_POLISI_LALULINTAS.push(entri);
  return entri;
}

function apakahAktorPolisiLaluLintas(aktor) {
  if (!aktor) return false;
  return DAFTAR_POLISI_LALULINTAS.some(u => u && u.polisi === aktor);
}

function ambilUnitPolisiLaluLintasSiaga() {
  for (let i = 0; i < DAFTAR_POLISI_LALULINTAS.length; i++) {
    const u = DAFTAR_POLISI_LALULINTAS[i];
    if (!u || !u.polisi || !u.polisi.position || typeof u.polisi.position.x !== 'number') continue;
    if (!u.mobilCarrier || !u.mobilCarrier.position || typeof u.mobilCarrier.position.x !== 'number') continue;
    if (u.fase === 'siaga' && !u.misiLaka && !u.dijedaMedis) return u;
  }
  return null;
}

function ambilInfoPolisiLaluLintasAktif() {
  const aktif = DAFTAR_POLISI_LALULINTAS.filter(u => u && u.polisi && u.polisi.position && typeof u.polisi.position.x === 'number');
  if (!aktif.length) return null;
  const u = aktif.find(x => x.fase !== 'siaga') || aktif[0];
  return {
    totalUnit: aktif.length,
    fase: u.fase,
    statusTugas: u.statusTugas || 'aktif',
    sedangMengangkut: !!(u.kendaraanDiangkut),
    sedangKeTkp: ['lari_ke_mobil', 'naik_mobil', 'menuju_tkp', 'keluar_mobil_tkp'].includes(u.fase),
    sedangCatatAtauMuat: ['catat_tkp', 'muat_kendaraan'].includes(u.fase),
    sedangBawaPulang: ['naik_mobil_pulang', 'bawa_kendaraan_ke_kantor', 'turunkan_kendaraan'].includes(u.fase),
    tahapMuat: u.tahapMuat || '',
    totalLakaDitangani: aktif.reduce((s, x) => s + (x.totalLakaDitangani || 0), 0),
    totalKendaraanDiangkut: aktif.reduce((s, x) => s + (x.totalKendaraanDiangkut || 0), 0),
    catatanTerakhir: u.misiLaka ? (u.misiLaka.catatan || '') : ''
  };
}

function _posLokalCarrier(mob, lx, ly, lz, lRotY = 0, fallbackAwal = null) {
  if (typeof _duniaDariLokalMobilPolisi === 'function' && mob && mob.position) {
    return _duniaDariLokalMobilPolisi(mob, lx, ly, lz, lRotY);
  }
  const mx = mob && mob.position ? mob.position.x : (fallbackAwal ? fallbackAwal.x : 139.5);
  const my = mob && mob.position ? (mob.position.y || 0.1) : (fallbackAwal ? fallbackAwal.y : 0.1);
  const mz = mob && mob.position ? mob.position.z : (fallbackAwal ? fallbackAwal.z : -166.5);
  const ry = (mob && mob.rotation && typeof mob.rotation.y === 'number') ? mob.rotation.y : 0;
  return {
    x: mx + Math.sin(ry) * lz + Math.cos(ry) * lx,
    y: my + ly,
    z: mz + Math.cos(ry) * lz - Math.sin(ry) * lx,
    rotY: ry + lRotY
  };
}

function _titikMasukCarrier(mob, fallbackAwal) {
  const ud = (mob && mob.userData && mob.userData.kendaraan) || {};
  const tm = ud.titikMasuk || { x: 1.62, y: 0, z: 1.16 };
  return _posLokalCarrier(mob, tm.x, 0, tm.z, 0, fallbackAwal);
}

function _posFlatbedCarrier(mob) {
  const ud = (mob && mob.userData && mob.userData.kendaraan) || {};
  const muat = ud.titikMuatKendaraan || { x: 0, y: 0.76, z: -1.16 };
  return _posLokalCarrier(mob, muat.x, muat.y, muat.z, 0);
}

function _apakahDiDalamKantorPolisi(p) {
  return !!(p && p.x >= 133 && p.x <= 157 && p.z >= -193 && p.z <= -175.8);
}

function _apakahDiHalamanKantorPolisi(p) {
  return !!(p && p.x >= 125 && p.x <= 165 && p.z > -176.2 && p.z <= -157.5);
}

// Rute pendek langsung lewat pintu utama Kantor Polisi (x=145, z=-176.2 -> -171.2) ke mobil di halaman depan,
// menghindari jalur memutar jauh ke jalan raya (x=165.9).
function _buatRutePolantasKeMobil(pPos, pMob) {
  if (_apakahDiDalamKantorPolisi(pPos) && _apakahDiHalamanKantorPolisi(pMob)) {
    const rute = [];
    if (pPos.z < -184.5) rute.push({ x: 145.0, z: -185.8 });
    rute.push({ x: 145.0, z: -179.5 }, { x: 145.0, z: -176.2 }, { x: 145.0, z: -171.2 }, { x: pMob.x, z: pMob.z });
    return rute;
  }
  if (_apakahDiHalamanKantorPolisi(pPos) && _apakahDiHalamanKantorPolisi(pMob)) {
    return [{ x: pMob.x, z: pMob.z }];
  }
  const rutePintu = typeof rencanakanRuteKeluarMasuk === 'function'
    ? rencanakanRuteKeluarMasuk(pPos, pMob)
    : [{ x: 145.0, z: -179.5 }, { x: 145.0, z: -176.2 }, { x: 145.0, z: -171.2 }, { x: pMob.x, z: pMob.z }];
  if (pPos.z < -184.5 && rutePintu.length) {
    rutePintu.unshift({ x: 145.0, z: -185.8 });
  }
  return rutePintu.length ? rutePintu : [{ x: pMob.x, z: pMob.z }];
}

// Rute pendek langsung masuk pintu utama Kantor Polisi menuju kursi meja kerja Polantas
function _buatRutePolantasPulangMeja(pPos, posStandby) {
  if (_apakahDiHalamanKantorPolisi(pPos)) {
    const rute = [{ x: 145.0, z: -171.2 }, { x: 145.0, z: -176.2 }, { x: 145.0, z: -179.5 }];
    if (posStandby.z < -184.5) rute.push({ x: 145.0, z: -185.8 });
    rute.push({ x: posStandby.x, z: posStandby.z });
    return rute;
  }
  if (_apakahDiDalamKantorPolisi(pPos)) {
    const rute = [];
    if (posStandby.z < -184.5 && pPos.z > -184.5) rute.push({ x: 145.0, z: -185.8 });
    rute.push({ x: posStandby.x, z: posStandby.z });
    return rute;
  }
  const rute = typeof rencanakanRuteKeluarMasuk === 'function'
    ? rencanakanRuteKeluarMasuk(pPos, posStandby)
    : [{ x: 145.0, z: -171.2 }, { x: 145.0, z: -176.2 }, { x: 145.0, z: -179.5 }, { x: posStandby.x, z: posStandby.z }];
  if (posStandby.z < -184.5 && rute.length) {
    rute.splice(Math.max(0, rute.length - 1), 0, { x: 145.0, z: -185.8 });
  }
  return rute.length ? rute : [{ x: posStandby.x, z: posStandby.z }];
}

function _apakahKendaraanSudahDiambilPolisiLain(u, lap, vc) {
  if (!lap) return true;
  if (lap.kendaraanDiamankan || lap.kendaraanDiambilPemilik) return true;
  if (lap.statusPolisi === 'diamankan_di_kantor_polisi') return true;
  if (lap.ditanganiOleh && lap.ditanganiOleh !== u.id) return true;
  if (lap.entriMotor && (lap.entriMotor.status === 'diamankan_polisi' || lap.entriMotor.status === 'dibawa_polisi' || lap.entriMotor.status === 'berkendara')) {
    return true;
  }
  if (vc) {
    if (typeof DAFTAR_UNIT_POLISI_AI !== 'undefined' && Array.isArray(DAFTAR_UNIT_POLISI_AI)) {
      if (DAFTAR_UNIT_POLISI_AI.some(up => up && up.motorLakaDiamankan === vc)) return true;
    }
    // Sudah diparkir di area barang bukti Kantor Polisi oleh petugas lain
    if (vc.userData && vc.userData.kendaraanKecelakaan && !vc.userData.sedangDiangkutPolantas && vc.position && vc.position.z < -158) {
      return true;
    }
    // Sudah diangkut oleh unit Polantas lain
    if (vc.userData && vc.userData.sedangDiangkutPolantas && u.kendaraanDiangkut !== vc) {
      return true;
    }
  }
  return false;
}

function _batalkanMisiLakaPulangRapi(u, mob, mobData, pol, posPol, alasan) {
  if (u.misiLaka) {
    u.misiLaka.selesaiDicatat = true;
  }
  u.misiLaka = null;
  u.lokasiTKP = null;
  u._posAwalMuat = null;
  u.tahapMuat = '';
  u.catatanStatus = alasan || 'Motor sudah diamankan polisi lain';
  if (mobData && typeof mobData.aturRampAngkut === 'function') mobData.aturRampAngkut(0);

  if (u.fase === 'lari_ke_mobil' || u.fase === 'naik_mobil') {
    if (mobData && typeof mobData.aturPintuSupir === 'function') mobData.aturPintuSupir(0);
    if (mobData && typeof mobData.aturSirine === 'function') mobData.aturSirine(false);
    u.fase = 'siaga';
    u.polPulangMeja = true;
    u.rutePulangMeja = _buatRutePolantasPulangMeja(posPol, u.posKantorStandby);
    u.idxPulangMeja = 0;
    u.waktuFase = 0;
    if (typeof _resetNavState === 'function') _resetNavState(u.navState);
  } else if (u.fase === 'menuju_tkp') {
    u.jalurMobil = typeof _buatJalurMobilPolisi === 'function'
      ? _buatJalurMobilPolisi(mob ? mob.position : u.posMobilAwal, u.posMobilAwal, true)
      : [{ x: u.posMobilAwal.x, z: u.posMobilAwal.z }];
    u.idxMobil = 0;
    u.fase = 'bawa_kendaraan_ke_kantor';
    u.waktuFase = 0;
  } else {
    // Sedang di luar mobil di TKP (keluar_mobil_tkp / catat_tkp / muat_kendaraan) -> naik mobil & pulang ke kantor
    if (typeof _pulihkanSkalaAI === 'function') _pulihkanSkalaAI(pol);
    u.fase = 'naik_mobil_pulang';
    u.waktuFase = 0;
  }
}

function tugaskanPolisiLaluLintasKeTkp(unitPolantas, laporan) {
  if (!unitPolantas || !laporan) return false;
  if (!unitPolantas.polisi || !unitPolantas.polisi.position || typeof unitPolantas.polisi.position.x !== 'number') return false;
  if (!unitPolantas.mobilCarrier || !unitPolantas.mobilCarrier.position || typeof unitPolantas.mobilCarrier.position.x !== 'number') return false;
  if (laporan.kendaraanDiamankan || laporan.selesaiDicatat || (laporan.ditanganiOleh && laporan.ditanganiOleh !== unitPolantas.id)) return false;
  unitPolantas.misiLaka = laporan;
  laporan.ditugaskanPolantas = true;
  laporan.idPolantas = unitPolantas.id;
  laporan.ditanganiOleh = unitPolantas.id;
  laporan.statusPolisi = 'polantas_menuju_tkp';
  unitPolantas.catatanStatus = '';
  unitPolantas.lokasiTKP = { x: laporan.lokasi.x, z: laporan.lokasi.z };
  if (typeof _titikParkirPolisiTKP === 'function') {
    unitPolantas.titikParkirTKP = _titikParkirPolisiTKP(unitPolantas.lokasiTKP, {});
  } else {
    unitPolantas.titikParkirTKP = { x: laporan.lokasi.x + 3.8, z: laporan.lokasi.z + 2.8, rotY: 0 };
  }
  unitPolantas.fase = 'lari_ke_mobil';
  unitPolantas.waktuFase = 0;
  unitPolantas.tahapMuat = '';
  unitPolantas.polPulangMeja = false;
  const pPos = typeof _posDuniaAI === 'function' ? _posDuniaAI(unitPolantas.polisi) : unitPolantas.polisi.position;
  const pMob = _titikMasukCarrier(unitPolantas.mobilCarrier, unitPolantas.posMobilAwal);
  unitPolantas.rute = _buatRutePolantasKeMobil(pPos, pMob);
  unitPolantas.idxRute = 0;
  if (typeof _resetNavState === 'function') _resetNavState(unitPolantas.navState);
  return true;
}

function _gerakCarrierPolantas(u, dt, kec, opsi) {
  const mob = u.mobilCarrier;
  if (!mob || !mob.position || !u.jalurMobil || !u.jalurMobil.length) return true;
  const idx = Math.min(u.idxMobil, u.jalurMobil.length - 1);
  const target = u.jalurMobil[idx];
  const dx = target.x - mob.position.x;
  const dz = target.z - mob.position.z;
  const j = Math.hypot(dx, dz);
  if (j <= 0.72) {
    if (u.idxMobil + 1 < u.jalurMobil.length) {
      u.idxMobil += 1;
      return false;
    }
    if (typeof putarRodaMobil === 'function') putarRodaMobil(mob, 0, 0, { kecepatan: 0, aktif: false, lampuAktif: true });
    if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(mob);
    return true;
  }
  const step = Math.min(j, kec * dt);
  const nx = mob.position.x + (dx / j) * step;
  const nz = mob.position.z + (dz / j) * step;
  const ny = typeof opsi.pijakanDasar === 'function' ? (opsi.pijakanDasar(nx, nz) ?? mob.position.y) : mob.position.y;
  const hadap = Math.atan2(dx, dz);
  mob.position.set(nx, ny, nz);
  if (mob.rotation) mob.rotation.y = hadap;
  if (typeof putarRodaMobil === 'function') putarRodaMobil(mob, step, 0, { kecepatan: kec, aktif: true, lampuAktif: true });
  if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(mob);
  return false;
}

function _sinkronMuatanDiFlatbed(u, mob, opsi) {
  const vc = u.kendaraanDiangkut;
  if (!vc || !vc.position) return;
  const pf = _posFlatbedCarrier(mob);
  vc.position.set(pf.x, pf.y, pf.z);
  if (vc.rotation) {
    vc.rotation.x = 0;
    vc.rotation.z = 0;
    vc.rotation.y = pf.rotY;
  }
  if (vc.userData && vc.userData.dinamika) {
    vc.userData.dinamika.sedangJatuh = false;
    vc.userData.dinamika.vx = 0;
    vc.userData.dinamika.vz = 0;
  }
  if (typeof putarRodaMobil === 'function') putarRodaMobil(vc, 0, 0, { kecepatan: 0, aktif: false, rollJatuh: 0 });
  if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(vc);
}

function _amankanKendaraanKeImpound(u, vc, lap, opsi) {
  if (!vc || !vc.position) return;
  const slotIdx = u.slotImpoundBerikutnya || 0;
  u.slotImpoundBerikutnya = slotIdx + 1;
  const xSlot = 158.5 + (slotIdx % 4) * 1.65;
  const zSlot = -169.5 - Math.floor(slotIdx / 4) * 2.25;
  const ySlot = typeof opsi.pijakanDasar === 'function' ? (opsi.pijakanDasar(xSlot, zSlot) ?? 0.1) : 0.1;
  vc.position.set(xSlot, ySlot, zSlot);
  if (vc.rotation) {
    vc.rotation.x = 0;
    vc.rotation.y = 0;
    vc.rotation.z = 0;
  }
  if (!vc.userData) vc.userData = {};
  vc.userData.kendaraanKecelakaan = true;
  vc.userData.sedangKecelakaan = false;
  vc.userData.sedangDiangkutPolantas = false;
  vc.userData.sedangHilangCurian = false;
  if (vc.userData.dinamika) {
    vc.userData.dinamika.sedangJatuh = false;
    vc.userData.dinamika.rollJatuh = 0;
    vc.userData.dinamika.vx = 0;
    vc.userData.dinamika.vz = 0;
  }
  if (typeof putarRodaMobil === 'function') putarRodaMobil(vc, 0, 0, { kecepatan: 0, aktif: false, rollJatuh: 0 });
  if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(vc);
  if (lap) {
    lap.kendaraanDiamankan = true;
    lap.statusPolisi = 'diamankan_di_kantor_polisi';
    lap.lokasiAmankan = { x: xSlot, z: zSlot };
    if (lap.entriMotor) {
      const em = lap.entriMotor;
      em.lokasiAmankanPolisi = { x: xSlot, y: ySlot, z: zSlot };
      em.motorSudahDiKantorPolisi = true;
      em.status = em.dicuriSaatLaka && (em.status === 'menunggu_di_kantor_polisi' || em.status === 'lapor_polisi_lalulintas')
        ? em.status
        : 'diamankan_polisi';
      em.menungguDiamankanPolisi = false;
    }
    if (lap.unitHansipPendamping) {
      lap.unitHansipPendamping.statusMotorLaka = 'diamankan_polantas';
      lap.unitHansipPendamping.lokasiMotorKantorPolisi = { x: xSlot, y: ySlot, z: zSlot };
      lap.unitHansipPendamping.laporanMotorLaka = lap;
    }
  }
}

function _sinkronAnimasiPolantas(pol, mode, param, dt) {
  if (!pol) return;
  if (!pol.userData) pol.userData = {};
  pol.userData.animasiAktifPolantas = mode || 'duduk_tunggu';
  if (typeof animasikan === 'function') {
    animasikan(pol, mode || 'duduk_tunggu', param, dt);
  }
}

function perbaruiSemuaPolisiLaluLintas(dt, opsi = {}) {
  const waktu = opsi.waktu || 0;
  for (let i = 0; i < DAFTAR_POLISI_LALULINTAS.length; i++) {
    const u = DAFTAR_POLISI_LALULINTAS[i];
    const pol = u.polisi;
    const mob = u.mobilCarrier;
    if (!pol || !pol.position || typeof pol.position.x !== 'number') continue;
    const mobData = mob && mob.userData && mob.userData.mobilPolisiLaluLintas ? mob.userData.mobilPolisiLaluLintas : null;
    const posPol = typeof _posDuniaAI === 'function' ? _posDuniaAI(pol) : pol.position;

    // Cek batas kewenangan (constraints.js) bila Polisi Lalu Lintas sedang pingsan/dirawat Tim Medis
    const kewenangan = typeof cekKewenanganMenjalankanTugas === 'function'
      ? cekKewenanganMenjalankanTugas('polisi_lalulintas', { karakter: pol, unitPolantas: u })
      : { bolehJalanTugas: true, statusTugas: 'aktif' };
    if (!kewenangan.bolehJalanTugas) {
      u.statusTugas = kewenangan.statusTugas;
      u.dijedaMedis = true;
      if (!u._sudahTurunMedis) {
        u._sudahTurunMedis = true;
        if (typeof _pulihkanSkalaAI === 'function') _pulihkanSkalaAI(pol);
        if (mob && mob.position && (u.fase === 'menuju_tkp' || u.fase === 'bawa_kendaraan_ke_kantor')) {
          if (typeof putarRodaMobil === 'function') putarRodaMobil(mob, 0, 0, { kecepatan: 0, aktif: false, lampuAktif: false });
          if (mobData && typeof mobData.aturSirine === 'function') mobData.aturSirine(false);
          const pTurun = _titikMasukCarrier(mob, u.posMobilAwal);
          const nyT = typeof opsi.pijakanDasar === 'function' ? (opsi.pijakanDasar(pTurun.x, pTurun.z) ?? 0.1) : 0.1;
          if (typeof _aturAktorPosisiAI === 'function') _aturAktorPosisiAI(pol, pTurun.x, nyT, pTurun.z, pTurun.rotY);
        }
      }
      continue;
    } else if (u.dijedaMedis) {
      u.dijedaMedis = false;
      u.statusTugas = 'aktif';
      u._sudahTurunMedis = false;
      if (typeof _resetNavState === 'function') _resetNavState(u.navState);
      if (u.misiLaka) {
        u.fase = 'lari_ke_mobil';
        const pMob = _titikMasukCarrier(mob, u.posMobilAwal);
        u.rute = _buatRutePolantasKeMobil(posPol, pMob);
        u.idxRute = 0;
      } else {
        u.fase = 'siaga';
        u.polPulangMeja = true;
        u.rutePulangMeja = _buatRutePolantasPulangMeja(posPol, u.posKantorStandby);
        u.idxPulangMeja = 0;
      }
      u.waktuFase = 0;
    }

    u.statusTugas = 'aktif';
    u.waktuFase += dt;

    if (mobData && typeof mobData.perbaruiSirine === 'function' && (mobData.sirineAktif || (typeof mobData.isSirineAktif === 'function' && mobData.isSirineAktif()))) {
      mobData.perbaruiSirine(dt, waktu);
    }

    if (u.fase === 'siaga') {
      u.tahapMuat = '';
      if (mobData && typeof mobData.aturRampAngkut === 'function') mobData.aturRampAngkut(0);
      if (u.polPulangMeja) {
        const jDesk = Math.hypot(u.posKantorStandby.x - posPol.x, u.posKantorStandby.z - posPol.z);
        if (jDesk <= 0.65) {
          u.polPulangMeja = false;
          u.rutePulangMeja = [];
          u.idxPulangMeja = 0;
          if (typeof _aturAktorPosisiAI === 'function') {
            _aturAktorPosisiAI(pol, u.posKantorStandby.x, u.posKantorStandby.y, u.posKantorStandby.z, u.posKantorStandby.rotY);
          }
          _sinkronAnimasiPolantas(pol, 'duduk_tunggu', waktu, dt);
        } else {
          if (!u.rutePulangMeja.length) {
            u.rutePulangMeja = _buatRutePolantasPulangMeja(posPol, u.posKantorStandby);
            u.idxPulangMeja = 0;
          }
          const wp = u.rutePulangMeja[Math.min(u.idxPulangMeja, u.rutePulangMeja.length - 1)] || u.posKantorStandby;
          const h = typeof navigasiLangkahAI === 'function'
            ? navigasiLangkahAI(pol, wp, dt, { kecepatan: 4.5, pijakanDasar: opsi.pijakanDasar, aktor: [], pemain: null, kolisi3D: opsi.kolisi3D, stateNav: u.navState, radiusSampai: 0.45 })
            : { sampai: true, menungguPintu: false };
          if (h.sampai && u.idxPulangMeja + 1 < u.rutePulangMeja.length) u.idxPulangMeja += 1;
          else if (h.sampai) {
            u.polPulangMeja = false;
            u.rutePulangMeja = [];
          }
          _sinkronAnimasiPolantas(pol, h.menungguPintu ? 'diam' : 'jalan', waktu, dt);
        }
      } else {
        // Standby duduk rapi di kursi meja kerja POLISI LALU LINTAS dengan sinkronisasi animasi duduk hidup (bukan patung berdiri)
        if (typeof _aturAktorPosisiAI === 'function') {
          _aturAktorPosisiAI(pol, u.posKantorStandby.x, u.posKantorStandby.y, u.posKantorStandby.z, u.posKantorStandby.rotY || 0);
        }
        _sinkronAnimasiPolantas(pol, 'duduk_tunggu', waktu, dt);
      }

      // Pantau otomatis bila ada laporan kecelakaan baru yang belum tertangani oleh petugas manapun
      if (typeof DAFTAR_LAPORAN_LAKA_POLISI !== 'undefined' && Array.isArray(DAFTAR_LAPORAN_LAKA_POLISI)) {
        const lapMenunggu = DAFTAR_LAPORAN_LAKA_POLISI.find(l => l && !l.selesaiDicatat && !l.kendaraanDiamankan && !l.ditugaskanPolantas && !l.ditanganiOleh && l.statusPolisi === 'menunggu_tkp');
        if (lapMenunggu) {
          tugaskanPolisiLaluLintasKeTkp(u, lapMenunggu);
        }
      }
    } else if (u.fase === 'lari_ke_mobil') {
      const vcCek = u.misiLaka && u.misiLaka.kendaraanMotor ? u.misiLaka.kendaraanMotor : null;
      if (u.misiLaka && _apakahKendaraanSudahDiambilPolisiLain(u, u.misiLaka, vcCek)) {
        _batalkanMisiLakaPulangRapi(u, mob, mobData, pol, posPol, 'Kendaraan laka sudah diamankan polisi lain');
        continue;
      }
      const pMob = _titikMasukCarrier(mob, u.posMobilAwal);
      const wp = u.rute[Math.min(u.idxRute, u.rute.length - 1)] || pMob;
      const distMob = Math.hypot(pMob.x - posPol.x, pMob.z - posPol.z);
      if (distMob <= 1.25 && posPol.z > -176.0) {
        u.fase = 'naik_mobil';
        u.waktuFase = 0;
        if (typeof _resetNavState === 'function') _resetNavState(u.navState);
      } else {
        const h = typeof navigasiLangkahAI === 'function'
          ? navigasiLangkahAI(pol, wp, dt, { kecepatan: 6.4, pijakanDasar: opsi.pijakanDasar, aktor: [], pemain: null, kolisi3D: opsi.kolisi3D, stateNav: u.navState, radiusSampai: 0.55 })
          : { sampai: true, menungguPintu: false };
        _sinkronAnimasiPolantas(pol, h.menungguPintu ? 'diam' : 'lari', waktu, dt);
        if (h.sampai) {
          if (u.idxRute + 1 < u.rute.length) u.idxRute += 1;
          else {
            u.fase = 'naik_mobil';
            u.waktuFase = 0;
            if (typeof _resetNavState === 'function') _resetNavState(u.navState);
          }
        }
      }
    } else if (u.fase === 'naik_mobil') {
      const pMob = _titikMasukCarrier(mob, u.posMobilAwal);
      if (typeof _aturAktorPosisiAI === 'function') {
        _aturAktorPosisiAI(pol, pMob.x, posPol.y, pMob.z, (mob && mob.rotation ? mob.rotation.y : 0) - Math.PI * 0.5);
      }
      if (mobData && typeof mobData.aturPintuSupir === 'function') mobData.aturPintuSupir(1);
      _sinkronAnimasiPolantas(pol, 'masuk_mobil', Math.min(1, u.waktuFase / 0.8), dt);
      if (u.waktuFase >= 0.8) {
        if (mobData && typeof mobData.aturPintuSupir === 'function') mobData.aturPintuSupir(0);
        if (mobData && typeof mobData.aturSirine === 'function') mobData.aturSirine(true);
        const tujuan = u.titikParkirTKP || u.lokasiTKP || { x: 40, z: -6 };
        u.jalurMobil = typeof _buatJalurMobilPolisi === 'function'
          ? _buatJalurMobilPolisi(mob ? mob.position : u.posMobilAwal, tujuan, false)
          : [{ x: tujuan.x, z: tujuan.z }];
        u.idxMobil = 0;
        u.fase = 'menuju_tkp';
        u.waktuFase = 0;
        if (typeof _tempatkanDiKursiMobilPolisi === 'function') {
          _tempatkanDiKursiMobilPolisi(pol, mob, 'kursiSupir', 'duduk', waktu, dt);
        }
        if (pol.userData) pol.userData.animasiAktifPolantas = 'duduk';
      }
    } else if (u.fase === 'menuju_tkp') {
      const vcCekTkp = u.misiLaka && u.misiLaka.kendaraanMotor ? u.misiLaka.kendaraanMotor : null;
      if (u.misiLaka && _apakahKendaraanSudahDiambilPolisiLain(u, u.misiLaka, vcCekTkp)) {
        _batalkanMisiLakaPulangRapi(u, mob, mobData, pol, posPol, 'Kendaraan laka sudah diamankan polisi lain');
        if (typeof _tempatkanDiKursiMobilPolisi === 'function') {
          _tempatkanDiKursiMobilPolisi(pol, mob, 'kursiSupir', 'duduk', waktu, dt);
        }
        continue;
      }
      // Gerakkan mobil carrier TERLEBIH DAHULU lalu tempatkan supir di kursiSupir agar nol lag 1-frame!
      const sampaiTKP = _gerakCarrierPolantas(u, dt, 19.0, opsi);
      if (typeof _tempatkanDiKursiMobilPolisi === 'function') {
        _tempatkanDiKursiMobilPolisi(pol, mob, 'kursiSupir', 'duduk', waktu, dt);
      }
      if (pol.userData) pol.userData.animasiAktifPolantas = 'duduk';
      if (sampaiTKP) {
        u.fase = 'keluar_mobil_tkp';
        u.waktuFase = 0;
      }
    } else if (u.fase === 'keluar_mobil_tkp') {
      if (typeof _pulihkanSkalaAI === 'function') _pulihkanSkalaAI(pol);
      if (mobData && typeof mobData.aturPintuSupir === 'function') mobData.aturPintuSupir(1);
      const pKeluar = _titikMasukCarrier(mob, u.posMobilAwal);
      const ny = typeof opsi.pijakanDasar === 'function' ? (opsi.pijakanDasar(pKeluar.x, pKeluar.z) ?? 0.1) : 0.1;
      if (typeof _aturAktorPosisiAI === 'function') _aturAktorPosisiAI(pol, pKeluar.x, ny, pKeluar.z, pKeluar.rotY);
      _sinkronAnimasiPolantas(pol, 'keluar_mobil', Math.min(1, u.waktuFase / 0.65), dt);
      if (u.waktuFase >= 0.65) {
        if (mobData && typeof mobData.aturPintuSupir === 'function') mobData.aturPintuSupir(0);
        u.fase = 'catat_tkp';
        u.waktuFase = 0;
      }
    } else if (u.fase === 'catat_tkp') {
      const vcCekCatat = u.misiLaka && u.misiLaka.kendaraanMotor ? u.misiLaka.kendaraanMotor : null;
      if (u.misiLaka && vcCekCatat && _apakahKendaraanSudahDiambilPolisiLain(u, u.misiLaka, vcCekCatat)) {
        _batalkanMisiLakaPulangRapi(u, mob, mobData, pol, posPol, 'Kendaraan laka sudah diamankan polisi lain');
        continue;
      }
      const targetLihat = u.lokasiTKP || (mob ? mob.position : posPol);
      const hadapTKP = Math.atan2(targetLihat.x - posPol.x, targetLihat.z - posPol.z);
      if (typeof _aturAktorPosisiAI === 'function') _aturAktorPosisiAI(pol, posPol.x, posPol.y, posPol.z, hadapTKP);
      _sinkronAnimasiPolantas(pol, 'smartphone', (u.waktuFase * 0.55) % 1, dt);
      if (mobData && typeof mobData.aturRampAngkut === 'function') {
        mobData.aturRampAngkut(Math.min(1, u.waktuFase / 1.0));
      }
      if (u.waktuFase >= 1.6) {
        if (u.misiLaka) {
          u.misiLaka.selesaiDicatat = true;
          u.misiLaka.statusPolisi = 'dicatat_polantas';
        }
        const vcLaka = u.misiLaka && u.misiLaka.kendaraanMotor ? u.misiLaka.kendaraanMotor : null;
        if (vcLaka && vcLaka.position) {
          u.fase = 'muat_kendaraan';
          u.waktuFase = 0;
          u.tahapMuat = 'angkat';
          u._posAwalMuat = {
            x: vcLaka.position.x,
            y: vcLaka.position.y,
            z: vcLaka.position.z,
            rotX: vcLaka.rotation ? (vcLaka.rotation.x || 0) : 0,
            rotY: vcLaka.rotation ? (vcLaka.rotation.y || 0) : 0,
            rotZ: vcLaka.rotation ? (vcLaka.rotation.z || 0) : 0
          };
        } else {
          // Kecelakaan pejalan kaki tanpa kendaraan motor rusak -> langsung selesai & pulang
          if (mobData && typeof mobData.aturRampAngkut === 'function') mobData.aturRampAngkut(0);
          u.totalLakaDitangani += 1;
          u.misiLaka = null;
          u.fase = 'naik_mobil_pulang';
          u.waktuFase = 0;
        }
      }
    } else if (u.fase === 'muat_kendaraan') {
      // Koreografi pengangkutan realistis 3 tahap (total 3.4 detik):
      // Tahap 1 (0.0..1.0s): 'angkat_kendaraan' — menegakkan motor jatuh & memposisikan di kaki ramp (z=-4.22)
      // Tahap 2 (1.0..2.5s): 'dorong_naik_ramp' — mendorong motor menggelinding naik melintasi ramp miring ke dek flatbed
      // Tahap 3 (2.5..3.4s): 'ikat_kendaraan'   — mengikat strap di dek flatbed sembari ramp hidrolik terlipat naik
      const vcLaka = u.misiLaka && u.misiLaka.kendaraanMotor ? u.misiLaka.kendaraanMotor : null;
      if (!vcLaka || !vcLaka.position || _apakahKendaraanSudahDiambilPolisiLain(u, u.misiLaka, vcLaka)) {
        _batalkanMisiLakaPulangRapi(u, mob, mobData, pol, posPol, 'Kendaraan laka sudah diamankan polisi lain');
        continue;
      }
      const tMuat = u.waktuFase;
      const pKaki = _posLokalCarrier(mob, 0, 0.04, -4.22, 0);
      const pf = _posFlatbedCarrier(mob);

      if (tMuat < 1.0) {
        u.tahapMuat = 'angkat';
        const p1 = Math.max(0, Math.min(1, tMuat / 1.0));
        if (mobData && typeof mobData.aturRampAngkut === 'function') mobData.aturRampAngkut(1);
        if (vcLaka && vcLaka.position) {
          if (!u._posAwalMuat) {
            u._posAwalMuat = {
              x: vcLaka.position.x, y: vcLaka.position.y, z: vcLaka.position.z,
              rotX: vcLaka.rotation ? vcLaka.rotation.x : 0,
              rotY: vcLaka.rotation ? vcLaka.rotation.y : 0,
              rotZ: vcLaka.rotation ? vcLaka.rotation.z : 0
            };
          }
          const sm = p1 * p1 * (3 - 2 * p1);
          const vx = u._posAwalMuat.x + (pKaki.x - u._posAwalMuat.x) * sm;
          const vy = u._posAwalMuat.y + (pKaki.y - u._posAwalMuat.y) * sm;
          const vz = u._posAwalMuat.z + (pKaki.z - u._posAwalMuat.z) * sm;
          vcLaka.position.set(vx, vy, vz);
          if (vcLaka.rotation) {
            vcLaka.rotation.x = (u._posAwalMuat.rotX || 0) * (1 - sm);
            vcLaka.rotation.z = (u._posAwalMuat.rotZ || 0) * (1 - sm);
            vcLaka.rotation.y = pf.rotY;
          }
          if (vcLaka.userData && vcLaka.userData.dinamika) {
            vcLaka.userData.dinamika.sedangJatuh = false;
            vcLaka.userData.dinamika.rollJatuh = (vcLaka.userData.dinamika.rollJatuh || 0) * (1 - sm);
          }
          if (typeof putarRodaMobil === 'function') putarRodaMobil(vcLaka, 0, 0, { kecepatan: 0, aktif: false, rollJatuh: 0 });
          if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(vcLaka);
          // Polantas berdiri tepat di samping kendaraan, menghadap ke motor sambil mengangkat & menegakkan
          const pPolAngkat = _posLokalCarrier(mob, 0.85, 0, -4.15, -Math.PI * 0.5);
          const nyP = typeof opsi.pijakanDasar === 'function' ? (opsi.pijakanDasar(pPolAngkat.x, pPolAngkat.z) ?? 0.1) : 0.1;
          const hadapVc = Math.atan2(vx - pPolAngkat.x, vz - pPolAngkat.z);
          if (typeof _aturAktorPosisiAI === 'function') _aturAktorPosisiAI(pol, pPolAngkat.x, nyP, pPolAngkat.z, hadapVc);
        }
        _sinkronAnimasiPolantas(pol, 'angkat_kendaraan', p1, dt);
      } else if (tMuat < 2.5) {
        u.tahapMuat = 'dorong_naik';
        const p2 = Math.max(0, Math.min(1, (tMuat - 1.0) / 1.5));
        if (mobData && typeof mobData.aturRampAngkut === 'function') mobData.aturRampAngkut(1);
        let zL, yL, pitchX;
        if (p2 <= 0.55) {
          // Menggelinding mendaki ramp hidrolik miring (z: -4.22 -> -2.86, y: 0.04 -> 0.76)
          const s = p2 / 0.55;
          zL = -4.22 + (-2.86 - (-4.22)) * s;
          yL = 0.04 + (0.76 - 0.04) * s;
          pitchX = -0.44 * Math.sin(Math.min(1, s * 1.15) * Math.PI * 0.5);
        } else {
          // Maju datar di atas rel dek flatbed menuju wheel-chock depan (z: -2.86 -> -1.16, y: 0.76)
          const s = (p2 - 0.55) / 0.45;
          zL = -2.86 + (-1.16 - (-2.86)) * s;
          yL = 0.76;
          pitchX = -0.44 * Math.max(0, 1 - s * 2.5);
        }
        if (vcLaka && vcLaka.position) {
          const pVc = _posLokalCarrier(mob, 0, yL, zL, 0);
          vcLaka.position.set(pVc.x, pVc.y, pVc.z);
          if (vcLaka.rotation) {
            vcLaka.rotation.x = pitchX;
            vcLaka.rotation.z = 0;
            vcLaka.rotation.y = pf.rotY;
          }
          if (vcLaka.userData && vcLaka.userData.dinamika) {
            vcLaka.userData.dinamika.sedangJatuh = false;
            vcLaka.userData.dinamika.rollJatuh = 0;
          }
          if (typeof putarRodaMobil === 'function') putarRodaMobil(vcLaka, 2.2 * dt, 0, { kecepatan: 2.2, aktif: true, rollJatuh: 0 });
          if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(vcLaka);
        }
        // Polantas melangkah mendorong tepat di belakang/samping kendaraan lalu bergeser ke samping bak saat kendaraan di atas dek
        const sisiGeser = p2 > 0.45 ? Math.min(1, (p2 - 0.45) / 0.35) : 0;
        const lxPol = 0.32 + sisiGeser * 1.12;
        const lzPol = Math.min(-1.55, zL - 0.85 + sisiGeser * 0.55);
        const pPolDorong = _posLokalCarrier(mob, lxPol, 0, lzPol, -sisiGeser * 0.75);
        const nyD = typeof opsi.pijakanDasar === 'function' ? (opsi.pijakanDasar(pPolDorong.x, pPolDorong.z) ?? 0.1) : 0.1;
        if (typeof _aturAktorPosisiAI === 'function') _aturAktorPosisiAI(pol, pPolDorong.x, nyD, pPolDorong.z, pPolDorong.rotY);
        _sinkronAnimasiPolantas(pol, 'dorong_naik_ramp', waktu, dt);
      } else {
        u.tahapMuat = 'ikat';
        const p3 = Math.max(0, Math.min(1, (tMuat - 2.5) / 0.9));
        if (mobData && typeof mobData.aturRampAngkut === 'function') {
          mobData.aturRampAngkut(Math.max(0, 1 - p3 * 1.15));
        }
        if (vcLaka && vcLaka.position) {
          vcLaka.position.set(pf.x, pf.y, pf.z);
          if (vcLaka.rotation) {
            vcLaka.rotation.x = 0;
            vcLaka.rotation.z = 0;
            vcLaka.rotation.y = pf.rotY;
          }
          if (typeof putarRodaMobil === 'function') putarRodaMobil(vcLaka, 0, 0, { kecepatan: 0, aktif: false, rollJatuh: 0 });
          if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(vcLaka);
        }
        // Polantas berdiri di samping rel pengikat bak flatbed mengencangkan tali strap
        const pPolIkat = _posLokalCarrier(mob, 1.46, 0, -1.20, -Math.PI * 0.5);
        const nyI = typeof opsi.pijakanDasar === 'function' ? (opsi.pijakanDasar(pPolIkat.x, pPolIkat.z) ?? 0.1) : 0.1;
        if (typeof _aturAktorPosisiAI === 'function') _aturAktorPosisiAI(pol, pPolIkat.x, nyI, pPolIkat.z, pPolIkat.rotY);
        _sinkronAnimasiPolantas(pol, 'ikat_kendaraan', p3, dt);
      }

      if (tMuat >= 3.4) {
        u._posAwalMuat = null;
        u.tahapMuat = '';
        if (vcLaka) {
          u.kendaraanDiangkut = vcLaka;
          if (!vcLaka.userData) vcLaka.userData = {};
          vcLaka.userData.sedangDiangkutPolantas = true;
          u.totalKendaraanDiangkut += 1;
        }
        if (mobData && typeof mobData.aturRampAngkut === 'function') mobData.aturRampAngkut(0);
        u.fase = 'naik_mobil_pulang';
        u.waktuFase = 0;
      }
    } else if (u.fase === 'naik_mobil_pulang') {
      const pMob = _titikMasukCarrier(mob, u.posMobilAwal);
      if (typeof _aturAktorPosisiAI === 'function') {
        _aturAktorPosisiAI(pol, pMob.x, posPol.y, pMob.z, (mob && mob.rotation ? mob.rotation.y : 0) - Math.PI * 0.5);
      }
      if (mobData && typeof mobData.aturPintuSupir === 'function') mobData.aturPintuSupir(1);
      _sinkronAnimasiPolantas(pol, 'masuk_mobil', Math.min(1, u.waktuFase / 0.75), dt);
      _sinkronMuatanDiFlatbed(u, mob, opsi);
      if (u.waktuFase >= 0.75) {
        if (mobData && typeof mobData.aturPintuSupir === 'function') mobData.aturPintuSupir(0);
        u.jalurMobil = typeof _buatJalurMobilPolisi === 'function'
          ? _buatJalurMobilPolisi(mob ? mob.position : u.posMobilAwal, u.posMobilAwal, true)
          : [{ x: u.posMobilAwal.x, z: u.posMobilAwal.z }];
        u.idxMobil = 0;
        u.fase = 'bawa_kendaraan_ke_kantor';
        u.waktuFase = 0;
        if (typeof _tempatkanDiKursiMobilPolisi === 'function') {
          _tempatkanDiKursiMobilPolisi(pol, mob, 'kursiSupir', 'duduk', waktu, dt);
        }
        if (pol.userData) pol.userData.animasiAktifPolantas = 'duduk';
      }
    } else if (u.fase === 'bawa_kendaraan_ke_kantor') {
      // Gerakkan truk carrier TERLEBIH DAHULU lalu sinkronkan kursi supir & muatan flatbed agar nol lag 1-frame!
      const sampaiKantor = _gerakCarrierPolantas(u, dt, 19.5, opsi);
      if (typeof _tempatkanDiKursiMobilPolisi === 'function') {
        _tempatkanDiKursiMobilPolisi(pol, mob, 'kursiSupir', 'duduk', waktu, dt);
      }
      if (pol.userData) pol.userData.animasiAktifPolantas = 'duduk';
      _sinkronMuatanDiFlatbed(u, mob, opsi);
      if (sampaiKantor) {
        if (mob && mob.position) {
          mob.position.set(u.posMobilAwal.x, u.posMobilAwal.y, u.posMobilAwal.z);
          if (mob.rotation) mob.rotation.y = u.posMobilAwal.rotY || 0;
          if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(mob);
        }
        _sinkronMuatanDiFlatbed(u, mob, opsi);
        if (typeof _pulihkanSkalaAI === 'function') _pulihkanSkalaAI(pol);
        const pTurun = _titikMasukCarrier(mob, u.posMobilAwal);
        const ny = typeof opsi.pijakanDasar === 'function' ? (opsi.pijakanDasar(pTurun.x, pTurun.z) ?? 0.1) : 0.1;
        if (typeof _aturAktorPosisiAI === 'function') _aturAktorPosisiAI(pol, pTurun.x, ny, pTurun.z, pTurun.rotY);
        u.fase = 'turunkan_kendaraan';
        u.waktuFase = 0;
        u.tahapMuat = 'turun_ramp';
      }
    } else if (u.fase === 'turunkan_kendaraan') {
      const vcTurun = u.kendaraanDiangkut;
      const tTurun = u.waktuFase;
      const durasiTurun = vcTurun ? 2.4 : 0.5;

      if (vcTurun && vcTurun.position) {
        const pf = _posFlatbedCarrier(mob);
        if (tTurun < 0.6) {
          u.tahapMuat = 'buka_ramp';
          const pB = Math.min(1, tTurun / 0.55);
          if (mobData && typeof mobData.aturRampAngkut === 'function') mobData.aturRampAngkut(pB);
          _sinkronMuatanDiFlatbed(u, mob, opsi);
          const pWalk = _posLokalCarrier(mob, 1.45, 0, 1.16 + (-2.55 - 1.16) * pB, Math.PI);
          const nyW = typeof opsi.pijakanDasar === 'function' ? (opsi.pijakanDasar(pWalk.x, pWalk.z) ?? 0.1) : 0.1;
          if (typeof _aturAktorPosisiAI === 'function') _aturAktorPosisiAI(pol, pWalk.x, nyW, pWalk.z, pWalk.rotY);
          _sinkronAnimasiPolantas(pol, 'jalan', waktu, dt);
        } else if (tTurun < 1.9) {
          u.tahapMuat = 'turun_ramp';
          const pT = Math.max(0, Math.min(1, (tTurun - 0.6) / 1.3));
          if (mobData && typeof mobData.aturRampAngkut === 'function') mobData.aturRampAngkut(1);
          let zL, yL, pitchX;
          if (pT <= 0.45) {
            const s = pT / 0.45;
            zL = -1.16 + (-2.86 - (-1.16)) * s;
            yL = 0.76;
            pitchX = -0.44 * Math.max(0, (s - 0.55) / 0.45);
          } else {
            const s = (pT - 0.45) / 0.55;
            zL = -2.86 + (-4.30 - (-2.86)) * s;
            yL = 0.76 * (1 - s);
            pitchX = -0.44 * (1 - s);
          }
          const pVc = _posLokalCarrier(mob, 0, yL, zL, 0);
          vcTurun.position.set(pVc.x, pVc.y, pVc.z);
          if (vcTurun.rotation) {
            vcTurun.rotation.x = pitchX;
            vcTurun.rotation.z = 0;
            vcTurun.rotation.y = pf.rotY;
          }
          if (typeof putarRodaMobil === 'function') putarRodaMobil(vcTurun, -2.0 * dt, 0, { kecepatan: 2.0, aktif: true, rollJatuh: 0 });
          if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(vcTurun);
          // Polantas menuntun mundur hati-hati kendaraan turun melintasi ramp
          const pPolTur = _posLokalCarrier(mob, 0.76, 0, Math.min(-2.95, zL - 0.85), 0);
          const nyT = typeof opsi.pijakanDasar === 'function' ? (opsi.pijakanDasar(pPolTur.x, pPolTur.z) ?? 0.1) : 0.1;
          if (typeof _aturAktorPosisiAI === 'function') _aturAktorPosisiAI(pol, pPolTur.x, nyT, pPolTur.z, pPolTur.rotY);
          _sinkronAnimasiPolantas(pol, 'turunkan_ramp', waktu, dt);
        } else {
          u.tahapMuat = 'tutup_ramp';
          const pC = Math.max(0, Math.min(1, (tTurun - 1.9) / 0.5));
          if (mobData && typeof mobData.aturRampAngkut === 'function') mobData.aturRampAngkut(1 - pC);
          _sinkronAnimasiPolantas(pol, 'turunkan_ramp', waktu, dt);
        }
      } else {
        if (mobData && typeof mobData.aturRampAngkut === 'function') mobData.aturRampAngkut(0);
        _sinkronAnimasiPolantas(pol, 'jalan', waktu, dt);
      }

      if (tTurun >= durasiTurun) {
        u.tahapMuat = '';
        if (mobData && typeof mobData.aturRampAngkut === 'function') mobData.aturRampAngkut(0);
        if (mobData && typeof mobData.aturSirine === 'function') mobData.aturSirine(false);
        if (u.kendaraanDiangkut) {
          _amankanKendaraanKeImpound(u, u.kendaraanDiangkut, u.misiLaka, opsi);
          u.kendaraanDiangkut = null;
          u.totalLakaDitangani += 1;
        }
        u.misiLaka = null;
        u.lokasiTKP = null;
        u.fase = 'siaga';
        u.polPulangMeja = true;
        const posPolAkhir = typeof _posDuniaAI === 'function' ? _posDuniaAI(pol) : pol.position;
        u.rutePulangMeja = _buatRutePolantasPulangMeja(posPolAkhir, u.posKantorStandby);
        u.idxPulangMeja = 0;
        u.waktuFase = 0;
      }
    }
  }
}

