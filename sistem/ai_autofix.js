// ============================================================================
// SISTEM AI AUTO-FIX & SELF-HEALING WATCHDOG (sistem/ai_autofix.js)
// Memantau seluruh agen AI (Hansip, Polisi Lalu Lintas & Mobil Derek, Polisi
// Patroli & Penjahat, Unit Medis & Ambulan, Warga Kota AI, serta Traffic AI)
// secara real-time untuk mendeteksi kondisi STUCK / ERROR / koordinat invalid,
// lalu mengambil keputusan pemulihan berjenjang secara otomatis:
//   Tahap 1 (>= 4.0d)  : Reroute / Unstick (hitung ulang jalur & bebaskan kolisi)
//   Tahap 2 (>= 8.5d)  : Lompat Fase / Selesaikan Transisi (mis. tarik motor impound / maju ke TKP)
//   Tahap 3 (>= 14.0d atau ERROR fatal koordinat) : Respawn bersih ke pos/markas asal
// ============================================================================

const AI_AUTOFIX = {
  aktif: true,
  ambangPulihRingan: 4.0,
  ambangPulihSedang: 8.5,
  ambangRespawn: 14.0,
  totalPerbaikan: 0,
  totalReroute: 0,
  totalLompatFase: 0,
  totalRespawn: 0,
  waktuTerakhir: 0,
  riwayat: [] // [{ waktu, id, nama, fase, masalah, keputusan, detail }]
};

const _pelacakAutoFix = new Map();

function aturAIAutoFix(aktif) {
  AI_AUTOFIX.aktif = !!aktif;
  return AI_AUTOFIX.aktif;
}

function resetAIAutoFix() {
  _pelacakAutoFix.clear();
  AI_AUTOFIX.totalPerbaikan = 0;
  AI_AUTOFIX.totalReroute = 0;
  AI_AUTOFIX.totalLompatFase = 0;
  AI_AUTOFIX.totalRespawn = 0;
  AI_AUTOFIX.waktuTerakhir = 0;
  AI_AUTOFIX.riwayat = [];
}

function ambilRingkasanAIAutoFix() {
  return {
    aktif: AI_AUTOFIX.aktif,
    totalPerbaikan: AI_AUTOFIX.totalPerbaikan,
    totalReroute: AI_AUTOFIX.totalReroute,
    totalLompatFase: AI_AUTOFIX.totalLompatFase,
    totalRespawn: AI_AUTOFIX.totalRespawn,
    terakhir: AI_AUTOFIX.riwayat.length ? AI_AUTOFIX.riwayat[AI_AUTOFIX.riwayat.length - 1] : null,
    riwayat: AI_AUTOFIX.riwayat.slice(-8)
  };
}

function _catatKeputusanAutoFix(waktu, id, nama, fase, masalah, keputusan, detail, idStatusReset) {
  AI_AUTOFIX.totalPerbaikan += 1;
  if (keputusan.includes('respawn')) AI_AUTOFIX.totalRespawn += 1;
  else if (keputusan.includes('reroute') || keputusan.includes('unstick')) AI_AUTOFIX.totalReroute += 1;
  else AI_AUTOFIX.totalLompatFase += 1;

  AI_AUTOFIX.riwayat.push({
    waktu: Number((waktu || 0).toFixed(1)),
    id,
    nama,
    fase: String(fase || '-'),
    masalah,
    keputusan,
    detail
  });
  if (AI_AUTOFIX.riwayat.length > 30) AI_AUTOFIX.riwayat.shift();

  if (typeof resetPelacakStatusEntitas === 'function' && idStatusReset) {
    resetPelacakStatusEntitas(idStatusReset);
  }
}

function _posInvalidAutoFix(pos) {
  if (!pos || !Number.isFinite(pos.x) || !Number.isFinite(pos.y) || !Number.isFinite(pos.z)) return true;
  if (pos.y < -15 || pos.y > 220 || Math.abs(pos.x) > 410 || Math.abs(pos.z) > 410) return true;
  return false;
}

function _pijakanAmanAutoFix(x, z, opsi) {
  if (opsi && typeof opsi.pijakanDasar === 'function') {
    const h = opsi.pijakanDasar(x, z);
    if (typeof h === 'number' && Number.isFinite(h)) return h;
  }
  return 0.12;
}

function _tempatkanObjekAman(obj, x, z, rotY, opsi, yOverride) {
  if (!obj || !obj.position) return;
  const ny = Number.isFinite(yOverride) ? yOverride : _pijakanAmanAutoFix(x, z, opsi);
  if (typeof obj.position.set === 'function') obj.position.set(x, ny, z);
  else { obj.position.x = x; obj.position.y = ny; obj.position.z = z; }
  if (obj.rotation) {
    obj.rotation.x = 0;
    obj.rotation.z = 0;
    if (Number.isFinite(rotY)) obj.rotation.y = rotY;
  }
  if (typeof sinkronKotakKendaraan === 'function' && obj.userData && obj.userData.kendaraan) {
    sinkronKotakKendaraan(obj);
  }
}

function _resetNavAman(nav) {
  if (!nav) return;
  if (typeof _resetNavState === 'function') {
    _resetNavState(nav);
  } else {
    nav.timerStuck = 0;
    nav.waktuStuckTotal = 0;
    nav.timerDetour = 0;
    if (Array.isArray(nav.jalurDetour)) nav.jalurDetour.length = 0;
  }
}

function _evaluasiPelacakAutoFix(id, pos, fase, harusGerak, waktu, timerNav = 0) {
  if (_posInvalidAutoFix(pos)) {
    _pelacakAutoFix.delete(id);
    return { tingkat: 3, durasi: 99, alasan: 'koordinat_invalid' };
  }
  if (!harusGerak) {
    _pelacakAutoFix.delete(id);
    return { tingkat: 0, durasi: 0, alasan: '' };
  }

  let st = _pelacakAutoFix.get(id);
  if (!st || st.fase !== fase) {
    st = { x: pos.x, z: pos.z, waktuMulai: waktu, fase, tahap: 0 };
    _pelacakAutoFix.set(id, st);
    return { tingkat: 0, durasi: 0, alasan: '' };
  }

  const pindah = Math.hypot(pos.x - st.x, pos.z - st.z);
  if (pindah >= 0.35) {
    st.x = pos.x;
    st.z = pos.z;
    st.waktuMulai = waktu;
    st.tahap = 0;
    return { tingkat: 0, durasi: 0, alasan: '' };
  }

  const durasi = Math.max(waktu - st.waktuMulai, Number(timerNav || 0));
  if (durasi >= AI_AUTOFIX.ambangRespawn && st.tahap < 3) {
    st.tahap = 3;
    return { tingkat: 3, durasi, alasan: `stuck_${Math.round(durasi)}d` };
  }
  if (durasi >= AI_AUTOFIX.ambangPulihSedang && st.tahap < 2) {
    st.tahap = 2;
    return { tingkat: 2, durasi, alasan: `stuck_${Math.round(durasi)}d` };
  }
  if (durasi >= AI_AUTOFIX.ambangPulihRingan && st.tahap < 1) {
    st.tahap = 1;
    return { tingkat: 1, durasi, alasan: `stuck_${Math.round(durasi)}d` };
  }
  return { tingkat: 0, durasi, alasan: '' };
}

function _pulihkanHansip(u, idx, waktu, opsi) {
  if (!u || !u.hansip) return;
  const hsp = u.hansip;
  const fase = u.fase || 'siaga';
  const id = `af_hansip_${u.id || idx}`;
  const idStatus = [`hansip_${u.id || idx}`, `obj_mothsp_${idx}`];
  const harusGerak = !u.hanDijedaMedis && (typeof _faseHarusBergerak === 'function' ? _faseHarusBergerak(fase) : (fase !== 'siaga' && fase !== 'siaga_pos'));
  const ev = _evaluasiPelacakAutoFix(id, hsp.position, fase, harusGerak, waktu, u.navState ? u.navState.timerStuck : 0);
  if (!ev.tingkat) return;

  const nama = u.peran === 'pendamping' ? 'Hansip 2 (Motor)' : 'Hansip 1 (Patroli)';
  const posStandby = u.posStandby || { x: 54.0, y: 0.61, z: 112.0, rotY: 0 };
  const posMotorAwal = u.posMotorAwal || { x: 58.2, y: 0.12, z: 114.8, rotY: 0 };

  if (ev.tingkat === 1) {
    // Tahap 1: Reroute & unstick halus
    _resetNavAman(u.navState);
    if (Array.isArray(u.ruteJalan)) u.ruteJalan = [];
    u.idxRute = 0;
    if (hsp.position && Number.isFinite(hsp.position.x)) {
      const geserX = hsp.position.x + (idx % 2 === 0 ? 0.85 : -0.85);
      const geserZ = hsp.position.z + 0.85;
      _tempatkanObjekAman(hsp, geserX, geserZ, hsp.rotation ? hsp.rotation.y : 0, opsi);
    }
    _catatKeputusanAutoFix(waktu, id, nama, fase, ev.alasan, 'reroute_unstick', 'Reset navigasi & geser keluar hambatan', idStatus);
  } else if (ev.tingkat === 2) {
    // Tahap 2: Keputusan kontekstual per fase (khususnya ambil_motor_kantor_polisi agar tidak deadlock menunggu Polantas)
    _resetNavAman(u.navState);
    if (fase === 'ambil_motor_kantor_polisi') {
      const mot = u.motorHansip;
      if (mot && mot.position) {
        const xSlot = 158.5 + (idx % 3) * 1.6;
        const zSlot = -169.5;
        _tempatkanObjekAman(mot, xSlot, zSlot, 0, opsi);
        if (mot.userData) {
          mot.userData.kendaraanKecelakaan = false;
          mot.userData.sedangKecelakaan = false;
          mot.userData.sedangDiangkutPolantas = false;
          if (mot.userData.dinamika) { mot.userData.dinamika.sedangJatuh = false; mot.userData.dinamika.rollJatuh = 0; }
          if (mot.userData.kendaraan) mot.userData.kendaraan.rollJatuh = 0;
        }
        _tempatkanObjekAman(hsp, xSlot - 1.2, zSlot + 0.8, Math.PI * 0.5, opsi);
        u.statusMotorLaka = null;
        u.laporanMotorLaka = null;
        u.lokasiMotorKantorPolisi = null;
        u.fase = 'naik_motor_kantor_polisi';
        u.waktuFase = 0;
      } else {
        u.fase = 'naik_bangku_pos';
        u.waktuFase = 0;
      }
      _pelacakAutoFix.delete(id);
      _catatKeputusanAutoFix(waktu, id, nama, fase, ev.alasan, 'lompat_fase_ambil_motor', 'Motor diamankan ke Kantor Polisi & Hansip lanjut naik motor pulang', idStatus);
    } else {
      u.fase = 'naik_bangku_pos';
      u.ruteJalan = [];
      u.idxRute = 0;
      u.waktuFase = 0;
      _pelacakAutoFix.delete(id);
      _catatKeputusanAutoFix(waktu, id, nama, fase, ev.alasan, 'lompat_fase_pulang_pos', 'Melewati fase macet & kembali ke Pos Ronda', idStatus);
    }
  } else {
    // Tahap 3: Respawn bersih Hansip & motornya ke Pos Ronda
    _resetNavAman(u.navState);
    _tempatkanObjekAman(hsp, posStandby.x, posStandby.z, posStandby.rotY || 0, opsi, posStandby.y);
    if (u.motorHansip && u.motorHansip.position) {
      _tempatkanObjekAman(u.motorHansip, posMotorAwal.x, posMotorAwal.z, posMotorAwal.rotY || 0, opsi, posMotorAwal.y);
      if (u.motorHansip.userData) {
        u.motorHansip.userData.kendaraanKecelakaan = false;
        u.motorHansip.userData.sedangKecelakaan = false;
        u.motorHansip.userData.sedangDiangkutPolantas = false;
        if (u.motorHansip.userData.dinamika) {
          u.motorHansip.userData.dinamika.sedangJatuh = false;
          u.motorHansip.userData.dinamika.rollJatuh = 0;
          u.motorHansip.userData.dinamika.vx = 0;
          u.motorHansip.userData.dinamika.vz = 0;
        }
        if (u.motorHansip.userData.kendaraan) {
          u.motorHansip.userData.kendaraan.rollJatuh = 0;
          u.motorHansip.userData.kendaraan.sudutWheelie = 0;
        }
      }
    }
    u.fase = 'siaga';
    u.waktuFase = 0;
    u.hanDijedaMedis = false;
    u.statusMotorLaka = null;
    u.laporanMotorLaka = null;
    u.ruteJalan = [];
    u.idxRute = 0;
    _pelacakAutoFix.delete(id);
    _catatKeputusanAutoFix(waktu, id, nama, fase, ev.alasan, 'respawn_pos_ronda', 'Respawn bersih Hansip & motor patroli ke Pos Ronda', idStatus);
  }
}

function _pulihkanPolantas(u, idx, waktu, opsi) {
  if (!u || !u.polisi) return;
  const pol = u.polisi;
  const mob = u.mobilCarrier;
  const fase = u.polPulangMeja ? `${u.fase}:pulang_meja` : (u.fase || 'siaga');
  const id = `af_polantas_${u.id || idx}`;
  const idStatus = [`polantas_${u.id || idx}`, `obj_carrier_${idx}`];
  const cekPos = (mob && mob.position && (u.fase === 'menuju_tkp' || u.fase === 'bawa_kendaraan_ke_kantor'))
    ? mob.position
    : pol.position;
  const harusGerak = !u.dijedaMedis && (u.polPulangMeja || ['lari_ke_mobil', 'menuju_tkp', 'bawa_kendaraan_ke_kantor'].includes(u.fase));
  const ev = _evaluasiPelacakAutoFix(id, cekPos, fase, harusGerak, waktu, u.navState ? u.navState.timerStuck : 0);
  if (!ev.tingkat) return;

  const posMobAwal = u.posMobilAwal || { x: 139.5, y: 0.1, z: -166.5, rotY: 0 };
  const posMeja = u.posKantorStandby || { x: 141.5, y: 0.1, z: -183.4, rotY: 0 };
  const mobData = mob && mob.userData && mob.userData.mobilPolisiLaluLintas;

  if (ev.tingkat === 1) {
    // Tahap 1: Hitung ulang jalur mobil derek / rute jalan kaki Polantas
    _resetNavAman(u.navState);
    if (u.fase === 'menuju_tkp' && mob) {
      const targetTkp = u.titikParkirTKP || u.lokasiTKP || posMobAwal;
      u.jalurMobil = typeof _buatJalurMobilPolisi === 'function'
        ? _buatJalurMobilPolisi(mob.position, targetTkp, true)
        : [{ x: targetTkp.x, z: targetTkp.z }];
      u.idxMobil = 0;
      if (mobData && typeof mobData.aturSirine === 'function') mobData.aturSirine(true);
    } else if (u.fase === 'bawa_kendaraan_ke_kantor' && mob) {
      u.jalurMobil = typeof _buatJalurMobilPolisi === 'function'
        ? _buatJalurMobilPolisi(mob.position, posMobAwal, true)
        : [{ x: posMobAwal.x, z: posMobAwal.z }];
      u.idxMobil = 0;
    } else if (u.polPulangMeja) {
      u.idxPulangMeja = 0;
    }
    _catatKeputusanAutoFix(waktu, id, 'Mobil Derek & Polantas', fase, ev.alasan, 'reroute_polantas', 'Bangun ulang jalur mobil derek/rute Polantas', idStatus);
  } else if (ev.tingkat === 2) {
    // Tahap 2: Selesaikan fase macet (mis. menuju_tkp -> tiba di TKP atau batalkan misi jika sudah usai)
    _resetNavAman(u.navState);
    if (u.fase === 'menuju_tkp' && mob) {
      if (u.misiLaka && !u.misiLaka.selesai && u.lokasiTKP) {
        const tp = u.titikParkirTKP || { x: u.lokasiTKP.x, z: u.lokasiTKP.z };
        _tempatkanObjekAman(mob, tp.x, tp.z, 0, opsi);
        _tempatkanObjekAman(pol, tp.x - 1.5, tp.z, 0, opsi);
        u.fase = 'keluar_mobil_tkp';
        u.waktuFase = 0;
        _pelacakAutoFix.delete(id);
        _catatKeputusanAutoFix(waktu, id, 'Mobil Derek & Polantas', fase, ev.alasan, 'lompat_tiba_tkp', 'Pindahkan mobil derek ke titik parkir TKP agar misi laka lanjut', idStatus);
        return;
      }
      // Misi tidak lagi valid -> langsung pulang rapi ke Kantor Polisi
      _tempatkanObjekAman(mob, posMobAwal.x, posMobAwal.z, posMobAwal.rotY || 0, opsi, posMobAwal.y);
      _tempatkanObjekAman(pol, posMeja.x, posMeja.z, posMeja.rotY || 0, opsi, posMeja.y);
      if (mobData && typeof mobData.aturSirine === 'function') mobData.aturSirine(false);
      u.misiLaka = null;
      u.fase = 'siaga';
      u.waktuFase = 0;
      _pelacakAutoFix.delete(id);
      _catatKeputusanAutoFix(waktu, id, 'Mobil Derek & Polantas', fase, ev.alasan, 'batalkan_misi_siaga', 'Misi tidak valid, mobil derek kembali siaga di Kantor Polisi', idStatus);
    } else {
      // Selesaikan angkut kendaraan ke slot impound & kembali siaga
      if (u.kendaraanDiangkut && u.kendaraanDiangkut.position) {
        _tempatkanObjekAman(u.kendaraanDiangkut, 158.5, -169.5, 0, opsi);
        if (u.kendaraanDiangkut.userData) {
          u.kendaraanDiangkut.userData.sedangDiangkutPolantas = false;
          u.kendaraanDiangkut.userData.kendaraanKecelakaan = true;
        }
        u.kendaraanDiangkut = null;
      }
      if (mob) _tempatkanObjekAman(mob, posMobAwal.x, posMobAwal.z, posMobAwal.rotY || 0, opsi, posMobAwal.y);
      _tempatkanObjekAman(pol, posMeja.x, posMeja.z, posMeja.rotY || 0, opsi, posMeja.y);
      if (mobData && typeof mobData.aturSirine === 'function') mobData.aturSirine(false);
      u.misiLaka = null;
      u.polPulangMeja = false;
      u.fase = 'siaga';
      u.waktuFase = 0;
      _pelacakAutoFix.delete(id);
      _catatKeputusanAutoFix(waktu, id, 'Mobil Derek & Polantas', fase, ev.alasan, 'selesaikan_impound_siaga', 'Amankan kendaraan ke impound & kembalikan Polantas siaga', idStatus);
    }
  } else {
    // Tahap 3: Respawn penuh Polantas & Mobil Derek ke Kantor Polisi
    _resetNavAman(u.navState);
    if (u.kendaraanDiangkut && u.kendaraanDiangkut.position) {
      _tempatkanObjekAman(u.kendaraanDiangkut, 158.5, -169.5, 0, opsi);
      if (u.kendaraanDiangkut.userData) u.kendaraanDiangkut.userData.sedangDiangkutPolantas = false;
      u.kendaraanDiangkut = null;
    }
    if (mob) _tempatkanObjekAman(mob, posMobAwal.x, posMobAwal.z, posMobAwal.rotY || 0, opsi, posMobAwal.y);
    _tempatkanObjekAman(pol, posMeja.x, posMeja.z, posMeja.rotY || 0, opsi, posMeja.y);
    if (mobData && typeof mobData.aturSirine === 'function') mobData.aturSirine(false);
    u.misiLaka = null;
    u.dijedaMedis = false;
    u.polPulangMeja = false;
    u.fase = 'siaga';
    u.waktuFase = 0;
    u.jalurMobil = [];
    u.rute = [];
    _pelacakAutoFix.delete(id);
    _catatKeputusanAutoFix(waktu, id, 'Mobil Derek & Polantas', fase, ev.alasan, 'respawn_kantor_polisi', 'Respawn penuh Polantas & Mobil Derek ke Kantor Polisi', idStatus);
  }
}

function _pulihkanPolisiDanPenjahat(u, idx, waktu, opsi) {
  if (!u) return;
  if (u.polisi) {
    const pol = u.polisi;
    const fasePol = u.polPulangMeja ? `${u.fasePol}:pulang_meja` : (u.fasePol || 'siaga');
    const idP = `af_polisi_${u.id || idx}`;
    const idSt = [`polisi_${u.id || idx}`, `obj_mobpol_${idx}`];
    const gerakP = !u.polDijedaMedis && (u.polPulangMeja || (typeof _faseHarusBergerak === 'function' ? _faseHarusBergerak(u.fasePol) : false));
    const evP = _evaluasiPelacakAutoFix(idP, pol.position, fasePol, gerakP, waktu, u.navPol ? u.navPol.timerStuck : 0);
    if (evP.tingkat === 1) {
      _resetNavAman(u.navPol);
      _catatKeputusanAutoFix(waktu, idP, 'Polisi Patroli', fasePol, evP.alasan, 'reroute_polisi', 'Reset navPol & cari ulang rute polisi', idSt);
    } else if (evP.tingkat >= 2) {
      _resetNavAman(u.navPol);
      const posK = u.posKantorStandby || { x: 139.2, y: 0.1, z: -183.4, rotY: 0 };
      const posM = u.posMobilAwal || { x: 145.0, y: 0.1, z: -166.5, rotY: 0 };
      _tempatkanObjekAman(pol, posK.x, posK.z, posK.rotY || 0, opsi, posK.y);
      if (u.mobilPolisi) _tempatkanObjekAman(u.mobilPolisi, posM.x, posM.z, posM.rotY || 0, opsi, posM.y);
      u.fasePol = 'siaga';
      u.polPulangMeja = false;
      u.misiLaka = null;
      _pelacakAutoFix.delete(idP);
      _catatKeputusanAutoFix(waktu, idP, 'Polisi Patroli', fasePol, evP.alasan, 'respawn_kantor_polisi', 'Respawn Polisi & mobil patroli ke Kantor Polisi', idSt);
    }
  }
  if (u.penjahat) {
    const jah = u.penjahat;
    const faseJah = u.faseJah || 'patroli';
    const idJ = `af_penjahat_${u.id || idx}`;
    const gerakJ = typeof _faseHarusBergerak === 'function' ? _faseHarusBergerak(faseJah) : false;
    const evJ = _evaluasiPelacakAutoFix(idJ, jah.position, faseJah, gerakJ, waktu, u.navJah ? u.navJah.timerStuck : 0);
    if (evJ.tingkat === 1) {
      _resetNavAman(u.navJah);
      _catatKeputusanAutoFix(waktu, idJ, 'Penjahat', faseJah, evJ.alasan, 'reroute_penjahat', 'Reset navJah untuk lanjut patroli/kabur', `penjahat_${u.id || idx}`);
    } else if (evJ.tingkat >= 2) {
      _resetNavAman(u.navJah);
      _tempatkanObjekAman(jah, 18.0, -14.2, 0, opsi);
      u.faseJah = 'patroli';
      u.targetKorban = null;
      _pelacakAutoFix.delete(idJ);
      _catatKeputusanAutoFix(waktu, idJ, 'Penjahat', faseJah, evJ.alasan, 'respawn_patroli_penjahat', 'Respawn Penjahat ke jalur trotoar aman', `penjahat_${u.id || idx}`);
    }
  }
}

function _pulihkanUnitMedis(u, idx, waktu, opsi) {
  if (!u || !u.ambulan) return;
  const amb = u.ambulan;
  const fase = u.fase || 'siaga';
  const id = `af_medis_${idx}`;
  const idSt = [`obj_ambulan_${idx}`, `medis_supir_${idx}`, `medis_perawat_${idx}`];
  const harusGerak = ['ke_lokasi', 'bawa_ke_rs', 'supir_kembali_rs'].includes(fase);
  const ev = _evaluasiPelacakAutoFix(id, amb.position, fase, harusGerak, waktu, 0);
  if (ev.tingkat < 2) return;

  const posAmbAwal = u.posAmbulanAwal || { x: 139.0, y: 0.1, z: -82.0, rotY: Math.PI / 2 };
  _tempatkanObjekAman(amb, posAmbAwal.x, posAmbAwal.z, posAmbAwal.rotY ?? Math.PI / 2, opsi, posAmbAwal.y);
  u.fase = 'siaga';
  u.misi = null;
  u.waktuFase = 0;
  _pelacakAutoFix.delete(id);
  _catatKeputusanAutoFix(waktu, id, 'Unit Medis & Ambulan', fase, ev.alasan, 'respawn_rumah_sakit', 'Respawn Ambulan & unit medis kembali siaga di Rumah Sakit', idSt);
}

function _pulihkanWargaNPC(n, idx, waktu, opsi) {
  if (!n || !n.karakter) return;
  const kar = n.karakter;
  const id = `af_npc_${n.id || idx}`;
  const idSt = `npc_${n.id || idx}`;
  const sedangDuka = typeof apakahSedangProsesPemakaman === 'function' && apakahSedangProsesPemakaman();
  const fase = sedangDuka
    ? 'melayat_pemakaman'
    : (n.sedangIstirahatMalam
      ? 'istirahat_malam'
      : (n.sedangBeraktivitas ? `aktivitas:${n.animasiTujuan || 'kegiatan'}` : (n.sedangBerjalan ? 'berjalan' : 'diam')));
  const harusGerak = !sedangDuka && !n.sedangIstirahatMalam && !n.sedangBeraktivitas && !!n.sedangBerjalan;
  const ev = _evaluasiPelacakAutoFix(id, kar.position, fase, harusGerak, waktu, n.navState ? n.navState.timerStuck : 0);
  if (!ev.tingkat) return;

  const nama = n.nama || `Warga ${idx + 1}`;
  if (ev.tingkat === 1) {
    _resetNavAman(n.navState);
    if (typeof buatRuteAI === 'function' && Array.isArray(n.jadwal) && n.jadwal.length) {
      const tujuan = n.jadwal[n.indeksJadwal % n.jadwal.length];
      n.rute = buatRuteAI(kar.position, tujuan, idx);
      n.indeksRute = 0;
    }
    _catatKeputusanAutoFix(waktu, id, nama, fase, ev.alasan, 'reroute_warga', 'Bangun ulang rute A* warga', idSt);
  } else if (ev.tingkat === 2) {
    _resetNavAman(n.navState);
    n.indeksJadwal = ((n.indeksJadwal || 0) + 1) % Math.max(1, (n.jadwal || []).length);
    n.rute = [];
    n.indeksRute = 0;
    n.timerDiam = 0.1;
    if (kar.position && Number.isFinite(kar.position.x)) {
      _tempatkanObjekAman(kar, kar.position.x + 1.1, kar.position.z + 1.1, 0, opsi);
    }
    _pelacakAutoFix.delete(id);
    _catatKeputusanAutoFix(waktu, id, nama, fase, ev.alasan, 'ganti_tujuan_unstick', 'Geser keluar hambatan & lanjut jadwal berikutnya', idSt);
  } else {
    _resetNavAman(n.navState);
    _tempatkanObjekAman(kar, -43.0 + (idx % 3) * 2.2, -77.2, 0, opsi);
    n.rute = [];
    n.indeksRute = 0;
    n.timerDiam = 0.2;
    _pelacakAutoFix.delete(id);
    _catatKeputusanAutoFix(waktu, id, nama, fase, ev.alasan, 'respawn_warga', 'Respawn Warga AI ke titik trotoar aman Perumahan', idSt);
  }
}

function _pulihkanTrafficAI(e, idx, waktu, opsi) {
  if (!e || !e.kendaraan) return;
  const m = e.kendaraan;
  const st = e.status || 'berkendara';
  if (st.startsWith('spbu_') || st.startsWith('bengkel_') || st.startsWith('tambal_ban_')) {
    _pelacakAutoFix.delete(`af_tr_${e.id || idx}`);
    return;
  }
  const id = `af_tr_${e.id || idx}`;
  const idSt = `obj_tr_${e.id || idx}`;
  const kmj = Math.abs(e.kecepatanKini || 0) * 3.6;
  const lampuMerah = st === 'berkendara' && kmj < 1.5 && (e.statusLampu === 'merah' || e.statusLampu === 'kuning' || !!e.berhentiLampu);
  const harusGerak = !lampuMerah && (st === 'berkendara' || st === 'menuju_kantor_polisi' || st === 'lapor_polisi_lalulintas');
  const ev = _evaluasiPelacakAutoFix(id, m.position, st, harusGerak, waktu, 0);
  if (ev.tingkat < 3) return;

  // Respawn kendaraan lalu lintas ke titik jalur jalan bebas hambatan berikutnya (dalam kondisi tegak & pengendara sehat)
  const jalur = e.rute && e.rute.length ? e.rute : [{ x: 20 + idx * 14, z: -8 }];
  const nextIdx = ((e.idxWp ?? e.indeksTitik ?? 0) + 1) % jalur.length;
  const wp = jalur[nextIdx];
  if (wp) {
    _tempatkanObjekAman(m, wp.x, wp.z, m.rotation ? m.rotation.y : 0, opsi);
    e.idxWp = nextIdx;
    e.indeksTitik = nextIdx;
  }
  if (m.userData) {
    m.userData.sedangKecelakaan = false;
    m.userData.kendaraanKecelakaan = false;
    if (m.userData.dinamika) {
      m.userData.dinamika.sedangJatuh = false;
      m.userData.dinamika.rollJatuh = 0;
      m.userData.dinamika.vx = 0;
      m.userData.dinamika.vz = 0;
    }
    if (m.userData.kendaraan) {
      m.userData.kendaraan.rollJatuh = 0;
      m.userData.kendaraan.sudutWheelie = 0;
    }
  }
  if (e.pengemudi) {
    if (e.pengemudi.rotation) { e.pengemudi.rotation.x = 0; e.pengemudi.rotation.z = 0; }
    if (typeof DAFTAR_TARGET_PERTARUNGAN !== 'undefined') {
      const stP = DAFTAR_TARGET_PERTARUNGAN.find(t => t && t.karakter === e.pengemudi);
      if (stP) {
        stP.status = 'sehat';
        stP.terluka = false;
        stP.memar = false;
        stP.vx = 0;
        stP.vz = 0;
      }
    }
    if (typeof resetPoseHalus === 'function') resetPoseHalus(e.pengemudi);
  }
  e.status = 'berkendara';
  e.kecepatanKini = Math.max(3.5, e.kecepatanTarget || 6.5);
  _pelacakAutoFix.delete(id);
  _catatKeputusanAutoFix(waktu, id, e.nama || `Kendaraan ${idx + 1}`, st, ev.alasan, 'respawn_jalur_traffic', 'Respawn kendaraan traffic ke titik jalan berikutnya', idSt);
}

function perbaruiAIAutoFix(dt, opsi = {}) {
  if (!AI_AUTOFIX.aktif) return ambilRingkasanAIAutoFix();
  const h = typeof dt === 'number' && Number.isFinite(dt) ? Math.min(0.25, Math.max(0.001, dt)) : 0.016;
  const waktu = typeof opsi.waktu === 'number' && Number.isFinite(opsi.waktu) ? opsi.waktu : (AI_AUTOFIX.waktuTerakhir + h);
  AI_AUTOFIX.waktuTerakhir = waktu;

  if (typeof DAFTAR_HANSIP_AI !== 'undefined' && Array.isArray(DAFTAR_HANSIP_AI)) {
    for (let i = 0; i < DAFTAR_HANSIP_AI.length; i++) _pulihkanHansip(DAFTAR_HANSIP_AI[i], i, waktu, opsi);
  }
  if (typeof DAFTAR_POLISI_LALULINTAS !== 'undefined' && Array.isArray(DAFTAR_POLISI_LALULINTAS)) {
    for (let i = 0; i < DAFTAR_POLISI_LALULINTAS.length; i++) _pulihkanPolantas(DAFTAR_POLISI_LALULINTAS[i], i, waktu, opsi);
  }
  if (typeof DAFTAR_UNIT_POLISI_AI !== 'undefined' && Array.isArray(DAFTAR_UNIT_POLISI_AI)) {
    for (let i = 0; i < DAFTAR_UNIT_POLISI_AI.length; i++) _pulihkanPolisiDanPenjahat(DAFTAR_UNIT_POLISI_AI[i], i, waktu, opsi);
  }
  if (typeof DAFTAR_UNIT_MEDIS !== 'undefined' && Array.isArray(DAFTAR_UNIT_MEDIS)) {
    for (let i = 0; i < DAFTAR_UNIT_MEDIS.length; i++) _pulihkanUnitMedis(DAFTAR_UNIT_MEDIS[i], i, waktu, opsi);
  }
  if (typeof DAFTAR_NPC_AI !== 'undefined' && Array.isArray(DAFTAR_NPC_AI)) {
    for (let i = 0; i < DAFTAR_NPC_AI.length; i++) _pulihkanWargaNPC(DAFTAR_NPC_AI[i], i, waktu, opsi);
  }
  if (typeof DAFTAR_KENDARAAN_TRAFFIC_AI !== 'undefined' && Array.isArray(DAFTAR_KENDARAAN_TRAFFIC_AI)) {
    for (let i = 0; i < DAFTAR_KENDARAAN_TRAFFIC_AI.length; i++) _pulihkanTrafficAI(DAFTAR_KENDARAAN_TRAFFIC_AI[i], i, waktu, opsi);
  }
  return ambilRingkasanAIAutoFix();
}

