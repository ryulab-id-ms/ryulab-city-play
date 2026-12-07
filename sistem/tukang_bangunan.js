// ============================================================================
// SISTEM KANTOR TUKANG BANGUNAN, MOBIL MOLEN, & RENOVASI (sistem/tukang_bangunan.js)
// - Armada permanen standby di `Kantor tukang bangunan` (148, 110):
//   * 1 unit `mobilMolen` (Truk Ready-Mix pengecoran, bisa dikendarai pemain
//     maupun kru Tukang Bangunan dengan animasi buka/tutup pintu kabin realistis!)
//   * 3 kru Tukang Bangunan lapangan + 1 Mandor Kantor.
// - Siklus lengkap saat bangunan hangus selesai dipadamkan:
//   1. `naik_molen`     : kru jalan ke pintu kabin -> buka pintu -> `masuk_mobil` -> duduk di kabin
//   2. `menuju_lokasi`  : mengemudi `mobilMolen` lewat jalan raya (`cariRuteJalan`, drum berputar!)
//   3. `turun_molen`    : buka pintu kabin -> `keluar_mobil` -> turun ke lokasi & pasang perancah
//   4. `renovasi` (24d) : bersihkan_puing (7d) -> perbaiki_struktur + pengecoran molen (10d) -> cat_ulang (7d)
//   5. `pulang_kantor`  : bongkar perancah -> naik `mobilMolen` -> mengemudi pulang ke kantor -> turun standby!
// ============================================================================

const ATURAN_RENOVASI = {
  durasiTotal: 24.0,
  tahap: {
    bersihkan_puing: 7.0,
    perbaiki_struktur: 10.0,
    cat_ulang: 7.0
  },
  jumlahTukang: 3,
  kecepatanJalan: 3.8,
  kecepatanMolen: 23.0,
  kecepatanMolenPulang: 19.5
};

const DAFTAR_RENOVASI_AKTIF = [];
const _setAktorTukangBangunan = new Set();
let _totalRenovasiSelesai = 0;

const _markasKonst = {
  terdaftar: false,
  THREE: null,
  grupDunia: null,
  trukMolen: null,
  kru: [],
  posParkir: { x: 144.2, y: 0.14, z: 116.2, rot: 0 },
  posStandby: [
    { x: 141.8, z: 117.4, rot: 0.25 },
    { x: 146.8, z: 117.0, rot: -0.20 },
    { x: 148.8, z: 116.8, rot: -0.25 }
  ],
  statusPulang: 'siaga', // 'siaga' | 'naik_molen' | 'mengemudi_pulang' | 'turun_molen'
  transisiPulang: null,
  jalurPulang: [],
  stateJalurPulang: { idx: 0 }
};

function _sudutRenov(dari, ke) {
  let d = ke - dari;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function _pasangAlatTukang(aktor, THREE, jenisProp) {
  if (!aktor || !aktor.userData || !THREE || typeof buatProperti !== 'function') return;
  if (aktor.userData._alatRenovNama === jenisProp) return;
  const s = aktor.userData.sendi;
  const sikuKanan = s && s.lenganKanan && s.lenganKanan.siku;
  if (!sikuKanan) return;

  if (aktor.userData._alatRenovObj && aktor.userData._alatRenovObj.parent && typeof aktor.userData._alatRenovObj.parent.remove === 'function') {
    aktor.userData._alatRenovObj.parent.remove(aktor.userData._alatRenovObj);
  }
  aktor.userData._alatRenovObj = null;
  aktor.userData._alatRenovNama = jenisProp;

  if (!jenisProp || typeof DAFTAR_PROPERTI === 'undefined' || !DAFTAR_PROPERTI[jenisProp]) return;
  const obj = buatProperti(jenisProp, THREE, sikuKanan, {
    x: 0,
    y: -0.34,
    z: 0.08,
    skala: jenisProp === 'kuasCatRoll' ? 1.05 : 1.0,
    tanpaLOD: true
  });
  if (obj && obj.rotation) {
    obj.rotation.set(jenisProp === 'kuasCatRoll' ? 0.25 : Math.PI * 0.45, 0, 0);
  }
  aktor.userData._alatRenovObj = obj;
  aktor.userData.alatTangan = obj;
}

function _pasangPerancahProyek(proyek) {
  if (!proyek || proyek.perancahTerpasang || !proyek.THREE || !proyek.grup) return;
  proyek.perancahTerpasang = true;
  if (typeof buatProperti !== 'function' || typeof DAFTAR_PROPERTI === 'undefined') return;
  const { THREE: T, grup, cx, cy, cz, radius } = proyek;
  if (DAFTAR_PROPERTI.perancahBangunan) {
    const p1 = buatProperti('perancahBangunan', T, grup, {
      x: cx - radius * 0.55, y: cy, z: cz + radius * 0.62, putarY: 0, tanpaLOD: true
    });
    const p2 = buatProperti('perancahBangunan', T, grup, {
      x: cx + radius * 0.55, y: cy, z: cz + radius * 0.62, putarY: 0, tanpaLOD: true
    });
    if (p1) p1.userData.abaikanHangus = true;
    if (p2) p2.userData.abaikanHangus = true;
  }
  if (DAFTAR_PROPERTI.kerucutParkir) {
    for (const ox of [-radius * 0.72, 0, radius * 0.72]) {
      const kr = buatProperti('kerucutParkir', T, grup, {
        x: cx + ox, y: cy, z: cz + radius * 0.92, tanpaLOD: true
      });
      if (kr) kr.userData.abaikanHangus = true;
    }
  }
}

function _hapusProyekRenovasi(proyek) {
  if (!proyek) return;
  if (proyek.vfx && typeof proyek.vfx.hapus === 'function') proyek.vfx.hapus();
  for (const t of proyek.tukang) {
    if (t.aktor) _pasangAlatTukang(t.aktor, proyek.THREE, null);
    if (!proyek.pakaiKruMarkas && t.aktor) {
      _setAktorTukangBangunan.delete(t.aktor);
    }
  }
  if (proyek.grup && proyek.grup.parent && typeof proyek.grup.parent.remove === 'function') {
    proyek.grup.parent.remove(proyek.grup);
  }
}

function bersihkanTukangBangunan() {
  for (const p of DAFTAR_RENOVASI_AKTIF) {
    if (p.grupBangunan && typeof pulihkanMaterialBangunan === 'function') {
      pulihkanMaterialBangunan(p.grupBangunan);
    }
    if (p.puing && typeof hapusPuingKebakaran === 'function') {
      hapusPuingKebakaran(p.puing);
    }
    _hapusProyekRenovasi(p);
  }
  DAFTAR_RENOVASI_AKTIF.length = 0;
  _setAktorTukangBangunan.clear();
  _markasKonst.terdaftar = false;
  _markasKonst.THREE = null;
  _markasKonst.grupDunia = null;
  _markasKonst.trukMolen = null;
  _markasKonst.kru = [];
  _markasKonst.statusPulang = 'siaga';
  _markasKonst.transisiPulang = null;
  _markasKonst.jalurPulang = [];
  _markasKonst.stateJalurPulang = { idx: 0 };
}

function daftarkanMarkasKonstruksi(konfig = {}) {
  _markasKonst.THREE = konfig.THREE || null;
  _markasKonst.grupDunia = konfig.grupDunia || null;
  _markasKonst.trukMolen = konfig.trukMolen || null;
  _markasKonst.kru = Array.isArray(konfig.kru) ? konfig.kru.filter(Boolean) : [];
  if (konfig.posParkir) _markasKonst.posParkir = { ..._markasKonst.posParkir, ...konfig.posParkir };
  if (Array.isArray(konfig.posStandby) && konfig.posStandby.length) {
    _markasKonst.posStandby = konfig.posStandby.map(p => ({ ...p }));
  }
  _markasKonst.statusPulang = 'siaga';
  _markasKonst.transisiPulang = null;
  _markasKonst.jalurPulang = [];
  _markasKonst.stateJalurPulang = { idx: 0 };
  for (const ak of _markasKonst.kru) _setAktorTukangBangunan.add(ak);
  _markasKonst.terdaftar = Boolean(_markasKonst.trukMolen || _markasKonst.kru.length);
}

function apakahAktorTukangBangunan(aktor) {
  return Boolean(aktor && _setAktorTukangBangunan.has(aktor));
}

function _gerakStandbyKonstruksi(aktor, tx, tz, rotAkhir, step, waktu) {
  if (!aktor || !aktor.position) return true;
  if (typeof apakahAktorTakBerdayaPertarungan === 'function' && apakahAktorTakBerdayaPertarungan(aktor)) return false;
  aktor.visible = true;
  if (aktor.userData && typeof aktor.userData._skalaAsliKru === 'number' && aktor.scale && typeof aktor.scale.setScalar === 'function') {
    aktor.scale.setScalar(aktor.userData._skalaAsliKru);
  }
  const yFn = typeof tinggiPermukaanPeta === 'function' ? tinggiPermukaanPeta : (() => 0.14);
  const dx = tx - aktor.position.x;
  const dz = tz - aktor.position.z;
  const dist = Math.hypot(dx, dz);
  aktor.position.y = Math.max(0.14, yFn(aktor.position.x, aktor.position.z) ?? 0.14);
  if (dist > 0.30) {
    const s = Math.min(dist, ATURAN_RENOVASI.kecepatanJalan * step);
    aktor.position.x += (dx / dist) * s;
    aktor.position.z += (dz / dist) * s;
    if (aktor.rotation) aktor.rotation.y += _sudutRenov(aktor.rotation.y, Math.atan2(dx, dz)) * Math.min(1, step * 10);
    if (typeof animasikan === 'function') animasikan(aktor, 'jalan', waktu * 1.1, step);
    return false;
  }
  aktor.position.x = tx;
  aktor.position.z = tz;
  if (aktor.rotation && typeof rotAkhir === 'number') {
    aktor.rotation.y += _sudutRenov(aktor.rotation.y, rotAkhir) * Math.min(1, step * 8);
  }
  if (typeof animasikan === 'function') animasikan(aktor, 'diam', waktu, step);
  return true;
}

function panggilRenovasiBangunan(kasus, opsi = {}) {
  if (!kasus) return null;
  const sudah = DAFTAR_RENOVASI_AKTIF.find(p => p.nama === kasus.nama);
  if (sudah) return sudah;

  const THREEref = opsi.THREE || kasus.THREE || _markasKonst.THREE || (typeof THREE !== 'undefined' ? THREE : null);
  const induk = opsi.induk || kasus.grupDunia || _markasKonst.grupDunia || null;
  const cx = Number(kasus.x) || 0;
  const cz = Number(kasus.z) || 0;
  const yFn = typeof tinggiPermukaanPeta === 'function' ? tinggiPermukaanPeta : (() => 0.14);
  const cy = typeof kasus.y === 'number' ? kasus.y : Math.max(0.08, yFn(cx, cz) ?? 0.14);
  const radius = Math.max(4.5, Math.min(14, Number(kasus.radius) || 6.5));

  const grup = THREEref ? new THREEref.Group() : null;
  if (grup) {
    grup.userData = { adalahPerancah: true, abaikanHangus: true };
    if (induk && typeof induk.add === 'function') induk.add(grup);
  }

  const titikKerja = [
    { x: cx - radius * 0.48, z: cz + radius * 0.72 },
    { x: cx, z: cz + radius * 0.76 },
    { x: cx + radius * 0.48, z: cz + radius * 0.72 }
  ];

  // Pakai kru permanen + Mobil Molen dari Kantor Tukang Bangunan bila tersedia & tidak sedang dipakai proyek lain
  const pakaiKruMarkas = Boolean(
    _markasKonst.terdaftar &&
    _markasKonst.trukMolen &&
    _markasKonst.kru.length > 0 &&
    !DAFTAR_RENOVASI_AKTIF.some(p => p.pakaiKruMarkas)
  );

  const daftarTukang = [];
  if (pakaiKruMarkas) {
    for (let i = 0; i < _markasKonst.kru.length; i++) {
      const ak = _markasKonst.kru[i];
      const tkPos = titikKerja[i % titikKerja.length];
      ak.userData = ak.userData || {};
      ak.userData._tahapRenovasi = 'bersihkan_puing';
      daftarTukang.push({
        idx: i,
        aktor: ak,
        targetX: tkPos.x,
        targetZ: tkPos.z
      });
    }
  } else {
    // Fallback aman bila dipanggil tanpa inisialisasi peta/markas
    const dt = (typeof DAFTAR_TOKOH !== 'undefined') ? DAFTAR_TOKOH.find(tk => tk.nama === 'Tukang Bangunan') : null;
    const sk = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta((dt && dt.tinggi) || 1.02) : 0.73;
    if (THREEref && grup && dt && typeof buatKarakter === 'function') {
      for (let i = 0; i < ATURAN_RENOVASI.jumlahTukang; i++) {
        const res = buatKarakter(THREEref, { ...dt, lambai: false });
        const aktor = res.grup || res;
        aktor.scale.setScalar(sk);
        aktor.position.set(cx + (i - 1) * 2.2, cy, cz + radius + 3.8 + i * 0.6);
        aktor.userData = aktor.userData || {};
        aktor.userData.nama = `Tukang Bangunan ${i + 1} (${kasus.nama})`;
        aktor.userData.namaTokoh = dt.nama;
        aktor.userData.abaikanHangus = true;
        aktor.userData._tahapRenovasi = 'bersihkan_puing';
        grup.add(aktor);
        _setAktorTukangBangunan.add(aktor);
        daftarTukang.push({ idx: i, aktor, targetX: titikKerja[i].x, targetZ: titikKerja[i].z });
      }
    }
  }

  const vfx = (THREEref && grup && typeof buatVfxRenovasi === 'function')
    ? buatVfxRenovasi(THREEref, grup, { jumlah: 18 })
    : null;

  const posParkirTkp = { x: cx + Math.min(5.2, radius * 0.45), z: cz + radius + 6.4 };
  const trukMolen = pakaiKruMarkas ? _markasKonst.trukMolen : null;
  const sudahDiKabin = pakaiKruMarkas && _markasKonst.statusPulang === 'mengemudi_pulang';
  const kruAktor = daftarTukang.map(t => t.aktor);
  const jalurKeTkp = (trukMolen && typeof buatJalurJalanTruk === 'function')
    ? buatJalurJalanTruk(trukMolen.position, posParkirTkp)
    : [posParkirTkp];

  const proyek = {
    nama: kasus.nama,
    THREE: THREEref,
    grup,
    cx, cy, cz, radius,
    grupBangunan: kasus.grupBangunan || [],
    puing: kasus.puing || [],
    tukang: daftarTukang,
    pakaiKruMarkas,
    trukMolen,
    posParkirTkp,
    jalurTruk: jalurKeTkp,
    stateJalur: { idx: 0 },
    // Fase armada proyek: 'naik_molen' -> 'menuju_lokasi' -> 'turun_molen' -> 'kerja_renovasi'
    faseArmada: pakaiKruMarkas ? (sudahDiKabin ? 'menuju_lokasi' : 'naik_molen') : 'kerja_renovasi',
    transisiKru: (pakaiKruMarkas && !sudahDiKabin && trukMolen && typeof mulaiTransisiNaikTruk === 'function')
      ? mulaiTransisiNaikTruk(trukMolen, kruAktor)
      : null,
    perancahTerpasang: false,
    vfx,
    tahap: 'bersihkan_puing',
    timer: 0,
    durasiTotal: opsi.durasiTotal || ATURAN_RENOVASI.durasiTotal,
    hangusAwal: typeof kasus.hangusAwal === 'number' ? kasus.hangusAwal : 0.85,
    progres: 0,
    onSelesai: typeof kasus.onSelesai === 'function' ? kasus.onSelesai : null
  };

  if (pakaiKruMarkas) {
    _markasKonst.statusPulang = 'siaga';
    _markasKonst.transisiPulang = null;
  } else {
    _pasangPerancahProyek(proyek);
  }

  DAFTAR_RENOVASI_AKTIF.push(proyek);
  return proyek;
}

function _mulaiKepulanganMolen() {
  if (!_markasKonst.terdaftar || !_markasKonst.trukMolen) return;
  _markasKonst.statusPulang = 'naik_molen';
  _markasKonst.transisiPulang = typeof mulaiTransisiNaikTruk === 'function'
    ? mulaiTransisiNaikTruk(_markasKonst.trukMolen, _markasKonst.kru)
    : null;
  _markasKonst.jalurPulang = typeof buatJalurJalanTruk === 'function'
    ? buatJalurJalanTruk(_markasKonst.trukMolen.position, _markasKonst.posParkir)
    : [{ x: _markasKonst.posParkir.x, z: _markasKonst.posParkir.z }];
  _markasKonst.stateJalurPulang = { idx: 0 };
}

function _perbaruiKepulanganMolen(step, waktu, opsi = {}) {
  if (!_markasKonst.terdaftar || !_markasKonst.trukMolen) return false;
  if (_markasKonst.statusPulang === 'siaga') return false;
  // Jangan bajak Mobil Molen jika pemain sedang mengendarainya!
  if (opsi.kendaraanPemain && opsi.kendaraanPemain === _markasKonst.trukMolen) return true;

  const truk = _markasKonst.trukMolen;
  const kru = _markasKonst.kru;

  if (_markasKonst.statusPulang === 'naik_molen') {
    const selesaiNaik = typeof perbaruiTransisiNaikTruk === 'function' && _markasKonst.transisiPulang
      ? perbaruiTransisiNaikTruk(truk, kru, _markasKonst.transisiPulang, step, waktu)
      : true;
    if (selesaiNaik) {
      _markasKonst.statusPulang = 'mengemudi_pulang';
      _markasKonst.transisiPulang = null;
      _markasKonst.jalurPulang = typeof buatJalurJalanTruk === 'function'
        ? buatJalurJalanTruk(truk.position, _markasKonst.posParkir)
        : [{ x: _markasKonst.posParkir.x, z: _markasKonst.posParkir.z }];
      _markasKonst.stateJalurPulang = { idx: 0 };
      if (typeof sinkronKruDiDalamTruk === 'function') sinkronKruDiDalamTruk(truk, kru, waktu, step);
    }
    return true;
  }

  if (_markasKonst.statusPulang === 'mengemudi_pulang') {
    const tiba = typeof gerakTrukIkutiJalur === 'function'
      ? gerakTrukIkutiJalur(truk, _markasKonst.jalurPulang, _markasKonst.stateJalurPulang, ATURAN_RENOVASI.kecepatanMolenPulang, step, _markasKonst.posParkir.rot, { lampuAktif: false, sedangCor: false })
      : true;
    if (typeof sinkronKruDiDalamTruk === 'function') sinkronKruDiDalamTruk(truk, kru, waktu, step);
    if (tiba) {
      _markasKonst.statusPulang = 'turun_molen';
      _markasKonst.transisiPulang = typeof mulaiTransisiTurunTruk === 'function'
        ? mulaiTransisiTurunTruk(truk, kru)
        : null;
    }
    return true;
  }

  if (_markasKonst.statusPulang === 'turun_molen') {
    const selesaiTurun = typeof perbaruiTransisiTurunTruk === 'function' && _markasKonst.transisiPulang
      ? perbaruiTransisiTurunTruk(truk, kru, _markasKonst.transisiPulang, step, waktu)
      : true;
    if (selesaiTurun) {
      _markasKonst.statusPulang = 'siaga';
      _markasKonst.transisiPulang = null;
      return false;
    }
    return true;
  }

  return false;
}

function perbaruiTukangBangunan(dt, waktu = 0, opsi = {}) {
  const step = Math.min(Math.max(dt || 0, 0), 0.12);
  const sedangAdaProyekMarkas = DAFTAR_RENOVASI_AKTIF.some(p => p.pakaiKruMarkas);

  // Jika markas konstruksi tidak sedang menjalankan proyek: selesaikan kepulangan Mobil Molen atau standby di kantor!
  if (_markasKonst.terdaftar && !sedangAdaProyekMarkas) {
    const masihPulang = _perbaruiKepulanganMolen(step, waktu, opsi);
    if (!masihPulang) {
      for (let i = 0; i < _markasKonst.kru.length; i++) {
        const ak = _markasKonst.kru[i];
        const stP = _markasKonst.posStandby[i] || _markasKonst.posStandby[0];
        _pasangAlatTukang(ak, _markasKonst.THREE, null);
        _gerakStandbyKonstruksi(ak, stP.x, stP.z, stP.rot, step, waktu + i * 0.5);
      }
    }
  }

  if (!DAFTAR_RENOVASI_AKTIF.length) return;

  for (let i = DAFTAR_RENOVASI_AKTIF.length - 1; i >= 0; i--) {
    const p = DAFTAR_RENOVASI_AKTIF[i];
    const kruAktor = p.tukang.map(t => t.aktor);
    const pemainMengemudiMolen = Boolean(p.trukMolen && opsi.kendaraanPemain && opsi.kendaraanPemain === p.trukMolen);

    // 1. Fase berangkat naik Mobil Molen -> mengemudi lewat jalan -> turun di lokasi bangunan hangus!
    if (p.pakaiKruMarkas && p.trukMolen && p.faseArmada !== 'kerja_renovasi') {
      if (pemainMengemudiMolen) {
        // Jika pemain sedang mengendarai Mobil Molen, langsung lanjutkan renovasi dengan kru tanpa membajak kendaraan
        p.faseArmada = 'kerja_renovasi';
        _pasangPerancahProyek(p);
      } else if (p.faseArmada === 'naik_molen') {
        const selesai = typeof perbaruiTransisiNaikTruk === 'function' && p.transisiKru
          ? perbaruiTransisiNaikTruk(p.trukMolen, kruAktor, p.transisiKru, step, waktu)
          : true;
        if (selesai) {
          p.faseArmada = 'menuju_lokasi';
          p.transisiKru = null;
          if (typeof sinkronKruDiDalamTruk === 'function') sinkronKruDiDalamTruk(p.trukMolen, kruAktor, waktu, step);
        }
        continue;
      } else if (p.faseArmada === 'menuju_lokasi') {
        const rotTkp = Math.atan2(p.cx - p.posParkirTkp.x, p.cz - p.posParkirTkp.z) + Math.PI; // buritan talang cor menghadap bangunan!
        const tiba = typeof gerakTrukIkutiJalur === 'function'
          ? gerakTrukIkutiJalur(p.trukMolen, p.jalurTruk, p.stateJalur, ATURAN_RENOVASI.kecepatanMolen, step, rotTkp, { lampuAktif: true, sedangCor: false })
          : true;
        if (typeof sinkronKruDiDalamTruk === 'function') sinkronKruDiDalamTruk(p.trukMolen, kruAktor, waktu, step);
        if (tiba) {
          p.faseArmada = 'turun_molen';
          p.transisiKru = typeof mulaiTransisiTurunTruk === 'function'
            ? mulaiTransisiTurunTruk(p.trukMolen, kruAktor)
            : null;
          _pasangPerancahProyek(p);
        }
        continue;
      } else if (p.faseArmada === 'turun_molen') {
        const selesai = typeof perbaruiTransisiTurunTruk === 'function' && p.transisiKru
          ? perbaruiTransisiTurunTruk(p.trukMolen, kruAktor, p.transisiKru, step, waktu)
          : true;
        if (selesai) {
          p.faseArmada = 'kerja_renovasi';
          p.transisiKru = null;
          _pasangPerancahProyek(p);
        }
        continue;
      }
    }

    _pasangPerancahProyek(p);

    // Putar drum molen lebih cepat saat tahap perbaikan struktur & pengecoran!
    if (p.trukMolen && !pemainMengemudiMolen && typeof putarRodaMobil === 'function') {
      const sedangCor = p.tahap === 'perbaiki_struktur';
      if (p.trukMolen.userData && p.trukMolen.userData.molen) {
        p.trukMolen.userData.molen.sedangCor = sedangCor;
      }
      putarRodaMobil(p.trukMolen, 0, 0, { kecepatan: 0, aktif: true, lampuAktif: false, sedangCor });
    }

    const t1 = ATURAN_RENOVASI.tahap.bersihkan_puing;
    const t2 = t1 + ATURAN_RENOVASI.tahap.perbaiki_struktur;
    const skalaWaktu = p.durasiTotal / ATURAN_RENOVASI.durasiTotal;
    const batas1 = t1 * skalaWaktu;
    const batas2 = t2 * skalaWaktu;

    let adaSampai = p.tukang.length === 0;
    for (let k = 0; k < p.tukang.length; k++) {
      const tk = p.tukang[k];
      const a = tk.aktor;
      if (!a || !a.position) continue;
      if (typeof apakahAktorTakBerdayaPertarungan === 'function' && apakahAktorTakBerdayaPertarungan(a)) continue;
      a.visible = true;
      const goyangX = Math.sin(waktu * 0.45 + k * 2.1) * 0.9;
      const tx = tk.targetX + (p.progres > 0.05 ? goyangX : 0);
      const tz = tk.targetZ;
      const dx = tx - a.position.x;
      const dz = tz - a.position.z;
      const dist = Math.hypot(dx, dz);

      if (dist > 0.45 && p.timer <= 0.01) {
        const s = Math.min(dist, ATURAN_RENOVASI.kecepatanJalan * step);
        a.position.x += (dx / dist) * s;
        a.position.z += (dz / dist) * s;
        if (a.rotation) a.rotation.y += _sudutRenov(a.rotation.y, Math.atan2(dx, dz)) * Math.min(1, step * 10);
        if (typeof animasikan === 'function') animasikan(a, 'jalan', waktu * 1.15 + k, step);
      } else {
        adaSampai = true;
        if (dist > 0.08) {
          const s = Math.min(dist, 0.9 * step);
          a.position.x += (dx / dist) * s;
          a.position.z += (dz / dist) * s;
        }
        const rotKeGedung = Math.atan2(p.cx - a.position.x, p.cz - a.position.z);
        if (a.rotation) a.rotation.y += _sudutRenov(a.rotation.y, rotKeGedung) * Math.min(1, step * 8);
        a.userData._tahapRenovasi = p.tahap;
        const prop = p.tahap === 'bersihkan_puing'
          ? null
          : (p.tahap === 'perbaiki_struktur' ? 'paluTukang' : 'kuasCatRoll');
        _pasangAlatTukang(a, p.THREE, prop);
        if (typeof animasikan === 'function') animasikan(a, 'renovasi_bangunan', waktu + k * 1.3, step);
      }
    }

    if (!adaSampai) continue;

    p.timer += step;
    p.progres = Math.min(1, p.timer / Math.max(1, p.durasiTotal));

    if (p.timer < batas1) {
      p.tahap = 'bersihkan_puing';
      const u = p.timer / Math.max(0.1, batas1);
      if (typeof aturSkalaPuing === 'function') aturSkalaPuing(p.puing, 1 - u);
      if (typeof terapkanHangusBangunan === 'function') {
        terapkanHangusBangunan(p.grupBangunan, p.hangusAwal * (1 - u * 0.12), false, 0, waktu);
      }
    } else if (p.timer < batas2) {
      p.tahap = 'perbaiki_struktur';
      const u = (p.timer - batas1) / Math.max(0.1, batas2 - batas1);
      if (typeof aturSkalaPuing === 'function') aturSkalaPuing(p.puing, 0);
      if (typeof terapkanHangusBangunan === 'function') {
        terapkanHangusBangunan(p.grupBangunan, p.hangusAwal * (0.88 - u * 0.35), false, u, waktu);
      }
    } else {
      p.tahap = 'cat_ulang';
      const u = Math.min(1, (p.timer - batas2) / Math.max(0.1, p.durasiTotal - batas2));
      if (typeof terapkanHangusBangunan === 'function') {
        terapkanHangusBangunan(p.grupBangunan, p.hangusAwal * 0.53 * (1 - u), false, 1 - u, waktu);
      }
    }

    if (p.vfx) {
      p.vfx.perbarui(step, p.cx, p.cy, p.cz + p.radius * 0.55, p.radius * 0.75, p.tahap, true);
    }

    if (p.timer >= p.durasiTotal) {
      if (typeof hapusPuingKebakaran === 'function') hapusPuingKebakaran(p.puing);
      if (typeof pulihkanMaterialBangunan === 'function') pulihkanMaterialBangunan(p.grupBangunan);
      if (p.trukMolen && p.trukMolen.userData && p.trukMolen.userData.molen) {
        p.trukMolen.userData.molen.sedangCor = false;
      }
      const pakaiMolen = p.pakaiKruMarkas;
      _hapusProyekRenovasi(p);
      DAFTAR_RENOVASI_AKTIF.splice(i, 1);
      _totalRenovasiSelesai += 1;
      if (pakaiMolen) _mulaiKepulanganMolen();
      if (p.onSelesai) p.onSelesai(p.nama);
    }
  }
}

function ambilTargetKameraKonstruksi() {
  if (DAFTAR_RENOVASI_AKTIF.length > 0) {
    const p = DAFTAR_RENOVASI_AKTIF[0];
    if (p.trukMolen && p.trukMolen.position && p.faseArmada !== 'kerja_renovasi') {
      return {
        x: p.trukMolen.position.x,
        y: (p.trukMolen.position.y || 0) + 2.4,
        z: p.trukMolen.position.z,
        label: `Mobil Molen (${p.faseArmada})`
      };
    }
    return { x: p.cx, y: p.cy + 3.0, z: p.cz, label: `Renovasi ${p.nama}` };
  }
  if (_markasKonst.statusPulang !== 'siaga' && _markasKonst.trukMolen && _markasKonst.trukMolen.position) {
    return {
      x: _markasKonst.trukMolen.position.x,
      y: (_markasKonst.trukMolen.position.y || 0) + 2.4,
      z: _markasKonst.trukMolen.position.z,
      label: `Mobil Molen (${_markasKonst.statusPulang})`
    };
  }
  return { x: _markasKonst.posParkir.x, y: 2.5, z: _markasKonst.posParkir.z, label: 'Kantor Tukang Bangunan' };
}

function ambilRingkasanRenovasi() {
  const proyek = DAFTAR_RENOVASI_AKTIF.map(p => ({
    nama: p.nama,
    faseArmada: p.faseArmada,
    tahap: p.tahap,
    persen: Math.round(p.progres * 100),
    progres: Math.round(p.progres * 100),
    sisaDetik: Math.max(0, Math.ceil(p.durasiTotal - p.timer))
  }));
  return {
    aktif: DAFTAR_RENOVASI_AKTIF.length,
    totalSelesai: _totalRenovasiSelesai,
    markasTerdaftar: _markasKonst.terdaftar,
    statusPulangMolen: _markasKonst.statusPulang,
    punyaMobilMolen: Boolean(_markasKonst.trukMolen),
    proyek,
    daftar: proyek
  };
}
