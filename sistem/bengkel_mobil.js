// ============================================================================
// SISTEM BENGKEL MOBIL & ANTRIAN RESEPSIONIS (sistem/bengkel_mobil.js)
// - Mengelola kondisi mobil NPC (kondisi: 0..100%), efek asap mesin,
//   registrasi nomor antrian melalui Resepsionis Bengkel di ruang kantor berkaca
//   (pintu kaca fungsional x=256, z=-35.8), 2 bay servis:
//   * Bay 1 (kiri, x=258.5): perbaikan kap mesin -> animasi perbaiki_mobil_kap
//   * Bay 2 (kanan, x=267.0): lift hidrolik dinamis (y 0.12 <-> 1.42m) -> perbaiki_mobil_kolong
// - 2 Montir Mobil aktif berjalan langsung ke dekat kap / kolong mobil.
// ============================================================================

const ATURAN_BENGKEL_MOBIL = {
  lokasi: { nama: 'Bengkel mobil', x: 262, z: -35 },
  ambangRusakAuto: 35,
  lajuAusPerMeter: 0.014,
  kecepatanMasuk: 4.8,
  kecepatanJalan: 2.5,
  durasiDaftar: 2.2,
  durasiBayar: 1.8,
  kecepatanLift: 0.72,
  tinggiLiftMin: 0.12,
  tinggiLiftMax: 1.42,
  maksAntrian: 5,
  jenisKerusakan: {
    ganti_oli_tuneup: { label: 'Ganti Oli & Tune-Up', durasi: 6, bay: 0, asap: 0.15, gelap: false },
    rem_blong: { label: 'Perbaikan Rem & Kaki-kaki', durasi: 8, bay: 1, asap: 0.25, gelap: false },
    overheat_mesin: { label: 'Mesin Overheat / Radiator', durasi: 10, bay: 0, asap: 0.90, gelap: false },
    kerusakan_bodi_laka: { label: 'Kerusakan Berat / Kolong', durasi: 14, bay: 1, asap: 0.75, gelap: true }
  }
};

const _stateBM = {
  terdaftar: false,
  THREE: null,
  grup: null,
  ox: 262,
  oy: 0,
  oz: -35,
  pintuKantor: { x: 256.8, z: -35.8 },
  dalamPintu: { x: 255.0, z: -35.8 },
  titikDaftar: { x: 254.0, z: -37.8 },
  titikTunggu: [
    { x: 254.3, z: -33.2 },
    { x: 254.3, z: -31.8 },
    { x: 254.3, z: -30.5 }
  ],
  slotParkirTunggu: [
    { x: 258.5, z: -24.8, rot: Math.PI },
    { x: 263.5, z: -24.8, rot: Math.PI },
    { x: 268.5, z: -24.8, rot: Math.PI },
    { x: 253.5, z: -24.8, rot: Math.PI },
    { x: 273.5, z: -24.8, rot: Math.PI }
  ],
  titikKeluar: { x: 262.0, z: -15.2 },
  bay: [
    {
      id: 0,
      tipe: 'kap',
      x: 258.5, z: -35.5, rot: Math.PI,
      xMontir: 258.5, zMontir: -38.1, rotMontir: 0, // berdiri tepat di depan kap mesin menghadap mobil
      penghuni: null,
      mobilPajangan: null,
      tinggiLift: 0.12
    },
    {
      id: 1,
      tipe: 'lift',
      x: 267.0, z: -35.5, rot: Math.PI,
      xMontir: 266.8, zMontir: -35.4, rotMontir: Math.PI * 0.25, // tepat di bawah mobil terangkat!
      penghuni: null,
      mobilPajangan: null,
      lenganLift: [],
      tinggiLift: 1.42
    }
  ],
  resepsionis: null,
  montir: [],
  antrian: [],
  urutanNomor: 0,
  totalSelesai: 0,
  vfxAsap: null
};

const _setAktorBM = new Set();

function _sudutBM(dari, ke) {
  let d = ke - dari;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function _gerakMobilBM(entri, tx, tz, kec, dt, waktu, rotAkhir = null) {
  const k = entri && entri.kendaraan;
  if (!k || !k.position) return true;
  const dx = tx - k.position.x;
  const dz = tz - k.position.z;
  const dist = Math.hypot(dx, dz);
  if (dist <= 0.30) {
    k.position.x = tx;
    k.position.z = tz;
    k.position.y = 0.12;
    if (typeof rotAkhir === 'number' && k.rotation) {
      k.rotation.y += _sudutBM(k.rotation.y, rotAkhir) * Math.min(1, dt * 8);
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
    k.rotation.y += _sudutBM(k.rotation.y, Math.atan2(dx, dz)) * Math.min(1, dt * 7);
  }
  k.position.x += (dx / dist) * step;
  k.position.z += (dz / dist) * step;
  k.position.y = 0.12;
  entri.kecepatanKini = step / Math.max(0.001, dt);
  const kd = k.userData && k.userData.kendaraan;
  if (kd && Array.isArray(kd.roda)) {
    for (const r of kd.roda) if (r && r.rotation) r.rotation.x += step * 2.2;
  }
  if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(k);
  if (typeof _tempatkanPengemudiDiKendaraan === 'function' && !entri._pengemudiTurun) {
    _tempatkanPengemudiDiKendaraan(entri, waktu, dt);
  }
  return false;
}

function _gerakOrangDuniaBM(orang, wx, wz, rotAkhir, animDiam, dt, waktu) {
  if (!orang || !orang.position) return true;
  if (typeof apakahAktorTakBerdayaPertarungan === 'function' && apakahAktorTakBerdayaPertarungan(orang)) return false;
  const dx = wx - orang.position.x;
  const dz = wz - orang.position.z;
  const dist = Math.hypot(dx, dz);
  orang.position.y = 0.14;
  if (dist > 0.24) {
    const step = Math.min(dist, ATURAN_BENGKEL_MOBIL.kecepatanJalan * dt);
    orang.position.x += (dx / dist) * step;
    orang.position.z += (dz / dist) * step;
    if (orang.rotation) {
      orang.rotation.y += _sudutBM(orang.rotation.y, Math.atan2(dx, dz)) * Math.min(1, dt * 10);
    }
    if (typeof animasikan === 'function') animasikan(orang, 'jalan', waktu * 1.15, dt);
    return false;
  }
  orang.position.x = wx;
  orang.position.z = wz;
  if (orang.rotation && typeof rotAkhir === 'number') {
    orang.rotation.y += _sudutBM(orang.rotation.y, rotAkhir) * Math.min(1, dt * 9);
  }
  if (typeof animasikan === 'function') animasikan(orang, animDiam || 'berdiri', waktu, dt);
  return true;
}

function _gerakStafBM(aktor, wx, wz, rotAkhir, animDiam, dt, waktu) {
  if (!aktor || !aktor.position) return true;
  if (typeof apakahAktorTakBerdayaPertarungan === 'function' && apakahAktorTakBerdayaPertarungan(aktor)) return false;
  const lx = wx - _stateBM.ox;
  const lz = wz - _stateBM.oz;
  const dx = lx - aktor.position.x;
  const dz = lz - aktor.position.z;
  const dist = Math.hypot(dx, dz);
  aktor.position.y = 0.14;
  if (dist > 0.22) {
    const step = Math.min(dist, ATURAN_BENGKEL_MOBIL.kecepatanJalan * dt);
    aktor.position.x += (dx / dist) * step;
    aktor.position.z += (dz / dist) * step;
    if (aktor.rotation) {
      aktor.rotation.y += _sudutBM(aktor.rotation.y, Math.atan2(dx, dz)) * Math.min(1, dt * 10);
    }
    if (typeof animasikan === 'function') animasikan(aktor, 'jalan', waktu * 1.15, dt);
    return false;
  }
  aktor.position.x = lx;
  aktor.position.z = lz;
  if (aktor.rotation && typeof rotAkhir === 'number') {
    aktor.rotation.y += _sudutBM(aktor.rotation.y, rotAkhir) * Math.min(1, dt * 9);
  }
  if (typeof animasikan === 'function') animasikan(aktor, animDiam || 'servis_mobil', waktu, dt);
  return true;
}

function _aturPosisiLiftBM(bay, tinggi) {
  bay.tinggiLift = Math.max(ATURAN_BENGKEL_MOBIL.tinggiLiftMin, Math.min(ATURAN_BENGKEL_MOBIL.tinggiLiftMax, tinggi));
  if (Array.isArray(bay.lenganLift)) {
    for (const l of bay.lenganLift) {
      if (l && l.position) l.position.y = Math.max(0.18, bay.tinggiLift - 0.08);
    }
  }
}

function bersihkanBengkelMobil() {
  if (_stateBM.vfxAsap && typeof _stateBM.vfxAsap.hapus === 'function') _stateBM.vfxAsap.hapus();
  _stateBM.vfxAsap = null;
  for (const b of _stateBM.bay) {
    b.penghuni = null;
    b.mobilPajangan = null;
    if (b.lenganLift) b.lenganLift = [];
  }
  for (const tk of _stateBM.antrian) {
    if (tk.entri) {
      tk.entri.status = 'berkendara';
      tk.entri._pengemudiTurun = false;
      tk.entri._tiketBengkelMobil = null;
    }
  }
  _stateBM.antrian.length = 0;
  _stateBM.montir.length = 0;
  _stateBM.resepsionis = null;
  _setAktorBM.clear();
  _stateBM.terdaftar = false;
  _stateBM.grup = null;
  _stateBM.THREE = null;
}

function daftarkanBengkelMobil(konfig = {}) {
  bersihkanBengkelMobil();
  _stateBM.THREE = konfig.THREE || null;
  _stateBM.grup = konfig.grup || null;
  _stateBM.ox = typeof konfig.x === 'number' ? konfig.x : 262;
  _stateBM.oy = typeof konfig.y === 'number' ? konfig.y : 0;
  _stateBM.oz = typeof konfig.z === 'number' ? konfig.z : -35;
  _stateBM.bay[0].mobilPajangan = konfig.mobilKiri || null;
  _stateBM.bay[1].mobilPajangan = konfig.mobilLift || null;
  _stateBM.bay[1].lenganLift = Array.isArray(konfig.lenganLift) ? konfig.lenganLift : [];
  _stateBM.bay[1].tinggiLift = ATURAN_BENGKEL_MOBIL.tinggiLiftMax;

  if (konfig.resepsionis) {
    _stateBM.resepsionis = konfig.resepsionis;
    _setAktorBM.add(konfig.resepsionis);
  }
  const daftarM = Array.isArray(konfig.montir) ? konfig.montir : [];
  daftarM.forEach((aktor, idx) => {
    if (!aktor) return;
    _setAktorBM.add(aktor);
    const home = idx === 0 ? { x: 258.5, z: -38.1 } : { x: 266.8, z: -35.6 };
    _stateBM.montir.push({ id: idx, aktor, homeX: home.x, homeZ: home.z, bayId: idx % 2, tiket: null });
  });

  if (_stateBM.THREE && _stateBM.grup && typeof buatVfxAsapMesin === 'function') {
    _stateBM.vfxAsap = buatVfxAsapMesin(_stateBM.THREE, _stateBM.grup, { jumlah: 10 });
  }
  _stateBM.terdaftar = true;
}

function apakahAktorBengkelMobil(aktor) {
  return Boolean(aktor && _setAktorBM.has(aktor));
}

function _kembalikanMobilKeJalan(entri) {
  if (!entri) return;
  entri.status = 'berkendara';
  entri._pengemudiTurun = false;
  entri._tiketBengkelMobil = null;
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

function daftarkanMobilKeBengkel(entri, jenis = 'overheat_mesin', opsi = {}) {
  if (!entri || !entri.kendaraan || entri.jenis !== 'mobil') return null;
  if (_stateBM.antrian.some(t => t.entri === entri)) {
    return _stateBM.antrian.find(t => t.entri === entri);
  }
  if (_stateBM.antrian.length >= ATURAN_BENGKEL_MOBIL.maksAntrian) return null;

  const kunciJenis = ATURAN_BENGKEL_MOBIL.jenisKerusakan[jenis] ? jenis : 'overheat_mesin';
  const info = ATURAN_BENGKEL_MOBIL.jenisKerusakan[kunciJenis];
  entri.kondisi = typeof opsi.kondisiAwal === 'number' ? opsi.kondisiAwal : 24;
  entri.jenisKerusakan = kunciJenis;

  if (opsi.dekat && entri.kendaraan.position) {
    const dist = Math.hypot(entri.kendaraan.position.x - 262, entri.kendaraan.position.z - (-24));
    if (dist > 36) {
      const sx = 250 + _stateBM.antrian.length * 5.2;
      const sz = -13.5;
      entri.kendaraan.position.set(sx, 0.2, sz);
      if (entri.kendaraan.rotation) entri.kendaraan.rotation.y = Math.PI;
      if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(entri.kendaraan);
    }
  }

  _stateBM.urutanNomor += 1;
  const tiket = {
    nomorAntrian: _stateBM.urutanNomor,
    kodeAntrian: '#' + String(_stateBM.urutanNomor).padStart(2, '0'),
    entri,
    jenisKerusakan: kunciJenis,
    labelKerusakan: info.label,
    durasiPerbaikan: info.durasi,
    bayPreferensi: info.bay,
    asap: info.asap,
    asapGelap: info.gelap,
    fase: 'menuju_bengkel',
    subLangkah: 0,
    timer: 0,
    progres: 0,
    bayId: -1,
    montir: null,
    terdaftarResepsionis: false
  };
  entri.status = 'bengkel_mobil_antri';
  entri._tiketBengkelMobil = tiket;
  entri._pengemudiTurun = false;
  _stateBM.antrian.push(tiket);
  return tiket;
}

function picuMobilRusak(opsi = {}) {
  const daftar = typeof DAFTAR_KENDARAAN_TRAFFIC_AI !== 'undefined' ? DAFTAR_KENDARAAN_TRAFFIC_AI : [];
  let target = opsi.entri || null;
  if (!target) {
    const kandidat = daftar.filter(e => e && e.jenis === 'mobil' && e.status === 'berkendara' && e.kendaraan && !e._tiketBengkelMobil);
    if (!kandidat.length) return { ok: false, alasan: 'Tidak ada mobil NPC yang sedang bebas.' };
    target = kandidat[0];
  }
  const daftarJenis = Object.keys(ATURAN_BENGKEL_MOBIL.jenisKerusakan);
  const jenis = opsi.jenis || daftarJenis[_stateBM.urutanNomor % daftarJenis.length];
  const tiket = daftarkanMobilKeBengkel(target, jenis, { dekat: opsi.dekat !== false, kondisiAwal: opsi.kondisiAwal ?? 22 });
  if (!tiket) return { ok: false, alasan: 'Antrian bengkel mobil penuh.' };
  return { ok: true, tiket, kendaraan: target.nama, nomorAntrian: tiket.nomorAntrian, kode: tiket.kodeAntrian, kerusakan: tiket.labelKerusakan };
}

function perbaruiBengkelMobil(dt, waktu = 0) {
  if (!_stateBM.terdaftar) return;
  const step = Math.min(Math.max(dt || 0, 0), 0.12);

  // Tampilkan/sembunyikan mobil pajangan sesuai isi bay (0 clipping!)
  for (const b of _stateBM.bay) {
    if (b.mobilPajangan) b.mobilPajangan.visible = !b.penghuni;
  }

  let adaYangDaftar = false;
  let sumberAsap = null;

  // Assign bay kosong untuk tiket yang sudah mendaftar di Resepsionis Bengkel
  const siapServis = _stateBM.antrian.filter(t => t.fase === 'tunggu_giliran');
  for (const tk of siapServis) {
    const pref = _stateBM.bay[tk.bayPreferensi];
    const alt = _stateBM.bay[tk.bayPreferensi === 0 ? 1 : 0];
    const pilih = (pref && !pref.penghuni) ? pref : ((alt && !alt.penghuni) ? alt : null);
    if (pilih) {
      pilih.penghuni = tk;
      tk.bayId = pilih.id;
      tk.fase = pilih.id === 1 ? 'turunkan_lift_masuk' : 'masuk_bay';
      tk.timer = 0;
      tk.entri.status = 'bengkel_mobil_servis';
    }
  }

  for (let i = _stateBM.antrian.length - 1; i >= 0; i--) {
    const tk = _stateBM.antrian[i];
    const e = tk.entri;
    if (!e || !e.kendaraan) {
      if (tk.bayId >= 0 && _stateBM.bay[tk.bayId].penghuni === tk) _stateBM.bay[tk.bayId].penghuni = null;
      if (tk.montir) { tk.montir.tiket = null; tk.montir = null; }
      _stateBM.antrian.splice(i, 1);
      continue;
    }

    // Catat asap kap mesin selama belum selesai diperbaiki
    if (!sumberAsap && tk.progres < 0.85 && tk.asap > 0.2 && e.kendaraan.position) {
      sumberAsap = {
        x: e.kendaraan.position.x - _stateBM.ox,
        y: (e.kendaraan.position.y || 0.12) + 1.05,
        z: e.kendaraan.position.z - _stateBM.oz - 1.25,
        inten: tk.asap * (1 - tk.progres),
        gelap: tk.asapGelap
      };
    }

    const slotParkir = _stateBM.slotParkirTunggu[i % _stateBM.slotParkirTunggu.length];

    if (tk.fase === 'menuju_bengkel') {
      const sampai = _gerakMobilBM(e, slotParkir.x, slotParkir.z, ATURAN_BENGKEL_MOBIL.kecepatanMasuk, step, waktu, slotParkir.rot);
      if (sampai) {
        tk.fase = 'daftar_resepsionis';
        tk.subLangkah = 0;
        tk.timer = 0;
        e._pengemudiTurun = true;
        if (e.pengemudi && e.pengemudi.position) {
          e.pengemudi.position.set(e.kendaraan.position.x - 1.35, 0.14, e.kendaraan.position.z);
        }
      }
    } else if (tk.fase === 'daftar_resepsionis') {
      // Pengemudi jalan masuk ruang kantor lewat pintu kaca putar (256, -35.8) -> meja resepsionis (254, -37.8)
      const p = e.pengemudi;
      if (!p) {
        tk.terdaftarResepsionis = true;
        tk.fase = 'tunggu_giliran';
      } else if (tk.subLangkah === 0) {
        if (_gerakOrangDuniaBM(p, _stateBM.pintuKantor.x, _stateBM.pintuKantor.z, -Math.PI * 0.5, 'jalan', step, waktu)) {
          tk.subLangkah = 1;
        }
      } else if (tk.subLangkah === 1) {
        if (_gerakOrangDuniaBM(p, _stateBM.dalamPintu.x, _stateBM.dalamPintu.z, Math.PI, 'jalan', step, waktu)) {
          tk.subLangkah = 2;
        }
      } else if (tk.subLangkah === 2) {
        if (_gerakOrangDuniaBM(p, _stateBM.titikDaftar.x, _stateBM.titikDaftar.z, Math.PI, 'daftar_resepsionis', step, waktu)) {
          adaYangDaftar = true;
          tk.timer += step;
          if (tk.timer >= ATURAN_BENGKEL_MOBIL.durasiDaftar) {
            tk.terdaftarResepsionis = true;
            tk.fase = 'tunggu_giliran';
            tk.timer = 0;
          }
        }
      }
    } else if (tk.fase === 'tunggu_giliran') {
      const kursi = _stateBM.titikTunggu[i % _stateBM.titikTunggu.length];
      if (e.pengemudi) _gerakOrangDuniaBM(e.pengemudi, kursi.x, kursi.z, Math.PI * 0.5, 'antri_bensin', step, waktu);
    } else if (tk.fase === 'turunkan_lift_masuk') {
      const bay = _stateBM.bay[tk.bayId];
      _aturPosisiLiftBM(bay, bay.tinggiLift - ATURAN_BENGKEL_MOBIL.kecepatanLift * step * 1.5);
      if (bay.tinggiLift <= ATURAN_BENGKEL_MOBIL.tinggiLiftMin + 0.02) {
        tk.fase = 'masuk_bay';
      }
      const kursi = _stateBM.titikTunggu[i % _stateBM.titikTunggu.length];
      if (e.pengemudi) _gerakOrangDuniaBM(e.pengemudi, kursi.x, kursi.z, Math.PI * 0.5, 'antri_bensin', step, waktu);
    } else if (tk.fase === 'masuk_bay') {
      const bay = _stateBM.bay[tk.bayId];
      const sampai = _gerakMobilBM(e, bay.x, bay.z, ATURAN_BENGKEL_MOBIL.kecepatanMasuk * 0.78, step, waktu, bay.rot);
      const kursi = _stateBM.titikTunggu[i % _stateBM.titikTunggu.length];
      if (e.pengemudi) _gerakOrangDuniaBM(e.pengemudi, kursi.x, kursi.z, Math.PI * 0.5, 'antri_bensin', step, waktu);
      if (sampai) {
        tk.fase = bay.id === 1 ? 'angkat_lift' : 'perbaikan';
        tk.timer = 0;
        // Tugaskan montir sesuai bay
        if (!tk.montir) {
          const m = _stateBM.montir.find(mt => !mt.tiket && mt.bayId === bay.id) || _stateBM.montir.find(mt => !mt.tiket);
          if (m) { m.tiket = tk; tk.montir = m; }
        }
      }
    } else if (tk.fase === 'angkat_lift') {
      const bay = _stateBM.bay[tk.bayId];
      _aturPosisiLiftBM(bay, bay.tinggiLift + ATURAN_BENGKEL_MOBIL.kecepatanLift * step);
      e.kendaraan.position.y = bay.tinggiLift;
      if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(e.kendaraan);
      if (bay.tinggiLift >= ATURAN_BENGKEL_MOBIL.tinggiLiftMax - 0.02) {
        tk.fase = 'perbaikan';
        tk.timer = 0;
      }
    } else if (tk.fase === 'perbaikan') {
      const bay = _stateBM.bay[tk.bayId];
      e.kendaraan.position.y = bay.id === 1 ? bay.tinggiLift : 0.12;
      const kursi = _stateBM.titikTunggu[i % _stateBM.titikTunggu.length];
      if (e.pengemudi) _gerakOrangDuniaBM(e.pengemudi, kursi.x, kursi.z, Math.PI * 0.5, 'antri_bensin', step, waktu);

      if (!tk.montir) {
        const m = _stateBM.montir.find(mt => !mt.tiket);
        if (m) { m.tiket = tk; tk.montir = m; }
      }
      const animKerja = bay.id === 1 ? 'perbaiki_mobil_kolong' : 'perbaiki_mobil_kap';
      let montirSiap = true;
      if (tk.montir) {
        montirSiap = _gerakStafBM(tk.montir.aktor, bay.xMontir, bay.zMontir, bay.rotMontir, animKerja, step, waktu);
      }
      if (montirSiap) {
        tk.timer += step;
        tk.progres = Math.min(1, tk.timer / Math.max(1, tk.durasiPerbaikan));
        e.kondisi = Math.min(100, 24 + tk.progres * 76);
        if (tk.timer >= tk.durasiPerbaikan) {
          e.kondisi = 100;
          e.jenisKerusakan = null;
          tk.progres = 1;
          if (tk.montir) { tk.montir.tiket = null; tk.montir = null; }
          tk.fase = bay.id === 1 ? 'turunkan_lift_keluar' : 'bayar_resepsionis';
          tk.timer = 0;
        }
      }
    } else if (tk.fase === 'turunkan_lift_keluar') {
      const bay = _stateBM.bay[tk.bayId];
      _aturPosisiLiftBM(bay, bay.tinggiLift - ATURAN_BENGKEL_MOBIL.kecepatanLift * step * 1.4);
      e.kendaraan.position.y = bay.tinggiLift;
      if (bay.tinggiLift <= ATURAN_BENGKEL_MOBIL.tinggiLiftMin + 0.02) {
        e.kendaraan.position.y = 0.12;
        tk.fase = 'bayar_resepsionis';
        tk.timer = 0;
      }
    } else if (tk.fase === 'bayar_resepsionis') {
      const p = e.pengemudi;
      let sampaiMeja = true;
      if (p) {
        sampaiMeja = _gerakOrangDuniaBM(p, _stateBM.titikDaftar.x, _stateBM.titikDaftar.z, Math.PI, 'bayar_bensin', step, waktu);
      }
      if (sampaiMeja) {
        adaYangDaftar = true;
        tk.timer += step;
        if (tk.timer >= ATURAN_BENGKEL_MOBIL.durasiBayar) {
          tk.fase = 'kembali_ke_mobil';
          tk.subLangkah = 0;
        }
      }
    } else if (tk.fase === 'kembali_ke_mobil') {
      const p = e.pengemudi;
      const bay = _stateBM.bay[tk.bayId];
      if (!p) {
        e._pengemudiTurun = false;
        bay.penghuni = null;
        tk.bayId = -1;
        tk.fase = 'keluar_bengkel';
      } else if (tk.subLangkah === 0) {
        if (_gerakOrangDuniaBM(p, _stateBM.pintuKantor.x, _stateBM.pintuKantor.z, Math.PI * 0.5, 'jalan', step, waktu)) {
          tk.subLangkah = 1;
        }
      } else if (tk.subLangkah === 1) {
        if (_gerakOrangDuniaBM(p, bay.x - 1.35, bay.z, 0, 'jalan', step, waktu)) {
          e._pengemudiTurun = false;
          bay.penghuni = null;
          tk.bayId = -1;
          tk.fase = 'keluar_bengkel';
          _stateBM.totalSelesai += 1;
        }
      }
    } else if (tk.fase === 'keluar_bengkel') {
      const sampai = _gerakMobilBM(e, _stateBM.titikKeluar.x, _stateBM.titikKeluar.z, ATURAN_BENGKEL_MOBIL.kecepatanMasuk * 1.15, step, waktu);
      if (sampai) {
        _kembalikanMobilKeJalan(e);
        _stateBM.antrian.splice(i, 1);
      }
    }
  }

  // Kembalikan lift bay 2 ke tinggi pajangan jika kosong
  if (!_stateBM.bay[1].penghuni && _stateBM.bay[1].tinggiLift < ATURAN_BENGKEL_MOBIL.tinggiLiftMax) {
    _aturPosisiLiftBM(_stateBM.bay[1], _stateBM.bay[1].tinggiLift + ATURAN_BENGKEL_MOBIL.kecepatanLift * step);
  }

  // Update animasi Resepsionis Bengkel
  if (_stateBM.resepsionis && typeof animasikan === 'function' && !(typeof apakahAktorTakBerdayaPertarungan === 'function' && apakahAktorTakBerdayaPertarungan(_stateBM.resepsionis))) {
    _stateBM.resepsionis.userData._sedangLayani = adaYangDaftar;
    animasikan(_stateBM.resepsionis, 'layani_antrian_bengkel', waktu, step);
  }

  // Update montir yang idle agar tetap cek mobil pajangan secara natural
  for (const m of _stateBM.montir) {
    if (m.tiket) continue;
    const animIdle = m.bayId === 1 ? 'perbaiki_mobil_kolong' : 'perbaiki_mobil_kap';
    const rotIdle = m.bayId === 1 ? Math.PI * 0.25 : 0;
    _gerakStafBM(m.aktor, m.homeX, m.homeZ, rotIdle, animIdle, step, waktu);
  }

  // VFX asap mesin
  if (_stateBM.vfxAsap) {
    if (sumberAsap) {
      _stateBM.vfxAsap.perbarui(step, waktu, sumberAsap.x, sumberAsap.y, sumberAsap.z, sumberAsap.inten, sumberAsap.gelap);
    } else {
      _stateBM.vfxAsap.perbarui(step, waktu, 0, 1, 0, 0, false);
    }
  }
}

function ambilRingkasanBengkelMobil() {
  return {
    terdaftar: _stateBM.terdaftar,
    jumlahAntrian: _stateBM.antrian.length,
    totalSelesai: _stateBM.totalSelesai,
    bayAktif: _stateBM.bay.filter(b => Boolean(b.penghuni)).length,
    daftar: _stateBM.antrian.map(t => ({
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

