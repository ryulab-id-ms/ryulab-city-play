// ============================================================================
// SISTEM KEBAKARAN REALISTIS & PEMADAM KEBAKARAN 113 (sistem/kebakaran.js)
// Fitur lengkap sesuai dunia nyata:
// 1. 7 penyebab kebakaran nyata (korsleting, gas bocor, percikan bensin, dll).
// 2. ATURAN PENGECUALIAN KETAT (apakahLokasiBolehTerbakar):
//    DILARANG terbakar di Masjid, Pemakaman/Kuburan, Danau, Pantai, Air terjun,
//    Jembatan, Sawah & kebun sayur, Pemadam kebakaran, Kantor tukang bangunan,
//    & semua koordinat diAir().
// 3. LARANGAN NPC MASUK AREA KEBAKARAN (`ambilZonaTerlarangKebakaran` /
//    `apakahTitikDiAreaKebakaran` / `apakahLokasiSedangKebakaran`) berlaku
//    sepanjang fase terbakar, hangus_after, hingga renovasi selesai!
// 4. Wajib isi air dulu dari SUNGAI atau DANAU terdekat (tangki awal 20%):
//    kru naik pintu kabin realistis (`masuk_mobil`) -> melaju lewat jaringan
//    jalan raya (`cariRuteJalan`) -> turun pintu kabin (`keluar_mobil`) ->
//    sedot air 100% -> naik kabin -> ke TKP -> turun kabin -> padamkan api!
// 5. SETELAH SELESAI MEMADAMKAN: seluruh kru WAJIB masuk kembali ke kabin
//    `mobilPemadam` lewat pintu berengsel & mengemudi pulang lewat jalan raya
//    sampai markas lalu turun di pelataran (TIDAK PERNAH berlari lewat sungai!).
// ============================================================================

const LOKASI_TERLARANG_KEBAKARAN = [
  'Masjid',
  'Pemakaman',
  'Danau',
  'Pantai',
  'Air terjun',
  'Jembatan',
  'Jembatan pemakaman',
  'Sawah & kebun sayur',
  'Pemadam kebakaran',
  'Kantor tukang bangunan'
];

const _KATA_TERLARANG_API = [
  'masjid', 'kuburan', 'pemakaman', 'makam',
  'danau', 'sungai', 'pantai', 'air terjun',
  'kolam', 'jembatan', 'sawah', 'laut', 'pemadam', 'kantor tukang bangunan'
];

const PENYEBAB_KEBAKARAN = {
  korsleting_listrik: {
    id: 'korsleting_listrik',
    label: 'Korsleting Listrik',
    deskripsi: 'Hubungan arus pendek panel listrik / kabel tua memicu percikan api.'
  },
  kompor_gas_bocor: {
    id: 'kompor_gas_bocor',
    label: 'Kompor / Tabung Gas Bocor',
    deskripsi: 'Kebocoran selang LPG di dapur tersulut nyala kompor.'
  },
  percikan_bensin: {
    id: 'percikan_bensin',
    label: 'Percikan BBM / Bahan Mudah Terbakar',
    deskripsi: 'Uap bahan bakar terkena percikan listrik statis atau rokok.'
  },
  mesin_overheat: {
    id: 'mesin_overheat',
    label: 'Mesin / Generator Overheat',
    deskripsi: 'Mesin produksi/bengkel terlalu panas akibat operasi berlebih.'
  },
  api_unggun_merembet: {
    id: 'api_unggun_merembet',
    label: 'Api Unggun / Sampah Merembet',
    deskripsi: 'Bara api terbuka tertiup angin ke semak atau dinding kayu kering.'
  },
  pembakaran_penjahat: {
    id: 'pembakaran_penjahat',
    label: 'Pembakaran Disengaja (Penjahat)',
    deskripsi: 'Tindakan sabotase/arson oleh pelaku kriminal di sekitar lokasi.'
  },
  petir_cuaca: {
    id: 'petir_cuaca',
    label: 'Sambaran Petir Cuaca Buruk',
    deskripsi: 'Petir menyambar atap bangunan atau pepohonan kering.'
  }
};

const ATURAN_KEBAKARAN = {
  tangkiAwalPersen: 20,        // truk Damkar mulai 20% -> wajib isi air di sungai/danau dulu!
  ambangWajibIsiAir: 85,       // di bawah 85% wajib mampir sungai/danau sebelum ke TKP
  lajuIsiAirPerDetik: 24.0,    // +24%/detik saat menyedot air sungai/danau
  lajuKurasAirPerDetik: 5.2,   // -5.2%/detik saat 3 selang menyemprot bersamaan
  lajuPadamPerDetik: 11.2,     // -11.2%/detik intensitas api saat disemprot penuh
  lajuTumbuhApi: 1.6,          // +% intensitas per detik sebelum disemprot (hujan: 0.55x)
  faktorHujanTumbuh: 0.55,
  bonusHujanPadam: 3.5,
  kecepatanTrukDamkar: 23.5,
  kecepatanTrukPulang: 20.0,
  kecepatanPemadamJalan: 4.2,
  jedaPamerHangus: 2.5,
  autoAktif: true,
  intervalAutoDetik: 125.0,
  intervalAutoPakuDetik: 58.0
};

function ambilDaftarSumberAirDamkar() {
  const sZ = typeof sungaiZ === 'function' ? sungaiZ : (x => 40 + 35 * Math.sin(x * 0.012));
  const yAir = typeof MUKA_AIR === 'number' ? MUKA_AIR : -1.2;
  return [
    { id: 'sungai_barat', nama: 'Sungai Barat (Dekat Damkar)', xTruk: -92, zTruk: sZ(-92) + 12, xAir: -92, zAir: sZ(-92) + 2, yAir },
    { id: 'sungai_tengah', nama: 'Sungai Tengah', xTruk: -16, zTruk: sZ(-16) - 12, xAir: -16, zAir: sZ(-16) - 2, yAir },
    { id: 'sungai_pos_ronda', nama: 'Sungai Pos Ronda', xTruk: 58, zTruk: sZ(58) + 12, xAir: 58, zAir: sZ(58) + 2, yAir },
    { id: 'sungai_timur', nama: 'Sungai Timur', xTruk: 190, zTruk: sZ(190) - 12, xAir: 190, zAir: sZ(190) - 2, yAir },
    { id: 'danau_pemancingan', nama: 'Danau Pemancingan', xTruk: -202, zTruk: 185, xAir: -214, zAir: 188, yAir },
    { id: 'anak_sungai_barat', nama: 'Anak Sungai Barat', xTruk: -158, zTruk: -80, xAir: -166, zAir: -80, yAir }
  ];
}

const SUMBER_AIR_DAMKAR = ambilDaftarSumberAirDamkar();

// Validasi ketat lokasi yang boleh terbakar
function apakahLokasiBolehTerbakar(nama, x = null, z = null) {
  if (typeof nama === 'string' && nama.trim()) {
    const lower = nama.trim().toLowerCase();
    for (const lar of LOKASI_TERLARANG_KEBAKARAN) {
      if (lower === lar.toLowerCase()) return false;
    }
    for (const kata of _KATA_TERLARANG_API) {
      if (lower.includes(kata)) return false;
    }
  }

  let px = x, pz = z;
  if ((px === null || pz === null) && typeof nama === 'string' && typeof LOKASI_PETA !== 'undefined') {
    const loc = LOKASI_PETA.find(l => l.nama.toLowerCase() === nama.trim().toLowerCase());
    if (loc) { px = loc.x; pz = loc.z; }
  }

  if (typeof px === 'number' && typeof pz === 'number') {
    if (typeof diAir === 'function' && diAir(px, pz)) return false;
    if (typeof tinggiPeta === 'function' && typeof MUKA_AIR === 'number') {
      const h = tinggiPeta(px, pz);
      if (typeof h === 'number' && h <= MUKA_AIR + 0.15) return false;
    }
  }
  return true;
}

function daftarLokasiBolehTerbakar() {
  if (typeof LOKASI_PETA === 'undefined' || !Array.isArray(LOKASI_PETA)) return [];
  return LOKASI_PETA.filter(l => apakahLokasiBolehTerbakar(l.nama, l.x, l.z));
}

function cariSumberAirTerdekat(posDamkar, posApi = null) {
  const daftar = ambilDaftarSumberAirDamkar();
  const dx0 = posDamkar ? posDamkar.x : -86;
  const dz0 = posDamkar ? posDamkar.z : 108;
  let terbaik = daftar[0];
  let skorMin = Infinity;
  for (const s of daftar) {
    const d1 = Math.hypot(s.xTruk - dx0, s.zTruk - dz0);
    const d2 = posApi ? Math.hypot(posApi.x - s.xTruk, posApi.z - s.zTruk) * 0.45 : 0;
    const skor = d1 + d2;
    if (skor < skorMin) {
      skorMin = skor;
      terbaik = s;
    }
  }
  return terbaik;
}

const _stateApi = {
  terdaftar: false,
  THREE: null,
  grupDunia: null,
  truk: null,
  supir: null,
  pemadam: [],
  posParkir: { x: -86, y: 0.14, z: 108, rot: 0 },
  tangkiAir: ATURAN_KEBAKARAN.tangkiAwalPersen,
  kapasitasAir: 100,
  kasus: null,
  // Status kepulangan armada pasca padam: 'siaga' | 'naik_truk' | 'mengemudi_pulang' | 'turun_truk'
  statusPulang: 'siaga',
  trukPulang: false,
  transisiPulang: null,
  jalurPulang: [],
  stateJalurPulang: { idx: 0 },
  vfxSedot: null,
  vfxSemprot: [],
  riwayat: [],
  totalDipadamkan: 0,
  timerAutoApi: ATURAN_KEBAKARAN.intervalAutoDetik,
  urutanAuto: 0,
  pernahIsiAirTerakhir: false,
  sumberAirTerakhir: null
};

const _setAktorDamkar = new Set();

function _normNamaZonaApi(teks) {
  return String(teks || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

// ============================================================================
// ZONA TERLARANG KEBAKARAN & RENOVASI (NPC DILARANG MASUK!)
// ============================================================================
function ambilZonaTerlarangKebakaran() {
  const hasil = [];
  const tambah = (nama, x, z, radius, fase) => {
    if (!Number.isFinite(x) || !Number.isFinite(z)) return;
    const r = Math.max(4.5, Number(radius) || 6.5);
    const key = _normNamaZonaApi(nama);
    if (hasil.some(h => h.kunci === key)) return;
    hasil.push({
      nama: String(nama || 'Area Kebakaran'),
      kunci: key,
      x,
      z,
      radius: r,
      radiusLarang: Math.max(r + 6.5, 11.5),
      fase: fase || 'terbakar'
    });
  };
  if (_stateApi.kasus && _stateApi.kasus.fase !== 'selesai') {
    const k = _stateApi.kasus;
    tambah(k.nama, k.x, k.z, k.radius, k.fase);
  }
  if (typeof DAFTAR_RENOVASI_AKTIF !== 'undefined' && Array.isArray(DAFTAR_RENOVASI_AKTIF)) {
    for (let i = 0; i < DAFTAR_RENOVASI_AKTIF.length; i++) {
      const p = DAFTAR_RENOVASI_AKTIF[i];
      if (!p) continue;
      tambah(p.nama, p.cx, p.cz, p.radius, 'renovasi');
    }
  }
  return hasil;
}

function apakahLokasiSedangKebakaran(idAtauNama) {
  const targetK = _normNamaZonaApi(idAtauNama);
  if (!targetK) return false;
  const zona = ambilZonaTerlarangKebakaran();
  for (let i = 0; i < zona.length; i++) {
    if (zona[i].kunci === targetK) return true;
  }
  return false;
}

function apakahTitikDiAreaKebakaran(x, z, marginEkstra = 0) {
  if (!Number.isFinite(x) || !Number.isFinite(z)) return null;
  const zona = ambilZonaTerlarangKebakaran();
  for (let i = 0; i < zona.length; i++) {
    const za = zona[i];
    if (Math.hypot(x - za.x, z - za.z) <= za.radiusLarang + marginEkstra) {
      return za;
    }
  }
  return null;
}

function _sudutApi(dari, ke) {
  let d = ke - dari;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function _daftarKruDamkar() {
  const kru = [];
  if (_stateApi.supir) kru.push(_stateApi.supir);
  for (let i = 0; i < _stateApi.pemadam.length; i++) {
    if (_stateApi.pemadam[i]) kru.push(_stateApi.pemadam[i]);
  }
  return kru;
}

function _aturSirineDamkar(aktif, waktu) {
  if (!_stateApi.truk || !_stateApi.truk.userData || !_stateApi.truk.userData.damkar) return;
  const dk = _stateApi.truk.userData.damkar;
  dk.sirineAktif = Boolean(aktif);
  dk.tangkiAir = Math.round(_stateApi.tangkiAir);
  if (Array.isArray(dk.sirine)) {
    const kedip = Math.floor(waktu * 8) % 2 === 0;
    for (let i = 0; i < dk.sirine.length; i++) {
      const m = dk.sirine[i];
      if (m && m.material && m.material.color && typeof m.material.color.setHex === 'function') {
        if (!aktif) m.material.color.setHex(i % 2 === 1 ? 0x3b82f6 : 0xef4444);
        else m.material.color.setHex(((i % 2 === 0) ? kedip : !kedip) ? 0xfef08a : (i % 2 === 1 ? 0x2563eb : 0xdc2626));
      }
    }
  }
}

function _gerakTrukDamkarKe(jalur, stateJalur, tx, tz, kec, dt, waktu, rotAkhir = null) {
  const truk = _stateApi.truk;
  if (!truk || !truk.position) return true;
  if (typeof gerakTrukIkutiJalur === 'function') {
    const daftarJ = (Array.isArray(jalur) && jalur.length) ? jalur : [{ x: tx, z: tz }];
    return gerakTrukIkutiJalur(truk, daftarJ, stateJalur, kec, dt, rotAkhir, { lampuAktif: true });
  }
  const dx = tx - truk.position.x;
  const dz = tz - truk.position.z;
  const dist = Math.hypot(dx, dz);
  const yFn = typeof tinggiPermukaanPeta === 'function' ? tinggiPermukaanPeta : (() => 0.14);
  if (dist <= 0.5) {
    truk.position.x = tx;
    truk.position.z = tz;
    truk.position.y = Math.max(0.14, yFn(tx, tz) ?? 0.14);
    if (typeof rotAkhir === 'number' && truk.rotation) {
      truk.rotation.y += _sudutApi(truk.rotation.y, rotAkhir) * Math.min(1, dt * 6);
    }
    return true;
  }
  const step = Math.min(dist, kec * dt);
  if (truk.rotation) truk.rotation.y += _sudutApi(truk.rotation.y, Math.atan2(dx, dz)) * Math.min(1, dt * 6.5);
  truk.position.x += (dx / dist) * step;
  truk.position.z += (dz / dist) * step;
  truk.position.y = Math.max(0.14, yFn(truk.position.x, truk.position.z) ?? 0.14);
  return false;
}

function _tempatkanAwakDiTruk(diDalam, waktu = 0, dt = 0.016) {
  const truk = _stateApi.truk;
  const kru = _daftarKruDamkar();
  if (!truk || !truk.position || !kru.length) return;
  if (diDalam && typeof sinkronKruDiDalamTruk === 'function') {
    sinkronKruDiDalamTruk(truk, kru, waktu, dt);
    return;
  }
  for (let i = 0; i < kru.length; i++) {
    const ak = kru[i];
    ak.visible = !diDalam;
    if (diDalam) ak.position.set(truk.position.x, (truk.position.y || 0) + 1.0, truk.position.z);
  }
}

function _gerakAwakDamkar(aktor, wx, wz, rotAkhir, animDiam, dt, waktu) {
  if (!aktor || !aktor.position) return true;
  if (typeof apakahAktorTakBerdayaPertarungan === 'function' && apakahAktorTakBerdayaPertarungan(aktor)) return false;
  aktor.visible = true;
  if (aktor.userData && typeof aktor.userData._skalaAsliKru === 'number' && aktor.scale && typeof aktor.scale.setScalar === 'function') {
    aktor.scale.setScalar(aktor.userData._skalaAsliKru);
  }
  const yFn = typeof tinggiPermukaanPeta === 'function' ? tinggiPermukaanPeta : (() => 0.14);
  const dx = wx - aktor.position.x;
  const dz = wz - aktor.position.z;
  const dist = Math.hypot(dx, dz);
  aktor.position.y = Math.max(0.14, yFn(aktor.position.x, aktor.position.z) ?? 0.14);
  if (dist > 0.30) {
    const step = Math.min(dist, ATURAN_KEBAKARAN.kecepatanPemadamJalan * dt);
    aktor.position.x += (dx / dist) * step;
    aktor.position.z += (dz / dist) * step;
    if (aktor.rotation) aktor.rotation.y += _sudutApi(aktor.rotation.y, Math.atan2(dx, dz)) * Math.min(1, dt * 10);
    if (typeof animasikan === 'function') animasikan(aktor, 'lari', waktu * 1.1, dt);
    return false;
  }
  aktor.position.x = wx;
  aktor.position.z = wz;
  if (aktor.rotation && typeof rotAkhir === 'number') {
    aktor.rotation.y += _sudutApi(aktor.rotation.y, rotAkhir) * Math.min(1, dt * 9);
  }
  if (typeof animasikan === 'function') animasikan(aktor, animDiam || 'siaga_damkar', waktu, dt);
  return true;
}

function _pasangAlatPemadam(aktor, propNama) {
  if (!aktor || !aktor.userData || !_stateApi.THREE || typeof buatProperti !== 'function') return;
  if (aktor.userData._alatDamkarNama === propNama) return;
  const s = aktor.userData.sendi;
  const siku = s && s.lenganKanan && s.lenganKanan.siku;
  if (!siku) return;
  if (aktor.userData._alatDamkarObj && aktor.userData._alatDamkarObj.parent && typeof aktor.userData._alatDamkarObj.parent.remove === 'function') {
    aktor.userData._alatDamkarObj.parent.remove(aktor.userData._alatDamkarObj);
  }
  if (aktor.userData.alatTangan && aktor.userData.alatTangan !== aktor.userData._alatDamkarObj) {
    aktor.userData.alatTangan.visible = !propNama;
  }
  aktor.userData._alatDamkarObj = null;
  aktor.userData._alatDamkarNama = propNama;
  if (!propNama || typeof DAFTAR_PROPERTI === 'undefined' || !DAFTAR_PROPERTI[propNama]) return;
  const obj = buatProperti(propNama, _stateApi.THREE, siku, { x: 0, y: -0.34, z: 0.12, skala: 1.0, tanpaLOD: true });
  if (obj && obj.rotation) obj.rotation.set(Math.PI * 0.45, 0, 0);
  aktor.userData._alatDamkarObj = obj;
}

function _sembunyikanVfxAir() {
  if (_stateApi.vfxSedot) _stateApi.vfxSedot.sembunyikan();
  for (const s of _stateApi.vfxSemprot) if (s) s.sembunyikan();
}

function _mulaiKepulanganArmadaDamkar() {
  const kru = _daftarKruDamkar();
  _stateApi.pemadam.forEach(pm => _pasangAlatPemadam(pm, null));
  if (_stateApi.supir) _pasangAlatPemadam(_stateApi.supir, null);
  _stateApi.trukPulang = true;
  _stateApi.statusPulang = 'naik_truk';
  _stateApi.transisiPulang = typeof mulaiTransisiNaikTruk === 'function' && _stateApi.truk
    ? mulaiTransisiNaikTruk(_stateApi.truk, kru)
    : null;
  const posAwal = (_stateApi.truk && _stateApi.truk.position) || _stateApi.posParkir;
  _stateApi.jalurPulang = typeof buatJalurJalanTruk === 'function'
    ? buatJalurJalanTruk(posAwal, _stateApi.posParkir)
    : [{ x: _stateApi.posParkir.x, z: _stateApi.posParkir.z }];
  _stateApi.stateJalurPulang = { idx: 0 };
}

function _perbaruiKepulanganArmadaDamkar(step, waktu, opsi = {}) {
  if (!_stateApi.trukPulang || !_stateApi.truk) return false;
  // Jangan bajak truk jika pemain sendiri sedang mengemudikan Mobil Pemadam!
  if (opsi.kendaraanPemain && opsi.kendaraanPemain === _stateApi.truk) return true;
  const kru = _daftarKruDamkar();
  _aturSirineDamkar(false, waktu);

  if (_stateApi.statusPulang === 'naik_truk') {
    const selesaiNaik = typeof perbaruiTransisiNaikTruk === 'function' && _stateApi.transisiPulang
      ? perbaruiTransisiNaikTruk(_stateApi.truk, kru, _stateApi.transisiPulang, step, waktu)
      : true;
    if (selesaiNaik) {
      _stateApi.statusPulang = 'mengemudi_pulang';
      _stateApi.transisiPulang = null;
      _stateApi.jalurPulang = typeof buatJalurJalanTruk === 'function'
        ? buatJalurJalanTruk(_stateApi.truk.position, _stateApi.posParkir)
        : [{ x: _stateApi.posParkir.x, z: _stateApi.posParkir.z }];
      _stateApi.stateJalurPulang = { idx: 0 };
      _tempatkanAwakDiTruk(true, waktu, step);
    }
    return true;
  }

  if (_stateApi.statusPulang === 'mengemudi_pulang') {
    const tiba = _gerakTrukDamkarKe(
      _stateApi.jalurPulang, _stateApi.stateJalurPulang,
      _stateApi.posParkir.x, _stateApi.posParkir.z,
      ATURAN_KEBAKARAN.kecepatanTrukPulang, step, waktu, _stateApi.posParkir.rot
    );
    // WAJIB sinkronkan kru di dalam kabin setiap frame agar TIDAK ada yang tertinggal & lari lintas sungai!
    _tempatkanAwakDiTruk(true, waktu, step);
    if (tiba) {
      _stateApi.statusPulang = 'turun_truk';
      _stateApi.transisiPulang = typeof mulaiTransisiTurunTruk === 'function'
        ? mulaiTransisiTurunTruk(_stateApi.truk, kru)
        : null;
    }
    return true;
  }

  if (_stateApi.statusPulang === 'turun_truk') {
    const selesaiTurun = typeof perbaruiTransisiTurunTruk === 'function' && _stateApi.transisiPulang
      ? perbaruiTransisiTurunTruk(_stateApi.truk, kru, _stateApi.transisiPulang, step, waktu)
      : true;
    if (selesaiTurun) {
      _stateApi.statusPulang = 'siaga';
      _stateApi.trukPulang = false;
      _stateApi.transisiPulang = null;
      return false;
    }
    return true;
  }

  _stateApi.trukPulang = false;
  _stateApi.statusPulang = 'siaga';
  return false;
}

function bersihkanKebakaran() {
  if (_stateApi.kasus) {
    if (_stateApi.kasus.vfxApi && typeof _stateApi.kasus.vfxApi.hapus === 'function') _stateApi.kasus.vfxApi.hapus();
    if (_stateApi.kasus.grupBangunan && typeof pulihkanMaterialBangunan === 'function') {
      pulihkanMaterialBangunan(_stateApi.kasus.grupBangunan);
    }
    if (_stateApi.kasus.puing && typeof hapusPuingKebakaran === 'function') {
      hapusPuingKebakaran(_stateApi.kasus.puing);
    }
    _stateApi.kasus = null;
  }
  if (_stateApi.vfxSedot && typeof _stateApi.vfxSedot.hapus === 'function') _stateApi.vfxSedot.hapus();
  for (const s of _stateApi.vfxSemprot) if (s && typeof s.hapus === 'function') s.hapus();
  _stateApi.vfxSedot = null;
  _stateApi.vfxSemprot = [];
  _stateApi.truk = null;
  _stateApi.supir = null;
  _stateApi.pemadam = [];
  _stateApi.trukPulang = false;
  _stateApi.statusPulang = 'siaga';
  _stateApi.transisiPulang = null;
  _stateApi.jalurPulang = [];
  _stateApi.stateJalurPulang = { idx: 0 };
  _stateApi.tangkiAir = ATURAN_KEBAKARAN.tangkiAwalPersen;
  _stateApi.timerAutoApi = ATURAN_KEBAKARAN.intervalAutoDetik;
  _setAktorDamkar.clear();
  _stateApi.terdaftar = false;
  _stateApi.THREE = null;
  _stateApi.grupDunia = null;
}

function daftarkanMarkasDamkar(konfig = {}) {
  bersihkanKebakaran();
  _stateApi.THREE = konfig.THREE || null;
  _stateApi.grupDunia = konfig.grupDunia || null;
  _stateApi.truk = konfig.truk || null;
  _stateApi.supir = konfig.supir || null;
  _stateApi.pemadam = Array.isArray(konfig.pemadam) ? konfig.pemadam.filter(Boolean) : [];
  if (konfig.posParkir) _stateApi.posParkir = { ..._stateApi.posParkir, ...konfig.posParkir };
  _stateApi.tangkiAir = typeof konfig.tangkiAwal === 'number' ? konfig.tangkiAwal : ATURAN_KEBAKARAN.tangkiAwalPersen;

  if (_stateApi.supir) _setAktorDamkar.add(_stateApi.supir);
  for (const p of _stateApi.pemadam) _setAktorDamkar.add(p);

  if (_stateApi.THREE && _stateApi.grupDunia) {
    if (typeof buatEfekSedotAir === 'function') {
      _stateApi.vfxSedot = buatEfekSedotAir(_stateApi.THREE, _stateApi.grupDunia);
    }
    if (typeof buatSemprotanAir === 'function') {
      _stateApi.vfxSemprot = [
        buatSemprotanAir(_stateApi.THREE, _stateApi.grupDunia, { lebar: 0.11, warna: 0xbae6fd }),
        buatSemprotanAir(_stateApi.THREE, _stateApi.grupDunia, { lebar: 0.11, warna: 0xbae6fd }),
        buatSemprotanAir(_stateApi.THREE, _stateApi.grupDunia, { lebar: 0.19, warna: 0x7dd3fc })
      ];
    }
  }
  _stateApi.terdaftar = true;
}

function apakahAktorDamkar(aktor) {
  return Boolean(aktor && _setAktorDamkar.has(aktor));
}

function aturModeAutoKejadian(aktif) {
  ATURAN_KEBAKARAN.autoAktif = Boolean(aktif);
  return ATURAN_KEBAKARAN.autoAktif;
}

function _ambilGrupBangunan(nama) {
  if (typeof GRUP_BANGUNAN_PETA === 'undefined' || !GRUP_BANGUNAN_PETA) return [];
  if (GRUP_BANGUNAN_PETA[nama]) return GRUP_BANGUNAN_PETA[nama];
  const low = String(nama || '').toLowerCase();
  for (const k of Object.keys(GRUP_BANGUNAN_PETA)) {
    if (k.toLowerCase() === low) return GRUP_BANGUNAN_PETA[k];
  }
  return [];
}

// Picu kebakaran di lokasi valid (ditolak jika Masjid / Pemakaman / perairan!)
function picuKebakaran(namaLokasi = 'Warung', penyebabId = 'korsleting_listrik', opsi = {}) {
  if (!apakahLokasiBolehTerbakar(namaLokasi, opsi.x ?? null, opsi.z ?? null)) {
    return {
      ok: false,
      ditolak: true,
      alasan: `Lokasi "${namaLokasi}" dilindungi & dilarang terbakar (Masjid, Pemakaman, dan perairan selalu aman).`
    };
  }
  if (_stateApi.kasus && _stateApi.kasus.fase !== 'selesai' && !opsi.paksa) {
    return {
      ok: false,
      alasan: `Sedang ada penanganan kebakaran aktif di "${_stateApi.kasus.nama}" (${_stateApi.kasus.fase}).`
    };
  }
  if (_stateApi.kasus && opsi.paksa) {
    if (_stateApi.kasus.vfxApi) _stateApi.kasus.vfxApi.hapus();
    if (typeof pulihkanMaterialBangunan === 'function') pulihkanMaterialBangunan(_stateApi.kasus.grupBangunan);
    if (typeof hapusPuingKebakaran === 'function') hapusPuingKebakaran(_stateApi.kasus.puing);
    _stateApi.kasus = null;
  }

  let loc = null;
  if (typeof LOKASI_PETA !== 'undefined') {
    loc = LOKASI_PETA.find(l => l.nama.toLowerCase() === String(namaLokasi).toLowerCase());
  }
  const nama = loc ? loc.nama : String(namaLokasi);
  const cx = typeof opsi.x === 'number' ? opsi.x : (loc ? loc.x : -50);
  const cz = typeof opsi.z === 'number' ? opsi.z : (loc ? loc.z : -32);
  if (!apakahLokasiBolehTerbakar(nama, cx, cz)) {
    return { ok: false, ditolak: true, alasan: `Koordinat (${cx}, ${cz}) berada di air atau lokasi terlarang.` };
  }

  const yFn = typeof tinggiPermukaanPeta === 'function' ? tinggiPermukaanPeta : (() => 0.14);
  const cy = Math.max(0.08, yFn(cx, cz) ?? 0.14);
  const radius = Math.max(4.5, Math.min(13.5, (loc && loc.r ? loc.r * 0.48 : 6.0)));
  const penyebab = PENYEBAB_KEBAKARAN[penyebabId] || PENYEBAB_KEBAKARAN.korsleting_listrik;
  const grupBangunan = _ambilGrupBangunan(nama);

  if (typeof opsi.tangkiAwal === 'number') {
    _stateApi.tangkiAir = Math.max(0, Math.min(100, opsi.tangkiAwal));
  }

  const vfxApi = (_stateApi.THREE && _stateApi.grupDunia && typeof buatVfxKebakaran === 'function')
    ? buatVfxKebakaran(_stateApi.THREE, _stateApi.grupDunia, { radius, tinggi: Math.min(8, radius * 0.72) })
    : null;
  if (vfxApi) vfxApi.aturPosisi(cx, cy, cz);

  const posTruk = (_stateApi.truk && _stateApi.truk.position) ? _stateApi.truk.position : _stateApi.posParkir;
  const sumberAir = cariSumberAirTerdekat(posTruk, { x: cx, z: cz });
  const perluIsiAir = _stateApi.tangkiAir < ATURAN_KEBAKARAN.ambangWajibIsiAir;
  const kru = _daftarKruDamkar();
  const posTrukTkp = { x: cx, z: cz + radius + 7.2 };
  const tujuanAwal = perluIsiAir ? { x: sumberAir.xTruk, z: sumberAir.zTruk } : posTrukTkp;
  const jalurAwal = typeof buatJalurJalanTruk === 'function'
    ? buatJalurJalanTruk(posTruk, tujuanAwal)
    : [tujuanAwal];

  const sudahDiKabin = _stateApi.statusPulang === 'mengemudi_pulang';
  const kasus = {
    id: 'api_' + (_stateApi.totalDipadamkan + 1),
    nama,
    penyebab,
    x: cx,
    y: cy,
    z: cz,
    radius,
    grupBangunan,
    vfxApi,
    puing: [],
    intensitasApi: typeof opsi.intensitasAwal === 'number' ? opsi.intensitasAwal : 85,
    faktorHangus: 0.18,
    fase: perluIsiAir ? 'damkar_menuju_air' : 'damkar_menuju_tkp',
    subFaseAwak: sudahDiKabin ? 'mengemudi' : 'naik_truk',
    transisiAwak: (!sudahDiKabin && _stateApi.truk && typeof mulaiTransisiNaikTruk === 'function')
      ? mulaiTransisiNaikTruk(_stateApi.truk, kru)
      : null,
    jalurTruk: jalurAwal,
    stateJalur: { idx: 0 },
    sumberAir,
    jumlahIsiAir: 0,
    timerFase: 0,
    posTrukTkp,
    pernahPadam: false,
    renovasiDipicu: false,
    durasiRenovasi: opsi.durasiRenovasi || ATURAN_RENOVASI.durasiTotal
  };

  if (typeof terapkanHangusBangunan === 'function' && grupBangunan.length > 0) {
    terapkanHangusBangunan(grupBangunan, kasus.faktorHangus, true, 0, 0);
  }

  _stateApi.kasus = kasus;
  _stateApi.trukPulang = false;
  _stateApi.statusPulang = 'siaga';
  _stateApi.transisiPulang = null;
  _stateApi.pernahIsiAirTerakhir = false;
  _stateApi.sumberAirTerakhir = sumberAir.nama;

  // Evakuasi otomatis seluruh penunggu/penghuni bangunan yang terbakar agar lari keluar dengan selamat!
  if (typeof mulaiEvakuasiKebakaran === 'function') {
    mulaiEvakuasiKebakaran(kasus);
  }

  return {
    ok: true,
    kasus,
    nama,
    penyebab: penyebab.label,
    fase: kasus.fase,
    sumberAir: sumberAir.nama,
    tangkiAir: Math.round(_stateApi.tangkiAir)
  };
}

function perbaruiSistemKebakaran(dt, waktu = 0, opsi = {}) {
  const step = Math.min(Math.max(dt || 0, 0), 0.12);
  const sedangHujan = Boolean(opsi.hujan || opsi.cuaca === 'hujan' || opsi.cuaca === 'badai');
  const kasus = _stateApi.kasus;

  // Mode kejadian otomatis ringan
  if (!kasus && ATURAN_KEBAKARAN.autoAktif && _stateApi.terdaftar && opsi.izinkanAuto !== false) {
    _stateApi.timerAutoApi -= step;
    if (_stateApi.timerAutoApi <= 0) {
      _stateApi.timerAutoApi = ATURAN_KEBAKARAN.intervalAutoDetik;
      const kandidat = ['Warung', 'Pasar', 'Pabrik', 'Supermarket', 'Barbershop', 'Pos ronda', 'Camping ground'];
      const sebabList = Object.keys(PENYEBAB_KEBAKARAN);
      const pilihNama = kandidat[_stateApi.urutanAuto % kandidat.length];
      const pilihSebab = sedangHujan ? 'petir_cuaca' : sebabList[_stateApi.urutanAuto % sebabList.length];
      _stateApi.urutanAuto += 1;
      picuKebakaran(pilihNama, pilihSebab);
    }
  }

  // Jika tidak ada kasus aktif: selesaikan kepulangan truk (kru naik -> mengemudi -> turun di markas!), lalu siaga
  if (!kasus) {
    _sembunyikanVfxAir();
    if (_perbaruiKepulanganArmadaDamkar(step, waktu, opsi)) {
      return;
    }
    _aturSirineDamkar(false, waktu);
    const px = _stateApi.posParkir.x, pz = _stateApi.posParkir.z;
    if (_stateApi.supir) {
      _pasangAlatPemadam(_stateApi.supir, null);
      _gerakAwakDamkar(_stateApi.supir, px - 2.4, pz + 1.2, 0.2, 'siaga_damkar', step, waktu);
    }
    _stateApi.pemadam.forEach((pm, idx) => {
      _pasangAlatPemadam(pm, null);
      _gerakAwakDamkar(pm, px + 2.6 + idx * 1.9, pz + 0.6, -0.15, 'siaga_damkar', step, waktu);
    });
    return;
  }

  kasus.timerFase += step;

  let jarakKamera = 0;
  if (opsi.posisiKamera) {
    jarakKamera = Math.hypot(opsi.posisiKamera.x - kasus.x, opsi.posisiKamera.z - kasus.z);
  }

  // Selama api masih hidup (sebelum padam)
  if (kasus.intensitasApi > 0 && kasus.fase !== 'hangus_after' && kasus.fase !== 'renovasi') {
    if (kasus.fase !== 'damkar_memadamkan') {
      const laju = ATURAN_KEBAKARAN.lajuTumbuhApi * (sedangHujan ? ATURAN_KEBAKARAN.faktorHujanTumbuh : 1.0);
      kasus.intensitasApi = Math.min(100, kasus.intensitasApi + laju * step);
    }
    kasus.faktorHangus = Math.min(0.88, kasus.faktorHangus + (0.025 + (kasus.intensitasApi / 100) * 0.03) * step);
    if (typeof terapkanHangusBangunan === 'function' && kasus.grupBangunan.length > 0) {
      terapkanHangusBangunan(kasus.grupBangunan, kasus.faktorHangus, true, 0, waktu);
    }
  }

  const kru = _daftarKruDamkar();
  const pemainMengemudiDamkar = Boolean(opsi.kendaraanPemain && opsi.kendaraanPemain === _stateApi.truk);

  // State machine unit Damkar 113
  if (kasus.fase === 'damkar_menuju_air') {
    _sembunyikanVfxAir();
    _aturSirineDamkar(true, waktu);
    if (kasus.subFaseAwak === 'naik_truk') {
      const selesaiNaik = typeof perbaruiTransisiNaikTruk === 'function' && _stateApi.truk && kasus.transisiAwak
        ? perbaruiTransisiNaikTruk(_stateApi.truk, kru, kasus.transisiAwak, step, waktu)
        : true;
      if (selesaiNaik) {
        kasus.subFaseAwak = 'mengemudi';
        kasus.transisiAwak = null;
        _tempatkanAwakDiTruk(true, waktu, step);
      }
    } else if (!pemainMengemudiDamkar) {
      const s = kasus.sumberAir;
      const rotAir = Math.atan2(s.xAir - s.xTruk, s.zAir - s.zTruk) + Math.PI * 0.5;
      const tiba = _gerakTrukDamkarKe(kasus.jalurTruk, kasus.stateJalur, s.xTruk, s.zTruk, ATURAN_KEBAKARAN.kecepatanTrukDamkar, step, waktu, rotAir);
      _tempatkanAwakDiTruk(true, waktu, step);
      if (tiba) {
        kasus.fase = 'damkar_isi_air';
        kasus.subFaseAwak = 'turun_truk';
        kasus.transisiAwak = (_stateApi.truk && typeof mulaiTransisiTurunTruk === 'function')
          ? mulaiTransisiTurunTruk(_stateApi.truk, kru)
          : null;
        kasus.timerFase = 0;
      }
    }
  } else if (kasus.fase === 'damkar_isi_air') {
    _aturSirineDamkar(true, waktu);
    const s = kasus.sumberAir;
    const tPos = (_stateApi.truk && _stateApi.truk.position) || { x: s.xTruk, y: 0.2, z: s.zTruk };

    if (kasus.subFaseAwak === 'turun_truk') {
      const selesaiTurun = typeof perbaruiTransisiTurunTruk === 'function' && _stateApi.truk && kasus.transisiAwak
        ? perbaruiTransisiTurunTruk(_stateApi.truk, kru, kasus.transisiAwak, step, waktu)
        : true;
      if (selesaiTurun) {
        kasus.subFaseAwak = 'kerja';
        kasus.transisiAwak = null;
      }
    } else if (kasus.subFaseAwak === 'naik_truk') {
      if (_stateApi.vfxSedot) _stateApi.vfxSedot.sembunyikan();
      const selesaiNaik = typeof perbaruiTransisiNaikTruk === 'function' && _stateApi.truk && kasus.transisiAwak
        ? perbaruiTransisiNaikTruk(_stateApi.truk, kru, kasus.transisiAwak, step, waktu)
        : true;
      if (selesaiNaik) {
        kasus.fase = 'damkar_menuju_tkp';
        kasus.subFaseAwak = 'mengemudi';
        kasus.transisiAwak = null;
        kasus.jalurTruk = typeof buatJalurJalanTruk === 'function'
          ? buatJalurJalanTruk(tPos, kasus.posTrukTkp)
          : [kasus.posTrukTkp];
        kasus.stateJalur = { idx: 0 };
        kasus.timerFase = 0;
        _tempatkanAwakDiTruk(true, waktu, step);
      }
    } else {
      const midX = (tPos.x + s.xAir) * 0.5;
      const midZ = (tPos.z + s.zAir) * 0.5;
      const rotKeAir = Math.atan2(s.xAir - tPos.x, s.zAir - tPos.z);

      _stateApi.pemadam.forEach((pm, idx) => {
        _pasangAlatPemadam(pm, 'selangHisapAir');
        _gerakAwakDamkar(
          pm,
          tPos.x + (midX - tPos.x) * 0.45 + (idx === 0 ? -1.1 : 1.1),
          tPos.z + (midZ - tPos.z) * 0.45,
          rotKeAir,
          'sedot_air_damkar',
          step,
          waktu + idx * 0.5
        );
      });
      if (_stateApi.supir) {
        _pasangAlatPemadam(_stateApi.supir, null);
        _gerakAwakDamkar(_stateApi.supir, tPos.x - 2.3, tPos.z, rotKeAir, 'siaga_damkar', step, waktu);
      }

      if (_stateApi.vfxSedot) {
        _stateApi.vfxSedot.perbarui(
          waktu,
          { x: s.xAir, y: s.yAir, z: s.zAir },
          { x: tPos.x, y: (tPos.y || 0.2) + 1.25, z: tPos.z },
          true
        );
      }

      _stateApi.tangkiAir = Math.min(_stateApi.kapasitasAir, _stateApi.tangkiAir + ATURAN_KEBAKARAN.lajuIsiAirPerDetik * step);
      if (_stateApi.tangkiAir >= _stateApi.kapasitasAir) {
        _stateApi.tangkiAir = _stateApi.kapasitasAir;
        kasus.jumlahIsiAir += 1;
        _stateApi.pernahIsiAirTerakhir = true;
        if (_stateApi.vfxSedot) _stateApi.vfxSedot.sembunyikan();
        _stateApi.pemadam.forEach(pm => _pasangAlatPemadam(pm, null));
        kasus.subFaseAwak = 'naik_truk';
        kasus.transisiAwak = (_stateApi.truk && typeof mulaiTransisiNaikTruk === 'function')
          ? mulaiTransisiNaikTruk(_stateApi.truk, kru)
          : null;
      }
    }
  } else if (kasus.fase === 'damkar_menuju_tkp') {
    _sembunyikanVfxAir();
    _aturSirineDamkar(true, waktu);
    if (kasus.subFaseAwak === 'naik_truk') {
      const selesaiNaik = typeof perbaruiTransisiNaikTruk === 'function' && _stateApi.truk && kasus.transisiAwak
        ? perbaruiTransisiNaikTruk(_stateApi.truk, kru, kasus.transisiAwak, step, waktu)
        : true;
      if (selesaiNaik) {
        kasus.subFaseAwak = 'mengemudi';
        kasus.transisiAwak = null;
        _tempatkanAwakDiTruk(true, waktu, step);
      }
    } else if (!pemainMengemudiDamkar) {
      const rotKeApi = Math.atan2(kasus.x - kasus.posTrukTkp.x, kasus.z - kasus.posTrukTkp.z);
      const tiba = _gerakTrukDamkarKe(kasus.jalurTruk, kasus.stateJalur, kasus.posTrukTkp.x, kasus.posTrukTkp.z, ATURAN_KEBAKARAN.kecepatanTrukDamkar, step, waktu, rotKeApi);
      _tempatkanAwakDiTruk(true, waktu, step);
      if (tiba) {
        kasus.fase = 'damkar_memadamkan';
        kasus.subFaseAwak = 'turun_truk';
        kasus.transisiAwak = (_stateApi.truk && typeof mulaiTransisiTurunTruk === 'function')
          ? mulaiTransisiTurunTruk(_stateApi.truk, kru)
          : null;
        kasus.timerFase = 0;
      }
    }
  } else if (kasus.fase === 'damkar_memadamkan') {
    _aturSirineDamkar(true, waktu);
    if (_stateApi.vfxSedot) _stateApi.vfxSedot.sembunyikan();
    const tPos = (_stateApi.truk && _stateApi.truk.position) || { x: kasus.posTrukTkp.x, y: 0.2, z: kasus.posTrukTkp.z };

    if (kasus.subFaseAwak === 'turun_truk') {
      const selesaiTurun = typeof perbaruiTransisiTurunTruk === 'function' && _stateApi.truk && kasus.transisiAwak
        ? perbaruiTransisiTurunTruk(_stateApi.truk, kru, kasus.transisiAwak, step, waktu)
        : true;
      if (selesaiTurun) {
        kasus.subFaseAwak = 'kerja';
        kasus.transisiAwak = null;
      }
    } else {
      const dk = _stateApi.truk && _stateApi.truk.userData && _stateApi.truk.userData.damkar;
      if (dk && dk.porosMeriam && dk.porosMeriam.rotation) {
        dk.porosMeriam.rotation.y = Math.sin(waktu * 1.4) * 0.24;
      }

      const posP = [
        { x: kasus.x - Math.min(5.2, kasus.radius * 0.58), z: kasus.z + kasus.radius + 3.2 },
        { x: kasus.x + Math.min(5.2, kasus.radius * 0.58), z: kasus.z + kasus.radius + 3.2 }
      ];
      for (let idx = 0; idx < _stateApi.pemadam.length; idx++) {
        const pm = _stateApi.pemadam[idx];
        const tp = posP[idx % posP.length];
        const rot = Math.atan2(kasus.x - tp.x, kasus.z - tp.z);
        _pasangAlatPemadam(pm, 'selangDamkar');
        const siap = _gerakAwakDamkar(pm, tp.x, tp.z, rot, 'semprot_api_damkar', step, waktu + idx * 0.7);
        if (_stateApi.vfxSemprot[idx]) {
          const sapuX = Math.sin(waktu * 2.1 + idx * 2.2) * (kasus.radius * 0.36);
          _stateApi.vfxSemprot[idx].perbarui(
            step, waktu,
            { x: pm.position.x, y: (pm.position.y || 0.2) + 1.05, z: pm.position.z - 0.35 },
            { x: kasus.x + sapuX, y: kasus.y + 1.8 + Math.cos(waktu * 1.9 + idx) * 0.8, z: kasus.z },
            siap && _stateApi.tangkiAir > 0,
            kasus.intensitasApi > 5
          );
        }
      }
      if (_stateApi.supir) {
        _pasangAlatPemadam(_stateApi.supir, null);
        _gerakAwakDamkar(_stateApi.supir, tPos.x - 2.6, tPos.z, Math.PI, 'siaga_damkar', step, waktu);
      }

      if (_stateApi.vfxSemprot[2]) {
        const sapuAtap = Math.cos(waktu * 1.4) * (kasus.radius * 0.42);
        _stateApi.vfxSemprot[2].perbarui(
          step, waktu,
          { x: tPos.x, y: (tPos.y || 0.2) + 3.25, z: tPos.z - 0.6 },
          { x: kasus.x + sapuAtap, y: kasus.y + 3.1, z: kasus.z },
          _stateApi.tangkiAir > 0,
          kasus.intensitasApi > 5
        );
      }

      _stateApi.tangkiAir = Math.max(0, _stateApi.tangkiAir - ATURAN_KEBAKARAN.lajuKurasAirPerDetik * step);
      const lajuPadam = ATURAN_KEBAKARAN.lajuPadamPerDetik + (sedangHujan ? ATURAN_KEBAKARAN.bonusHujanPadam : 0);
      kasus.intensitasApi = Math.max(0, kasus.intensitasApi - lajuPadam * step);

      if (kasus.intensitasApi <= 0) {
        kasus.intensitasApi = 0;
        kasus.pernahPadam = true;
        kasus.faktorHangus = Math.max(kasus.faktorHangus, 0.85);
        _sembunyikanVfxAir();
        _aturSirineDamkar(false, waktu);
        if (typeof terapkanHangusBangunan === 'function' && kasus.grupBangunan.length > 0) {
          terapkanHangusBangunan(kasus.grupBangunan, kasus.faktorHangus, false, 0, waktu);
        }
        if (_stateApi.THREE && _stateApi.grupDunia && typeof spawnPuingKebakaran === 'function' && kasus.puing.length === 0) {
          kasus.puing = spawnPuingKebakaran(_stateApi.THREE, _stateApi.grupDunia, kasus.x, kasus.y, kasus.z, kasus.radius, 5);
        }
        _stateApi.totalDipadamkan += 1;
        kasus.fase = 'hangus_after';
        kasus.timerFase = 0;
        // WAJIB: kru naik kembali ke Mobil Pemadam lewat pintu kabin lalu mengemudi pulang (BUKAN lari!)
        _mulaiKepulanganArmadaDamkar();
      } else if (_stateApi.tangkiAir <= 0) {
        _sembunyikanVfxAir();
        _stateApi.pemadam.forEach(pm => _pasangAlatPemadam(pm, null));
        kasus.sumberAir = cariSumberAirTerdekat(tPos, { x: kasus.x, z: kasus.z });
        _stateApi.sumberAirTerakhir = kasus.sumberAir.nama;
        kasus.fase = 'damkar_menuju_air';
        kasus.subFaseAwak = 'naik_truk';
        kasus.transisiAwak = (_stateApi.truk && typeof mulaiTransisiNaikTruk === 'function')
          ? mulaiTransisiNaikTruk(_stateApi.truk, kru)
          : null;
        kasus.jalurTruk = typeof buatJalurJalanTruk === 'function'
          ? buatJalurJalanTruk(tPos, { x: kasus.sumberAir.xTruk, z: kasus.sumberAir.zTruk })
          : [{ x: kasus.sumberAir.xTruk, z: kasus.sumberAir.zTruk }];
        kasus.stateJalur = { idx: 0 };
        kasus.timerFase = 0;
      }
    }
  } else if (kasus.fase === 'hangus_after') {
    _perbaruiKepulanganArmadaDamkar(step, waktu, opsi);
    if (kasus.timerFase >= ATURAN_KEBAKARAN.jedaPamerHangus && !kasus.renovasiDipicu) {
      kasus.renovasiDipicu = true;
      kasus.fase = 'renovasi';
      kasus.timerFase = 0;
      if (typeof panggilRenovasiBangunan === 'function') {
        panggilRenovasiBangunan({
          nama: kasus.nama,
          x: kasus.x,
          y: kasus.y,
          z: kasus.z,
          radius: kasus.radius,
          grupBangunan: kasus.grupBangunan,
          puing: kasus.puing,
          hangusAwal: kasus.faktorHangus,
          THREE: _stateApi.THREE,
          grupDunia: _stateApi.grupDunia,
          onSelesai: () => {
            if (_stateApi.kasus === kasus) {
              if (kasus.vfxApi && typeof kasus.vfxApi.hapus === 'function') kasus.vfxApi.hapus();
              _stateApi.riwayat.unshift({
                nama: kasus.nama,
                penyebab: kasus.penyebab.label,
                isiAir: kasus.jumlahIsiAir,
                status: 'Pulih Semula'
              });
              if (_stateApi.riwayat.length > 8) _stateApi.riwayat.pop();
              if (typeof akhiriEvakuasiKebakaran === 'function') akhiriEvakuasiKebakaran(kasus.nama);
              _stateApi.kasus = null;
            }
          }
        }, { durasiTotal: kasus.durasiRenovasi });
      }
    }
  } else if (kasus.fase === 'renovasi') {
    // Sambil Tukang Bangunan merenovasi, truk & kru Damkar pulang mengemudi rapi ke markas lalu turun di pelataran
    _perbaruiKepulanganArmadaDamkar(step, waktu, opsi);
  }

  if (kasus.vfxApi) {
    const sisaAsap = kasus.fase === 'hangus_after' ? Math.max(0, 1 - kasus.timerFase / 4.0) : 0;
    kasus.vfxApi.perbarui(step, waktu, kasus.intensitasApi / 100, { sisaAsap, jarakKamera });
  }
}

function ambilTargetKameraKebakaran() {
  const k = _stateApi.kasus;
  if (!k) {
    if (_stateApi.trukPulang && _stateApi.truk && _stateApi.truk.position) {
      return {
        x: _stateApi.truk.position.x,
        y: (_stateApi.truk.position.y || 0) + 2.4,
        z: _stateApi.truk.position.z,
        label: `Truk Damkar (${_stateApi.statusPulang})`
      };
    }
    return { x: _stateApi.posParkir.x, y: 2.5, z: _stateApi.posParkir.z, label: 'Markas Damkar 113' };
  }
  if ((k.fase === 'damkar_menuju_air' || k.fase === 'damkar_isi_air' || k.fase === 'damkar_menuju_tkp') && _stateApi.truk && _stateApi.truk.position) {
    return {
      x: _stateApi.truk.position.x,
      y: (_stateApi.truk.position.y || 0) + 2.4,
      z: _stateApi.truk.position.z,
      label: `Truk Damkar (${k.fase})`
    };
  }
  return { x: k.x, y: k.y + 3.0, z: k.z, label: `TKP ${k.nama}` };
}

function ambilRingkasanKebakaran() {
  const k = _stateApi.kasus;
  return {
    terdaftar: _stateApi.terdaftar,
    autoAktif: ATURAN_KEBAKARAN.autoAktif,
    tangkiAir: Math.round(_stateApi.tangkiAir),
    totalDipadamkan: _stateApi.totalDipadamkan,
    pernahIsiAirTerakhir: _stateApi.pernahIsiAirTerakhir,
    sumberAirTerakhir: _stateApi.sumberAirTerakhir,
    statusPulang: _stateApi.statusPulang,
    trukPulang: Boolean(_stateApi.trukPulang),
    riwayat: _stateApi.riwayat.slice(0, 5),
    kasus: k ? {
      nama: k.nama,
      penyebab: k.penyebab.label,
      penyebabId: k.penyebab.id,
      fase: k.fase,
      subFaseAwak: k.subFaseAwak,
      intensitasApi: Math.round(k.intensitasApi),
      faktorHangus: Number(k.faktorHangus.toFixed(2)),
      sumberAir: k.sumberAir ? k.sumberAir.nama : '-',
      jumlahIsiAir: k.jumlahIsiAir,
      x: k.x,
      z: k.z
    } : null
  };
}
