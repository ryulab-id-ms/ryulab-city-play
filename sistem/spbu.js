// ============================================================================
// SISTEM SPBU / POM BENSIN REALISTIS & ANTRIAN FIFO (sistem/spbu.js)
// - Mengelola tangki BBM kendaraan NPC (bbm: 0..100%), antrian FIFO ke 3 pulau
//   dispenser (x=309, 315, 321), 2 Pegawai Pom Bensin aktif, selang fleksibel 3D
//   dari mesin dispenser -> nozzle -> tangki kendaraan, pembayaran & keluar.
// - Mendukung isi bensin manual oleh pemain ([E] di dekat dispenser).
// ============================================================================

const ATURAN_SPBU = {
  lokasi: { nama: 'Pom bensin', x: 315, z: -31 },
  ambangIsiAuto: 22,         // NPC otomatis mampir SPBU jika BBM <= 22%
  lajuKonsumsiPerMeter: 0.045,
  lajuIsiPerDetik: 18.0,     // % per detik saat nozzle menempel di tangki
  durasiBukaTangki: 1.6,
  durasiBayar: 2.0,
  kecepatanMasuk: 5.8,
  kecepatanPetugas: 2.6,
  maksAntrian: 6,
  jarakPemainDispenser: 4.6,
  hargaPerLiter: 10000
};

const _stateSPBU = {
  terdaftar: false,
  THREE: null,
  grup: null,
  ox: 315,
  oy: 0,
  oz: -31,
  pulau: [
    {
      id: 0,
      label: 'Dispenser 1 (Pertalite)',
      xDispenser: 309.0, zDispenser: -31.0,
      xStop: 309.0, zStop: -28.1, rotStop: Math.PI * 0.5,
      xPetugas: 308.6, zPetugas: -29.55,
      penghuni: null,
      selang: null
    },
    {
      id: 1,
      label: 'Dispenser 2 (Pertamax)',
      xDispenser: 315.0, zDispenser: -31.0,
      xStop: 315.0, zStop: -33.9, rotStop: Math.PI * 0.5,
      xPetugas: 314.6, zPetugas: -32.45,
      penghuni: null,
      selang: null
    },
    {
      id: 2,
      label: 'Dispenser 3 (Dexlite)',
      xDispenser: 321.0, zDispenser: -31.0,
      xStop: 321.0, zStop: -28.1, rotStop: Math.PI * 0.5,
      xPetugas: 320.6, zPetugas: -29.55,
      penghuni: null,
      selang: null
    }
  ],
  slotAntri: [
    { x: 302.5, z: -22.8, rot: Math.PI * 0.5 },
    { x: 309.0, z: -22.8, rot: Math.PI * 0.5 },
    { x: 315.5, z: -22.8, rot: Math.PI * 0.5 },
    { x: 322.0, z: -22.8, rot: Math.PI * 0.5 },
    { x: 296.0, z: -22.8, rot: Math.PI * 0.5 },
    { x: 289.5, z: -22.8, rot: Math.PI * 0.5 }
  ],
  titikKeluar: { x: 327.0, z: -15.5 },
  petugas: [],
  antrian: [],      // daftar tiket { entri, fase, timer, pulauId, noAntrian, petugas }
  urutanTiket: 0,
  totalTerlayani: 0,
  mobilPajangan: null,
  statusPemain: { aktif: false, progres: 0, pulauId: -1 }
};

const _setAktorSPBU = new Set();

function _sudutTerpendekSPBU(dari, ke) {
  let d = ke - dari;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function _gerakKendaraanSPBU(entri, tx, tz, kec, dt, waktu, opsiRotAkhir = null) {
  const kend = entri && entri.kendaraan;
  if (!kend || !kend.position) return true;
  const dx = tx - kend.position.x;
  const dz = tz - kend.position.z;
  const dist = Math.hypot(dx, dz);
  const tinggiFn = typeof tinggiPermukaanPeta === 'function' ? tinggiPermukaanPeta : (() => 0.2);

  if (dist <= 0.32) {
    kend.position.x = tx;
    kend.position.z = tz;
    kend.position.y = Math.max(0.12, tinggiFn(tx, tz) ?? 0.12);
    if (typeof opsiRotAkhir === 'number' && kend.rotation) {
      kend.rotation.y += _sudutTerpendekSPBU(kend.rotation.y, opsiRotAkhir) * Math.min(1, dt * 8);
    }
    entri.kecepatanKini = 0;
    if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(kend);
    if (typeof _tempatkanPengemudiDiKendaraan === 'function' && !entri._pengemudiTurun) {
      _tempatkanPengemudiDiKendaraan(entri, waktu, dt);
    }
    return true;
  }

  const langkah = Math.min(dist, Math.max(0.5, kec) * dt);
  const sudut = Math.atan2(dx, dz);
  if (kend.rotation) {
    kend.rotation.y += _sudutTerpendekSPBU(kend.rotation.y, sudut) * Math.min(1, dt * 7.5);
  }
  kend.position.x += (dx / dist) * langkah;
  kend.position.z += (dz / dist) * langkah;
  kend.position.y = Math.max(0.12, tinggiFn(kend.position.x, kend.position.z) ?? 0.12);
  entri.kecepatanKini = langkah / Math.max(0.001, dt);

  // Putar roda visual
  const kd = kend.userData && kend.userData.kendaraan;
  if (kd && Array.isArray(kd.roda)) {
    for (const r of kd.roda) {
      if (r && r.rotation) r.rotation.x += langkah * 2.4;
    }
  }
  if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(kend);
  if (typeof _tempatkanPengemudiDiKendaraan === 'function' && !entri._pengemudiTurun) {
    _tempatkanPengemudiDiKendaraan(entri, waktu, dt);
  }
  return false;
}

function _gerakPetugasSPBU(slotPetugas, wx, wz, rotTarget, animDiam, dt, waktu) {
  const a = slotPetugas.aktor;
  if (!a || !a.position) return true;
  if (typeof apakahAktorTakBerdayaPertarungan === 'function' && apakahAktorTakBerdayaPertarungan(a)) return false;
  const lx = wx - _stateSPBU.ox;
  const lz = wz - _stateSPBU.oz;
  const dx = lx - a.position.x;
  const dz = lz - a.position.z;
  const dist = Math.hypot(dx, dz);
  a.position.y = 0.14;

  if (dist > 0.22) {
    const step = Math.min(dist, ATURAN_SPBU.kecepatanPetugas * dt);
    a.position.x += (dx / dist) * step;
    a.position.z += (dz / dist) * step;
    if (a.rotation) {
      const s = Math.atan2(dx, dz);
      a.rotation.y += _sudutTerpendekSPBU(a.rotation.y, s) * Math.min(1, dt * 10);
    }
    if (typeof animasikan === 'function') animasikan(a, 'jalan', waktu * 1.15, dt);
    return false;
  }

  a.position.x = lx;
  a.position.z = lz;
  if (a.rotation && typeof rotTarget === 'number') {
    a.rotation.y += _sudutTerpendekSPBU(a.rotation.y, rotTarget) * Math.min(1, dt * 9);
  }
  if (typeof animasikan === 'function') {
    animasikan(a, animDiam || 'antri_bensin', waktu, dt);
  }
  return true;
}

function bersihkanSPBU() {
  for (const p of _stateSPBU.pulau) {
    if (p.selang && typeof p.selang.hapus === 'function') p.selang.hapus();
    p.selang = null;
    p.penghuni = null;
  }
  for (const tk of _stateSPBU.antrian) {
    if (tk.entri) {
      tk.entri.status = 'berkendara';
      tk.entri._pengemudiTurun = false;
      tk.entri._tiketSPBU = null;
    }
  }
  _stateSPBU.antrian.length = 0;
  _stateSPBU.petugas.length = 0;
  _setAktorSPBU.clear();
  _stateSPBU.terdaftar = false;
  _stateSPBU.grup = null;
  _stateSPBU.THREE = null;
  _stateSPBU.mobilPajangan = null;
  _stateSPBU.statusPemain = { aktif: false, progres: 0, pulauId: -1 };
}

function daftarkanStasiunSPBU(konfig = {}) {
  bersihkanSPBU();
  _stateSPBU.THREE = konfig.THREE || null;
  _stateSPBU.grup = konfig.grup || null;
  _stateSPBU.ox = typeof konfig.x === 'number' ? konfig.x : 315;
  _stateSPBU.oy = typeof konfig.y === 'number' ? konfig.y : 0;
  _stateSPBU.oz = typeof konfig.z === 'number' ? konfig.z : -31;
  _stateSPBU.mobilPajangan = konfig.mobilPajangan || null;

  const daftarPetugas = Array.isArray(konfig.petugas) ? konfig.petugas : [];
  daftarPetugas.forEach((aktor, idx) => {
    if (!aktor) return;
    _setAktorSPBU.add(aktor);
    const home = idx === 0 ? { x: 309.0, z: -29.8 } : { x: 320.2, z: -29.8 };
    aktor.userData = aktor.userData || {};
    aktor.userData._faseSPBU = 'siaga_dispenser';
    _stateSPBU.petugas.push({
      id: idx,
      aktor,
      homeX: home.x,
      homeZ: home.z,
      tiket: null
    });
  });

  // Buat selang fleksibel 3D untuk setiap pulau dispenser
  if (_stateSPBU.THREE && _stateSPBU.grup && typeof buatSelangDinamis === 'function') {
    for (const p of _stateSPBU.pulau) {
      p.selang = buatSelangDinamis(_stateSPBU.THREE, _stateSPBU.grup, 0x0f172a, 0.032, 7);
    }
  }
  _stateSPBU.terdaftar = true;
}

function apakahAktorSPBU(aktor) {
  return Boolean(aktor && _setAktorSPBU.has(aktor));
}

function _cariPetugasBebasSPBU(pulauId) {
  // Prioritaskan petugas yang paling dekat dengan pulau target
  const pulau = _stateSPBU.pulau[pulauId];
  let terbaik = null;
  let jarakMin = Infinity;
  for (const pt of _stateSPBU.petugas) {
    if (pt.tiket) continue;
    const wx = _stateSPBU.ox + (pt.aktor.position ? pt.aktor.position.x : 0);
    const wz = _stateSPBU.oz + (pt.aktor.position ? pt.aktor.position.z : 0);
    const d = Math.hypot(wx - pulau.xPetugas, wz - pulau.zPetugas);
    if (d < jarakMin) { jarakMin = d; terbaik = pt; }
  }
  return terbaik;
}

function _kembalikanKeLaluLintasSPBU(entri) {
  if (!entri) return;
  entri.status = 'berkendara';
  entri._pengemudiTurun = false;
  entri._tiketSPBU = null;
  entri.timerMacet = 0;
  // Pilih waypoint terdekat di rute agar tidak berputar jauh
  if (Array.isArray(entri.rute) && entri.rute.length > 0 && entri.kendaraan && entri.kendaraan.position) {
    let best = 0, bestD = Infinity;
    for (let i = 0; i < entri.rute.length; i++) {
      const d = Math.hypot(entri.rute[i].x - entri.kendaraan.position.x, entri.rute[i].z - entri.kendaraan.position.z);
      if (d < bestD) { bestD = d; best = i; }
    }
    entri.idxWp = (best + 1) % entri.rute.length;
  }
}

function daftarkanKendaraanKeSPBU(entri, opsi = {}) {
  if (!entri || !entri.kendaraan) return null;
  if (_stateSPBU.antrian.some(t => t.entri === entri)) {
    return _stateSPBU.antrian.find(t => t.entri === entri);
  }
  if (_stateSPBU.antrian.length >= ATURAN_SPBU.maksAntrian) return null;

  if (typeof entri.bbm !== 'number' || entri.bbm > 65) {
    entri.bbm = typeof opsi.bbmAwal === 'number' ? opsi.bbmAwal : 16;
  }

  // Jika dipicu manual & kendaraan jauh dari SPBU, posisikan di jalur masuk agar user langsung melihat proses antri!
  if (opsi.dekat && entri.kendaraan.position) {
    const dist = Math.hypot(entri.kendaraan.position.x - 315, entri.kendaraan.position.z - (-22));
    if (dist > 36) {
      const idxOffset = _stateSPBU.antrian.length;
      const sx = 294 - idxOffset * 6.5;
      const sz = -13.5;
      const yFn = typeof tinggiPermukaanPeta === 'function' ? tinggiPermukaanPeta : (() => 0.2);
      entri.kendaraan.position.set(sx, yFn(sx, sz) ?? 0.2, sz);
      if (entri.kendaraan.rotation) entri.kendaraan.rotation.y = Math.PI * 0.5;
      if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(entri.kendaraan);
    }
  }

  _stateSPBU.urutanTiket += 1;
  const tiket = {
    noAntrian: _stateSPBU.urutanTiket,
    entri,
    fase: 'menuju_spbu',
    timer: 0,
    pulauId: -1,
    petugas: null,
    bbmAwal: entri.bbm
  };
  entri.status = 'spbu_antri';
  entri._tiketSPBU = tiket;
  entri._pengemudiTurun = false;
  _stateSPBU.antrian.push(tiket);
  return tiket;
}

// API publik (UI / uji.js): picu 1 kendaraan NPC untuk masuk SPBU & mengisi bensin
function picuNPCIsiBensin(opsi = {}) {
  const daftar = typeof DAFTAR_KENDARAAN_TRAFFIC_AI !== 'undefined' ? DAFTAR_KENDARAAN_TRAFFIC_AI : [];
  let target = opsi.entri || null;
  if (!target) {
    // Pilih kendaraan yang sedang berkendara dengan BBM terendah
    const kandidat = daftar.filter(e => e && e.status === 'berkendara' && e.kendaraan && !e._tiketSPBU);
    if (!kandidat.length) return { ok: false, alasan: 'Semua kendaraan NPC sedang sibuk/di layanan lain.' };
    kandidat.sort((a, b) => (a.bbm ?? 100) - (b.bbm ?? 100));
    target = kandidat[0];
  }
  target.bbm = typeof opsi.bbmAwal === 'number' ? opsi.bbmAwal : 14;
  const tiket = daftarkanKendaraanKeSPBU(target, { dekat: opsi.dekat !== false, bbmAwal: target.bbm });
  if (!tiket) return { ok: false, alasan: 'Antrian SPBU penuh (maks ' + ATURAN_SPBU.maksAntrian + ').' };
  return { ok: true, tiket, kendaraan: target.nama, noAntrian: tiket.noAntrian, bbm: Math.round(target.bbm) };
}

// Helper isi bensin pemain dengan tombol [E] saat dekat dispenser SPBU
function cobaIsiBensinPemain(posisiPemain, kendaraanPemain, dt = 0.5) {
  if (!posisiPemain) return { dekat: false, mengisi: false };
  let pulauTerdekat = null;
  let dMin = Infinity;
  for (const p of _stateSPBU.pulau) {
    const d = Math.hypot(posisiPemain.x - p.xDispenser, posisiPemain.z - p.zDispenser);
    if (d < dMin) { dMin = d; pulauTerdekat = p; }
  }
  if (!pulauTerdekat || dMin > ATURAN_SPBU.jarakPemainDispenser) {
    _stateSPBU.statusPemain.aktif = false;
    return { dekat: false, mengisi: false, jarak: dMin };
  }
  if (kendaraanPemain && kendaraanPemain.userData) {
    if (typeof kendaraanPemain.userData.bbm !== 'number') kendaraanPemain.userData.bbm = 60;
    const sebelum = kendaraanPemain.userData.bbm;
    kendaraanPemain.userData.bbm = Math.min(100, sebelum + ATURAN_SPBU.lajuIsiPerDetik * Math.max(0.25, dt));
    _stateSPBU.statusPemain = { aktif: true, progres: kendaraanPemain.userData.bbm, pulauId: pulauTerdekat.id };
    return {
      dekat: true,
      mengisi: true,
      penuh: kendaraanPemain.userData.bbm >= 100,
      bbm: Math.round(kendaraanPemain.userData.bbm),
      dispenser: pulauTerdekat.label
    };
  }
  return { dekat: true, mengisi: false, dispenser: pulauTerdekat.label, butuhKendaraan: true };
}

function perbaruiSistemSPBU(dt, waktu = 0) {
  if (!_stateSPBU.terdaftar) return;
  const step = Math.min(Math.max(dt || 0, 0), 0.12);

  // Sembunyikan mobil pajangan statis bila ada antrian aktif agar jalur benar-benar lega
  if (_stateSPBU.mobilPajangan) {
    _stateSPBU.mobilPajangan.visible = _stateSPBU.antrian.length === 0;
  }

  // Sembunyikan semua selang default (akan diaktifkan oleh pulau yang sedang isi BBM)
  for (const p of _stateSPBU.pulau) {
    if (p.selang) p.selang.aturUjung(0, 0, 0, 0, 0, 0, 0, false);
  }

  // Hitung urutan kendaraan yang masih menunggu dispenser (FIFO)
  const menunggu = _stateSPBU.antrian.filter(t => t.fase === 'menuju_spbu' || t.fase === 'antri_dispenser');
  for (let i = 0; i < menunggu.length; i++) {
    const tk = menunggu[i];
    // Cek apakah ada pulau dispenser kosong untuk kendaraan terdepan
    if (i === 0 || tk.fase === 'antri_dispenser') {
      const kosong = _stateSPBU.pulau.find(p => !p.penghuni);
      if (kosong && (i === 0 || _stateSPBU.pulau.filter(p => !p.penghuni).length > i)) {
        kosong.penghuni = tk;
        tk.pulauId = kosong.id;
        tk.fase = 'masuk_dispenser';
        tk.timer = 0;
        tk.entri.status = 'spbu_masuk';
      }
    }
  }

  // Update setiap tiket SPBU
  for (let i = _stateSPBU.antrian.length - 1; i >= 0; i--) {
    const tk = _stateSPBU.antrian[i];
    const e = tk.entri;
    if (!e || !e.kendaraan) {
      if (tk.pulauId >= 0 && _stateSPBU.pulau[tk.pulauId].penghuni === tk) _stateSPBU.pulau[tk.pulauId].penghuni = null;
      if (tk.petugas) { tk.petugas.tiket = null; tk.petugas = null; }
      _stateSPBU.antrian.splice(i, 1);
      continue;
    }

    if (tk.fase === 'menuju_spbu' || tk.fase === 'antri_dispenser') {
      const idxAntri = Math.max(0, Math.min(_stateSPBU.slotAntri.length - 1, menunggu.indexOf(tk)));
      const slot = _stateSPBU.slotAntri[idxAntri];
      const sampai = _gerakKendaraanSPBU(e, slot.x, slot.z, ATURAN_SPBU.kecepatanMasuk, step, waktu, slot.rot);
      if (sampai) {
        tk.fase = 'antri_dispenser';
        e.status = 'spbu_antri';
      }
    } else if (tk.fase === 'masuk_dispenser') {
      const pulau = _stateSPBU.pulau[tk.pulauId];
      const sampai = _gerakKendaraanSPBU(e, pulau.xStop, pulau.zStop, ATURAN_SPBU.kecepatanMasuk * 0.85, step, waktu, pulau.rotStop);
      if (sampai) {
        tk.fase = 'buka_tangki';
        tk.timer = 0;
        e.status = 'spbu_isi_bbm';
        // Tugaskan petugas SPBU jika tersedia
        if (!tk.petugas) {
          const pt = _cariPetugasBebasSPBU(pulau.id);
          if (pt) { pt.tiket = tk; tk.petugas = pt; }
        }
      }
    } else if (tk.fase === 'buka_tangki') {
      const pulau = _stateSPBU.pulau[tk.pulauId];
      if (!tk.petugas) {
        const pt = _cariPetugasBebasSPBU(pulau.id);
        if (pt) { pt.tiket = tk; tk.petugas = pt; }
      }
      // Pengemudi motor/skuter turun di samping tangki saat isi bensin
      const rotKeKend = Math.atan2(pulau.xStop - pulau.xPetugas, pulau.zStop - pulau.zPetugas);
      let petugasSiap = true;
      if (tk.petugas) {
        tk.petugas.aktor.userData._faseSPBU = 'buka_tangki';
        petugasSiap = _gerakPetugasSPBU(tk.petugas, pulau.xPetugas, pulau.zPetugas, rotKeKend, 'buka_tangki_bensin', step, waktu);
      }
      if (e.pengemudi && e.pengemudi.position && !(typeof apakahAktorTakBerdayaPertarungan === 'function' && apakahAktorTakBerdayaPertarungan(e.pengemudi))) {
        if (e.jenis === 'motor' || e.jenis === 'skuter') {
          e._pengemudiTurun = true;
          const sisiZ = pulau.zStop > pulau.zDispenser ? pulau.zStop + 0.95 : pulau.zStop - 0.95;
          e.pengemudi.position.set(pulau.xStop - 0.15, 0.14, sisiZ);
          if (e.pengemudi.rotation) e.pengemudi.rotation.y = Math.atan2(0, pulau.zStop - sisiZ);
          if (typeof animasikan === 'function') animasikan(e.pengemudi, 'buka_tangki_bensin', waktu, step);
        } else if (typeof _tempatkanPengemudiDiKendaraan === 'function') {
          _tempatkanPengemudiDiKendaraan(e, waktu, step);
        }
      }
      if (petugasSiap) {
        tk.timer += step;
        if (tk.timer >= ATURAN_SPBU.durasiBukaTangki) {
          tk.fase = 'isi_bbm';
          tk.timer = 0;
        }
      }
    } else if (tk.fase === 'isi_bbm') {
      const pulau = _stateSPBU.pulau[tk.pulauId];
      const rotKeKend = Math.atan2(pulau.xStop - pulau.xPetugas, pulau.zStop - pulau.zPetugas);
      if (tk.petugas) {
        tk.petugas.aktor.userData._faseSPBU = 'isi_bensin_nozzle';
        _gerakPetugasSPBU(tk.petugas, pulau.xPetugas, pulau.zPetugas, rotKeKend, 'isi_bensin_nozzle', step, waktu);
      }
      if (e.pengemudi && e._pengemudiTurun && typeof animasikan === 'function' && !(typeof apakahAktorTakBerdayaPertarungan === 'function' && apakahAktorTakBerdayaPertarungan(e.pengemudi))) {
        animasikan(e.pengemudi, 'antri_bensin', waktu, step);
      }
      // Gambar selang fleksibel 3D dari mesin dispenser -> nozzle -> tangki kendaraan!
      if (pulau.selang) {
        const ax = pulau.xDispenser - _stateSPBU.ox;
        const ay = 1.48;
        const az = pulau.zDispenser - _stateSPBU.oz + (pulau.zStop > pulau.zDispenser ? 0.34 : -0.34);
        const bx = pulau.xStop - _stateSPBU.ox - 0.25;
        const by = e.jenis === 'mobil' ? 0.92 : 0.78;
        const bz = pulau.zStop - _stateSPBU.oz + (pulau.zStop > pulau.zDispenser ? -0.68 : 0.68);
        pulau.selang.aturUjung(ax, ay, az, bx, by, bz, 0.44, true);
      }
      e.bbm = Math.min(100, (Number(e.bbm) || 0) + ATURAN_SPBU.lajuIsiPerDetik * step);
      tk.timer += step;
      if (e.bbm >= 100) {
        e.bbm = 100;
        tk.fase = 'bayar_bensin';
        tk.timer = 0;
        e.status = 'spbu_bayar';
      }
    } else if (tk.fase === 'bayar_bensin') {
      const pulau = _stateSPBU.pulau[tk.pulauId];
      const rotKeKend = Math.atan2(pulau.xStop - pulau.xPetugas, pulau.zStop - pulau.zPetugas);
      if (tk.petugas) {
        tk.petugas.aktor.userData._faseSPBU = 'bayar_bensin';
        _gerakPetugasSPBU(tk.petugas, pulau.xPetugas + 0.45, pulau.zPetugas, rotKeKend, 'bayar_bensin', step, waktu);
      }
      if (e.pengemudi && e._pengemudiTurun && typeof animasikan === 'function' && !(typeof apakahAktorTakBerdayaPertarungan === 'function' && apakahAktorTakBerdayaPertarungan(e.pengemudi))) {
        animasikan(e.pengemudi, 'bayar_bensin', waktu, step);
      }
      tk.timer += step;
      if (tk.timer >= ATURAN_SPBU.durasiBayar) {
        e._pengemudiTurun = false;
        if (tk.petugas) {
          tk.petugas.aktor.userData._faseSPBU = 'siaga_dispenser';
          tk.petugas.tiket = null;
          tk.petugas = null;
        }
        pulau.penghuni = null;
        tk.pulauId = -1;
        tk.fase = 'keluar_spbu';
        tk.timer = 0;
        e.status = 'spbu_keluar';
        _stateSPBU.totalTerlayani += 1;
      }
    } else if (tk.fase === 'keluar_spbu') {
      const sampai = _gerakKendaraanSPBU(
        e, _stateSPBU.titikKeluar.x, _stateSPBU.titikKeluar.z,
        ATURAN_SPBU.kecepatanMasuk * 1.15, step, waktu
      );
      if (sampai) {
        _kembalikanKeLaluLintasSPBU(e);
        _stateSPBU.antrian.splice(i, 1);
      }
    }
  }

  // Petugas yang sedang tidak melayani kembali siaga di samping pulaunya
  for (const pt of _stateSPBU.petugas) {
    if (pt.tiket) continue;
    pt.aktor.userData._faseSPBU = 'siaga_dispenser';
    _gerakPetugasSPBU(pt, pt.homeX, pt.homeZ, 0.15, 'isi_bensin', step, waktu);
  }
}

function ambilRingkasanSPBU() {
  return {
    terdaftar: _stateSPBU.terdaftar,
    jumlahAntrian: _stateSPBU.antrian.length,
    totalTerlayani: _stateSPBU.totalTerlayani,
    pulauAktif: _stateSPBU.pulau.filter(p => Boolean(p.penghuni)).length,
    daftar: _stateSPBU.antrian.map(t => ({
      no: t.noAntrian,
      nama: t.entri ? t.entri.nama : '-',
      fase: t.fase,
      pulau: t.pulauId >= 0 ? (t.pulauId + 1) : null,
      bbm: Math.round((t.entri && t.entri.bbm) || 0)
    }))
  };
}

