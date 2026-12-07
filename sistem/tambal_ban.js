// ============================================================================
// SISTEM TAMBAL BAN DETAIL & RANJAU PAKU PENJAHAT (sistem/tambal_ban.js)
// Aturan nyata & presisi:
// - Penjahat menebar ranjauPaku di jalan utama (maks 3 aktif, radius 1.85m, TTL 95d)
// - Kendaraan yang melindas kena ban bocor: 1-3 lubang (motor/skuter), 1-4 lubang (mobil)
// - ATURAN WAJIB: 1 LUBANG BOCOR = 5.0 DETIK proses press tambal panas!
// - 5 tahap realistis Tukang Tambal Ban berjalan antar alat:
//   1. lepas_ban          (2.5 detik)  -> lepas roda di samping kendaraan
//   2. celup_bak_air      (3.0 detik)  -> rendam ban dalam di bak biru + N gelembung udara!
//   3. press_tambal_panas (N * 5.0 d)  -> press tambal karet panas per lubang (Lubang X/N)
//   4. pasang_ban         (2.5 detik)  -> pasang kembali ban ke velg & kendaraan
//   5. isi_angin          (3.0 detik)  -> pompa angin dari kompresorAngin via selang 3D!
// ============================================================================

const ATURAN_TAMBAL_BAN = {
  lokasi: { nama: 'Tambal ban', x: 182, z: -33 },
  detikPerLubang: 5.0,
  tahap: {
    lepas_ban: 2.5,
    celup_bak_air: 3.0,
    pasang_ban: 2.5,
    isi_angin: 3.0
  },
  lubangMin: 1,
  lubangMaxMotor: 3,
  lubangMaxMobil: 4,
  maksRanjauAktif: 3,
  radiusRanjau: 1.85,
  maksKenaPerRanjau: 3,
  ttlRanjauDetik: 95,
  cooldownKenaKendaraan: 30,
  kecepatanDorong: 2.4,
  kecepatanMobilBocor: 3.6,
  kecepatanTukang: 2.4,
  maksAntrian: 5,
  titikSebarDefault: [
    { x: 162, z: -8.0 },
    { x: 128, z: -8.0 },
    { x: 194, z: -8.0 },
    { x: 76, z: -8.0 }
  ]
};

const DAFTAR_RANJAU_PAKU = [];

function hitungDurasiTambal(jumlahLubang) {
  const n = Math.max(1, Math.min(4, Math.round(Number(jumlahLubang) || 1)));
  const lepasBan = ATURAN_TAMBAL_BAN.tahap.lepas_ban;
  const celupBakAir = ATURAN_TAMBAL_BAN.tahap.celup_bak_air;
  const pressPanas = n * ATURAN_TAMBAL_BAN.detikPerLubang;
  const pasangBan = ATURAN_TAMBAL_BAN.tahap.pasang_ban;
  const isiAngin = ATURAN_TAMBAL_BAN.tahap.isi_angin;
  return {
    jumlahLubang: n,
    lepasBan,
    celupBakAir,
    pressPanas,
    pasangBan,
    isiAngin,
    total: lepasBan + celupBakAir + pressPanas + pasangBan + isiAngin
  };
}

const _stateTB = {
  terdaftar: false,
  THREE: null,
  grup: null,
  grupDunia: null,
  ox: 182,
  oy: 0,
  oz: -33,
  tukang: null,
  motorPajangan: null,
  titikServis: { x: 182.2, z: -29.8, rot: Math.PI * 0.5 },
  titikTukangBan: { x: 182.0, z: -31.1, rot: 0 },
  titikBakAir: { x: 180.4, z: -32.8, rot: -Math.PI * 0.5 },
  posAirGelembung: { x: -2.60, y: 0.58, z: 0.20 }, // lokal di grup tambal ban
  titikMejaPress: { x: 180.5, z: -35.0, rot: -Math.PI * 0.5 },
  posKompresor: { x: 2.40, y: 0.72, z: 0.20 },     // lokal di grup tambal ban
  slotAntri: [
    { x: 177.2, z: -25.6 },
    { x: 181.6, z: -25.6 },
    { x: 186.0, z: -25.6 },
    { x: 173.0, z: -25.6 },
    { x: 190.2, z: -25.6 }
  ],
  titikKeluar: { x: 182.2, z: -15.0 },
  antrian: [],
  urutanRanjau: 0,
  urutanTiket: 0,
  totalDitambal: 0,
  totalLubangDitambal: 0,
  vfxGelembung: null,
  selangAngin: null
};

const _setAktorTB = new Set();

function _sudutTB(dari, ke) {
  let d = ke - dari;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function _gerakTukangTB(wx, wz, rotTarget, tahapAnim, dt, waktu) {
  const a = _stateTB.tukang;
  if (!a || !a.position) return true;
  if (typeof apakahAktorTakBerdayaPertarungan === 'function' && apakahAktorTakBerdayaPertarungan(a)) return false;
  const lx = wx - _stateTB.ox;
  const lz = wz - _stateTB.oz;
  const dx = lx - a.position.x;
  const dz = lz - a.position.z;
  const dist = Math.hypot(dx, dz);
  a.position.y = 0.12;
  if (dist > 0.22) {
    const step = Math.min(dist, ATURAN_TAMBAL_BAN.kecepatanTukang * dt);
    a.position.x += (dx / dist) * step;
    a.position.z += (dz / dist) * step;
    if (a.rotation) a.rotation.y += _sudutTB(a.rotation.y, Math.atan2(dx, dz)) * Math.min(1, dt * 10);
    if (typeof animasikan === 'function') animasikan(a, 'jalan', waktu * 1.15, dt);
    return false;
  }
  a.position.x = lx;
  a.position.z = lz;
  if (a.rotation && typeof rotTarget === 'number') {
    a.rotation.y += _sudutTB(a.rotation.y, rotTarget) * Math.min(1, dt * 10);
  }
  a.userData = a.userData || {};
  a.userData._tahapTambal = tahapAnim || 'lepas_ban';
  if (typeof animasikan === 'function') animasikan(a, 'tambal_ban_detail', waktu, dt);
  return true;
}

function _gerakKendaraanBocor(entri, tx, tz, kec, dt, waktu, rotAkhir = null, dorong = false) {
  const k = entri && entri.kendaraan;
  if (!k || !k.position) return true;
  const dx = tx - k.position.x;
  const dz = tz - k.position.z;
  const dist = Math.hypot(dx, dz);
  const yFn = typeof tinggiPermukaanPeta === 'function' ? tinggiPermukaanPeta : (() => 0.14);

  if (dist <= 0.28) {
    k.position.x = tx;
    k.position.z = tz;
    k.position.y = Math.max(0.12, yFn(tx, tz) ?? 0.12);
    if (typeof rotAkhir === 'number' && k.rotation) {
      k.rotation.y += _sudutTB(k.rotation.y, rotAkhir) * Math.min(1, dt * 8);
    }
    entri.kecepatanKini = 0;
    if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(k);
    return true;
  }

  const step = Math.min(dist, kec * dt);
  const sudut = Math.atan2(dx, dz);
  if (k.rotation) {
    k.rotation.y += _sudutTB(k.rotation.y, sudut) * Math.min(1, dt * 7);
    // Goyangan halus ban kempes saat melaju perlahan
    k.rotation.z = entri.banBocor ? (0.065 + Math.sin(waktu * 14) * 0.025) : 0;
  }
  k.position.x += (dx / dist) * step;
  k.position.z += (dz / dist) * step;
  k.position.y = Math.max(0.12, yFn(k.position.x, k.position.z) ?? 0.12);
  entri.kecepatanKini = step / Math.max(0.001, dt);

  if (dorong && entri.pengemudi && (entri.jenis === 'motor' || entri.jenis === 'skuter')) {
    entri._pengemudiTurun = true;
    const s = Math.sin(sudut), c = Math.cos(sudut);
    entri.pengemudi.position.set(k.position.x - c * 0.72, k.position.y + 0.02, k.position.z + s * 0.72);
    if (entri.pengemudi.rotation) entri.pengemudi.rotation.y = sudut;
    if (typeof animasikan === 'function') animasikan(entri.pengemudi, 'dorong_motor_bocor', waktu, dt);
  } else if (typeof _tempatkanPengemudiDiKendaraan === 'function' && !entri._pengemudiTurun) {
    _tempatkanPengemudiDiKendaraan(entri, waktu, dt);
  }
  if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(k);
  return false;
}

function bersihkanSemuaRanjauPaku() {
  for (const r of DAFTAR_RANJAU_PAKU) {
    if (r.mesh && r.mesh.parent && typeof r.mesh.parent.remove === 'function') {
      r.mesh.parent.remove(r.mesh);
    }
    if (r.rambu && r.rambu.parent && typeof r.rambu.parent.remove === 'function') {
      r.rambu.parent.remove(r.rambu);
    }
  }
  DAFTAR_RANJAU_PAKU.length = 0;
}

function bersihkanTambalBan() {
  bersihkanSemuaRanjauPaku();
  if (_stateTB.vfxGelembung && typeof _stateTB.vfxGelembung.hapus === 'function') _stateTB.vfxGelembung.hapus();
  if (_stateTB.selangAngin && typeof _stateTB.selangAngin.hapus === 'function') _stateTB.selangAngin.hapus();
  _stateTB.vfxGelembung = null;
  _stateTB.selangAngin = null;
  for (const tk of _stateTB.antrian) {
    if (tk.entri) {
      tk.entri.status = 'berkendara';
      tk.entri.banBocor = false;
      tk.entri.jumlahLubangBocor = 0;
      tk.entri._pengemudiTurun = false;
      tk.entri._tiketTambal = null;
      if (tk.entri.kendaraan && tk.entri.kendaraan.rotation) tk.entri.kendaraan.rotation.z = 0;
    }
  }
  _stateTB.antrian.length = 0;
  _stateTB.tukang = null;
  _stateTB.motorPajangan = null;
  _setAktorTB.clear();
  _stateTB.terdaftar = false;
  _stateTB.grup = null;
  _stateTB.grupDunia = null;
  _stateTB.THREE = null;
}

function daftarkanStasiunTambalBan(konfig = {}) {
  bersihkanTambalBan();
  _stateTB.THREE = konfig.THREE || null;
  _stateTB.grup = konfig.grup || null;
  _stateTB.grupDunia = konfig.grupDunia || (konfig.grup && konfig.grup.parent) || konfig.grup || null;
  _stateTB.ox = typeof konfig.x === 'number' ? konfig.x : 182;
  _stateTB.oy = typeof konfig.y === 'number' ? konfig.y : 0;
  _stateTB.oz = typeof konfig.z === 'number' ? konfig.z : -33;
  _stateTB.motorPajangan = konfig.motorPajangan || null;

  if (konfig.tukang) {
    _stateTB.tukang = konfig.tukang;
    _setAktorTB.add(konfig.tukang);
  }
  if (_stateTB.THREE && _stateTB.grup) {
    if (typeof buatVfxGelembungBan === 'function') {
      _stateTB.vfxGelembung = buatVfxGelembungBan(_stateTB.THREE, _stateTB.grup);
    }
    if (typeof buatSelangDinamis === 'function') {
      _stateTB.selangAngin = buatSelangDinamis(_stateTB.THREE, _stateTB.grup, 0xf97316, 0.024, 7);
    }
  }
  _stateTB.terdaftar = true;
}

function apakahAktorTambalBan(aktor) {
  return Boolean(aktor && _setAktorTB.has(aktor));
}

// Tebar ranjau paku 3D di jalan raya (dipanggil Penjahat AI atau tombol UI)
function tebarRanjauPaku(x, z, opsi = {}) {
  const def = ATURAN_TAMBAL_BAN.titikSebarDefault[_stateTB.urutanRanjau % ATURAN_TAMBAL_BAN.titikSebarDefault.length];
  const tx = typeof x === 'number' ? x : def.x;
  const tz = typeof z === 'number' ? z : def.z;

  // Batasi maksimal 3 ranjau aktif (hapus yang paling tua jika penuh)
  while (DAFTAR_RANJAU_PAKU.length >= ATURAN_TAMBAL_BAN.maksRanjauAktif) {
    const lama = DAFTAR_RANJAU_PAKU.shift();
    if (lama && lama.mesh && lama.mesh.parent && typeof lama.mesh.parent.remove === 'function') lama.mesh.parent.remove(lama.mesh);
    if (lama && lama.rambu && lama.rambu.parent && typeof lama.rambu.parent.remove === 'function') lama.rambu.parent.remove(lama.rambu);
  }

  const yFn = typeof tinggiPermukaanPeta === 'function' ? tinggiPermukaanPeta : (() => 0.12);
  const ty = Math.max(0.08, yFn(tx, tz) ?? 0.12);
  const induk = opsi.induk || _stateTB.grupDunia || _stateTB.grup;
  const THREEref = opsi.THREE || _stateTB.THREE || (typeof THREE !== 'undefined' ? THREE : null);

  let mesh = null;
  let rambu = null;
  if (THREEref && induk && typeof buatProperti === 'function' && typeof DAFTAR_PROPERTI !== 'undefined' && DAFTAR_PROPERTI.ranjauPaku) {
    const adalahLokal = induk === _stateTB.grup;
    const px = adalahLokal ? tx - _stateTB.ox : tx;
    const pz = adalahLokal ? tz - _stateTB.oz : tz;
    mesh = buatProperti('ranjauPaku', THREEref, induk, { x: px, y: ty, z: pz, skala: 1.25, tanpaLOD: true });
    if (opsi.denganRambu && DAFTAR_PROPERTI.rambuPakuBahaya) {
      rambu = buatProperti('rambuPakuBahaya', THREEref, induk, { x: px + 1.6, y: ty, z: pz - 1.5, tanpaLOD: true });
    }
  }

  _stateTB.urutanRanjau += 1;
  const item = {
    id: 'paku_' + _stateTB.urutanRanjau,
    x: tx,
    y: ty,
    z: tz,
    radius: ATURAN_TAMBAL_BAN.radiusRanjau,
    sisaKena: ATURAN_TAMBAL_BAN.maksKenaPerRanjau,
    umur: 0,
    ttl: ATURAN_TAMBAL_BAN.ttlRanjauDetik,
    pelaku: opsi.pelaku || 'Penjahat',
    mesh,
    rambu
  };
  DAFTAR_RANJAU_PAKU.push(item);
  return item;
}

// Picu ban bocor & daftarkan kendaraan ke antrian Tambal Ban
function picuBanBocor(entri, jumlahLubang = null, opsi = {}) {
  const daftar = typeof DAFTAR_KENDARAAN_TRAFFIC_AI !== 'undefined' ? DAFTAR_KENDARAAN_TRAFFIC_AI : [];
  let target = entri || null;
  if (!target) {
    const kandidat = daftar.filter(e => e && e.status === 'berkendara' && e.kendaraan && !e._tiketTambal);
    if (!kandidat.length) return null;
    target = kandidat[0];
  }
  if (_stateTB.antrian.some(t => t.entri === target)) {
    return _stateTB.antrian.find(t => t.entri === target);
  }
  if (_stateTB.antrian.length >= ATURAN_TAMBAL_BAN.maksAntrian) return null;

  const maks = target.jenis === 'mobil' ? ATURAN_TAMBAL_BAN.lubangMaxMobil : ATURAN_TAMBAL_BAN.lubangMaxMotor;
  const nLubang = typeof jumlahLubang === 'number'
    ? Math.max(ATURAN_TAMBAL_BAN.lubangMin, Math.min(maks, Math.round(jumlahLubang)))
    : (1 + ((_stateTB.urutanTiket + target.id.length) % maks));
  const durasi = hitungDurasiTambal(nLubang);

  target.banBocor = true;
  target.jumlahLubangBocor = nLubang;
  target.status = 'tambal_ban_menuju';
  target._pengemudiTurun = false;
  if (target.kendaraan && target.kendaraan.rotation) target.kendaraan.rotation.z = 0.075;

  if (opsi.dekat && target.kendaraan && target.kendaraan.position) {
    const dist = Math.hypot(target.kendaraan.position.x - 182, target.kendaraan.position.z - (-26));
    if (dist > 34) {
      target.kendaraan.position.set(174 + _stateTB.antrian.length * 3.5, 0.18, -14.5);
      if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(target.kendaraan);
    }
  }

  _stateTB.urutanTiket += 1;
  const tiket = {
    noAntrian: _stateTB.urutanTiket,
    entri: target,
    jumlahLubang: nLubang,
    durasi,
    lubangAktif: 1,
    sisaDetikPress: durasi.pressPanas,
    fase: 'menuju_tambal',
    timer: 0,
    totalBerjalan: 0
  };
  target._tiketTambal = tiket;
  _stateTB.antrian.push(tiket);
  return tiket;
}

// Dipanggil dari sistem/traffic.js setiap frame untuk kendaraan yang sedang berkendara
function periksaRanjauPakuKendaraan(entri) {
  if (!entri || entri.status !== 'berkendara' || entri.banBocor || !entri.kendaraan || !entri.kendaraan.position) return null;
  if ((entri._cooldownPaku || 0) > 0) return null;
  if (DAFTAR_RANJAU_PAKU.length === 0) return null;

  const kx = entri.kendaraan.position.x;
  const kz = entri.kendaraan.position.z;
  for (let i = DAFTAR_RANJAU_PAKU.length - 1; i >= 0; i--) {
    const r = DAFTAR_RANJAU_PAKU[i];
    const d = Math.hypot(kx - r.x, kz - r.z);
    if (d <= r.radius) {
      r.sisaKena -= 1;
      entri._cooldownPaku = ATURAN_TAMBAL_BAN.cooldownKenaKendaraan;
      const tiket = picuBanBocor(entri, null, { dekat: false });
      if (r.sisaKena <= 0) {
        if (r.mesh && r.mesh.parent && typeof r.mesh.parent.remove === 'function') r.mesh.parent.remove(r.mesh);
        if (r.rambu && r.rambu.parent && typeof r.rambu.parent.remove === 'function') r.rambu.parent.remove(r.rambu);
        DAFTAR_RANJAU_PAKU.splice(i, 1);
      }
      return tiket;
    }
  }
  return null;
}

function _kembalikanKendaraanTambal(entri) {
  if (!entri) return;
  entri.status = 'berkendara';
  entri.banBocor = false;
  entri.jumlahLubangBocor = 0;
  entri._pengemudiTurun = false;
  entri._tiketTambal = null;
  entri._cooldownPaku = ATURAN_TAMBAL_BAN.cooldownKenaKendaraan;
  entri.timerMacet = 0;
  if (entri.kendaraan && entri.kendaraan.rotation) entri.kendaraan.rotation.z = 0;
  if (Array.isArray(entri.rute) && entri.rute.length > 0 && entri.kendaraan && entri.kendaraan.position) {
    let best = 0, bestD = Infinity;
    for (let i = 0; i < entri.rute.length; i++) {
      const d = Math.hypot(entri.rute[i].x - entri.kendaraan.position.x, entri.rute[i].z - entri.kendaraan.position.z);
      if (d < bestD) { bestD = d; best = i; }
    }
    entri.idxWp = (best + 1) % entri.rute.length;
  }
}

function perbaruiSistemTambalBan(dt, waktu = 0) {
  const step = Math.min(Math.max(dt || 0, 0), 0.12);

  // Perbarui umur TTL ranjau paku aktif di jalan
  for (let i = DAFTAR_RANJAU_PAKU.length - 1; i >= 0; i--) {
    const r = DAFTAR_RANJAU_PAKU[i];
    r.umur += step;
    if (r.umur >= r.ttl) {
      if (r.mesh && r.mesh.parent && typeof r.mesh.parent.remove === 'function') r.mesh.parent.remove(r.mesh);
      if (r.rambu && r.rambu.parent && typeof r.rambu.parent.remove === 'function') r.rambu.parent.remove(r.rambu);
      DAFTAR_RANJAU_PAKU.splice(i, 1);
    }
  }

  if (!_stateTB.terdaftar) return;

  // Sembunyikan skuter pajangan saat ada pasien ban bocor aktif di apron
  const sedangDikerjakan = _stateTB.antrian.find(t =>
    t.fase === 'masuk_servis' || t.fase === 'lepas_ban' || t.fase === 'celup_bak_air' ||
    t.fase === 'press_tambal_panas' || t.fase === 'pasang_ban' || t.fase === 'isi_angin'
  );
  if (_stateTB.motorPajangan) _stateTB.motorPajangan.visible = !sedangDikerjakan;

  // Reset VFX default
  if (_stateTB.vfxGelembung) _stateTB.vfxGelembung.perbarui(waktu, _stateTB.posAirGelembung.x, _stateTB.posAirGelembung.y, _stateTB.posAirGelembung.z, 1, false);
  if (_stateTB.selangAngin) _stateTB.selangAngin.aturUjung(0, 0, 0, 0, 0, 0, 0, false);

  // Promosikan kendaraan terdepan yang sudah antri ke apron servis
  if (!sedangDikerjakan) {
    const berikut = _stateTB.antrian.find(t => t.fase === 'antri_tambal');
    if (berikut) {
      berikut.fase = 'masuk_servis';
      berikut.timer = 0;
    }
  }

  let tukangSibuk = false;

  for (let i = _stateTB.antrian.length - 1; i >= 0; i--) {
    const tk = _stateTB.antrian[i];
    const e = tk.entri;
    if (!e || !e.kendaraan) {
      _stateTB.antrian.splice(i, 1);
      continue;
    }

    const kecJalan = e.jenis === 'mobil' ? ATURAN_TAMBAL_BAN.kecepatanMobilBocor : ATURAN_TAMBAL_BAN.kecepatanDorong;
    const slot = _stateTB.slotAntri[i % _stateTB.slotAntri.length];

    if (tk.fase === 'menuju_tambal') {
      const dist = Math.hypot(e.kendaraan.position.x - slot.x, e.kendaraan.position.z - slot.z);
      const dorong = (e.jenis === 'motor' || e.jenis === 'skuter') && dist <= 16;
      const sampai = _gerakKendaraanBocor(e, slot.x, slot.z, dorong ? kecJalan : kecJalan * 1.45, step, waktu, Math.PI, dorong);
      if (sampai) {
        tk.fase = 'antri_tambal';
        e.status = 'tambal_ban_antri';
      }
    } else if (tk.fase === 'antri_tambal') {
      if (e.pengemudi && e._pengemudiTurun && typeof animasikan === 'function') {
        animasikan(e.pengemudi, 'antri_bensin', waktu, step);
      }
    } else if (tk.fase === 'masuk_servis') {
      const dorong = e.jenis === 'motor' || e.jenis === 'skuter';
      const sampai = _gerakKendaraanBocor(e, _stateTB.titikServis.x, _stateTB.titikServis.z, kecJalan, step, waktu, _stateTB.titikServis.rot, dorong);
      if (sampai) {
        tk.fase = 'lepas_ban';
        tk.timer = 0;
        e.status = 'tambal_ban_proses';
        e._pengemudiTurun = true;
        if (e.pengemudi && e.pengemudi.position) {
          // Pemilik menunggu di bangku kayu dalam kios
          e.pengemudi.position.set(182.0, 0.12, -35.2);
          if (e.pengemudi.rotation) e.pengemudi.rotation.y = 0;
        }
      }
    } else if (tk.fase === 'lepas_ban') {
      tukangSibuk = true;
      if (e.pengemudi && typeof animasikan === 'function') animasikan(e.pengemudi, 'antri_bensin', waktu, step);
      if (_gerakTukangTB(_stateTB.titikTukangBan.x, _stateTB.titikTukangBan.z, _stateTB.titikTukangBan.rot, 'lepas_ban', step, waktu)) {
        tk.timer += step;
        tk.totalBerjalan += step;
        if (tk.timer >= tk.durasi.lepasBan) {
          tk.fase = 'celup_bak_air';
          tk.timer = 0;
        }
      }
    } else if (tk.fase === 'celup_bak_air') {
      tukangSibuk = true;
      if (e.pengemudi && typeof animasikan === 'function') animasikan(e.pengemudi, 'antri_bensin', waktu, step);
      if (_gerakTukangTB(_stateTB.titikBakAir.x, _stateTB.titikBakAir.z, _stateTB.titikBakAir.rot, 'celup_bak_air', step, waktu)) {
        if (_stateTB.vfxGelembung) {
          _stateTB.vfxGelembung.perbarui(waktu, _stateTB.posAirGelembung.x, _stateTB.posAirGelembung.y, _stateTB.posAirGelembung.z, tk.jumlahLubang, true);
        }
        tk.timer += step;
        tk.totalBerjalan += step;
        if (tk.timer >= tk.durasi.celupBakAir) {
          tk.fase = 'press_tambal_panas';
          tk.timer = 0;
          tk.lubangAktif = 1;
          tk.sisaDetikPress = tk.durasi.pressPanas;
        }
      }
    } else if (tk.fase === 'press_tambal_panas') {
      tukangSibuk = true;
      if (e.pengemudi && typeof animasikan === 'function') animasikan(e.pengemudi, 'antri_bensin', waktu, step);
      if (_gerakTukangTB(_stateTB.titikMejaPress.x, _stateTB.titikMejaPress.z, _stateTB.titikMejaPress.rot, 'press_tambal_panas', step, waktu)) {
        tk.timer += step;
        tk.totalBerjalan += step;
        tk.lubangAktif = Math.min(tk.jumlahLubang, Math.floor(tk.timer / ATURAN_TAMBAL_BAN.detikPerLubang) + 1);
        tk.sisaDetikPress = Math.max(0, tk.durasi.pressPanas - tk.timer);
        if (tk.timer >= tk.durasi.pressPanas) {
          tk.sisaDetikPress = 0;
          tk.fase = 'pasang_ban';
          tk.timer = 0;
        }
      }
    } else if (tk.fase === 'pasang_ban') {
      tukangSibuk = true;
      if (e.pengemudi && typeof animasikan === 'function') animasikan(e.pengemudi, 'antri_bensin', waktu, step);
      if (_gerakTukangTB(_stateTB.titikTukangBan.x, _stateTB.titikTukangBan.z, _stateTB.titikTukangBan.rot, 'pasang_ban', step, waktu)) {
        tk.timer += step;
        tk.totalBerjalan += step;
        if (tk.timer >= tk.durasi.pasangBan) {
          tk.fase = 'isi_angin';
          tk.timer = 0;
        }
      }
    } else if (tk.fase === 'isi_angin') {
      tukangSibuk = true;
      if (e.pengemudi && typeof animasikan === 'function') animasikan(e.pengemudi, 'bayar_bensin', waktu, step);
      if (_gerakTukangTB(_stateTB.titikTukangBan.x + 0.5, _stateTB.titikTukangBan.z, _stateTB.titikTukangBan.rot, 'isi_angin', step, waktu)) {
        if (_stateTB.selangAngin) {
          _stateTB.selangAngin.aturUjung(
            _stateTB.posKompresor.x, _stateTB.posKompresor.y, _stateTB.posKompresor.z,
            _stateTB.titikServis.x - _stateTB.ox, 0.34, _stateTB.titikServis.z - _stateTB.oz,
            0.35, true
          );
        }
        tk.timer += step;
        tk.totalBerjalan += step;
        if (e.kendaraan.rotation) {
          e.kendaraan.rotation.z *= Math.max(0, 1 - step * 3);
        }
        if (tk.timer >= tk.durasi.isiAngin) {
          e.banBocor = false;
          e.jumlahLubangBocor = 0;
          e._pengemudiTurun = false;
          if (e.kendaraan.rotation) e.kendaraan.rotation.z = 0;
          _stateTB.totalDitambal += 1;
          _stateTB.totalLubangDitambal += tk.jumlahLubang;
          tk.fase = 'keluar_tambal';
          tk.timer = 0;
        }
      }
    } else if (tk.fase === 'keluar_tambal') {
      const sampai = _gerakKendaraanBocor(e, _stateTB.titikKeluar.x, _stateTB.titikKeluar.z, 5.2, step, waktu, null, false);
      if (sampai) {
        _kembalikanKendaraanTambal(e);
        _stateTB.antrian.splice(i, 1);
      }
    }
  }

  // Jika antrian kosong, Tukang Tambal Ban tetap bekerja menambal ban pajangan secara realistis (berputar tahap!)
  if (!tukangSibuk && _stateTB.tukang) {
    const siklus = waktu % 14;
    if (siklus < 4.5) {
      _gerakTukangTB(_stateTB.titikBakAir.x, _stateTB.titikBakAir.z, _stateTB.titikBakAir.rot, 'celup_bak_air', step, waktu);
      if (_stateTB.vfxGelembung) {
        _stateTB.vfxGelembung.perbarui(waktu, _stateTB.posAirGelembung.x, _stateTB.posAirGelembung.y, _stateTB.posAirGelembung.z, 2, true);
      }
    } else if (siklus < 9.5) {
      _gerakTukangTB(_stateTB.titikMejaPress.x, _stateTB.titikMejaPress.z, _stateTB.titikMejaPress.rot, 'press_tambal_panas', step, waktu);
    } else {
      _gerakTukangTB(_stateTB.titikTukangBan.x, _stateTB.titikTukangBan.z, _stateTB.titikTukangBan.rot, 'lepas_ban', step, waktu);
    }
  }
}

function ambilRingkasanTambalBan() {
  return {
    terdaftar: _stateTB.terdaftar,
    ranjauAktif: DAFTAR_RANJAU_PAKU.length,
    jumlahAntrian: _stateTB.antrian.length,
    totalDitambal: _stateTB.totalDitambal,
    totalLubangDitambal: _stateTB.totalLubangDitambal,
    detikPerLubang: ATURAN_TAMBAL_BAN.detikPerLubang,
    daftar: _stateTB.antrian.map(t => ({
      no: t.noAntrian,
      nama: t.entri ? t.entri.nama : '-',
      fase: t.fase,
      jumlahLubang: t.jumlahLubang,
      lubangAktif: t.lubangAktif,
      sisaDetikPress: Number(t.sisaDetikPress.toFixed(1)),
      durasiTotal: t.durasi.total
    }))
  };
}
