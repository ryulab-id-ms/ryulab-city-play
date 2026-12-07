// ============================================================================
// SISTEM PROSESI KEMATIAN & PEMAKAMAN LENGKAP 14 FASE (sistem/pemakaman.js)
// Urutan nyata tradisi Indonesia:
//  1. evakuasi_kamar_jenazah         : Ruang Jenazah RS (169.5, -102)
//  2. keluarga_jemput_rs             : Keluarga datang menjemput di RS -> muat mobilJenazah
//  3. antar_ke_rumah_duka            : mobilJenazah antar ke Rumah Duka Perumahan (-50, -78.2)
//  4. pasang_bendera_kuning_dan_melayat : Pasang benderaKuning, tendaDuka, kursi, NPC outfit HITAM
//  5. mandikan_jenazah               : 3 Pengurus Jenazah memandikan + VFX air
//  6. kafani_jenazah                 : 3 Pengurus Jenazah memakaikan kain kafan 3 lapis
//  7. antar_dan_sholat_masjid        : Bawa ke Masjid (-112, -94) -> sholat_jenazah 4 takbir
//  8. kembali_rumah_duka_tunggu_warga: Kembali Rumah Duka, tunggu saudara/warga + sambutan Pak RT
//  9. pak_rt_tugaskan_gali_kubur     : Tukang Gali Kubur gali liang lahat + Tukang Ukir Nisan pahat nama
// 10. muat_keranda_ke_mobil_jenazah  : Keranda berkain hijau + bunga dimuat ke mobilJenazah
// 11. iring_iringan_ke_pemakaman     : Konvoi mobilJenazah + motor (pembonceng kibar bendera kuning!) & mobil
// 12. gotong_keranda_4_orang         : 4 penggotong memanggul keranda dari mobil ke lubang kuburan
// 13. prosesi_penguburan_dan_tabur_bunga : Turun -> 6 papan kayu -> timbun tanah -> nisan nama & tabur bunga
// 14. bubar_ganti_baju_dan_normal    : Pulang ke Perumahan -> ganti baju biasa -> aktivitas normal!
// Global Constraint: selama aktif, semua NPC pause aktivitas rutin & fokus pemakaman!
// ============================================================================

const URUTAN_FASE_PEMAKAMAN = [
  { id: 'evakuasi_kamar_jenazah', label: '1. Ruang Jenazah RS', durasi: 4.5 },
  { id: 'keluarga_jemput_rs', label: '2. Keluarga Jemput di RS', durasi: 5.5 },
  { id: 'antar_ke_rumah_duka', label: '3. Antar ke Rumah Duka', durasi: 9.0 },
  { id: 'pasang_bendera_kuning_dan_melayat', label: '4. Bendera Kuning & Melayat', durasi: 6.5 },
  { id: 'mandikan_jenazah', label: '5. Memandikan Jenazah', durasi: 6.5 },
  { id: 'kafani_jenazah', label: '6. Mengkafani Jenazah', durasi: 6.0 },
  { id: 'antar_dan_sholat_masjid', label: '7. Sholat Jenazah di Masjid', durasi: 8.5 },
  { id: 'kembali_rumah_duka_tunggu_warga', label: '8. Kembali ke Rumah Duka & Pak RT', durasi: 5.5 },
  { id: 'pak_rt_tugaskan_gali_kubur', label: '9. Gali Kubur & Ukir Nisan', durasi: 7.0 },
  { id: 'muat_keranda_ke_mobil_jenazah', label: '10. Muat Keranda ke Mobil Jenazah', durasi: 4.5 },
  { id: 'iring_iringan_ke_pemakaman', label: '11. Iring-iringan Bendera Kuning', durasi: 13.0 },
  { id: 'gotong_keranda_4_orang', label: '12. Gotong Keranda 4 Orang', durasi: 6.0 },
  { id: 'prosesi_penguburan_dan_tabur_bunga', label: '13. Penguburan, Papan, Tanah & Tabur Bunga', durasi: 11.0 },
  { id: 'bubar_ganti_baju_dan_normal', label: '14. Pulang & Ganti Baju Semula', durasi: 5.5 }
];

const ATURAN_PEMAKAMAN = {
  autoAktif: true,              // otomatis aktif bila warga sipil NPC berstatus 'tewas' di RS
  kecepatanKonvoi: 12.5,
  kecepatanAntarRS: 16.5,
  kecepatanJalan: 3.6,
  kecepatanGotong: 2.35,
  lokasiRS: { xRuang: 169.5, zRuang: -102.0, xPintu: 169.5, zPintu: -95.2, xParkir: 169.5, zParkir: -85.5 },
  lokasiRumahDuka: { x: -50.0, z: -78.8, zMobil: -73.8, xTenda: -50.0, zTenda: -79.2 },
  lokasiMasjid: { x: -112.0, z: -94.0, zKeranda: -97.6, xParkir: -112.0, zParkir: -79.5 },
  lokasiPemakaman: { xPusat: -245.0, zPusat: -35.0, xGerbang: -219.5, zGerbang: -35.0 },
  // 6 plot makam baru kosong di sektor timur laut Pemakaman (dx: 6, 11, 16; dz: -6, -10.5)
  plotMakamBaru: [
    { x: -239.0, z: -41.0 },
    { x: -234.0, z: -41.0 },
    { x: -229.0, z: -41.0 },
    { x: -239.0, z: -45.5 },
    { x: -234.0, z: -45.5 },
    { x: -229.0, z: -45.5 }
  ]
};

const SISTEM_PEMAKAMAN = {
  aktif: false,
  terdaftarRS: false,
  terdaftarMakam: false,
  fase: 'siaga',
  indeksFase: -1,
  labelFase: 'Siaga',
  timerFase: 0,
  subTahapKubur: '',
  namaAlmarhum: '',
  alasanKematian: '',
  progresGali: 0,
  progresUkir: 0,
  progresTimbun: 0,
  jumlahPapanTerpasang: 0,
  progresTabur: 0,
  totalPemakaman: 0,
  daftarMakamSelesai: [],
  riwayatFase: []
};

const _pmk = {
  THREE: null,
  grupDunia: null,
  grupSementara: null,
  grupMakamPermanen: null,
  // Fasilitas RS
  mobilJenazah: null,
  supirJenazah: null,
  posParkirRS: { x: 169.5, y: 0.12, z: -85.5, rot: 0 },
  // Petugas Pemakaman standby
  grupPemakaman: null,
  oxMakam: -245,
  ozMakam: -35,
  penggali: [],       // 2 Tukang Gali Kubur (lokal di grupPemakaman)
  pengukir: null,     // 1 Tukang Ukir Nisan (lokal di grupPemakaman)
  // Aktor & objek prosesi aktif
  wadahProsesi: null,
  pakRT: null,
  pengurus: [],       // 3 Pengurus Jenazah
  keluarga: [],       // 3 Keluarga (0=menangis, 1=menenangkan, 2=menangis/kerabat)
  pelayatNPC: [],     // { aktor, adalahWargaAI, npcRef, payung, asalPos }
  pelayatTambahan: [],
  imamMasjid: null,
  // Properti prosesi aktif
  benderaDuka: [],
  tendaDuka: null,
  kursiPelayat: [],
  karanganBunga: null,
  mejaMandi: null,
  emberMandi: null,
  kafanObj: null,
  kerandaObj: null,
  kainHijauObj: null,
  bungaKerandaObj: null,
  // Konvoi kendaraan
  konvoi: [],         // [{ jenis, kendaraan, pengemudi, pembonceng, benderaTangan, offsetM, ruteIdx }]
  ruteKonvoi: [],
  progresKonvoi: 0,
  // Makam aktif
  plotAktif: null,
  lubangObj: null,
  papanObj: null,
  nisanObj: null,
  taburanObj: null,
  // VFX
  vfxMandi: null,
  vfxGali: null,
  vfxUkir: null,
  vfxBunga: null,
  // Target medis / korban asli
  targetAsli: null,
  mobilPulang: false,
  pakaiSkalaCepat: 1.0
};

const _setAktorPemakaman = new Set();

function _sudutPmk(dari, ke) {
  let d = ke - dari;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function _hapusNodeAman(obj) {
  if (!obj) return;
  if (obj.parent && typeof obj.parent.remove === 'function') obj.parent.remove(obj);
  obj.visible = false;
}

function _aturPintuMobilJenazah(target01, dt) {
  const mj = _pmk.mobilJenazah;
  const ud = mj && mj.userData && mj.userData.jenazah;
  if (!ud) return;
  ud.pintuTerbuka += (target01 - ud.pintuTerbuka) * Math.min(1, dt * 6);
  const a = ud.pintuTerbuka * (Math.PI * 0.68);
  if (ud.pintuKiri && ud.pintuKiri.rotation) ud.pintuKiri.rotation.y = -a;
  if (ud.pintuKanan && ud.pintuKanan.rotation) ud.pintuKanan.rotation.y = a;
}

function _aturSirineMobilJenazah(aktif, waktu) {
  const mj = _pmk.mobilJenazah;
  const ud = mj && mj.userData && mj.userData.jenazah;
  if (!ud) return;
  ud.sirineAktif = Boolean(aktif);
  const kedip = Math.floor(waktu * 5.2) % 2 === 0;
  if (Array.isArray(ud.rotator)) {
    ud.rotator.forEach((m, i) => {
      if (m && m.material && m.material.color && typeof m.material.color.setHex === 'function') {
        if (!aktif) m.material.color.setHex(i === 2 ? 0x16a34a : (i === 1 ? 0xf8fafc : 0xfacc15));
        else m.material.color.setHex(((i % 2 === 0) ? kedip : !kedip) ? 0xfef08a : 0x16a34a);
      }
    });
  }
}

function _gerakMobilPmk(obj, tx, tz, kec, dt, rotAkhir = null) {
  if (!obj || !obj.position) return true;
  const dx = tx - obj.position.x;
  const dz = tz - obj.position.z;
  const dist = Math.hypot(dx, dz);
  const yFn = typeof tinggiPermukaanPeta === 'function' ? tinggiPermukaanPeta : (() => 0.14);
  if (dist <= 0.45) {
    obj.position.x = tx;
    obj.position.z = tz;
    obj.position.y = Math.max(0.12, yFn(tx, tz) ?? 0.14);
    if (typeof rotAkhir === 'number' && obj.rotation) {
      obj.rotation.y += _sudutPmk(obj.rotation.y, rotAkhir) * Math.min(1, dt * 6);
    }
    return true;
  }
  const s = Math.min(dist, kec * dt);
  if (obj.rotation) obj.rotation.y += _sudutPmk(obj.rotation.y, Math.atan2(dx, dz)) * Math.min(1, dt * 6.5);
  obj.position.x += (dx / dist) * s;
  obj.position.z += (dz / dist) * s;
  obj.position.y = Math.max(0.12, yFn(obj.position.x, obj.position.z) ?? 0.14);
  const ud = obj.userData && (obj.userData.jenazah || obj.userData.kendaraan);
  if (ud && Array.isArray(ud.roda)) {
    for (const r of ud.roda) if (r && r.rotation) r.rotation.x += s * 2.1;
  }
  return false;
}

function _gerakAktorDuniaPmk(ak, wx, wz, rotAkhir, animDiam, mimik, dt, waktu, kec = ATURAN_PEMAKAMAN.kecepatanJalan, yOverride = null) {
  if (!ak || !ak.position) return true;
  if (typeof apakahAktorTakBerdayaPertarungan === 'function' && apakahAktorTakBerdayaPertarungan(ak)) return false;
  ak.visible = true;
  const yFn = typeof tinggiPermukaanPeta === 'function' ? tinggiPermukaanPeta : (() => 0.14);
  const dx = wx - ak.position.x;
  const dz = wz - ak.position.z;
  const dist = Math.hypot(dx, dz);
  const yTarget = typeof yOverride === 'number' ? yOverride : Math.max(0.12, yFn(ak.position.x, ak.position.z) ?? 0.14);
  ak.position.y = yTarget;

  let animAktif = animDiam || 'diam';
  let sampai = true;
  if (dist > 0.28) {
    sampai = false;
    const s = Math.min(dist, kec * dt);
    ak.position.x += (dx / dist) * s;
    ak.position.z += (dz / dist) * s;
    if (ak.rotation) ak.rotation.y += _sudutPmk(ak.rotation.y, Math.atan2(dx, dz)) * Math.min(1, dt * 10);
    animAktif = 'jalan';
  } else {
    ak.position.x = wx;
    ak.position.z = wz;
    if (ak.rotation && typeof rotAkhir === 'number') {
      ak.rotation.y += _sudutPmk(ak.rotation.y, rotAkhir) * Math.min(1, dt * 9);
    }
  }
  ak.userData = ak.userData || {};
  ak.userData._gerakAktif = animAktif;
  ak.userData._mimikPaksa = mimik || 'murung';
  if (typeof animasikan === 'function') animasikan(ak, animAktif, waktu, dt);
  if (typeof perbaruiFaceRig === 'function' && ak.userData.faceRig) {
    perbaruiFaceRig(ak, { mimik: mimik || 'murung', kedipAuto: true, berbicara: mimik === 'menangis' }, dt, waktu);
  }
  return sampai;
}

function _gerakStafMakam(ak, wx, wz, rotAkhir, animDiam, dt, waktu) {
  if (!ak || !ak.position) return true;
  if (typeof apakahAktorTakBerdayaPertarungan === 'function' && apakahAktorTakBerdayaPertarungan(ak)) return false;
  const lx = wx - _pmk.oxMakam;
  const lz = wz - _pmk.ozMakam;
  const dx = lx - ak.position.x;
  const dz = lz - ak.position.z;
  const dist = Math.hypot(dx, dz);
  ak.position.y = 0.14;
  if (dist > 0.26) {
    const s = Math.min(dist, 3.4 * dt);
    ak.position.x += (dx / dist) * s;
    ak.position.z += (dz / dist) * s;
    if (ak.rotation) ak.rotation.y += _sudutPmk(ak.rotation.y, Math.atan2(dx, dz)) * Math.min(1, dt * 10);
    if (typeof animasikan === 'function') animasikan(ak, 'jalan', waktu, dt);
    return false;
  }
  ak.position.x = lx;
  ak.position.z = lz;
  if (ak.rotation && typeof rotAkhir === 'number') {
    ak.rotation.y += _sudutPmk(ak.rotation.y, rotAkhir) * Math.min(1, dt * 9);
  }
  if (typeof animasikan === 'function') animasikan(ak, animDiam || 'diam', waktu, dt);
  return true;
}

function _buatAktorTokoh(namaTokoh, label, x, z, wadah) {
  if (!_pmk.THREE || !wadah || typeof buatKarakter !== 'function') return null;
  const dt = (typeof DAFTAR_TOKOH !== 'undefined' && DAFTAR_TOKOH.find(t => t.nama === namaTokoh))
    || { nama: namaTokoh, rambut: 'pendek', ransel: false, tinggi: 1.0 };
  const res = buatKarakter(_pmk.THREE, { ...dt, lambai: false });
  const ak = res.grup || res;
  const sk = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta(dt.tinggi || 1.0) : 0.72;
  ak.scale.setScalar(sk);
  ak.position.set(x, 0.14, z);
  ak.userData = ak.userData || {};
  ak.userData.nama = label || dt.nama;
  ak.userData.namaTokoh = dt.nama;
  wadah.add(ak);
  _setAktorPemakaman.add(ak);
  return ak;
}

function _bersihkanWadahProsesi() {
  if (typeof pulihkanSemuaOutfitDuka === 'function') pulihkanSemuaOutfitDuka();
  for (const pel of _pmk.pelayatNPC) {
    _setAktorPemakaman.delete(pel.aktor);
    if (pel.aktor && pel.aktor.userData) delete pel.aktor.userData._mimikPaksa;
  }
  for (const a of [_pmk.pakRT, _pmk.imamMasjid, ..._pmk.pengurus, ..._pmk.keluarga, ..._pmk.pelayatTambahan]) {
    if (a) _setAktorPemakaman.delete(a);
  }
  for (const kv of _pmk.konvoi) {
    if (kv.pengemudi) _setAktorPemakaman.delete(kv.pengemudi);
    if (kv.pembonceng) _setAktorPemakaman.delete(kv.pembonceng);
  }
  if (_pmk.vfxMandi) _pmk.vfxMandi.hapus();
  if (_pmk.vfxGali) _pmk.vfxGali.hapus();
  if (_pmk.vfxUkir) _pmk.vfxUkir.hapus();
  if (_pmk.vfxBunga) _pmk.vfxBunga.hapus();
  _pmk.vfxMandi = _pmk.vfxGali = _pmk.vfxUkir = _pmk.vfxBunga = null;

  _hapusNodeAman(_pmk.wadahProsesi);
  _pmk.wadahProsesi = null;
  _pmk.pakRT = null;
  _pmk.imamMasjid = null;
  _pmk.pengurus = [];
  _pmk.keluarga = [];
  _pmk.pelayatNPC = [];
  _pmk.pelayatTambahan = [];
  _pmk.benderaDuka = [];
  _pmk.tendaDuka = null;
  _pmk.kursiPelayat = [];
  _pmk.karanganBunga = null;
  _pmk.mejaMandi = null;
  _pmk.emberMandi = null;
  _pmk.kafanObj = null;
  _pmk.kerandaObj = null;
  _pmk.kainHijauObj = null;
  _pmk.bungaKerandaObj = null;
  _pmk.konvoi = [];
  _pmk.ruteKonvoi = [];
  _pmk.progresKonvoi = 0;
  _pmk.lubangObj = null;
  _pmk.papanObj = null;
  _pmk.nisanObj = null;
  _pmk.taburanObj = null;
}

function bersihkanSistemPemakaman() {
  _bersihkanWadahProsesi();
  _hapusNodeAman(_pmk.grupMakamPermanen);
  _pmk.grupMakamPermanen = null;
  _setAktorPemakaman.clear();
  _pmk.mobilJenazah = null;
  _pmk.supirJenazah = null;
  _pmk.penggali = [];
  _pmk.pengukir = null;
  _pmk.grupPemakaman = null;
  _pmk.grupDunia = null;
  _pmk.THREE = null;
  _pmk.mobilPulang = false;
  _pmk.targetAsli = null;
  SISTEM_PEMAKAMAN.aktif = false;
  SISTEM_PEMAKAMAN.terdaftarRS = false;
  SISTEM_PEMAKAMAN.terdaftarMakam = false;
  SISTEM_PEMAKAMAN.fase = 'siaga';
  SISTEM_PEMAKAMAN.indeksFase = -1;
  SISTEM_PEMAKAMAN.labelFase = 'Siaga';
  SISTEM_PEMAKAMAN.timerFase = 0;
  SISTEM_PEMAKAMAN.subTahapKubur = '';
  SISTEM_PEMAKAMAN.namaAlmarhum = '';
  SISTEM_PEMAKAMAN.riwayatFase = [];
  SISTEM_PEMAKAMAN.daftarMakamSelesai = [];
}

function daftarkanFasilitasPemakamanRS(konfig = {}) {
  if (konfig.THREE) _pmk.THREE = konfig.THREE;
  if (konfig.grupDunia) _pmk.grupDunia = konfig.grupDunia;
  _pmk.mobilJenazah = konfig.mobilJenazah || null;
  _pmk.supirJenazah = konfig.supirJenazah || null;
  if (konfig.posParkir) _pmk.posParkirRS = { ..._pmk.posParkirRS, ...konfig.posParkir };
  if (_pmk.supirJenazah) _setAktorPemakaman.add(_pmk.supirJenazah);
  SISTEM_PEMAKAMAN.terdaftarRS = true;
}

function daftarkanAreaPemakaman(konfig = {}) {
  if (konfig.THREE) _pmk.THREE = konfig.THREE;
  if (konfig.grupDunia && !_pmk.grupDunia) _pmk.grupDunia = konfig.grupDunia;
  _pmk.grupPemakaman = konfig.grup || null;
  _pmk.oxMakam = typeof konfig.x === 'number' ? konfig.x : -245;
  _pmk.ozMakam = typeof konfig.z === 'number' ? konfig.z : -35;
  _pmk.penggali = Array.isArray(konfig.penggali) ? konfig.penggali.filter(Boolean) : [];
  _pmk.pengukir = konfig.pengukir || null;
  for (const p of _pmk.penggali) _setAktorPemakaman.add(p);
  if (_pmk.pengukir) _setAktorPemakaman.add(_pmk.pengukir);
  SISTEM_PEMAKAMAN.terdaftarMakam = true;
}

function apakahAktorPemakaman(aktor) {
  return Boolean(aktor && _setAktorPemakaman.has(aktor));
}

function aturAutoPemakaman(aktif) {
  ATURAN_PEMAKAMAN.autoAktif = Boolean(aktif);
  return ATURAN_PEMAKAMAN.autoAktif;
}

function _aturPanjangPolyline(titik) {
  const seg = [];
  let total = 0;
  for (let i = 0; i < titik.length - 1; i++) {
    const a = titik[i], b = titik[i + 1];
    const len = Math.hypot(b.x - a.x, b.z - a.z);
    seg.push({ a, b, len, mulai: total, akhir: total + len });
    total += len;
  }
  return { seg, total };
}

function _samplePolyline(poly, jarak) {
  if (!poly || !poly.seg.length) return { x: -50, z: -74, rot: 0 };
  const j = Math.max(0, Math.min(poly.total, jarak));
  for (const s of poly.seg) {
    if (j <= s.akhir || s === poly.seg[poly.seg.length - 1]) {
      const u = s.len > 0.001 ? (j - s.mulai) / s.len : 0;
      return {
        x: s.a.x + (s.b.x - s.a.x) * u,
        z: s.a.z + (s.b.z - s.a.z) * u,
        rot: Math.atan2(s.b.x - s.a.x, s.b.z - s.a.z)
      };
    }
  }
  const last = poly.seg[poly.seg.length - 1];
  return { x: last.b.x, z: last.b.z, rot: 0 };
}

function _pindahKeFase(idx) {
  if (idx >= URUTAN_FASE_PEMAKAMAN.length) {
    // Selesai 100%!
    const namaSelesai = SISTEM_PEMAKAMAN.namaAlmarhum;
    const plotSelesai = _pmk.plotAktif;
    SISTEM_PEMAKAMAN.totalPemakaman += 1;
    SISTEM_PEMAKAMAN.daftarMakamSelesai.push({
      nama: namaSelesai,
      alasan: SISTEM_PEMAKAMAN.alasanKematian,
      x: plotSelesai ? plotSelesai.x : -239,
      z: plotSelesai ? plotSelesai.z : -41
    });

    // Pulihkan target medis asli dengan aman agar tidak stuck/error di status.js
    if (_pmk.targetAsli) {
      const tg = _pmk.targetAsli;
      tg.status = 'sehat';
      tg.hp = tg.hpMaks || 100;
      tg.memar = false;
      tg.terluka = false;
      tg.sudahPanggilMedis = false;
      tg._dalamPemakaman = false;
      if (tg.karakter) tg.karakter.visible = true;
      _pmk.targetAsli = null;
    }

    _bersihkanWadahProsesi();
    _aturSirineMobilJenazah(false, 0);
    _pmk.mobilPulang = true;
    SISTEM_PEMAKAMAN.aktif = false;
    SISTEM_PEMAKAMAN.fase = 'siaga';
    SISTEM_PEMAKAMAN.indeksFase = -1;
    SISTEM_PEMAKAMAN.labelFase = 'Siaga';
    SISTEM_PEMAKAMAN.timerFase = 0;
    SISTEM_PEMAKAMAN.subTahapKubur = '';
    return;
  }

  const def = URUTAN_FASE_PEMAKAMAN[idx];
  SISTEM_PEMAKAMAN.indeksFase = idx;
  SISTEM_PEMAKAMAN.fase = def.id;
  SISTEM_PEMAKAMAN.labelFase = def.label;
  SISTEM_PEMAKAMAN.timerFase = 0;
  if (!SISTEM_PEMAKAMAN.riwayatFase.includes(def.id)) {
    SISTEM_PEMAKAMAN.riwayatFase.push(def.id);
  }

  const THREEref = _pmk.THREE;
  const w = _pmk.wadahProsesi;
  const rd = ATURAN_PEMAKAMAN.lokasiRumahDuka;
  const msk = ATURAN_PEMAKAMAN.lokasiMasjid;

  if (def.id === 'pasang_bendera_kuning_dan_melayat') {
    // Pasang bendera kuning, tenda duka, kursi pelayat, & karangan bunga di Rumah Duka!
    if (THREEref && w && typeof buatProperti === 'function') {
      if (_pmk.benderaDuka.length === 0 && DAFTAR_PROPERTI.benderaKuning) {
        _pmk.benderaDuka.push(
          buatProperti('benderaKuning', THREEref, w, { x: rd.x - 5.2, y: 0.12, z: rd.z + 2.6, tanpaLOD: true }),
          buatProperti('benderaKuning', THREEref, w, { x: rd.x + 5.2, y: 0.12, z: rd.z + 2.6, tanpaLOD: true }),
          buatProperti('benderaKuning', THREEref, w, { x: -16.0, y: 0.12, z: -74.0, tanpaLOD: true }) // sudut jalan masuk perumahan
        );
      }
      if (!_pmk.tendaDuka && DAFTAR_PROPERTI.tendaDuka) {
        _pmk.tendaDuka = buatProperti('tendaDuka', THREEref, w, { x: rd.xTenda, y: 0.12, z: rd.zTenda, w: 9.0, d: 5.4, tanpaLOD: true });
      }
      if (_pmk.kursiPelayat.length === 0 && DAFTAR_PROPERTI.kursiPelayat) {
        for (let k = 0; k < 6; k++) {
          const sx = k < 3 ? -3.4 : 3.4;
          const sz = -1.2 + (k % 3) * 1.1;
          _pmk.kursiPelayat.push(buatProperti('kursiPelayat', THREEref, w, {
            x: rd.xTenda + sx, y: 0.14, z: rd.zTenda + sz, putarY: k < 3 ? Math.PI / 2 : -Math.PI / 2, tanpaLOD: true
          }));
        }
      }
      if (!_pmk.karanganBunga && DAFTAR_PROPERTI.karanganBungaDuka) {
        _pmk.karanganBunga = buatProperti('karanganBungaDuka', THREEref, w, {
          x: rd.x + 6.4, y: 0.12, z: rd.z - 0.8, putarY: -0.25, nama: SISTEM_PEMAKAMAN.namaAlmarhum, tanpaLOD: true
        });
      }
    }
    // Terapkan OUTFIT SERBA HITAM + KACAMATA HITAM (+ PAYUNG HITAM utk ~45%) pada seluruh NPC pelayat & keluarga!
    if (typeof terapkanOutfitDuka === 'function') {
      _pmk.keluarga.forEach((ak, i) => terapkanOutfitDuka(ak, THREEref, { kacamata: true, payung: i === 2 }));
      _pmk.pelayatNPC.forEach((p, i) => {
        terapkanOutfitDuka(p.aktor, THREEref, { kacamata: true, payung: p.payung });
        p.aktor.position.set(rd.x + ((i % 5) - 2) * 1.9, 0.14, rd.z + 4.8 + Math.floor(i / 5) * 1.6);
      });
      if (_pmk.pakRT) terapkanOutfitDuka(_pmk.pakRT, THREEref, { kacamata: true, payung: false });
    }
  } else if (def.id === 'mandikan_jenazah') {
    if (THREEref && w && typeof buatProperti === 'function') {
      if (!_pmk.mejaMandi && DAFTAR_PROPERTI.mejaMandikanJenazah) {
        _pmk.mejaMandi = buatProperti('mejaMandikanJenazah', THREEref, w, { x: rd.xTenda, y: 0.14, z: rd.zTenda, tanpaLOD: true });
      }
      if (!_pmk.emberMandi && DAFTAR_PROPERTI.emberGayungJenazah) {
        _pmk.emberMandi = buatProperti('emberGayungJenazah', THREEref, w, { x: rd.xTenda + 0.95, y: 0.14, z: rd.zTenda + 0.5, tanpaLOD: true });
      }
    }
    if (_pmk.kerandaObj) _pmk.kerandaObj.visible = false;
    if (_pmk.kafanObj) {
      _pmk.kafanObj.visible = true;
      _pmk.kafanObj.position.set(rd.xTenda, 0.95, rd.zTenda);
    }
  } else if (def.id === 'kafani_jenazah') {
    if (_pmk.vfxMandi) _pmk.vfxMandi.sembunyikan();
    if (_pmk.kafanObj) {
      _pmk.kafanObj.visible = true;
      _pmk.kafanObj.position.set(rd.xTenda, 0.95, rd.zTenda);
    }
  } else if (def.id === 'antar_dan_sholat_masjid') {
    if (_pmk.mejaMandi) _pmk.mejaMandi.visible = false;
    if (_pmk.emberMandi) _pmk.emberMandi.visible = false;
    if (_pmk.kafanObj) _pmk.kafanObj.visible = false;
    // Tampilkan keranda berkain hijau + bunga di shaf terdepan Masjid!
    if (_pmk.kerandaObj) {
      _pmk.kerandaObj.visible = true;
      _pmk.kerandaObj.position.set(msk.x, 0.18, msk.zKeranda);
      if (_pmk.kerandaObj.rotation) _pmk.kerandaObj.rotation.y = Math.PI * 0.5;
      const uk = _pmk.kerandaObj.userData && _pmk.kerandaObj.userData.keranda;
      if (uk) {
        if (uk.slotKain) uk.slotKain.visible = true;
        if (uk.slotBunga) uk.slotBunga.visible = true;
      }
    }
    // Posisikan jamaah & pelayat bershaf rapi di Masjid (tutup payung sementara di dalam masjid!)
    _pmk.pelayatNPC.forEach(p => { if (typeof aturPayungDuka === 'function') aturPayungDuka(p.aktor, false); });
    _pmk.keluarga.forEach(ak => { if (typeof aturPayungDuka === 'function') aturPayungDuka(ak, false); });
  } else if (def.id === 'kembali_rumah_duka_tunggu_warga') {
    // Kembalikan keranda ke bawah tenda Rumah Duka & buka kembali payung hitam pelayat di luar
    if (_pmk.kerandaObj) {
      _pmk.kerandaObj.visible = true;
      _pmk.kerandaObj.position.set(rd.xTenda, 0.16, rd.zTenda);
      if (_pmk.kerandaObj.rotation) _pmk.kerandaObj.rotation.y = 0;
    }
    _pmk.pelayatNPC.forEach(p => { if (typeof aturPayungDuka === 'function') aturPayungDuka(p.aktor, p.payung); });
    _pmk.keluarga.forEach((ak, i) => { if (typeof aturPayungDuka === 'function') aturPayungDuka(ak, i === 2); });
    // Buat objek lubangKuburan di plot makam baru agar langsung digali oleh Tukang Gali Kubur!
    _siapkanPlotMakamBaru();
  } else if (def.id === 'pak_rt_tugaskan_gali_kubur') {
    _siapkanPlotMakamBaru();
  } else if (def.id === 'iring_iringan_ke_pemakaman') {
    if (_pmk.kerandaObj) _pmk.kerandaObj.visible = false; // sudah berada di dalam mobilJenazah!
    // Bangun rute konvoi dari Rumah Duka (-50, -73.8) -> Jl. Raya Utama -> Jembatan pemakaman (-172, -26) -> Pemakaman (-219.5, -35)
    _pmk.ruteKonvoi = _aturPanjangPolyline([
      { x: -50, z: -73.8 },
      { x: -50, z: -12.0 },
      { x: -125, z: -12.0 },
      { x: -162, z: -26.0 },
      { x: -182, z: -26.0 },
      { x: -206, z: -35.0 },
      { x: -219.5, z: -35.0 }
    ]);
    _pmk.progresKonvoi = 14; // start dengan motor pengawal bendera kuning di depan!
    _bangunUnitKonvoi();
    // Sembunyikan pelayat pejalan kaki sementara (ikut di dalam mobil/motor konvoi)
    _pmk.pelayatNPC.forEach(p => { p.aktor.visible = false; });
    _pmk.keluarga.forEach(ak => { ak.visible = false; });
    _pmk.pengurus.forEach(ak => { ak.visible = false; });
    if (_pmk.pakRT) _pmk.pakRT.visible = false;
    if (_pmk.supirJenazah) _pmk.supirJenazah.visible = false;
  } else if (def.id === 'gotong_keranda_4_orang') {
    // Parkir rapi kendaraan konvoi di luar gerbang timur Pemakaman & turunkan semua pelayat!
    const gb = ATURAN_PEMAKAMAN.lokasiPemakaman;
    if (_pmk.mobilJenazah && _pmk.mobilJenazah.position) {
      _pmk.mobilJenazah.position.set(gb.xGerbang, 0.14, gb.zGerbang);
      if (_pmk.mobilJenazah.rotation) _pmk.mobilJenazah.rotation.y = Math.PI * 0.5; // bagian belakang menghadap gerbang (-X)
    }
    _pmk.konvoi.forEach((kv, i) => {
      if (kv.kendaraan && kv.kendaraan.position) {
        kv.kendaraan.position.set(gb.xGerbang + 7.5 + i * 3.8, 0.14, gb.zGerbang + (i % 2 === 0 ? -4.2 : 4.2));
      }
      if (kv.pengemudi) kv.pengemudi.visible = false;
      if (kv.pembonceng) kv.pembonceng.visible = false;
    });
    if (_pmk.kerandaObj) {
      _pmk.kerandaObj.visible = true;
      _pmk.kerandaObj.position.set(gb.xGerbang - 3.2, 0.98, gb.zGerbang);
      if (_pmk.kerandaObj.rotation) _pmk.kerandaObj.rotation.y = -Math.PI * 0.5;
    }
    // Munculkan kembali keluarga, pengurus, Pak RT, & seluruh pelayat serba hitam di Pemakaman
    const pl = _pmk.plotAktif || ATURAN_PEMAKAMAN.plotMakamBaru[0];
    _pmk.keluarga.forEach((ak, i) => {
      ak.visible = true;
      ak.position.set(pl.x - 1.9, 0.14, pl.z - 0.8 + i * 0.9);
      if (typeof aturPayungDuka === 'function') aturPayungDuka(ak, i === 2);
    });
    _pmk.pelayatNPC.forEach((p, i) => {
      p.aktor.visible = true;
      const a = (i / Math.max(1, _pmk.pelayatNPC.length)) * Math.PI * 1.4 - Math.PI * 0.7;
      p.aktor.position.set(pl.x + Math.cos(a) * 3.8, 0.14, pl.z + Math.sin(a) * 3.6);
      if (typeof aturPayungDuka === 'function') aturPayungDuka(p.aktor, p.payung);
    });
    if (_pmk.pakRT) {
      _pmk.pakRT.visible = true;
      _pmk.pakRT.position.set(pl.x, 0.14, pl.z - 2.6);
    }
    if (_pmk.imamMasjid) {
      _pmk.imamMasjid.visible = true;
      _pmk.imamMasjid.position.set(pl.x - 1.0, 0.14, pl.z - 2.4);
    }
    if (_pmk.vfxGali) _pmk.vfxGali.sembunyikan();
    if (_pmk.vfxUkir) _pmk.vfxUkir.sembunyikan();
    SISTEM_PEMAKAMAN.progresGali = 1;
    SISTEM_PEMAKAMAN.progresUkir = 1;
    if (_pmk.lubangObj && _pmk.lubangObj.userData.kuburan) _pmk.lubangObj.userData.kuburan.aturGali(1);
  } else if (def.id === 'prosesi_penguburan_dan_tabur_bunga') {
    const pl = _pmk.plotAktif || ATURAN_PEMAKAMAN.plotMakamBaru[0];
    if (_pmk.kerandaObj) {
      _pmk.kerandaObj.position.set(pl.x - 2.6, 0.16, pl.z + 2.4);
    }
    if (_pmk.kafanObj) {
      _pmk.kafanObj.visible = true;
      _pmk.kafanObj.position.set(pl.x, 0.42, pl.z);
    }
  } else if (def.id === 'bubar_ganti_baju_dan_normal') {
    if (_pmk.vfxBunga) _pmk.vfxBunga.sembunyikan();
    if (_pmk.vfxGali) _pmk.vfxGali.sembunyikan();
    // Pastikan makam baru benar-benar penuh + nisan + bunga tabur permanen!
    if (_pmk.lubangObj && _pmk.lubangObj.userData.kuburan) _pmk.lubangObj.userData.kuburan.aturTimbun(1);
    if (_pmk.papanObj) _pmk.papanObj.visible = false;
    if (_pmk.kafanObj) _pmk.kafanObj.visible = false;
    if (_pmk.nisanObj) _pmk.nisanObj.visible = true;
    if (_pmk.taburanObj) {
      _pmk.taburanObj.visible = true;
      if (_pmk.taburanObj.userData.taburan) _pmk.taburanObj.userData.taburan.aturRasio(1);
    }
    // Lepas bendera kuning & tenda duka Rumah Duka
    _pmk.benderaDuka.forEach(b => { b.visible = false; });
    if (_pmk.tendaDuka) _pmk.tendaDuka.visible = false;
    if (_pmk.karanganBunga) _pmk.karanganBunga.visible = false;
    // Arahkan NPC pulang ke halaman Perumahan untuk berganti baju!
    _pmk.pelayatNPC.forEach((p, i) => {
      p.aktor.visible = true;
      p.aktor.position.set(-46 + ((i % 4) - 1.5) * 2.2, 0.14, -77.5 - Math.floor(i / 4) * 1.4);
    });
    _pmk.keluarga.forEach((ak, i) => {
      ak.visible = true;
      ak.position.set(-52 + i * 1.6, 0.14, -78.2);
    });
  }
}

function _siapkanPlotMakamBaru() {
  if (_pmk.lubangObj || !_pmk.THREE || !_pmk.grupDunia || typeof buatProperti !== 'function') return;
  if (!_pmk.grupMakamPermanen) {
    _pmk.grupMakamPermanen = new _pmk.THREE.Group();
    _pmk.grupDunia.add(_pmk.grupMakamPermanen);
  }
  const pl = _pmk.plotAktif || ATURAN_PEMAKAMAN.plotMakamBaru[0];
  const gP = _pmk.grupMakamPermanen;
  if (DAFTAR_PROPERTI.lubangKuburan) {
    _pmk.lubangObj = buatProperti('lubangKuburan', _pmk.THREE, gP, {
      x: pl.x, y: 0.12, z: pl.z, progresGali: 0.08, tanpaLOD: true
    });
  }
  if (DAFTAR_PROPERTI.papanLiangLahat) {
    _pmk.papanObj = buatProperti('papanLiangLahat', _pmk.THREE, gP, {
      x: pl.x, y: 0.12, z: pl.z, tanpaLOD: true
    });
    if (_pmk.papanObj && _pmk.papanObj.userData.papan) _pmk.papanObj.userData.papan.aturJumlahTerpasang(0);
  }
  if (DAFTAR_PROPERTI.nisanUkiran) {
    _pmk.nisanObj = buatProperti('nisanUkiran', _pmk.THREE, gP, {
      x: pl.x, y: 0.42, z: pl.z - 0.72, nama: SISTEM_PEMAKAMAN.namaAlmarhum, denganKaki: true, tanpaLOD: true
    });
    _pmk.nisanObj.visible = false;
  }
  if (DAFTAR_PROPERTI.taburanBungaMakam) {
    _pmk.taburanObj = buatProperti('taburanBungaMakam', _pmk.THREE, gP, {
      x: pl.x, y: 0.44, z: pl.z, tanpaLOD: true
    });
    _pmk.taburanObj.visible = false;
  }
}

function _bangunUnitKonvoi() {
  if (_pmk.konvoi.length > 0 || !_pmk.THREE || !_pmk.wadahProsesi || typeof buatProperti !== 'function') return;
  const THREEref = _pmk.THREE;
  const w = _pmk.wadahProsesi;
  // 2 motor pengawal DEPAN (berboncengan + pembonceng mengibarkan bendera kuning!)
  // + 2 motor pengiring BELAKANG + 2 mobil pelayat BELAKANG
  const spek = [
    { prop: 'motorParkir', jenis: 'motor', warna: 0x111827, offset: 8.5, sisi: -1.4, bendera: true },
    { prop: 'skuterMatic', jenis: 'motor', warna: 0x1e293b, offset: 8.5, sisi: 1.4, bendera: true },
    { prop: 'motorParkir', jenis: 'motor', warna: 0x27272a, offset: -6.8, sisi: -1.3, bendera: true },
    { prop: 'mobilParkir', jenis: 'mobil', warna: 0x18181b, offset: -12.5, sisi: 0, bendera: false },
    { prop: 'mobilParkir', jenis: 'mobil', warna: 0x334155, offset: -19.5, sisi: 0, bendera: false }
  ];
  for (let i = 0; i < spek.length; i++) {
    const sp = spek[i];
    if (!DAFTAR_PROPERTI[sp.prop]) continue;
    const kend = buatProperti(sp.prop, THREEref, w, { x: -50, y: 0.14, z: -73, warna: sp.warna, tanpaLOD: true });
    if (kend && kend.userData && kend.userData.kendaraan) kend.userData.kendaraan.tidakKendarai = true;
    const pengemudi = _buatAktorTokoh('Pemuda', `Pengiring ${i + 1}`, -50, -73, w);
    if (pengemudi && typeof terapkanOutfitDuka === 'function') terapkanOutfitDuka(pengemudi, THREEref, { kacamata: true, payung: false });

    let pembonceng = null;
    let benderaTangan = null;
    if (sp.jenis === 'motor' && sp.bendera) {
      pembonceng = _buatAktorTokoh('Pemudi', `Pembawa Bendera Kuning ${i + 1}`, -50, -73, w);
      if (pembonceng && typeof terapkanOutfitDuka === 'function') terapkanOutfitDuka(pembonceng, THREEref, { kacamata: true, payung: false });
      const sikuKanan = pembonceng && pembonceng.userData && pembonceng.userData.sendi && pembonceng.userData.sendi.lenganKanan && pembonceng.userData.sendi.lenganKanan.siku;
      if (sikuKanan && DAFTAR_PROPERTI.benderaKuningTangan) {
        benderaTangan = buatProperti('benderaKuningTangan', THREEref, sikuKanan, {
          x: 0.02, y: -0.32, z: 0.08, skala: 1.25, tanpaLOD: true
        });
        if (benderaTangan && benderaTangan.rotation) benderaTangan.rotation.set(Math.PI, 0, 0);
      }
    }
    _pmk.konvoi.push({ ...sp, kendaraan: kend, pengemudi, pembonceng, benderaTangan });
  }
}

// Picu skenario pemakaman lengkap (manual via UI/uji.js atau otomatis dari medis.js saat warga tewas)
function picuSkenarioPemakaman(opsi = {}) {
  if (SISTEM_PEMAKAMAN.aktif && !opsi.paksa) {
    return { ok: false, alasan: `Prosesi pemakaman "${SISTEM_PEMAKAMAN.namaAlmarhum}" sedang berlangsung (${SISTEM_PEMAKAMAN.labelFase}).` };
  }
  if (SISTEM_PEMAKAMAN.aktif && opsi.paksa) {
    _bersihkanWadahProsesi();
  }

  const THREEref = opsi.THREE || _pmk.THREE || (typeof THREE !== 'undefined' ? THREE : null);
  const induk = opsi.grupDunia || _pmk.grupDunia || null;
  _pmk.THREE = THREEref;
  _pmk.grupDunia = induk;
  _pmk.mobilPulang = false;
  _pmk.pakaiSkalaCepat = typeof opsi.skalaDurasi === 'number' ? Math.max(0.1, opsi.skalaDurasi) : 1.0;

  const idxPlot = SISTEM_PEMAKAMAN.totalPemakaman % ATURAN_PEMAKAMAN.plotMakamBaru.length;
  _pmk.plotAktif = { ...ATURAN_PEMAKAMAN.plotMakamBaru[idxPlot] };
  _pmk.targetAsli = opsi.targetData || null;
  if (_pmk.targetAsli) {
    _pmk.targetAsli._dalamPemakaman = true;
    if (_pmk.targetAsli.karakter) _pmk.targetAsli.karakter.visible = false;
  }

  SISTEM_PEMAKAMAN.aktif = true;
  SISTEM_PEMAKAMAN.namaAlmarhum = String(opsi.nama || (_pmk.targetAsli && _pmk.targetAsli.nama) || 'Warga Kota');
  SISTEM_PEMAKAMAN.alasanKematian = String(opsi.alasan || 'Meninggal dunia');
  SISTEM_PEMAKAMAN.progresGali = 0;
  SISTEM_PEMAKAMAN.progresUkir = 0;
  SISTEM_PEMAKAMAN.progresTimbun = 0;
  SISTEM_PEMAKAMAN.jumlahPapanTerpasang = 0;
  SISTEM_PEMAKAMAN.progresTabur = 0;
  SISTEM_PEMAKAMAN.riwayatFase = [];
  SISTEM_PEMAKAMAN.subTahapKubur = '';

  if (THREEref && induk) {
    const w = new THREEref.Group();
    w.userData = { abaikanHangus: true };
    induk.add(w);
    _pmk.wadahProsesi = w;

    const rs = ATURAN_PEMAKAMAN.lokasiRS;
    const rd = ATURAN_PEMAKAMAN.lokasiRumahDuka;

    // 1. Buat Pak RT, 3 Pengurus Jenazah, 3 Keluarga Duka, & Ustadz pemimpin doa
    _pmk.pakRT = _buatAktorTokoh('Pak RT', 'Pak RT (Koordinator Duka)', rd.x - 2.4, rd.z + 2.8, w);
    _pmk.pengurus = [
      _buatAktorTokoh('Pengurus Jenazah', 'Pengurus Jenazah 1', rd.x - 1.3, rd.z, w),
      _buatAktorTokoh('Pengurus Jenazah', 'Pengurus Jenazah 2', rd.x + 1.3, rd.z, w),
      _buatAktorTokoh('Pengurus Jenazah', 'Pengurus Jenazah 3', rd.x, rd.z - 1.5, w)
    ].filter(Boolean);
    _pmk.keluarga = [
      _buatAktorTokoh('Ibu', 'Keluarga Duka 1 (Menangis)', rs.xRuang - 1.4, rs.zRuang + 4.2, w),
      _buatAktorTokoh('Pemudi', 'Keluarga Duka 2 (Menenangkan)', rs.xRuang - 0.55, rs.zRuang + 4.3, w),
      _buatAktorTokoh('Pemuda', 'Keluarga Duka 3 (Kerabat)', rs.xRuang + 1.4, rs.zRuang + 4.2, w)
    ].filter(Boolean);
    _pmk.imamMasjid = _buatAktorTokoh('Ustadz', 'Ustadz (Imam Jenazah)', ATURAN_PEMAKAMAN.lokasiMasjid.x, ATURAN_PEMAKAMAN.lokasiMasjid.z - 5.2, w);

    // 2. Kumpulkan seluruh warga NPC kota aktif (DAFTAR_NPC_AI) agar SEMUA ikut melayat (global constraint!)
    if (typeof DAFTAR_NPC_AI !== 'undefined' && Array.isArray(DAFTAR_NPC_AI)) {
      DAFTAR_NPC_AI.forEach((n, idx) => {
        if (!n || !n.karakter) return;
        if (_pmk.targetAsli && _pmk.targetAsli.karakter === n.karakter) return;
        _setAktorPemakaman.add(n.karakter);
        _pmk.pelayatNPC.push({
          aktor: n.karakter,
          npcRef: n,
          payung: idx % 2 === 0,
          asalPos: { x: n.karakter.position.x, y: n.karakter.position.y, z: n.karakter.position.z }
        });
      });
    }
    // Pastikan selalu ada minimal 6 pelayat visual yang ramai
    const tokohTambahan = ['Kakek', 'Nenek', 'Mahasiswi', 'Pedagang', 'Jamaah', 'Haji'];
    while (_pmk.pelayatNPC.length < 6) {
      const idxT = _pmk.pelayatTambahan.length;
      const akT = _buatAktorTokoh(tokohTambahan[idxT % tokohTambahan.length], `Pelayat ${idxT + 1}`, rd.x + (idxT - 2) * 1.8, rd.z + 5.2, w);
      if (!akT) break;
      _pmk.pelayatTambahan.push(akT);
      _pmk.pelayatNPC.push({ aktor: akT, npcRef: null, payung: idxT % 2 === 0, asalPos: { x: rd.x, y: 0.14, z: rd.z + 5 } });
    }

    // 3. Siapkan jenazahKafan & kerandaJenazah lengkap (kain hijau + bunga)
    if (typeof buatProperti === 'function') {
      if (DAFTAR_PROPERTI.jenazahKafan) {
        _pmk.kafanObj = buatProperti('jenazahKafan', THREEref, w, { x: rs.xRuang, y: 0.96, z: rs.zRuang, tanpaLOD: true });
      }
      if (DAFTAR_PROPERTI.kerandaJenazah) {
        _pmk.kerandaObj = buatProperti('kerandaJenazah', THREEref, w, {
          x: rs.xRuang, y: 0.14, z: rs.zRuang + 2.5,
          denganKafan: true, denganKainHijau: true, denganBunga: true, tanpaLOD: true
        });
        _pmk.kerandaObj.visible = false;
      }
    }

    // 4. Siapkan 4 modul VFX pooled
    if (typeof buatVfxPemakaman === 'function') {
      _pmk.vfxMandi = buatVfxPemakaman(THREEref, w, { jumlah: 16 });
      _pmk.vfxGali = buatVfxPemakaman(THREEref, w, { jumlah: 18 });
      _pmk.vfxUkir = buatVfxPemakaman(THREEref, w, { jumlah: 12 });
      _pmk.vfxBunga = buatVfxPemakaman(THREEref, w, { jumlah: 24 });
    }
  }

  // Mulai di Fase 1 (Ruang Jenazah RS)
  if (_pmk.mobilJenazah && _pmk.mobilJenazah.position) {
    _pmk.mobilJenazah.position.set(_pmk.posParkirRS.x, _pmk.posParkirRS.y, _pmk.posParkirRS.z);
    if (_pmk.mobilJenazah.rotation) _pmk.mobilJenazah.rotation.y = _pmk.posParkirRS.rot;
  }
  _pindahKeFase(0);

  return {
    ok: true,
    nama: SISTEM_PEMAKAMAN.namaAlmarhum,
    fase: SISTEM_PEMAKAMAN.fase,
    labelFase: SISTEM_PEMAKAMAN.labelFase,
    jumlahPelayat: _pmk.pelayatNPC.length
  };
}

// Dipanggil dari sistem/medis.js ketika warga sipil NPC berstatus 'tewas' tiba di RS
function terimaJenazahDariMedis(targetData, opsi = {}) {
  if (!ATURAN_PEMAKAMAN.autoAktif || !targetData) return false;
  if (SISTEM_PEMAKAMAN.aktif) return false;
  const res = picuSkenarioPemakaman({
    nama: targetData.nama || 'Warga Kota',
    alasan: opsi.alasan || 'Korban tewas dirujuk ke Ruang Jenazah RS',
    targetData
  });
  return Boolean(res && res.ok);
}

// Tombol UI: lompat instan ke fase prosesi berikutnya
function lompatFasePemakaman() {
  if (!SISTEM_PEMAKAMAN.aktif) return { ok: false, alasan: 'Tidak ada prosesi pemakaman aktif.' };
  const berikut = SISTEM_PEMAKAMAN.indeksFase + 1;
  _pindahKeFase(berikut);
  return {
    ok: true,
    selesai: !SISTEM_PEMAKAMAN.aktif,
    fase: SISTEM_PEMAKAMAN.fase,
    labelFase: SISTEM_PEMAKAMAN.labelFase
  };
}

function perbaruiSistemPemakaman(dt, waktu = 0) {
  const step = Math.min(Math.max(dt || 0, 0), 0.12);

  // Animasikan petugas Pemakaman standby bila tidak ada prosesi aktif
  if (!SISTEM_PEMAKAMAN.aktif) {
    if (_pmk.mobilPulang && _pmk.mobilJenazah) {
      _aturPintuMobilJenazah(0, step);
      _aturSirineMobilJenazah(false, waktu);
      const tiba = _gerakMobilPmk(
        _pmk.mobilJenazah, _pmk.posParkirRS.x, _pmk.posParkirRS.z,
        ATURAN_PEMAKAMAN.kecepatanAntarRS, step, _pmk.posParkirRS.rot
      );
      if (tiba) _pmk.mobilPulang = false;
    }
    if (_pmk.supirJenazah) {
      _pmk.supirJenazah.visible = !_pmk.mobilPulang;
      if (_pmk.supirJenazah.visible) {
        _gerakAktorDuniaPmk(_pmk.supirJenazah, _pmk.posParkirRS.x - 2.1, _pmk.posParkirRS.z + 0.5, 0, 'diam', 'netral', step, waktu);
      }
    }
    _pmk.penggali.forEach((ak, i) => {
      _gerakStafMakam(ak, _pmk.oxMakam + 12.2 + i * 1.8, _pmk.ozMakam + 8.6, Math.PI, 'diam', step, waktu + i);
    });
    if (_pmk.pengukir) {
      _gerakStafMakam(_pmk.pengukir, _pmk.oxMakam + 11.2, _pmk.ozMakam + 12.4, Math.PI * 0.5, 'ukir_nisan', step, waktu);
    }
    return;
  }

  // Kibarkan semua bendera kuning di Rumah Duka
  if (typeof animasikanKibarBendera === 'function') {
    for (const bd of _pmk.benderaDuka) if (bd && bd.visible) animasikanKibarBendera(bd, waktu, 0.9);
  }

  const def = URUTAN_FASE_PEMAKAMAN[SISTEM_PEMAKAMAN.indeksFase];
  if (!def) return;
  const dur = Math.max(1.2, def.durasi * _pmk.pakaiSkalaCepat);
  SISTEM_PEMAKAMAN.timerFase += step;
  const f = def.id;
  const rs = ATURAN_PEMAKAMAN.lokasiRS;
  const rd = ATURAN_PEMAKAMAN.lokasiRumahDuka;
  const msk = ATURAN_PEMAKAMAN.lokasiMasjid;
  const pl = _pmk.plotAktif || ATURAN_PEMAKAMAN.plotMakamBaru[0];

  if (f === 'evakuasi_kamar_jenazah') {
    _aturPintuMobilJenazah(0, step);
    _aturSirineMobilJenazah(false, waktu);
    if (_pmk.supirJenazah) _gerakAktorDuniaPmk(_pmk.supirJenazah, rs.xParkir - 2.1, rs.zParkir + 0.5, 0, 'diam', 'murung', step, waktu);
    if (SISTEM_PEMAKAMAN.timerFase >= dur) _pindahKeFase(SISTEM_PEMAKAMAN.indeksFase + 1);
  } else if (f === 'keluarga_jemput_rs') {
    // Keluarga mendekati meja jenazah di Ruang Jenazah RS: 1 menangis, 1 menenangkan!
    if (_pmk.keluarga[0]) _gerakAktorDuniaPmk(_pmk.keluarga[0], rs.xRuang - 1.25, rs.zRuang + 0.2, Math.PI * 0.5, 'menangis_duka', 'menangis', step, waktu);
    if (_pmk.keluarga[1]) _gerakAktorDuniaPmk(_pmk.keluarga[1], rs.xRuang - 1.25, rs.zRuang + 1.05, Math.PI, 'menenangkan_duka', 'murung', step, waktu);
    if (_pmk.keluarga[2]) _gerakAktorDuniaPmk(_pmk.keluarga[2], rs.xRuang + 1.25, rs.zRuang + 0.3, -Math.PI * 0.5, 'menangis_duka', 'sedih', step, waktu);
    _aturPintuMobilJenazah(SISTEM_PEMAKAMAN.timerFase > dur * 0.55 ? 1 : 0, step);
    if (SISTEM_PEMAKAMAN.timerFase > dur * 0.72 && _pmk.kafanObj) _pmk.kafanObj.visible = false; // sudah dimuat
    if (SISTEM_PEMAKAMAN.timerFase >= dur) _pindahKeFase(SISTEM_PEMAKAMAN.indeksFase + 1);
  } else if (f === 'antar_ke_rumah_duka') {
    _aturPintuMobilJenazah(0, step);
    _aturSirineMobilJenazah(true, waktu);
    if (_pmk.supirJenazah) _pmk.supirJenazah.visible = false;
    _pmk.keluarga.forEach(ak => { ak.visible = false; });
    const tiba = _gerakMobilPmk(_pmk.mobilJenazah, rd.x, rd.zMobil, ATURAN_PEMAKAMAN.kecepatanAntarRS, step, -Math.PI * 0.5);
    if (tiba || SISTEM_PEMAKAMAN.timerFase >= dur * 1.45) {
      if (_pmk.mobilJenazah && _pmk.mobilJenazah.position) {
        _pmk.mobilJenazah.position.set(rd.x, 0.14, rd.zMobil);
      }
      _pindahKeFase(SISTEM_PEMAKAMAN.indeksFase + 1);
    }
  } else if (f === 'pasang_bendera_kuning_dan_melayat') {
    _aturPintuMobilJenazah(0.8, step);
    _aturSirineMobilJenazah(false, waktu);
    if (_pmk.kafanObj) {
      _pmk.kafanObj.visible = true;
      _pmk.kafanObj.position.set(rd.xTenda, 0.25, rd.zTenda);
    }
    if (_pmk.keluarga[0]) _gerakAktorDuniaPmk(_pmk.keluarga[0], rd.xTenda - 1.2, rd.zTenda + 0.3, Math.PI * 0.5, 'menangis_duka', 'menangis', step, waktu);
    if (_pmk.keluarga[1]) _gerakAktorDuniaPmk(_pmk.keluarga[1], rd.xTenda - 1.2, rd.zTenda + 1.15, Math.PI, 'menenangkan_duka', 'murung', step, waktu);
    if (_pmk.keluarga[2]) _gerakAktorDuniaPmk(_pmk.keluarga[2], rd.xTenda + 1.3, rd.zTenda + 0.4, -Math.PI * 0.5, 'pegang_payung_hitam', 'sedih', step, waktu);
    if (_pmk.pakRT) _gerakAktorDuniaPmk(_pmk.pakRT, rd.xTenda - 3.6, rd.zTenda + 2.6, 0.3, 'terima_tamu', 'murung', step, waktu);
    _pmk.pelayatNPC.forEach((p, i) => {
      const tx = rd.xTenda + ((i % 5) - 2) * 1.65;
      const tz = rd.zTenda + 2.7 + Math.floor(i / 5) * 1.45;
      const anim = p.payung ? 'pegang_payung_hitam' : 'diam';
      _gerakAktorDuniaPmk(p.aktor, tx, tz, Math.PI, anim, 'murung', step, waktu + i * 0.3);
    });
    if (SISTEM_PEMAKAMAN.timerFase >= dur) _pindahKeFase(SISTEM_PEMAKAMAN.indeksFase + 1);
  } else if (f === 'mandikan_jenazah') {
    _aturPintuMobilJenazah(0, step);
    const posP = [
      { x: rd.xTenda - 0.85, z: rd.zTenda - 0.35, rot: Math.PI * 0.5 },
      { x: rd.xTenda + 0.85, z: rd.zTenda - 0.15, rot: -Math.PI * 0.5 },
      { x: rd.xTenda - 0.85, z: rd.zTenda + 0.55, rot: Math.PI * 0.5 }
    ];
    _pmk.pengurus.forEach((ak, i) => {
      const pp = posP[i % posP.length];
      _gerakAktorDuniaPmk(ak, pp.x, pp.z, pp.rot, 'mandikan_jenazah', 'netral', step, waktu + i * 0.6);
    });
    if (_pmk.vfxMandi) _pmk.vfxMandi.perbarui(step, waktu, 'air_mandi', rd.xTenda, 0.85, rd.zTenda, true);
    if (_pmk.keluarga[0]) _gerakAktorDuniaPmk(_pmk.keluarga[0], rd.xTenda - 3.1, rd.zTenda + 1.8, Math.PI * 0.3, 'menangis_duka', 'menangis', step, waktu);
    if (_pmk.keluarga[1]) _gerakAktorDuniaPmk(_pmk.keluarga[1], rd.xTenda - 3.9, rd.zTenda + 1.8, Math.PI * 0.5, 'menenangkan_duka', 'murung', step, waktu);
    _pmk.pelayatNPC.forEach((p, i) => {
      const tx = rd.xTenda + ((i % 5) - 2) * 1.65;
      const tz = rd.zTenda + 3.2 + Math.floor(i / 5) * 1.4;
      _gerakAktorDuniaPmk(p.aktor, tx, tz, Math.PI, p.payung ? 'pegang_payung_hitam' : 'diam', 'murung', step, waktu + i * 0.3);
    });
    if (SISTEM_PEMAKAMAN.timerFase >= dur) _pindahKeFase(SISTEM_PEMAKAMAN.indeksFase + 1);
  } else if (f === 'kafani_jenazah') {
    const posP = [
      { x: rd.xTenda - 0.85, z: rd.zTenda - 0.35, rot: Math.PI * 0.5 },
      { x: rd.xTenda + 0.85, z: rd.zTenda - 0.15, rot: -Math.PI * 0.5 },
      { x: rd.xTenda + 0.85, z: rd.zTenda + 0.55, rot: -Math.PI * 0.5 }
    ];
    _pmk.pengurus.forEach((ak, i) => {
      const pp = posP[i % posP.length];
      _gerakAktorDuniaPmk(ak, pp.x, pp.z, pp.rot, 'kafani_jenazah', 'netral', step, waktu + i * 0.5);
    });
    if (_pmk.keluarga[0]) _gerakAktorDuniaPmk(_pmk.keluarga[0], rd.xTenda - 3.1, rd.zTenda + 1.8, Math.PI * 0.3, 'menangis_duka', 'menangis', step, waktu);
    if (_pmk.keluarga[1]) _gerakAktorDuniaPmk(_pmk.keluarga[1], rd.xTenda - 3.9, rd.zTenda + 1.8, Math.PI * 0.5, 'menenangkan_duka', 'murung', step, waktu);
    if (SISTEM_PEMAKAMAN.timerFase >= dur) _pindahKeFase(SISTEM_PEMAKAMAN.indeksFase + 1);
  } else if (f === 'antar_dan_sholat_masjid') {
    // Sholat jenazah berjamaah menghadap kiblat (-Z, rotY = Math.PI) di dalam Masjid!
    if (_pmk.imamMasjid) {
      _gerakAktorDuniaPmk(_pmk.imamMasjid, msk.x, msk.zKeranda + 1.45, Math.PI, 'sholat_jenazah', 'netral', step, waktu, 8.0, 0.18);
    }
    const jamaahShaf = [..._pmk.pengurus, ..._pmk.keluarga, _pmk.pakRT, ..._pmk.pelayatNPC.map(p => p.aktor)].filter(Boolean);
    jamaahShaf.forEach((ak, i) => {
      const baris = Math.floor(i / 6);
      const kol = (i % 6) - 2.5;
      const sx = msk.x + kol * 1.45;
      const sz = msk.zKeranda + 3.0 + baris * 1.6;
      if (Math.hypot(ak.position.x - sx, ak.position.z - sz) > 12) {
        ak.position.set(sx, 0.18, sz);
      }
      _gerakAktorDuniaPmk(ak, sx, sz, Math.PI, 'sholat_jenazah', 'netral', step, waktu, 6.0, 0.18);
    });
    if (SISTEM_PEMAKAMAN.timerFase >= dur) _pindahKeFase(SISTEM_PEMAKAMAN.indeksFase + 1);
  } else if (f === 'kembali_rumah_duka_tunggu_warga' || f === 'pak_rt_tugaskan_gali_kubur') {
    // Di Rumah Duka: warga & keluarga berkumpul, Pak RT memberi arahan & menugaskan gali kubur!
    if (_pmk.pakRT) {
      if (Math.hypot(_pmk.pakRT.position.x - rd.xTenda, _pmk.pakRT.position.z - rd.zTenda) > 14) {
        _pmk.pakRT.position.set(rd.xTenda - 2.2, 0.14, rd.zTenda + 1.6);
      }
      _gerakAktorDuniaPmk(_pmk.pakRT, rd.xTenda - 2.2, rd.zTenda + 1.6, 0.2, f === 'pak_rt_tugaskan_gali_kubur' ? 'menelepon' : 'lapor_radio_ht', 'murung', step, waktu);
    }
    _pmk.keluarga.forEach((ak, i) => {
      const tx = rd.xTenda + (i === 2 ? 1.5 : -1.5);
      const tz = rd.zTenda + (i === 1 ? 1.1 : 0.2);
      if (Math.hypot(ak.position.x - tx, ak.position.z - tz) > 14) ak.position.set(tx, 0.14, tz);
      const anim = i === 0 ? 'menangis_duka' : (i === 1 ? 'menenangkan_duka' : 'pegang_payung_hitam');
      _gerakAktorDuniaPmk(ak, tx, tz, i === 1 ? Math.PI : (i === 0 ? Math.PI * 0.5 : -Math.PI * 0.5), anim, i === 0 ? 'menangis' : 'murung', step, waktu);
    });
    _pmk.pelayatNPC.forEach((p, i) => {
      const tx = rd.xTenda + ((i % 5) - 2) * 1.65;
      const tz = rd.zTenda + 2.9 + Math.floor(i / 5) * 1.4;
      if (Math.hypot(p.aktor.position.x - tx, p.aktor.position.z - tz) > 16) p.aktor.position.set(tx, 0.14, tz);
      _gerakAktorDuniaPmk(p.aktor, tx, tz, Math.PI, p.payung ? 'pegang_payung_hitam' : 'diam', 'murung', step, waktu + i * 0.25);
    });
    // PARALEL di Pemakaman: 2 Tukang Gali Kubur menggali liang lahat + Tukang Ukir Nisan memahat nama almarhum!
    const lajuGali = f === 'pak_rt_tugaskan_gali_kubur' ? (0.72 / Math.max(1, dur)) : (0.28 / Math.max(1, dur));
    SISTEM_PEMAKAMAN.progresGali = Math.min(1, SISTEM_PEMAKAMAN.progresGali + lajuGali * step);
    SISTEM_PEMAKAMAN.progresUkir = Math.min(1, SISTEM_PEMAKAMAN.progresUkir + lajuGali * step);
    if (_pmk.lubangObj && _pmk.lubangObj.userData.kuburan) {
      _pmk.lubangObj.userData.kuburan.aturGali(SISTEM_PEMAKAMAN.progresGali);
    }
    _pmk.penggali.forEach((ak, i) => {
      _gerakStafMakam(ak, pl.x + (i === 0 ? -0.95 : 0.95), pl.z + (i === 0 ? -0.45 : 0.45), i === 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 'gali_kubur', step, waktu + i * 0.8);
    });
    if (_pmk.pengukir) {
      _gerakStafMakam(_pmk.pengukir, _pmk.oxMakam + 11.2, _pmk.ozMakam + 12.4, Math.PI * 0.5, 'ukir_nisan', step, waktu);
    }
    if (_pmk.vfxGali) _pmk.vfxGali.perbarui(step, waktu, 'tanah_gali', pl.x, 0.16, pl.z, true);
    if (_pmk.vfxUkir) _pmk.vfxUkir.perbarui(step, waktu, 'serbuk_nisan', _pmk.oxMakam + 11.6, 0.2, _pmk.ozMakam + 12.4, true);

    if (SISTEM_PEMAKAMAN.timerFase >= dur) _pindahKeFase(SISTEM_PEMAKAMAN.indeksFase + 1);
  } else if (f === 'muat_keranda_ke_mobil_jenazah') {
    _aturPintuMobilJenazah(SISTEM_PEMAKAMAN.timerFase < dur * 0.78 ? 1 : 0, step);
    _aturSirineMobilJenazah(true, waktu);
    const u = Math.min(1, SISTEM_PEMAKAMAN.timerFase / (dur * 0.72));
    if (_pmk.kerandaObj && _pmk.mobilJenazah) {
      _pmk.kerandaObj.visible = u < 0.95;
      _pmk.kerandaObj.position.set(
        rd.xTenda + (_pmk.mobilJenazah.position.x - rd.xTenda) * u,
        0.55 + u * 0.35,
        rd.zTenda + (_pmk.mobilJenazah.position.z - rd.zTenda) * u
      );
    }
    _pmk.pengurus.forEach((ak, i) => {
      ak.userData._sisiKeranda = i % 2 === 0 ? 1 : -1;
      _gerakAktorDuniaPmk(ak, rd.xTenda + (i % 2 === 0 ? -0.9 : 0.9), rd.zTenda + u * (rd.zMobil - rd.zTenda), 0, 'gotong_keranda', 'murung', step, waktu);
    });
    if (SISTEM_PEMAKAMAN.timerFase >= dur) _pindahKeFase(SISTEM_PEMAKAMAN.indeksFase + 1);
  } else if (f === 'iring_iringan_ke_pemakaman') {
    _aturPintuMobilJenazah(0, step);
    _aturSirineMobilJenazah(true, waktu);
    const poly = _pmk.ruteKonvoi;
    const kec = Math.max(ATURAN_PEMAKAMAN.kecepatanKonvoi, (poly.total / Math.max(2, dur)));
    _pmk.progresKonvoi = Math.min(poly.total, _pmk.progresKonvoi + kec * step);
    const yFn = typeof tinggiPermukaanPeta === 'function' ? tinggiPermukaanPeta : (() => 0.14);

    // Mobil jenazah utama
    const posMJ = _samplePolyline(poly, _pmk.progresKonvoi);
    if (_pmk.mobilJenazah && _pmk.mobilJenazah.position) {
      _pmk.mobilJenazah.position.set(posMJ.x, Math.max(0.14, yFn(posMJ.x, posMJ.z) ?? 0.14), posMJ.z);
      if (_pmk.mobilJenazah.rotation) _pmk.mobilJenazah.rotation.y = posMJ.rot;
      const ud = _pmk.mobilJenazah.userData && _pmk.mobilJenazah.userData.jenazah;
      if (ud && Array.isArray(ud.roda)) ud.roda.forEach(r => { if (r && r.rotation) r.rotation.x += kec * step * 2.1; });
    }

    // Motor pengawal depan (berboncengan mengibar bendera kuning!) & rombongan mobil/motor belakang
    for (let i = 0; i < _pmk.konvoi.length; i++) {
      const kv = _pmk.konvoi[i];
      const sp = _samplePolyline(poly, _pmk.progresKonvoi + kv.offset);
      const nx = Math.cos(sp.rot) * kv.sisi;
      const nz = -Math.sin(sp.rot) * kv.sisi;
      const kx = sp.x + nx, kz = sp.z + nz;
      const ky = Math.max(0.14, yFn(kx, kz) ?? 0.14);
      if (kv.kendaraan && kv.kendaraan.position) {
        kv.kendaraan.position.set(kx, ky, kz);
        if (kv.kendaraan.rotation) kv.kendaraan.rotation.y = sp.rot;
      }
      if (kv.pengemudi) {
        kv.pengemudi.visible = true;
        kv.pengemudi.position.set(kx, ky + (kv.jenis === 'motor' ? 0.52 : 0.30), kz);
        if (kv.pengemudi.rotation) kv.pengemudi.rotation.y = sp.rot;
        if (typeof animasikan === 'function') animasikan(kv.pengemudi, kv.jenis === 'motor' ? 'duduk_motor' : 'duduk', waktu, step);
      }
      if (kv.pembonceng) {
        kv.pembonceng.visible = true;
        const bx = kx - Math.sin(sp.rot) * 0.48;
        const bz = kz - Math.cos(sp.rot) * 0.48;
        kv.pembonceng.position.set(bx, ky + 0.56, bz);
        if (kv.pembonceng.rotation) kv.pembonceng.rotation.y = sp.rot;
        kv.pembonceng.userData._gerakAktif = 'kibar_bendera_kuning';
        if (typeof animasikan === 'function') animasikan(kv.pembonceng, 'kibar_bendera_kuning', waktu + i * 0.8, step);
        if (kv.benderaTangan && typeof animasikanKibarBendera === 'function') {
          animasikanKibarBendera(kv.benderaTangan, waktu + i * 0.5, 1.45);
        }
      }
    }

    if (_pmk.progresKonvoi >= poly.total - 0.5) {
      _pindahKeFase(SISTEM_PEMAKAMAN.indeksFase + 1);
    }
  } else if (f === 'gotong_keranda_4_orang') {
    _aturPintuMobilJenazah(1, step);
    _aturSirineMobilJenazah(false, waktu);
    const gb = ATURAN_PEMAKAMAN.lokasiPemakaman;
    const u = Math.min(1, SISTEM_PEMAKAMAN.timerFase / dur);
    const kx = (gb.xGerbang - 3.2) + (pl.x - (gb.xGerbang - 3.2)) * u;
    const kz = gb.zGerbang + (pl.z + 1.8 - gb.zGerbang) * u;
    const rotJalan = Math.atan2(pl.x - (gb.xGerbang - 3.2), (pl.z + 1.8) - gb.zGerbang);

    if (_pmk.kerandaObj) {
      _pmk.kerandaObj.visible = true;
      _pmk.kerandaObj.position.set(kx, 0.96 + Math.abs(Math.sin(waktu * 3.8)) * 0.03, kz);
      if (_pmk.kerandaObj.rotation) _pmk.kerandaObj.rotation.y = rotJalan;
    }

    // 4 orang penggotong tepat di 4 gagang keranda (3 Pengurus Jenazah + 1 Kerabat/Pelayat!)
    const penggotong = [
      _pmk.pengurus[0], _pmk.pengurus[1], _pmk.pengurus[2],
      _pmk.keluarga[2] || (_pmk.pelayatNPC[0] && _pmk.pelayatNPC[0].aktor)
    ].filter(Boolean);
    const offset4 = [
      { lx: -0.62, lz: 1.08, sisi: 1 },
      { lx: 0.62, lz: 1.08, sisi: -1 },
      { lx: -0.62, lz: -1.08, sisi: 1 },
      { lx: 0.62, lz: -1.08, sisi: -1 }
    ];
    const sR = Math.sin(rotJalan), cR = Math.cos(rotJalan);
    penggotong.forEach((ak, i) => {
      const o = offset4[i % 4];
      ak.visible = true;
      ak.position.set(kx + o.lx * cR + o.lz * sR, 0.14, kz - o.lx * sR + o.lz * cR);
      if (ak.rotation) ak.rotation.y = rotJalan;
      ak.userData._sisiKeranda = o.sisi;
      ak.userData._gerakAktif = 'gotong_keranda';
      if (typeof animasikan === 'function') animasikan(ak, 'gotong_keranda', waktu, step);
    });

    if (_pmk.keluarga[0]) _gerakAktorDuniaPmk(_pmk.keluarga[0], pl.x - 1.9, pl.z - 0.5, Math.PI * 0.5, 'menangis_duka', 'menangis', step, waktu);
    if (_pmk.keluarga[1]) _gerakAktorDuniaPmk(_pmk.keluarga[1], pl.x - 1.9, pl.z + 0.35, Math.PI, 'menenangkan_duka', 'murung', step, waktu);
    _pmk.pelayatNPC.forEach((p, i) => {
      if (penggotong.includes(p.aktor)) return;
      const rot = Math.atan2(pl.x - p.aktor.position.x, pl.z - p.aktor.position.z);
      _gerakAktorDuniaPmk(p.aktor, p.aktor.position.x, p.aktor.position.z, rot, p.payung ? 'pegang_payung_hitam' : 'diam', 'murung', step, waktu + i * 0.2);
    });
    if (SISTEM_PEMAKAMAN.timerFase >= dur) _pindahKeFase(SISTEM_PEMAKAMAN.indeksFase + 1);
  } else if (f === 'prosesi_penguburan_dan_tabur_bunga') {
    _aturPintuMobilJenazah(0, step);
    const u = Math.min(1, SISTEM_PEMAKAMAN.timerFase / dur);

    if (u < 0.22) {
      // 13a. Turunkan jenazah berkafan ke lubang kuburan
      SISTEM_PEMAKAMAN.subTahapKubur = 'menurunkan_jenazah';
      const su = u / 0.22;
      if (_pmk.kafanObj) {
        _pmk.kafanObj.visible = true;
        _pmk.kafanObj.position.set(pl.x, 0.42 - su * 0.36, pl.z);
      }
      _pmk.pengurus.forEach((ak, i) => {
        _gerakAktorDuniaPmk(ak, pl.x + (i === 1 ? 1.15 : -1.15), pl.z + (i === 2 ? 0.65 : -0.45), i === 1 ? -Math.PI * 0.5 : Math.PI * 0.5, 'kafani_jenazah', 'murung', step, waktu);
      });
    } else if (u < 0.44) {
      // 13b. Pasang 6 bilah papan kayu penutup liang lahat!
      SISTEM_PEMAKAMAN.subTahapKubur = 'tutup_papan_kayu';
      const su = (u - 0.22) / 0.22;
      const jml = Math.max(1, Math.min(6, Math.ceil(su * 6)));
      SISTEM_PEMAKAMAN.jumlahPapanTerpasang = jml;
      if (_pmk.papanObj && _pmk.papanObj.userData.papan) {
        _pmk.papanObj.visible = true;
        _pmk.papanObj.userData.papan.aturJumlahTerpasang(jml);
      }
      if (jml >= 6 && _pmk.kafanObj) _pmk.kafanObj.visible = false;
      _pmk.penggali.forEach((ak, i) => {
        _gerakStafMakam(ak, pl.x + (i === 0 ? -1.05 : 1.05), pl.z, i === 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 'kafani_jenazah', step, waktu);
      });
    } else if (u < 0.72) {
      // 13c. Timbun kembali tanah kuburan hingga terbentuk gundukan rapi!
      SISTEM_PEMAKAMAN.subTahapKubur = 'timbun_tanah';
      const su = (u - 0.44) / 0.28;
      SISTEM_PEMAKAMAN.progresTimbun = su;
      if (_pmk.kafanObj) _pmk.kafanObj.visible = false;
      if (_pmk.papanObj) _pmk.papanObj.visible = su < 0.35;
      if (_pmk.lubangObj && _pmk.lubangObj.userData.kuburan) _pmk.lubangObj.userData.kuburan.aturTimbun(su);
      _pmk.penggali.forEach((ak, i) => {
        _gerakStafMakam(ak, pl.x + (i === 0 ? -1.15 : 1.15), pl.z + (i === 0 ? -0.35 : 0.35), i === 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 'gali_kubur', step, waktu + i * 0.7);
      });
      if (_pmk.vfxGali) _pmk.vfxGali.perbarui(step, waktu, 'tanah_gali', pl.x, 0.25, pl.z, true);
    } else {
      // 13d. Pasang batu/kayu nisan berukir nama almarhum & TABUR BUNGA!
      SISTEM_PEMAKAMAN.subTahapKubur = 'nisan_dan_tabur_bunga';
      if (_pmk.vfxGali) _pmk.vfxGali.sembunyikan();
      const su = (u - 0.72) / 0.28;
      SISTEM_PEMAKAMAN.progresTimbun = 1;
      SISTEM_PEMAKAMAN.progresTabur = su;
      if (_pmk.lubangObj && _pmk.lubangObj.userData.kuburan) _pmk.lubangObj.userData.kuburan.aturTimbun(1);
      if (_pmk.nisanObj) _pmk.nisanObj.visible = true;
      if (_pmk.taburanObj) {
        _pmk.taburanObj.visible = true;
        if (_pmk.taburanObj.userData.taburan) _pmk.taburanObj.userData.taburan.aturRasio(su);
      }
      if (_pmk.pengukir) {
        _gerakStafMakam(_pmk.pengukir, pl.x + 1.2, pl.z - 1.2, -Math.PI * 0.25, 'ziarah_doa', step, waktu);
      }
      if (_pmk.keluarga[0]) _gerakAktorDuniaPmk(_pmk.keluarga[0], pl.x - 1.15, pl.z - 0.2, Math.PI * 0.5, 'tabur_bunga', 'menangis', step, waktu);
      if (_pmk.keluarga[1]) _gerakAktorDuniaPmk(_pmk.keluarga[1], pl.x - 1.85, pl.z + 0.15, Math.PI * 0.4, 'menenangkan_duka', 'murung', step, waktu);
      if (_pmk.keluarga[2]) _gerakAktorDuniaPmk(_pmk.keluarga[2], pl.x + 1.15, pl.z + 0.2, -Math.PI * 0.5, 'tabur_bunga', 'sedih', step, waktu + 0.5);
      if (_pmk.vfxBunga) _pmk.vfxBunga.perbarui(step, waktu, 'tabur_bunga', pl.x, 0.42, pl.z, true);
    }

    if (u < 0.72) {
      if (_pmk.keluarga[0]) _gerakAktorDuniaPmk(_pmk.keluarga[0], pl.x - 1.9, pl.z - 0.5, Math.PI * 0.5, 'menangis_duka', 'menangis', step, waktu);
      if (_pmk.keluarga[1]) _gerakAktorDuniaPmk(_pmk.keluarga[1], pl.x - 1.9, pl.z + 0.35, Math.PI, 'menenangkan_duka', 'murung', step, waktu);
    }
    if (_pmk.imamMasjid) _gerakAktorDuniaPmk(_pmk.imamMasjid, pl.x - 0.8, pl.z - 2.3, 0, 'ziarah_doa', 'murung', step, waktu);
    if (_pmk.pakRT) _gerakAktorDuniaPmk(_pmk.pakRT, pl.x + 0.8, pl.z - 2.3, 0, 'ziarah_doa', 'murung', step, waktu);
    _pmk.pelayatNPC.forEach((p, i) => {
      const rot = Math.atan2(pl.x - p.aktor.position.x, pl.z - p.aktor.position.z);
      const anim = (u >= 0.72 && i < 2) ? 'tabur_bunga' : (p.payung ? 'pegang_payung_hitam' : 'ziarah_doa');
      _gerakAktorDuniaPmk(p.aktor, p.aktor.position.x, p.aktor.position.z, rot, anim, 'murung', step, waktu + i * 0.2);
    });
    if (SISTEM_PEMAKAMAN.timerFase >= dur) _pindahKeFase(SISTEM_PEMAKAMAN.indeksFase + 1);
  } else if (f === 'bubar_ganti_baju_dan_normal') {
    // Pulangkan mobil jenazah ke RS
    _gerakMobilPmk(_pmk.mobilJenazah, _pmk.posParkirRS.x, _pmk.posParkirRS.z, ATURAN_PEMAKAMAN.kecepatanAntarRS, step, _pmk.posParkirRS.rot);
    // Pada paruh kedua, NPC selesai berganti dari baju serba hitam -> baju biasa!
    if (SISTEM_PEMAKAMAN.timerFase >= dur * 0.48 && typeof pulihkanSemuaOutfitDuka === 'function') {
      pulihkanSemuaOutfitDuka();
    }
    _pmk.pelayatNPC.forEach((p, i) => {
      _gerakAktorDuniaPmk(p.aktor, p.aktor.position.x, p.aktor.position.z, 0, 'diam', 'netral', step, waktu + i * 0.2);
    });
    if (SISTEM_PEMAKAMAN.timerFase >= dur) _pindahKeFase(SISTEM_PEMAKAMAN.indeksFase + 1);
  }
}

function ambilTargetKameraPemakaman() {
  if (!SISTEM_PEMAKAMAN.aktif) {
    return { x: ATURAN_PEMAKAMAN.lokasiRS.xRuang, y: 2.5, z: ATURAN_PEMAKAMAN.lokasiRS.zRuang + 10, label: 'Ruang Jenazah RS' };
  }
  const f = SISTEM_PEMAKAMAN.fase;
  if (f === 'evakuasi_kamar_jenazah' || f === 'keluarga_jemput_rs') {
    return { x: ATURAN_PEMAKAMAN.lokasiRS.xRuang, y: 2.5, z: ATURAN_PEMAKAMAN.lokasiRS.zRuang, label: SISTEM_PEMAKAMAN.labelFase };
  }
  if ((f === 'antar_ke_rumah_duka' || f === 'iring_iringan_ke_pemakaman') && _pmk.mobilJenazah && _pmk.mobilJenazah.position) {
    return { x: _pmk.mobilJenazah.position.x, y: 2.8, z: _pmk.mobilJenazah.position.z, label: SISTEM_PEMAKAMAN.labelFase };
  }
  if (f === 'antar_dan_sholat_masjid') {
    return { x: ATURAN_PEMAKAMAN.lokasiMasjid.x, y: 2.6, z: ATURAN_PEMAKAMAN.lokasiMasjid.z, label: SISTEM_PEMAKAMAN.labelFase };
  }
  if (f === 'pak_rt_tugaskan_gali_kubur' || f === 'gotong_keranda_4_orang' || f === 'prosesi_penguburan_dan_tabur_bunga') {
    const pl = _pmk.plotAktif || ATURAN_PEMAKAMAN.plotMakamBaru[0];
    return { x: pl.x, y: 2.4, z: pl.z, label: SISTEM_PEMAKAMAN.labelFase };
  }
  return { x: ATURAN_PEMAKAMAN.lokasiRumahDuka.x, y: 2.6, z: ATURAN_PEMAKAMAN.lokasiRumahDuka.z, label: SISTEM_PEMAKAMAN.labelFase };
}

function ambilRingkasanPemakaman() {
  return {
    aktif: SISTEM_PEMAKAMAN.aktif,
    autoAktif: ATURAN_PEMAKAMAN.autoAktif,
    fase: SISTEM_PEMAKAMAN.fase,
    indeksFase: SISTEM_PEMAKAMAN.indeksFase,
    totalFase: URUTAN_FASE_PEMAKAMAN.length,
    labelFase: SISTEM_PEMAKAMAN.labelFase,
    subTahapKubur: SISTEM_PEMAKAMAN.subTahapKubur,
    namaAlmarhum: SISTEM_PEMAKAMAN.namaAlmarhum,
    progresGali: Math.round(SISTEM_PEMAKAMAN.progresGali * 100),
    progresTimbun: Math.round(SISTEM_PEMAKAMAN.progresTimbun * 100),
    jumlahPapan: SISTEM_PEMAKAMAN.jumlahPapanTerpasang,
    progresTabur: Math.round(SISTEM_PEMAKAMAN.progresTabur * 100),
    pelayatHitam: typeof jumlahAktorBeroutfitDuka === 'function' ? jumlahAktorBeroutfitDuka() : 0,
    totalPemakaman: SISTEM_PEMAKAMAN.totalPemakaman,
    daftarMakam: SISTEM_PEMAKAMAN.daftarMakamSelesai.slice(-6),
    riwayatFase: SISTEM_PEMAKAMAN.riwayatFase.slice()
  };
}

