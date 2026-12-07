// ============================================================================
// SISTEM BENGKEL MOTOR & ANTRIAN RESEPSIONIS (sistem/bengkel_motor.js)
// - Sama realistisnya dengan bengkel mobil: kondisi motor/skuter NPC (0..100%),
//   pengendara parkir, masuk ruang kantor lewat pintu kaca (x=216.2, z=-35.5),
//   daftar antrian ke Resepsionis Bengkel di meja kasir (x=213.8, z=-38.8),
//   menunggu di kursi tunggu, lalu motor masuk ke salah satu dari 3 Bike Lift
//   (x=218.5, 221.5, 224.5, z=-34.8) dan diperbaiki 2 Montir Motor aktif
//   (berjongkok tepat di samping mesin dengan animasi perbaiki_motor_mesin).
// ============================================================================

const ATURAN_BENGKEL_MOTOR = {
  lokasi: { nama: 'Bengkel motor', x: 220, z: -35 },
  ambangRusakAuto: 35,
  lajuAusPerMeter: 0.015,
  kecepatanMasuk: 5.2,
  kecepatanJalan: 2.5,
  durasiDaftar: 2.0,
  durasiBayar: 1.6,
  maksAntrian: 6,
  jenisKerusakan: {
    ganti_oli_servis: { label: 'Ganti Oli & Servis Rutin', durasi: 5, asap: 0.12 },
    mesin_brebet: { label: 'Tune-Up Mesin / Busi', durasi: 8, asap: 0.72 },
    rantai_putus_cvt: { label: 'Rantai / CVT Aus', durasi: 9, asap: 0.25 },
    kerusakan_laka: { label: 'Perbaikan Pasca Jatuh', durasi: 12, asap: 0.65 }
  }
};

const _stateBMtr = {
  terdaftar: false,
  THREE: null,
  grup: null,
  ox: 220,
  oy: 0,
  oz: -35,
  pintuKantor: { x: 217.0, z: -35.5 },
  dalamPintu: { x: 215.2, z: -35.5 },
  titikDaftar: { x: 213.8, z: -37.3 },
  titikTunggu: [
    { x: 214.2, z: -34.2 },
    { x: 214.2, z: -33.1 },
    { x: 214.2, z: -32.0 }
  ],
  slotParkirTunggu: [
    { x: 218.2, z: -25.4, rot: Math.PI },
    { x: 220.4, z: -25.4, rot: Math.PI },
    { x: 222.6, z: -25.4, rot: Math.PI },
    { x: 224.8, z: -25.4, rot: Math.PI },
    { x: 216.0, z: -25.4, rot: Math.PI },
    { x: 227.0, z: -25.4, rot: Math.PI }
  ],
  titikKeluar: { x: 221.5, z: -15.2 },
  pit: [
    { id: 0, x: 218.5, z: -34.8, rot: 0, xMontir: 217.55, zMontir: -34.7, rotMontir: Math.PI * 0.5, penghuni: null, motorPajangan: null },
    { id: 1, x: 221.5, z: -34.8, rot: 0, xMontir: 220.55, zMontir: -34.7, rotMontir: Math.PI * 0.5, penghuni: null, motorPajangan: null },
    { id: 2, x: 224.5, z: -34.8, rot: 0, xMontir: 223.55, zMontir: -34.7, rotMontir: Math.PI * 0.5, penghuni: null, motorPajangan: null }
  ],
  resepsionis: null,
  montir: [],
  antrian: [],
  urutanNomor: 0,
  totalSelesai: 0,
  vfxAsap: null
};

const _setAktorBMtr = new Set();

function _sudutBMtr(dari, ke) {
  let d = ke - dari;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function _gerakMotorBMtr(entri, tx, tz, yTarget, kec, dt, waktu, rotAkhir = null) {
  const k = entri && entri.kendaraan;
  if (!k || !k.position) return true;
  const dx = tx - k.position.x;
  const dz = tz - k.position.z;
  const dist = Math.hypot(dx, dz);
  if (dist <= 0.26) {
    k.position.x = tx;
    k.position.z = tz;
    k.position.y = yTarget;
    if (typeof rotAkhir === 'number' && k.rotation) {
      k.rotation.y += _sudutBMtr(k.rotation.y, rotAkhir) * Math.min(1, dt * 8);
    }
    entri.kecepatanKini = 0;
    if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(k);
    if (typeof _tempatkanPengemudiDiKendaraan === 'function' && !entri._pengemudiTurun) {
      _tempatkanPengemudiDiKendaraan(entri, waktu, dt);
    }
    return true;
  }
  const step = Math.min(dist, kec * dt);
  if (k.rotation) {
    k.rotation.y += _sudutBMtr(k.rotation.y, Math.atan2(dx, dz)) * Math.min(1, dt * 8);
  }
  k.position.x += (dx / dist) * step;
  k.position.z += (dz / dist) * step;
  k.position.y = yTarget;
  entri.kecepatanKini = step / Math.max(0.001, dt);
  if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(k);
  if (typeof _tempatkanPengemudiDiKendaraan === 'function' && !entri._pengemudiTurun) {
    _tempatkanPengemudiDiKendaraan(entri, waktu, dt);
  }
  return false;
}

function _gerakOrangBMtr(orang, wx, wz, rotAkhir, animDiam, dt, waktu) {
  if (!orang || !orang.position) return true;
  if (typeof apakahAktorTakBerdayaPertarungan === 'function' && apakahAktorTakBerdayaPertarungan(orang)) return false;
  const dx = wx - orang.position.x;
  const dz = wz - orang.position.z;
  const dist = Math.hypot(dx, dz);
  orang.position.y = 0.14;
  if (dist > 0.22) {
    const step = Math.min(dist, ATURAN_BENGKEL_MOTOR.kecepatanJalan * dt);
    orang.position.x += (dx / dist) * step;
    orang.position.z += (dz / dist) * step;
    if (orang.rotation) orang.rotation.y += _sudutBMtr(orang.rotation.y, Math.atan2(dx, dz)) * Math.min(1, dt * 10);
    if (typeof animasikan === 'function') animasikan(orang, 'jalan', waktu * 1.15, dt);
    return false;
  }
  orang.position.x = wx;
  orang.position.z = wz;
  if (orang.rotation && typeof rotAkhir === 'number') {
    orang.rotation.y += _sudutBMtr(orang.rotation.y, rotAkhir) * Math.min(1, dt * 9);
  }
  if (typeof animasikan === 'function') animasikan(orang, animDiam || 'berdiri', waktu, dt);
  return true;
}

function _gerakStafBMtr(aktor, wx, wz, rotAkhir, animDiam, dt, waktu) {
  if (!aktor || !aktor.position) return true;
  if (typeof apakahAktorTakBerdayaPertarungan === 'function' && apakahAktorTakBerdayaPertarungan(aktor)) return false;
  const lx = wx - _stateBMtr.ox;
  const lz = wz - _stateBMtr.oz;
  const dx = lx - aktor.position.x;
  const dz = lz - aktor.position.z;
  const dist = Math.hypot(dx, dz);
  aktor.position.y = 0.14;
  if (dist > 0.22) {
    const step = Math.min(dist, ATURAN_BENGKEL_MOTOR.kecepatanJalan * dt);
    aktor.position.x += (dx / dist) * step;
    aktor.position.z += (dz / dist) * step;
    if (aktor.rotation) aktor.rotation.y += _sudutBMtr(aktor.rotation.y, Math.atan2(dx, dz)) * Math.min(1, dt * 10);
    if (typeof animasikan === 'function') animasikan(aktor, 'jalan', waktu * 1.15, dt);
    return false;
  }
  aktor.position.x = lx;
  aktor.position.z = lz;
  if (aktor.rotation && typeof rotAkhir === 'number') {
    aktor.rotation.y += _sudutBMtr(aktor.rotation.y, rotAkhir) * Math.min(1, dt * 9);
  }
  if (typeof animasikan === 'function') animasikan(aktor, animDiam || 'perbaiki_motor_mesin', waktu, dt);
  return true;
}

function bersihkanBengkelMotor() {
  if (_stateBMtr.vfxAsap && typeof _stateBMtr.vfxAsap.hapus === 'function') _stateBMtr.vfxAsap.hapus();
  _stateBMtr.vfxAsap = null;
  for (const p of _stateBMtr.pit) {
    p.penghuni = null;
    p.motorPajangan = null;
  }
  for (const tk of _stateBMtr.antrian) {
    if (tk.entri) {
      tk.entri.status = 'berkendara';
      tk.entri._pengemudiTurun = false;
      tk.entri._tiketBengkelMotor = null;
    }
  }
  _stateBMtr.antrian.length = 0;
  _stateBMtr.montir.length = 0;
  _stateBMtr.resepsionis = null;
  _setAktorBMtr.clear();
  _stateBMtr.terdaftar = false;
  _stateBMtr.grup = null;
  _stateBMtr.THREE = null;
}

function daftarkanBengkelMotor(konfig = {}) {
  bersihkanBengkelMotor();
  _stateBMtr.THREE = konfig.THREE || null;
  _stateBMtr.grup = konfig.grup || null;
  _stateBMtr.ox = typeof konfig.x === 'number' ? konfig.x : 220;
  _stateBMtr.oy = typeof konfig.y === 'number' ? konfig.y : 0;
  _stateBMtr.oz = typeof konfig.z === 'number' ? konfig.z : -35;

  const paj = Array.isArray(konfig.motorPajangan) ? konfig.motorPajangan : [];
  for (let i = 0; i < _stateBMtr.pit.length; i++) {
    _stateBMtr.pit[i].motorPajangan = paj[i] || null;
  }
  if (konfig.resepsionis) {
    _stateBMtr.resepsionis = konfig.resepsionis;
    _setAktorBMtr.add(konfig.resepsionis);
  }
  const daftarM = Array.isArray(konfig.montir) ? konfig.montir : [];
  daftarM.forEach((aktor, idx) => {
    if (!aktor) return;
    _setAktorBMtr.add(aktor);
    const home = idx === 0 ? { x: 217.55, z: -34.7 } : { x: 223.55, z: -34.7 };
    _stateBMtr.montir.push({ id: idx, aktor, homeX: home.x, homeZ: home.z, tiket: null });
  });

  if (_stateBMtr.THREE && _stateBMtr.grup && typeof buatVfxAsapMesin === 'function') {
    _stateBMtr.vfxAsap = buatVfxAsapMesin(_stateBMtr.THREE, _stateBMtr.grup, { jumlah: 8 });
  }
  _stateBMtr.terdaftar = true;
}

function apakahAktorBengkelMotor(aktor) {
  return Boolean(aktor && _setAktorBMtr.has(aktor));
}

function _kembalikanMotorKeJalan(entri) {
  if (!entri) return;
  entri.status = 'berkendara';
  entri._pengemudiTurun = false;
  entri._tiketBengkelMotor = null;
  entri.kondisi = 100;
  entri.jenisKerusakan = null;
  entri.timerMacet = 0;
  if (entri.kendaraan && entri.kendaraan.position) entri.kendaraan.position.y = 0.2;
  if (Array.isArray(entri.rute) && entri.rute.length > 0 && entri.kendaraan && entri.kendaraan.position) {
    let best = 0, bestD = Infinity;
    for (let i = 0; i < entri.rute.length; i++) {
      const d = Math.hypot(entri.rute[i].x - entri.kendaraan.position.x, entri.rute[i].z - entri.kendaraan.position.z);
      if (d < bestD) { bestD = d; best = i; }
    }
    entri.idxWp = (best + 1) % entri.rute.length;
  }
}

function daftarkanMotorKeBengkel(entri, jenis = 'mesin_brebet', opsi = {}) {
  if (!entri || !entri.kendaraan || (entri.jenis !== 'motor' && entri.jenis !== 'skuter')) return null;
  if (_stateBMtr.antrian.some(t => t.entri === entri)) {
    return _stateBMtr.antrian.find(t => t.entri === entri);
  }
  if (_stateBMtr.antrian.length >= ATURAN_BENGKEL_MOTOR.maksAntrian) return null;

  const kunciJenis = ATURAN_BENGKEL_MOTOR.jenisKerusakan[jenis] ? jenis : 'mesin_brebet';
  const info = ATURAN_BENGKEL_MOTOR.jenisKerusakan[kunciJenis];
  entri.kondisi = typeof opsi.kondisiAwal === 'number' ? opsi.kondisiAwal : 25;
  entri.jenisKerusakan = kunciJenis;

  if (opsi.dekat && entri.kendaraan.position) {
    const dist = Math.hypot(entri.kendaraan.position.x - 220, entri.kendaraan.position.z - (-24));
    if (dist > 36) {
      const sx = 214 + _stateBMtr.antrian.length * 3.0;
      const sz = -13.5;
      entri.kendaraan.position.set(sx, 0.2, sz);
      if (entri.kendaraan.rotation) entri.kendaraan.rotation.y = Math.PI;
      if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(entri.kendaraan);
    }
  }

  _stateBMtr.urutanNomor += 1;
  const tiket = {
    nomorAntrian: _stateBMtr.urutanNomor,
    kodeAntrian: '#M' + String(_stateBMtr.urutanNomor).padStart(2, '0'),
    entri,
    jenisKerusakan: kunciJenis,
    labelKerusakan: info.label,
    durasiPerbaikan: info.durasi,
    asap: info.asap,
    fase: 'menuju_bengkel',
    subLangkah: 0,
    timer: 0,
    progres: 0,
    pitId: -1,
    montir: null,
    terdaftarResepsionis: false
  };
  entri.status = 'bengkel_motor_antri';
  entri._tiketBengkelMotor = tiket;
  entri._pengemudiTurun = false;
  _stateBMtr.antrian.push(tiket);
  return tiket;
}

function picuMotorRusak(opsi = {}) {
  const daftar = typeof DAFTAR_KENDARAAN_TRAFFIC_AI !== 'undefined' ? DAFTAR_KENDARAAN_TRAFFIC_AI : [];
  let target = opsi.entri || null;
  if (!target) {
    const kandidat = daftar.filter(e =>
      e && (e.jenis === 'motor' || e.jenis === 'skuter') &&
      e.status === 'berkendara' && e.kendaraan && !e._tiketBengkelMotor && !e._tiketTambal
    );
    if (!kandidat.length) return { ok: false, alasan: 'Tidak ada motor/skuter NPC yang sedang bebas.' };
    target = kandidat[0];
  }
  const daftarJenis = Object.keys(ATURAN_BENGKEL_MOTOR.jenisKerusakan);
  const jenis = opsi.jenis || daftarJenis[_stateBMtr.urutanNomor % daftarJenis.length];
  const tiket = daftarkanMotorKeBengkel(target, jenis, { dekat: opsi.dekat !== false, kondisiAwal: opsi.kondisiAwal ?? 24 });
  if (!tiket) return { ok: false, alasan: 'Antrian bengkel motor penuh.' };
  return { ok: true, tiket, kendaraan: target.nama, nomorAntrian: tiket.nomorAntrian, kode: tiket.kodeAntrian, kerusakan: tiket.labelKerusakan };
}

function perbaruiBengkelMotor(dt, waktu = 0) {
  if (!_stateBMtr.terdaftar) return;
  const step = Math.min(Math.max(dt || 0, 0), 0.12);

  for (const p of _stateBMtr.pit) {
    if (p.motorPajangan) p.motorPajangan.visible = !p.penghuni;
  }

  let adaYangDaftar = false;
  let sumberAsap = null;

  // Assign pit bike-lift kosong untuk motor yang sudah mendaftar di Resepsionis
  for (const tk of _stateBMtr.antrian) {
    if (tk.fase !== 'tunggu_giliran') continue;
    const kosong = _stateBMtr.pit.find(p => !p.penghuni);
    if (kosong) {
      kosong.penghuni = tk;
      tk.pitId = kosong.id;
      tk.fase = 'masuk_pit';
      tk.timer = 0;
      tk.entri.status = 'bengkel_motor_servis';
    }
  }

  for (let i = _stateBMtr.antrian.length - 1; i >= 0; i--) {
    const tk = _stateBMtr.antrian[i];
    const e = tk.entri;
    if (!e || !e.kendaraan) {
      if (tk.pitId >= 0 && _stateBMtr.pit[tk.pitId].penghuni === tk) _stateBMtr.pit[tk.pitId].penghuni = null;
      if (tk.montir) { tk.montir.tiket = null; tk.montir = null; }
      _stateBMtr.antrian.splice(i, 1);
      continue;
    }

    if (!sumberAsap && tk.progres < 0.85 && tk.asap > 0.2 && e.kendaraan.position) {
      sumberAsap = {
        x: e.kendaraan.position.x - _stateBMtr.ox,
        y: (e.kendaraan.position.y || 0.2) + 0.65,
        z: e.kendaraan.position.z - _stateBMtr.oz,
        inten: tk.asap * (1 - tk.progres)
      };
    }

    const slot = _stateBMtr.slotParkirTunggu[i % _stateBMtr.slotParkirTunggu.length];

    if (tk.fase === 'menuju_bengkel') {
      const sampai = _gerakMotorBMtr(e, slot.x, slot.z, 0.12, ATURAN_BENGKEL_MOTOR.kecepatanMasuk, step, waktu, slot.rot);
      if (sampai) {
        tk.fase = 'daftar_resepsionis';
        tk.subLangkah = 0;
        tk.timer = 0;
        e._pengemudiTurun = true;
        if (e.pengemudi && e.pengemudi.position) {
          e.pengemudi.position.set(e.kendaraan.position.x - 0.85, 0.14, e.kendaraan.position.z);
        }
      }
    } else if (tk.fase === 'daftar_resepsionis') {
      const p = e.pengemudi;
      if (!p) {
        tk.terdaftarResepsionis = true;
        tk.fase = 'tunggu_giliran';
      } else if (tk.subLangkah === 0) {
        if (_gerakOrangBMtr(p, _stateBMtr.pintuKantor.x, _stateBMtr.pintuKantor.z, -Math.PI * 0.5, 'jalan', step, waktu)) tk.subLangkah = 1;
      } else if (tk.subLangkah === 1) {
        if (_gerakOrangBMtr(p, _stateBMtr.dalamPintu.x, _stateBMtr.dalamPintu.z, Math.PI, 'jalan', step, waktu)) tk.subLangkah = 2;
      } else if (tk.subLangkah === 2) {
        if (_gerakOrangBMtr(p, _stateBMtr.titikDaftar.x, _stateBMtr.titikDaftar.z, Math.PI, 'daftar_resepsionis', step, waktu)) {
          adaYangDaftar = true;
          tk.timer += step;
          if (tk.timer >= ATURAN_BENGKEL_MOTOR.durasiDaftar) {
            tk.terdaftarResepsionis = true;
            tk.fase = 'tunggu_giliran';
            tk.timer = 0;
          }
        }
      }
    } else if (tk.fase === 'tunggu_giliran') {
      const kursi = _stateBMtr.titikTunggu[i % _stateBMtr.titikTunggu.length];
      if (e.pengemudi) _gerakOrangBMtr(e.pengemudi, kursi.x, kursi.z, Math.PI * 0.5, 'antri_bensin', step, waktu);
    } else if (tk.fase === 'masuk_pit') {
      const pit = _stateBMtr.pit[tk.pitId];
      const sampai = _gerakMotorBMtr(e, pit.x, pit.z, 0.26, ATURAN_BENGKEL_MOTOR.kecepatanMasuk * 0.72, step, waktu, pit.rot);
      const kursi = _stateBMtr.titikTunggu[i % _stateBMtr.titikTunggu.length];
      if (e.pengemudi) _gerakOrangBMtr(e.pengemudi, kursi.x, kursi.z, Math.PI * 0.5, 'antri_bensin', step, waktu);
      if (sampai) {
        tk.fase = 'perbaikan';
        tk.timer = 0;
        if (!tk.montir) {
          const m = _stateBMtr.montir.find(mt => !mt.tiket);
          if (m) { m.tiket = tk; tk.montir = m; }
        }
      }
    } else if (tk.fase === 'perbaikan') {
      const pit = _stateBMtr.pit[tk.pitId];
      e.kendaraan.position.y = 0.26;
      const kursi = _stateBMtr.titikTunggu[i % _stateBMtr.titikTunggu.length];
      if (e.pengemudi) _gerakOrangBMtr(e.pengemudi, kursi.x, kursi.z, Math.PI * 0.5, 'antri_bensin', step, waktu);
      if (!tk.montir) {
        const m = _stateBMtr.montir.find(mt => !mt.tiket);
        if (m) { m.tiket = tk; tk.montir = m; }
      }
      let montirSiap = true;
      if (tk.montir) {
        montirSiap = _gerakStafBMtr(tk.montir.aktor, pit.xMontir, pit.zMontir, pit.rotMontir, 'perbaiki_motor_mesin', step, waktu);
      }
      if (montirSiap) {
        tk.timer += step;
        tk.progres = Math.min(1, tk.timer / Math.max(1, tk.durasiPerbaikan));
        e.kondisi = Math.min(100, 25 + tk.progres * 75);
        if (tk.timer >= tk.durasiPerbaikan) {
          e.kondisi = 100;
          e.jenisKerusakan = null;
          tk.progres = 1;
          if (tk.montir) { tk.montir.tiket = null; tk.montir = null; }
          tk.fase = 'bayar_resepsionis';
          tk.timer = 0;
        }
      }
    } else if (tk.fase === 'bayar_resepsionis') {
      const p = e.pengemudi;
      let sampai = true;
      if (p) sampai = _gerakOrangBMtr(p, _stateBMtr.titikDaftar.x, _stateBMtr.titikDaftar.z, Math.PI, 'bayar_bensin', step, waktu);
      if (sampai) {
        adaYangDaftar = true;
        tk.timer += step;
        if (tk.timer >= ATURAN_BENGKEL_MOTOR.durasiBayar) {
          tk.fase = 'kembali_ke_motor';
          tk.subLangkah = 0;
        }
      }
    } else if (tk.fase === 'kembali_ke_motor') {
      const p = e.pengemudi;
      const pit = _stateBMtr.pit[tk.pitId];
      if (!p) {
        e._pengemudiTurun = false;
        pit.penghuni = null;
        tk.pitId = -1;
        tk.fase = 'keluar_bengkel';
      } else if (tk.subLangkah === 0) {
        if (_gerakOrangBMtr(p, _stateBMtr.pintuKantor.x, _stateBMtr.pintuKantor.z, Math.PI * 0.5, 'jalan', step, waktu)) tk.subLangkah = 1;
      } else if (tk.subLangkah === 1) {
        if (_gerakOrangBMtr(p, pit.x - 0.85, pit.z, 0, 'jalan', step, waktu)) {
          e._pengemudiTurun = false;
          pit.penghuni = null;
          tk.pitId = -1;
          tk.fase = 'keluar_bengkel';
          _stateBMtr.totalSelesai += 1;
        }
      }
    } else if (tk.fase === 'keluar_bengkel') {
      const sampai = _gerakMotorBMtr(e, _stateBMtr.titikKeluar.x, _stateBMtr.titikKeluar.z, 0.14, ATURAN_BENGKEL_MOTOR.kecepatanMasuk * 1.15, step, waktu);
      if (sampai) {
        _kembalikanMotorKeJalan(e);
        _stateBMtr.antrian.splice(i, 1);
      }
    }
  }

  if (_stateBMtr.resepsionis && typeof animasikan === 'function' && !(typeof apakahAktorTakBerdayaPertarungan === 'function' && apakahAktorTakBerdayaPertarungan(_stateBMtr.resepsionis))) {
    _stateBMtr.resepsionis.userData._sedangLayani = adaYangDaftar;
    animasikan(_stateBMtr.resepsionis, 'layani_antrian_bengkel', waktu, step);
  }
  for (const m of _stateBMtr.montir) {
    if (m.tiket) continue;
    _gerakStafBMtr(m.aktor, m.homeX, m.homeZ, Math.PI * 0.5, 'perbaiki_motor_mesin', step, waktu);
  }
  if (_stateBMtr.vfxAsap) {
    if (sumberAsap) _stateBMtr.vfxAsap.perbarui(step, waktu, sumberAsap.x, sumberAsap.y, sumberAsap.z, sumberAsap.inten, false);
    else _stateBMtr.vfxAsap.perbarui(step, waktu, 0, 0.8, 0, 0, false);
  }
}

function ambilRingkasanBengkelMotor() {
  return {
    terdaftar: _stateBMtr.terdaftar,
    jumlahAntrian: _stateBMtr.antrian.length,
    totalSelesai: _stateBMtr.totalSelesai,
    pitAktif: _stateBMtr.pit.filter(p => Boolean(p.penghuni)).length,
    daftar: _stateBMtr.antrian.map(t => ({
      no: t.nomorAntrian,
      kode: t.kodeAntrian,
      nama: t.entri ? t.entri.nama : '-',
      kerusakan: t.labelKerusakan,
      fase: t.fase,
      progres: Math.round(t.progres * 100),
      terdaftarResepsionis: t.terdaftarResepsionis
    }))
  };
}

