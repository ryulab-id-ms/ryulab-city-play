// ============================================================================
// SISTEM PERTARUNGAN KOMBO ('X') & STATUS LUKA / PINGSAN / TEWAS (sistem/pertarungan.js)
// Mengatur kombinasi pukul kanan -> pukul kiri -> tendang untuk target berdiri,
// serta injak & tendang bawah bila target sudah terjatuh, lengkap dengan progresi
// wajah memar ('wajah_memar'), jatuh, pingsan ('pingsan'), hingga tewas ('tewas').
// ============================================================================

const ATURAN_PERTARUNGAN = {
  komboBerdiri: ['pukul_kanan', 'pukul_kiri', 'tendang'],
  komboJatuh: ['injak', 'tendang_bawah'],
  durasiAksi: {
    pukul_kanan: 0.34,
    pukul_kiri: 0.34,
    tendang: 0.44,
    injak: 0.40,
    tendang_bawah: 0.40
  },
  damageAksi: {
    pukul_kanan: 18,
    pukul_kiri: 20,
    tendang: 28,
    injak: 22,
    tendang_bawah: 20
  },
  jedaResetKombo: 1.15,
  jarakSerang: 2.75,
  jedaBangkitJatuh: 1.65,
  durasiBangkit: 0.85,
  jedaPanggilMedis: 1.85,
  kecepatanPulang: 6.5
};

const DAFTAR_TARGET_PERTARUNGAN = [];

const _aksiPemain = {
  aktif: false,
  aksi: 'pukul_kanan',
  progres: 0,
  durasi: 0.34,
  sudahKena: false,
  indeksBerdiri: 0,
  indeksJatuh: 0,
  waktuTerakhir: -10,
  targetId: null
};

function _ambilPosisiDuniaAktor(obj) {
  if (!obj || !obj.position) return { x: 0, y: 0, z: 0, rotY: 0 };
  let x = Number.isFinite(obj.position.x) ? obj.position.x : 0;
  let y = Number.isFinite(obj.position.y) ? obj.position.y : 0;
  let z = Number.isFinite(obj.position.z) ? obj.position.z : 0;
  let rotY = Number.isFinite(obj.rotation && obj.rotation.y) ? obj.rotation.y : 0;
  let cur = obj.parent;
  let pengaman = 0;
  while (cur && typeof cur !== 'function' && pengaman++ < 12) {
    const px = Number.isFinite(cur.position && cur.position.x) ? cur.position.x : 0;
    const py = Number.isFinite(cur.position && cur.position.y) ? cur.position.y : 0;
    const pz = Number.isFinite(cur.position && cur.position.z) ? cur.position.z : 0;
    const pry = Number.isFinite(cur.rotation && cur.rotation.y) ? cur.rotation.y : 0;
    const c = Math.cos(pry), s = Math.sin(pry);
    const nx = x * c + z * s + px;
    const nz = -x * s + z * c + pz;
    x = nx; y += py; z = nz; rotY += pry;
    cur = cur.parent;
  }
  return { x, y, z, rotY };
}

function _aturPosisiDuniaAktor(obj, wx, wy, wz, wRotY = null) {
  if (!obj || !obj.position) return;
  let ox = 0, oy = 0, oz = 0, ory = 0;
  let cur = obj.parent;
  let pengaman = 0;
  while (cur && typeof cur !== 'function' && pengaman++ < 12) {
    ox += Number.isFinite(cur.position && cur.position.x) ? cur.position.x : 0;
    oy += Number.isFinite(cur.position && cur.position.y) ? cur.position.y : 0;
    oz += Number.isFinite(cur.position && cur.position.z) ? cur.position.z : 0;
    ory += Number.isFinite(cur.rotation && cur.rotation.y) ? cur.rotation.y : 0;
    cur = cur.parent;
  }
  obj.position.set(wx - ox, wy - oy, wz - oz);
  if (wRotY !== null && obj.rotation) obj.rotation.y = wRotY - ory;
}

function bersihkanPertarungan() {
  DAFTAR_TARGET_PERTARUNGAN.length = 0;
  _aksiPemain.aktif = false;
  _aksiPemain.progres = 0;
  _aksiPemain.sudahKena = false;
  _aksiPemain.indeksBerdiri = 0;
  _aksiPemain.indeksJatuh = 0;
  _aksiPemain.waktuTerakhir = -10;
  _aksiPemain.targetId = null;
}

function daftarkanTargetPertarungan(karakter, opsi = {}) {
  if (!karakter) return null;
  const sudah = DAFTAR_TARGET_PERTARUNGAN.find(t => t.karakter === karakter);
  if (sudah) return sudah;
  const posDunia = _ambilPosisiDuniaAktor(karakter);
  const adalahPenjahat = !!(karakter.userData && karakter.userData.peranPenjahat);
  const spawnDiAreaKantorPolisi = adalahPenjahat && posDunia.x >= 134 && posDunia.x <= 156 && posDunia.z <= -176;
  const asalDuniaAman = spawnDiAreaKantorPolisi
    ? { x: 150.0, y: 0.1, z: -85.0, rotY: 0 }
    : posDunia;
  const entri = {
    id: opsi.id || `target_${DAFTAR_TARGET_PERTARUNGAN.length + 1}`,
    nama: opsi.nama || (karakter.userData && karakter.userData.nama) || 'Warga',
    karakter,
    asalLokal: {
      x: karakter.position ? karakter.position.x : 0,
      y: karakter.position ? karakter.position.y : 0,
      z: karakter.position ? karakter.position.z : 0,
      rotY: (karakter.rotation && karakter.rotation.y) || 0
    },
    asalDunia: asalDuniaAman,
    posisiDunia: { ...posDunia },
    hentiDiDepanRS: spawnDiAreaKantorPolisi,
    hp: 100,
    hpMaks: 100,
    hitCount: 0,
    hitJatuhCount: 0,
    status: 'sehat', // 'sehat' | 'terjatuh' | 'bangkit_berdiri' | 'pingsan' | 'tewas' | 'ditangani_medis' | 'sembuh_pulang'
    memar: false,
    terluka: false,
    timerFlinch: 0,
    timerBangkit: 0,
    timerMedisTunggu: 0,
    sudahPanggilMedis: false,
    vx: 0,
    vz: 0,
    jalurPulang: [],
    indeksPulang: 0,
    kebalSementara: 0
  };
  DAFTAR_TARGET_PERTARUNGAN.push(entri);
  return entri;
}

function sinkronDaftarTargetAktor(daftarAktor = []) {
  if (!Array.isArray(daftarAktor)) return;
  for (let i = 0; i < daftarAktor.length; i++) {
    const a = daftarAktor[i];
    if (!a || (a.userData && a.userData.peranMedis)) continue;
    daftarkanTargetPertarungan(a);
  }
}

function cariTargetSerangTerdekat(posisiPemain, opsi = {}) {
  if (!posisiPemain) return null;
  const jarakMaks = opsi.jarak || (ATURAN_PERTARUNGAN.jarakSerang + 0.45);
  let terbaik = null, jMin = Infinity;
  for (let i = 0; i < DAFTAR_TARGET_PERTARUNGAN.length; i++) {
    const t = DAFTAR_TARGET_PERTARUNGAN[i];
    if (!t.karakter || t.status === 'ditangani_medis') continue;
    if (t.karakter.visible === false) continue;
    const pd = _ambilPosisiDuniaAktor(t.karakter);
    t.posisiDunia = pd;
    const d = Math.hypot(pd.x - (posisiPemain.x || 0), pd.z - (posisiPemain.z || 0));
    if (d <= jarakMaks && Math.abs(pd.y - (posisiPemain.y || 0)) <= 2.6 && d < jMin) {
      jMin = d;
      terbaik = { target: t, jarak: d, pos: pd };
    }
  }
  return terbaik;
}

function apakahSedangMenyerang() {
  return _aksiPemain.aktif;
}

function ambilStatusAksiPemain() {
  return { ..._aksiPemain };
}

function apakahAktorDalamPertarungan(karakter) {
  const t = DAFTAR_TARGET_PERTARUNGAN.find(x => x.karakter === karakter);
  if (!t) return false;
  return t.status !== 'sehat' || t.timerFlinch > 0 || t.memar || t.terluka;
}

function apakahAktorTakBerdayaPertarungan(karakter) {
  if (!karakter) return false;
  const t = DAFTAR_TARGET_PERTARUNGAN.find(x => x.karakter === karakter);
  if (!t) return false;
  return t.status !== 'sehat' || t.timerFlinch > 0;
}

function picuSeranganX(pemain, opsi = {}) {
  if (!pemain || !pemain.position || _aksiPemain.aktif) return null;
  const waktu = opsi.waktu !== undefined ? opsi.waktu : (Date.now() * 0.001);
  if (typeof sinkronDaftarTargetAktor === 'function' && opsi.aktor) {
    sinkronDaftarTargetAktor(opsi.aktor);
  }

  const dekat = cariTargetSerangTerdekat(pemain.position, { jarak: ATURAN_PERTARUNGAN.jarakSerang + 0.35 });
  const target = dekat ? dekat.target : null;
  const targetJatuh = !!(target && (target.status === 'terjatuh' || target.status === 'bangkit_berdiri' || target.status === 'pingsan' || target.status === 'tewas'));

  if (waktu - _aksiPemain.waktuTerakhir > ATURAN_PERTARUNGAN.jedaResetKombo) {
    _aksiPemain.indeksBerdiri = 0;
    _aksiPemain.indeksJatuh = 0;
  }

  let namaAksi;
  if (targetJatuh) {
    const seq = ATURAN_PERTARUNGAN.komboJatuh;
    namaAksi = seq[_aksiPemain.indeksJatuh % seq.length];
    _aksiPemain.indeksJatuh = (_aksiPemain.indeksJatuh + 1) % seq.length;
  } else {
    const seq = ATURAN_PERTARUNGAN.komboBerdiri;
    namaAksi = seq[_aksiPemain.indeksBerdiri % seq.length];
    _aksiPemain.indeksBerdiri = (_aksiPemain.indeksBerdiri + 1) % seq.length;
  }

  if (target && dekat) {
    target.timerMedisTunggu = 0;
    const dx = dekat.pos.x - pemain.position.x;
    const dz = dekat.pos.z - pemain.position.z;
    if (Math.hypot(dx, dz) > 0.05 && pemain.rotation) {
      pemain.rotation.y = Math.atan2(dx, dz);
    }
  }

  _aksiPemain.aktif = true;
  _aksiPemain.aksi = namaAksi;
  _aksiPemain.progres = 0;
  _aksiPemain.durasi = ATURAN_PERTARUNGAN.durasiAksi[namaAksi] || 0.34;
  _aksiPemain.sudahKena = false;
  _aksiPemain.waktuTerakhir = waktu;
  _aksiPemain.targetId = target ? target.id : null;

  return { aksi: namaAksi, target, targetJatuh };
}

function _terapkanBenturanTarget(pemain, target, namaAksi) {
  const dmg = ATURAN_PERTARUNGAN.damageAksi[namaAksi] || 18;
  const adalahSeranganJatuh = namaAksi === 'injak' || namaAksi === 'tendang_bawah';
  const sudahJatuhAtauTakSadar = target.status === 'terjatuh' || target.status === 'bangkit_berdiri' || target.status === 'pingsan' || target.status === 'tewas';
  target.hp = (!sudahJatuhAtauTakSadar && !adalahSeranganJatuh)
    ? Math.max(45, target.hp - dmg)
    : Math.max(0, target.hp - dmg);
  if (target.status === 'sembuh_pulang') {
    target.status = 'sehat';
    target.jalurPulang = [];
    target.indeksPulang = 0;
    target.timerPulang = 0;
  }
  target.hitCount += 1;
  target.memar = true;
  target.timerFlinch = 0.36;
  target.timerMedisTunggu = 0;

  const pd = _ambilPosisiDuniaAktor(target.karakter);
  const dx = pd.x - pemain.position.x;
  const dz = pd.z - pemain.position.z;
  const dist = Math.hypot(dx, dz) || 1;
  const nx = dx / dist, nz = dz / dist;

  if (target.karakter.rotation) {
    target.karakter.rotation.y = Math.atan2(-nx, -nz);
  }

  if (sudahJatuhAtauTakSadar || adalahSeranganJatuh) {
    target.hitJatuhCount += 1;
    target.terluka = true;
    target.timerBangkit = 0;
    target.vx = nx * (namaAksi === 'tendang_bawah' ? 2.6 : 0.8);
    target.vz = nz * (namaAksi === 'tendang_bawah' ? 2.6 : 0.8);
    if (target.hp <= 0 || target.hitJatuhCount >= 3 || (target.status === 'pingsan' && target.hitJatuhCount >= 2)) {
      target.status = 'tewas';
      target.hp = 0;
    } else if (target.hp <= 40 || target.hitJatuhCount >= 1) {
      target.status = 'pingsan';
    }
  } else {
    target.vx = nx * (namaAksi === 'tendang' ? 4.4 : 1.9);
    target.vz = nz * (namaAksi === 'tendang' ? 4.4 : 1.9);
    if (namaAksi === 'tendang' || target.hitCount >= 3 || target.hp <= 60) {
      target.status = 'terjatuh';
      target.timerBangkit = 0;
    }
  }

  return {
    x: pd.x,
    y: pd.y + (target.status === 'sehat' ? 1.15 : 0.35),
    z: pd.z,
    kekuatan: namaAksi === 'tendang' || namaAksi === 'injak' ? 7 : 4,
    jumlahDebu: 5
  };
}

function ambilEkspresiTarget(target) {
  if (!target) return 'netral';
  if (target.status === 'tewas') return 'tewas';
  if (target.status === 'pingsan') return 'pingsan';
  if (target.status === 'sembuh_pulang') return 'senang';
  if (target.status === 'ditangani_medis') return target.terluka ? 'wajah_terluka' : 'meringis';
  if (target.status === 'terjatuh') return target.terluka ? 'wajah_terluka' : 'wajah_memar';
  if (target.memar) return 'wajah_memar';
  return 'netral';
}

function terapkanSeranganNPC(penyerang, targetKarakter, namaAksi = 'pukul_kanan', opsi = {}) {
  if (!penyerang || !targetKarakter) return null;
  if (typeof sinkronDaftarTargetAktor === 'function') {
    sinkronDaftarTargetAktor([targetKarakter]);
  }
  const target = DAFTAR_TARGET_PERTARUNGAN.find(t => t.karakter === targetKarakter);
  if (!target || target.status === 'ditangani_medis' || target.status === 'sembuh_pulang') return null;
  const hs = _terapkanBenturanTarget(penyerang, target, namaAksi);
  if (opsi.paksaTewas && target.status !== 'tewas') {
    target.status = 'tewas';
    target.hp = 0;
  } else if (opsi.paksaPingsan && target.status !== 'pingsan' && target.status !== 'tewas') {
    target.status = 'pingsan';
    target.hp = Math.min(target.hp, 25);
  }
  return { target, benturan: hs, status: target.status };
}

function perbaruiPertarungan(dt = 0.016, opsi = {}) {
  const langkah = Math.max(0.001, Math.min(0.1, dt || 0.016));
  const pemain = opsi.pemain || null;
  const waktu = opsi.waktu || 0;
  let benturan = null;
  let guncangan = 0;

  if (typeof sinkronDaftarTargetAktor === 'function' && opsi.aktor) {
    sinkronDaftarTargetAktor(opsi.aktor);
  }

  // 1. Perbarui animasi kombo serangan pemain ('X') & deteksi kena pukul
  if (_aksiPemain.aktif) {
    _aksiPemain.progres = Math.min(1, _aksiPemain.progres + langkah / _aksiPemain.durasi);
    if (!_aksiPemain.sudahKena && _aksiPemain.progres >= 0.42 && pemain) {
      _aksiPemain.sudahKena = true;
      const dekat = cariTargetSerangTerdekat(pemain.position, { jarak: ATURAN_PERTARUNGAN.jarakSerang + 0.45 });
      if (dekat) {
        benturan = _terapkanBenturanTarget(pemain, dekat.target, _aksiPemain.aksi);
        guncangan = _aksiPemain.aksi === 'tendang' || _aksiPemain.aksi === 'injak' ? 0.32 : 0.18;
      }
    }
    if (_aksiPemain.progres >= 1) {
      _aksiPemain.aktif = false;
      _aksiPemain.progres = 0;
    }
  }

  // 2. Perbarui semua NPC target (dorongan jatuh, animasi terkapar/memar, panggil medis, & jalan pulang)
  for (let i = 0; i < DAFTAR_TARGET_PERTARUNGAN.length; i++) {
    const t = DAFTAR_TARGET_PERTARUNGAN[i];
    const kar = t.karakter;
    if (!kar || !kar.position) continue;

    if (t.timerFlinch > 0) t.timerFlinch = Math.max(0, t.timerFlinch - langkah);

    // Gerak dorongan akibat pukulan/tendangan
    if (Math.hypot(t.vx, t.vz) > 0.08 && t.status !== 'ditangani_medis') {
      const pd = _ambilPosisiDuniaAktor(kar);
      let nx = pd.x + t.vx * langkah;
      let nz = pd.z + t.vz * langkah;
      let yDasar = pd.y;
      if (typeof gerakDenganKolisi3D === 'function' && opsi.kolisi3D !== false) {
        const sk = (kar.scale && kar.scale.y) || 0.72;
        const r3 = gerakDenganKolisi3D({
          x: pd.x, y: pd.y, z: pd.z, nx, nz, skala: sk,
          pijakanDasar: opsi.pijakanDasar,
          konteks: { abaikanAktor: kar, rotY: pd.rotY }
        });
        nx = r3.x; nz = r3.z; yDasar = r3.lantaiY;
      }
      _aturPosisiDuniaAktor(kar, nx, yDasar, nz);
      const redam = Math.max(0, 1 - 7.5 * langkah);
      t.vx *= redam;
      t.vz *= redam;
    } else {
      t.vx = 0; t.vz = 0;
    }

    t.posisiDunia = _ambilPosisiDuniaAktor(kar);

    // Terapkan animasi & ekspresi wajah sesuai kondisi korban
    // Jangan timpa pose berkendara pengendara motor/skuter Traffic AI jika status kendaraannya sedang 'berkendara'
    const entriTrKar = kar.userData && kar.userData.entriTrafficMotor;
    if (entriTrKar && entriTrKar.status === 'berkendara') {
      if (t.status === 'terjatuh' || t.status === 'pingsan' || t.status === 'tewas') {
        if (typeof tanganiTabrakPemotor === 'function') {
          tanganiTabrakPemotor(null, entriTrKar, 10.0);
        } else {
          t.status = 'sehat';
        }
      }
      continue;
    }
    if (t.status === 'terjatuh') {
      if (typeof animasikan === 'function') animasikan(kar, 'terkapar_pingsan', waktu, langkah);
      // Korban jatuh namun belum pingsan/tewas -> otomatis bangkit kembali berdiri normal (bukan panggil medis)
      if (Math.hypot(t.vx, t.vz) <= 0.15) {
        t.timerBangkit += langkah;
        if (t.timerBangkit >= ATURAN_PERTARUNGAN.jedaBangkitJatuh) {
          t.status = 'bangkit_berdiri';
          t.timerBangkit = 0;
        }
      }
    } else if (t.status === 'bangkit_berdiri') {
      t.timerBangkit += langkah;
      const progBangkit = Math.min(1, t.timerBangkit / ATURAN_PERTARUNGAN.durasiBangkit);
      if (typeof animasikan === 'function') animasikan(kar, 'bangkit_jatuh', progBangkit, langkah);
      if (progBangkit >= 1) {
        t.status = 'sehat';
        t.timerBangkit = 0;
        t.hitCount = 0;
        t.hitJatuhCount = 0;
        t.hp = t.hpMaks;
        if (typeof animasikan === 'function') animasikan(kar, 'diam', waktu, langkah);
      }
    } else if (t.status === 'pingsan' || t.status === 'tewas') {
      const animJatuh = t.status === 'tewas' ? 'terkapar_tewas' : 'terkapar_pingsan';
      if (typeof animasikan === 'function') animasikan(kar, animJatuh, waktu, langkah);

      if (!t.sudahPanggilMedis) {
        t.timerMedisTunggu += langkah;
        if (t.timerMedisTunggu >= ATURAN_PERTARUNGAN.jedaPanggilMedis && typeof panggilTimMedis === 'function') {
          if (panggilTimMedis(t)) {
            t.sudahPanggilMedis = true;
          }
        }
      }
    } else if (t.status === 'sembuh_pulang') {
      const pd = t.posisiDunia;
      const diDalamRS = pd.z < -92.8 && pd.x >= 134.0 && pd.x <= 166.0;
      t.timerPulang = (t.timerPulang || 0) + langkah;
      if (diDalamRS && (!t.jalurPulang || !t.jalurPulang.length || t.indeksPulang >= t.jalurPulang.length)) {
        t.jalurPulang = [
          { x: 144.6, z: -100.4 },
          { x: 150.0, z: -98.5 },
          { x: 150.0, z: -94.2 },
          { x: 150.0, z: -90.5 },
          { x: 150.0, z: -76.5 }
        ];
        t.indeksPulang = pd.x < 144.8 ? 0 : (pd.z < -97.5 ? 2 : 3);
      }
      const tujuan = (t.jalurPulang && t.indeksPulang < t.jalurPulang.length)
        ? t.jalurPulang[t.indeksPulang]
        : t.asalDunia;
      const dx = tujuan.x - pd.x;
      const dz = tujuan.z - pd.z;
      const jarak = Math.hypot(dx, dz);
      if (jarak <= 0.42 || (!diDalamRS && t.timerPulang >= 36 && pd.z >= -88.0)) {
        if (t.jalurPulang && t.indeksPulang + 1 < t.jalurPulang.length && (diDalamRS || t.timerPulang < 36)) {
          t.indeksPulang += 1;
        } else if (!diDalamRS) {
          // Tiba kembali di tempat tugas / posisi awal -> kembali beraktifitas normal!
          if (jarak <= 0.45 && !t.hentiDiDepanRS) {
            kar.position.set(t.asalLokal.x, t.asalLokal.y, t.asalLokal.z);
            if (kar.rotation) kar.rotation.y = t.asalLokal.rotY || 0;
          }
          t.hentiDiDepanRS = false;
          t.status = 'sehat';
          t.hp = t.hpMaks;
          t.hitCount = 0;
          t.hitJatuhCount = 0;
          t.memar = false;
          t.terluka = false;
          t.timerBangkit = 0;
          t.timerPulang = 0;
          t.sudahPanggilMedis = false;
          t.timerMedisTunggu = 0;
          t.jalurPulang = [];
          t.indeksPulang = 0;
          if (typeof animasikan === 'function' && !(kar.userData && kar.userData.peranPenjahat)) {
            animasikan(kar, 'diam', waktu, langkah);
          }
        }
      } else if (typeof navigasiLangkahAI === 'function') {
        const hslPul = navigasiLangkahAI(kar, tujuan, langkah, {
          kecepatan: ATURAN_PERTARUNGAN.kecepatanPulang,
          pijakanDasar: opsi.pijakanDasar,
          aktor: diDalamRS ? [] : opsi.aktor,
          pemain: diDalamRS ? null : opsi.pemain,
          kolisi3D: opsi.kolisi3D,
          radiusSampai: 0.35
        });
        if (hslPul.sampai && !(diDalamRS && hslPul.dilewatiKarenaMacet)) {
          if (t.jalurPulang && t.indeksPulang + 1 < t.jalurPulang.length) {
            t.indeksPulang += 1;
            if (typeof animasikan === 'function') animasikan(kar, 'jalan', waktu * 1.15, langkah);
          } else if (!diDalamRS) {
            t.hentiDiDepanRS = false;
            t.status = 'sehat';
            t.hp = t.hpMaks;
            t.hitCount = 0;
            t.hitJatuhCount = 0;
            t.memar = false;
            t.terluka = false;
            t.timerBangkit = 0;
            t.timerPulang = 0;
            t.sudahPanggilMedis = false;
            t.timerMedisTunggu = 0;
            t.jalurPulang = [];
            t.indeksPulang = 0;
            if (typeof animasikan === 'function' && !(kar.userData && kar.userData.peranPenjahat)) {
              animasikan(kar, 'diam', waktu, langkah);
            }
          }
        } else if (diDalamRS && hslPul.dilewatiKarenaMacet) {
          // Jangan tersangkut meja resepsionis / blankar di dalam RS: geser langsung melewati titik pintu keluar
          const nStep = Math.min(jarak, Math.max(0.25, ATURAN_PERTARUNGAN.kecepatanPulang * langkah));
          const nxRS = pd.x + (jarak > 0.01 ? (dx / jarak) * nStep : 0);
          const nzRS = pd.z + (jarak > 0.01 ? (dz / jarak) * nStep : 0);
          const nyRS = typeof opsi.pijakanDasar === 'function' ? (opsi.pijakanDasar(nxRS, nzRS) ?? 0.1) : 0.1;
          kar.position.set(nxRS, nyRS, nzRS);
          if (kar.rotation) kar.rotation.y = Math.atan2(dx, dz);
          if (typeof animasikan === 'function') animasikan(kar, 'jalan', waktu * 1.15, langkah);
        } else if (hslPul.menungguPintu) {
          if (typeof animasikan === 'function') animasikan(kar, 'diam', waktu, langkah);
        } else {
          if (typeof animasikan === 'function') animasikan(kar, 'jalan', waktu * 1.15, langkah);
        }
      } else {
        const maju = Math.min(jarak, ATURAN_PERTARUNGAN.kecepatanPulang * langkah);
        let nx = pd.x + (dx / jarak) * maju;
        let nz = pd.z + (dz / jarak) * maju;
        const hadap = Math.atan2(dx, dz);
        let ny = typeof opsi.pijakanDasar === 'function' ? (opsi.pijakanDasar(nx, nz) ?? pd.y) : pd.y;
        if (typeof gerakDenganKolisi3D === 'function' && opsi.kolisi3D !== false) {
          const sk = (kar.scale && kar.scale.y) || 0.72;
          const r3 = gerakDenganKolisi3D({
            x: pd.x, y: pd.y, z: pd.z, nx, nz, skala: sk,
            pijakanDasar: opsi.pijakanDasar,
            konteks: { abaikanAktor: kar, rotY: hadap, sendi: kar.userData && kar.userData.sendi }
          });
          nx = r3.x; nz = r3.z; ny = r3.lantaiY;
        }
        _aturPosisiDuniaAktor(kar, nx, ny, nz, hadap);
        if (typeof animasikan === 'function') animasikan(kar, 'jalan', waktu * 1.15, langkah);
      }
    } else if (t.status === 'sehat') {
      if (t.timerFlinch > 0 && typeof animasikan === 'function') {
        animasikan(kar, 'kena_pukul', 1 - t.timerFlinch / 0.36, langkah);
      } else if (t.memar && typeof animasikan === 'function' &&
        !(typeof apakahAktorSedangBerjalanAI === 'function' && apakahAktorSedangBerjalanAI(kar)) &&
        !(kar.userData && kar.userData._sedangMelawanParkir)) {
        animasikan(kar, 'diam', waktu, langkah);
      }
    }

    // Sinkronkan ekspresi wajah pada rig wajah NPC jika bukan 'sehat' murni
    if ((t.memar || t.status !== 'sehat') && typeof perbaruiFaceRig === 'function' && kar.userData && kar.userData.wajah) {
      perbaruiFaceRig(kar, { mimik: ambilEkspresiTarget(t), kedipAuto: t.status !== 'tewas' }, waktu);
    }
  }

  return {
    menyerang: _aksiPemain.aktif,
    gerak: _aksiPemain.aktif ? _aksiPemain.aksi : null,
    progres: _aksiPemain.progres,
    benturan,
    guncangan
  };
}
