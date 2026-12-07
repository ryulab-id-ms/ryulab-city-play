// ============================================================================
// SISTEM TUKANG PARKIR INTERAKTIF (sistem/tukang_parkir.js)
// - Menempatkan 4 karakter Tukang Parkir di pelataran parkir utama:
//   Supermarket, Pasar, Barbershop, dan Pusat kota (RYULAB City Tower).
// - Karakter di-spawn langsung di koordinat dunia (`induk`) agar kolisi 3D,
//   navigasi AI, pertarungan, evakuasi medis, & kontak lantai aspal akurat
//   (tidak tembus tanah/aspal dan tidak bersarang pada grup `wrap` lokal).
// - Membawa stikParkir LED menyala + 2 kerucutParkir keselamatan.
// - Berhenti total dari semua aktifitas saat terjatuh / bangkit / pingsan /
//   tewas / flinch / ditangani medis / evakuasi kebakaran / pemakaman.
// - Bisa diserang oleh Penjahat dan aktif melawan balik (`pukul_kanan`,
//   `pukul_kiri`, `tendang`), lalu kembali berjalan ke pos parkir setelah aman.
// ============================================================================

const LOKASI_TUKANG_PARKIR = [
  { id: 'parkir_supermarket', lokasi: 'Supermarket', x: 130.0, z: -17.5, rotDasar: 0 },
  { id: 'parkir_pasar', lokasi: 'Pasar', x: 40.0, z: -13.2, rotDasar: 0 },
  { id: 'parkir_barbershop', lokasi: 'Barbershop', x: 84.0, z: -18.8, rotDasar: 0 },
  { id: 'parkir_pusat_kota', lokasi: 'Pusat kota', x: 60.0, z: -78.5, rotDasar: Math.PI * 0.5 }
];

const DAFTAR_TUKANG_PARKIR = [];
const _setAktorParkir = new Set();

function _setPosParkir(obj, x, y, z) {
  if (!obj || !obj.position) return;
  if (typeof obj.position.set === 'function') obj.position.set(x, y, z);
  obj.position.x = x;
  obj.position.y = y;
  obj.position.z = z;
}

function _sudutParkir(dari, ke) {
  let d = ke - dari;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function _tinggiLantaiParkir(x, z, pijakanDasarFn = null) {
  const yFn = typeof pijakanDasarFn === 'function'
    ? pijakanDasarFn
    : (typeof tinggiPermukaanPeta === 'function' ? tinggiPermukaanPeta : (() => 0.14));
  const yDasar = yFn(x, z);
  let y = Math.max(0.08, Number.isFinite(yDasar) ? yDasar : 0.14);
  if (typeof RINTANGAN_3D !== 'undefined' && Array.isArray(RINTANGAN_3D)) {
    for (let i = 0; i < RINTANGAN_3D.length; i++) {
      const b = RINTANGAN_3D[i];
      if (!b || b.aktif === false || b.kategori !== 'lantai') continue;
      if (!Number.isFinite(b.yMax) || b.yMax > 1.2 || b.yMax <= y) continue;
      const hw = (b.w || 0) * 0.5;
      const hd = (b.d || 0) * 0.5;
      if (Math.abs(x - (b.x || 0)) <= hw && Math.abs(z - (b.z || 0)) <= hd) {
        y = Math.max(y, b.yMax);
      }
    }
  }
  return y;
}

function _posDuniaParkir(obj) {
  if (!obj || !obj.position) return { x: 0, y: 0, z: 0 };
  let x = Number.isFinite(obj.position.x) ? obj.position.x : 0;
  let y = Number.isFinite(obj.position.y) ? obj.position.y : 0;
  let z = Number.isFinite(obj.position.z) ? obj.position.z : 0;
  let cur = obj.parent;
  let guard = 0;
  while (cur && typeof cur !== 'function' && guard++ < 12) {
    const px = Number.isFinite(cur.position && cur.position.x) ? cur.position.x : 0;
    const py = Number.isFinite(cur.position && cur.position.y) ? cur.position.y : 0;
    const pz = Number.isFinite(cur.position && cur.position.z) ? cur.position.z : 0;
    const pry = Number.isFinite(cur.rotation && cur.rotation.y) ? cur.rotation.y : 0;
    const c = Math.cos(pry), s = Math.sin(pry);
    const nx = x * c + z * s + px;
    const nz = -x * s + z * c + pz;
    x = nx; y += py; z = nz;
    cur = cur.parent;
  }
  return { x, y, z };
}

function _cariStatusTempurParkir(aktor) {
  if (!aktor || typeof DAFTAR_TARGET_PERTARUNGAN === 'undefined' || !Array.isArray(DAFTAR_TARGET_PERTARUNGAN)) {
    return null;
  }
  for (let i = 0; i < DAFTAR_TARGET_PERTARUNGAN.length; i++) {
    const t = DAFTAR_TARGET_PERTARUNGAN[i];
    if (t && t.karakter === aktor) return t;
  }
  return null;
}

function _cariAncamanPenjahatUntukParkir(tp, posAktor) {
  if (typeof DAFTAR_UNIT_POLISI_AI === 'undefined' || !Array.isArray(DAFTAR_UNIT_POLISI_AI)) return null;
  const radiusBantu = (typeof ATURAN_SKENARIO !== 'undefined' && ATURAN_SKENARIO.keamanan && ATURAN_SKENARIO.keamanan.jarakBantuNPCMaks) || 16.0;
  for (let i = 0; i < DAFTAR_UNIT_POLISI_AI.length; i++) {
    const u = DAFTAR_UNIT_POLISI_AI[i];
    if (!u || !u.penjahat || !u.penjahat.position || u.faseJah !== 'serang') continue;
    const stJah = _cariStatusTempurParkir(u.penjahat);
    if (stJah && (stJah.status === 'pingsan' || stJah.status === 'tewas' || stJah.status === 'ditangani_medis' || stJah.status === 'sembuh_pulang')) {
      continue;
    }
    const posJah = _posDuniaParkir(u.penjahat);
    const dAktor = Math.hypot(posJah.x - posAktor.x, posJah.z - posAktor.z);
    const dPos = Math.hypot(posJah.x - tp.x, posJah.z - tp.z);
    const adalahKorban = u.targetKorban === tp.aktor;
    if (adalahKorban || dAktor <= radiusBantu || dPos <= radiusBantu) {
      return { unit: u, penjahat: u.penjahat, posJah, stJah, jarak: dAktor, adalahKorban };
    }
  }
  return null;
}

function bersihkanTukangParkir() {
  for (const tp of DAFTAR_TUKANG_PARKIR) {
    if (tp.aktor && tp.aktor.parent && typeof tp.aktor.parent.remove === 'function') {
      tp.aktor.parent.remove(tp.aktor);
    }
    if (tp.grup && tp.grup.parent && typeof tp.grup.parent.remove === 'function') {
      tp.grup.parent.remove(tp.grup);
    }
  }
  DAFTAR_TUKANG_PARKIR.length = 0;
  _setAktorParkir.clear();
}

function inisialisasiTukangParkir(THREE, induk, daftarAktorFn) {
  bersihkanTukangParkir();
  if (!THREE || !induk || typeof buatKarakter !== 'function' || typeof DAFTAR_TOKOH === 'undefined') {
    return DAFTAR_TUKANG_PARKIR;
  }
  const dt = DAFTAR_TOKOH.find(tk => tk.nama === 'Tukang Parkir');
  if (!dt) return DAFTAR_TUKANG_PARKIR;

  const sk = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta(dt.tinggi || 1.0) : 0.72;

  for (let i = 0; i < LOKASI_TUKANG_PARKIR.length; i++) {
    const cfg = LOKASI_TUKANG_PARKIR[i];
    const y = _tinggiLantaiParkir(cfg.x, cfg.z);

    // Grup properti kerucut keselamatan di posisi pos parkir
    const wrap = new THREE.Group();
    _setPosParkir(wrap, cfg.x, y, cfg.z);
    induk.add(wrap);

    // Spawn karakter LANGSUNG di `induk` pada koordinat dunia agar kolisi 3D, navigasi AI,
    // pertarungan, dan evakuasi medis tidak pernah salah offset lokal (0, 0, 0).
    const kRes = buatKarakter(THREE, { ...dt, lambai: false });
    const aktor = kRes.grup || kRes;
    aktor.scale.setScalar(sk);
    _setPosParkir(aktor, cfg.x, y, cfg.z);
    if (aktor.rotation) {
      if (typeof aktor.rotation.set === 'function') aktor.rotation.set(0, cfg.rotDasar, 0);
      aktor.rotation.x = 0;
      aktor.rotation.y = cfg.rotDasar;
      aktor.rotation.z = 0;
    }
    aktor.userData = aktor.userData || {};
    aktor.userData.nama = `${dt.nama} (${cfg.lokasi})`;
    aktor.userData.namaTokoh = dt.nama;
    aktor.userData.lokasiParkir = cfg.lokasi;
    aktor.userData.peranTukangParkir = true;
    aktor.userData._abaParkir = 'maju';
    aktor.userData._sedangMelawanParkir = false;
    induk.add(aktor);

    if (typeof pasangAlatTanganAktor === 'function') {
      pasangAlatTanganAktor(aktor, THREE);
    }
    if (typeof buatProperti === 'function' && typeof DAFTAR_PROPERTI !== 'undefined' && DAFTAR_PROPERTI.kerucutParkir) {
      buatProperti('kerucutParkir', THREE, wrap, { x: -1.35, y: 0, z: 0.45 });
      buatProperti('kerucutParkir', THREE, wrap, { x: 1.35, y: 0, z: 0.45 });
    }

    if (typeof daftarAktorFn === 'function') daftarAktorFn(aktor);
    if (typeof daftarkanTargetPertarungan === 'function') {
      daftarkanTargetPertarungan(aktor, { id: cfg.id, nama: aktor.userData.nama });
    }
    _setAktorParkir.add(aktor);

    DAFTAR_TUKANG_PARKIR.push({
      id: cfg.id,
      lokasi: cfg.lokasi,
      x: cfg.x,
      y,
      z: cfg.z,
      rotDasar: cfg.rotDasar,
      grup: wrap,
      aktor,
      aba: 'maju',
      kendaraanTarget: null,
      jarakTarget: Infinity,
      sedangMelawan: false,
      timerSerangBalik: 0,
      idxSerangBalik: 0,
      navState: { jalurDetour: [], timerStuck: 0 }
    });
  }
  return DAFTAR_TUKANG_PARKIR;
}

function apakahAktorTukangParkir(aktor) {
  return Boolean(aktor && _setAktorParkir.has(aktor));
}

function _gerakParkirKe(tp, tx, tz, kec, step, opsi, abaikanEkstra = null) {
  const ak = tp.aktor;
  if (!ak || !ak.position) return true;
  const pijakanFn = (px, pz) => _tinggiLantaiParkir(px, pz, opsi.pijakanDasar);
  const pos = _posDuniaParkir(ak);
  const dx = tx - pos.x;
  const dz = tz - pos.z;
  const dist = Math.hypot(dx, dz);
  if (dist <= 0.32) return true;

  if (typeof navigasiLangkahAI === 'function') {
    const daftarAk = Array.isArray(opsi.aktor)
      ? opsi.aktor
      : (typeof AKTOR_BANGUNAN !== 'undefined' && Array.isArray(AKTOR_BANGUNAN) ? AKTOR_BANGUNAN : []);
    const saringAk = abaikanEkstra ? daftarAk.filter(a => a !== abaikanEkstra) : daftarAk;
    const h = navigasiLangkahAI(ak, { x: tx, z: tz }, step, {
      kecepatan: kec,
      kecepatanBerenang: 3.8,
      bisaBerenang: false,
      pijakanDasar: pijakanFn,
      aktor: saringAk,
      pemain: opsi.pemain || null,
      kolisi3D: opsi.kolisi3D,
      stateNav: tp.navState,
      radiusSampai: 0.35
    });
    const yLantai = pijakanFn(ak.position.x, ak.position.z);
    if (ak.position.y < yLantai) ak.position.y = yLantai;
    return Boolean(h && h.sampai);
  }

  const maju = Math.min(dist, kec * step);
  let nx = pos.x + (dx / dist) * maju;
  let nz = pos.z + (dz / dist) * maju;
  let ny = pijakanFn(nx, nz);
  if (typeof gerakDenganKolisi3D === 'function' && opsi.kolisi3D !== false) {
    const sk = (ak.scale && ak.scale.y) || 0.72;
    const r3 = gerakDenganKolisi3D({
      x: pos.x, y: pos.y, z: pos.z, nx, nz, skala: sk,
      pijakanDasar: pijakanFn,
      konteks: { abaikanAktor: ak, rotY: Math.atan2(dx, dz) }
    });
    nx = r3.x; nz = r3.z; ny = Math.max(ny, r3.lantaiY);
  }
  _setPosParkir(ak, nx, ny, nz);
  if (ak.rotation) {
    ak.rotation.y += _sudutParkir(ak.rotation.y, Math.atan2(dx, dz)) * Math.min(1, step * 10);
  }
  return Math.hypot(tx - nx, tz - nz) <= 0.35;
}

function perbaruiTukangParkir(dt, waktu = 0, opsi = {}) {
  const step = Math.min(Math.max(dt || 0, 0), 0.12);
  const radiusDeteksi = 14.0;
  const kandidat = [];

  if (typeof DAFTAR_KENDARAAN_TRAFFIC_AI !== 'undefined' && Array.isArray(DAFTAR_KENDARAAN_TRAFFIC_AI)) {
    for (const e of DAFTAR_KENDARAAN_TRAFFIC_AI) {
      if (e && e.kendaraan && e.kendaraan.position) {
        kandidat.push({
          nama: e.nama,
          x: e.kendaraan.position.x,
          z: e.kendaraan.position.z,
          rot: e.kendaraan.rotation ? e.kendaraan.rotation.y : 0,
          kec: Number(e.kecepatanKini) || 0
        });
      }
    }
  }
  if (opsi.kendaraanPemain && opsi.kendaraanPemain.position) {
    kandidat.push({
      nama: 'Kendaraan Pemain',
      x: opsi.kendaraanPemain.position.x,
      z: opsi.kendaraanPemain.position.z,
      rot: opsi.kendaraanPemain.rotation ? opsi.kendaraanPemain.rotation.y : 0,
      kec: Number(opsi.kecepatanPemain) || 0
    });
  }
  if (Array.isArray(opsi.kendaraanEkstra)) {
    for (const ke of opsi.kendaraanEkstra) {
      if (ke && ke.position) {
        kandidat.push({
          nama: ke.userData && ke.userData.nama ? ke.userData.nama : 'Kendaraan',
          x: ke.position.x,
          z: ke.position.z,
          rot: ke.rotation ? ke.rotation.y : 0,
          kec: 4
        });
      }
    }
  }

  const sedangDuka = typeof apakahSedangProsesPemakaman === 'function' && apakahSedangProsesPemakaman();

  for (let i = 0; i < DAFTAR_TUKANG_PARKIR.length; i++) {
    const tp = DAFTAR_TUKANG_PARKIR[i];
    const ak = tp && tp.aktor;
    if (!ak || !ak.position) continue;
    ak.userData = ak.userData || {};

    // 1. GUARD WAJIB: jika sedang terjatuh / bangkit / pingsan / tewas / kena pukul (flinch) /
    //    ditangani medis / sembuh pulang -> HENTIKAN TOTAL aktifitas parkir & serahkan pose
    //    sepenuhnya ke sistem pertarungan/medis agar tubuh terbaring datar (tidak miring/tembus)!
    const stT = _cariStatusTempurParkir(ak);
    if (stT && (stT.status !== 'sehat' || stT.timerFlinch > 0)) {
      tp.sedangMelawan = false;
      tp.timerSerangBalik = 0;
      tp.kendaraanTarget = null;
      tp.jarakTarget = Infinity;
      tp.aba = stT.status !== 'sehat' ? stT.status : 'kena_pukul';
      ak.userData._abaParkir = null;
      ak.userData._sedangMelawanParkir = false;
      if (ak.rotation) {
        ak.rotation.x = 0;
        ak.rotation.z = 0;
      }
      if (stT.status === 'terjatuh' || stT.status === 'pingsan' || stT.status === 'tewas') {
        const yMinLantai = _tinggiLantaiParkir(ak.position.x, ak.position.z, opsi.pijakanDasar);
        if (ak.position.y < yMinLantai) ak.position.y = yMinLantai;
      }
      continue;
    }

    // Lewati bila sedang dievakuasi kebakaran, ditangani medis, atau ikut prosesi pemakaman
    if ((typeof apakahAktorSedangBertugasMedis === 'function' && apakahAktorSedangBertugasMedis(ak)) ||
        (typeof apakahAktorBertugasMedis === 'function' && apakahAktorBertugasMedis(ak)) ||
        (typeof apakahAktorEvakuasiApi === 'function' && apakahAktorEvakuasiApi(ak)) ||
        (typeof apakahAktorPemakaman === 'function' && apakahAktorPemakaman(ak))) {
      tp.sedangMelawan = false;
      ak.userData._sedangMelawanParkir = false;
      continue;
    }

    const posAktor = _posDuniaParkir(ak);

    // 2. BELA DIRI & LAWAN PENJAHAT: jika diserang Penjahat atau Penjahat menyerang warga dekat pos parkir
    const ancaman = _cariAncamanPenjahatUntukParkir(tp, posAktor);
    if (ancaman) {
      tp.sedangMelawan = true;
      ak.userData._sedangMelawanParkir = true;
      ak.userData._abaParkir = null;
      tp.aba = 'melawan';
      tp.kendaraanTarget = 'Penjahat';
      tp.jarakTarget = Number(ancaman.jarak.toFixed(1));

      if (ancaman.jarak > 1.95) {
        _gerakParkirKe(tp, ancaman.posJah.x, ancaman.posJah.z, 6.0, step, opsi, ancaman.penjahat);
        if (typeof animasikan === 'function') {
          animasikan(ak, 'lari', waktu * 1.15 + i * 0.3, step);
        }
      } else {
        const hadapJ = Math.atan2(ancaman.posJah.x - posAktor.x, ancaman.posJah.z - posAktor.z);
        if (ak.rotation) {
          ak.rotation.y += _sudutParkir(ak.rotation.y, hadapJ) * Math.min(1, step * 14);
        }
        const yL = _tinggiLantaiParkir(ak.position.x, ak.position.z, opsi.pijakanDasar);
        if (ak.position.y < yL) ak.position.y = yL;
        tp.timerSerangBalik = (tp.timerSerangBalik || 0) + step;
        const urutan = ['pukul_kanan', 'pukul_kiri', 'tendang'];
        const aksiBela = urutan[(tp.idxSerangBalik || 0) % urutan.length];
        const durasiAyun = 0.46;
        if (typeof animasikan === 'function') {
          animasikan(ak, aksiBela, Math.min(1, tp.timerSerangBalik / durasiAyun), step);
        }
        if (tp.timerSerangBalik >= durasiAyun) {
          tp.timerSerangBalik = 0;
          tp.idxSerangBalik = (tp.idxSerangBalik || 0) + 1;
          if (typeof terapkanSeranganNPC === 'function') {
            const u = ancaman.unit;
            u.jumlahHitWarga = (u.jumlahHitWarga || 0) + 1;
            const stJ = ancaman.stJah;
            const bolehKalahkanJah = !!u.penjahatAkanKalahKaliIni || (stJ && stJ.hp <= 65);
            const siapKO = bolehKalahkanJah && u.jumlahHitWarga >= 4;
            const tewasKO = siapKO && ((u.jumlahBentrok || 0) % 6 === 0);
            if (bolehKalahkanJah || !stJ || stJ.hp > 68) {
              terapkanSeranganNPC(ak, ancaman.penjahat, aksiBela, {
                paksaPingsan: siapKO && !tewasKO,
                paksaTewas: siapKO && tewasKO
              });
            }
          }
        }
      }
      if (typeof perbaruiFaceRig === 'function' && ak.userData.wajah) {
        const mimikLawan = stT && stT.memar ? 'wajah_memar' : 'marah';
        perbaruiFaceRig(ak, { mimik: mimikLawan, kedipAuto: true }, waktu);
      }
      continue;
    }

    if (tp.sedangMelawan) {
      tp.sedangMelawan = false;
      tp.timerSerangBalik = 0;
      ak.userData._sedangMelawanParkir = false;
      if (tp.navState) {
        tp.navState.jalurDetour = [];
        tp.navState.timerStuck = 0;
      }
    }

    // 3. KEMBALI KE POS PARKIR jika sempat bergeser akibat melawan Penjahat atau terdorong
    const jarakDariPos = Math.hypot(posAktor.x - tp.x, posAktor.z - tp.z);
    if (jarakDariPos > 0.35) {
      tp.aba = 'kembali_pos';
      tp.kendaraanTarget = null;
      tp.jarakTarget = Infinity;
      ak.userData._abaParkir = null;
      const sampai = _gerakParkirKe(tp, tp.x, tp.z, 4.2, step, opsi);
      if (sampai) {
        const yPos = _tinggiLantaiParkir(tp.x, tp.z, opsi.pijakanDasar);
        tp.y = yPos;
        tp._yLantaiPosCache = yPos;
        _setPosParkir(ak, tp.x, yPos, tp.z);
      }
      if (typeof animasikan === 'function') {
        animasikan(ak, sampai ? 'diam' : 'jalan', waktu * 1.1 + i * 0.4, step);
      }
      continue;
    }

    // Pastikan kaki menapak rata di atas pelat aspal parkir (cache tinggi lantai agar O(1) per frame)
    if (typeof opsi.pijakanDasar === 'function' || typeof tp._yLantaiPosCache !== 'number') {
      tp._yLantaiPosCache = _tinggiLantaiParkir(tp.x, tp.z, opsi.pijakanDasar);
    }
    const yLantaiPos = tp._yLantaiPosCache;
    tp.y = yLantaiPos;
    if (Math.abs((ak.position.y || 0) - yLantaiPos) > 0.005) {
      ak.position.y = yLantaiPos;
    }
    if (ak.rotation) {
      ak.rotation.x = 0;
      ak.rotation.z = 0;
    }

    // 4. CONSTRAINT DUKA CITA: jeda aba-aba parkir saat prosesi pemakaman berlangsung
    if (sedangDuka) {
      tp.aba = 'duka';
      tp.kendaraanTarget = null;
      tp.jarakTarget = Infinity;
      ak.userData._abaParkir = null;
      if (ak.rotation) {
        ak.rotation.y += _sudutParkir(ak.rotation.y, tp.rotDasar) * Math.min(1, step * 5.0);
      }
      if (typeof animasikan === 'function') {
        animasikan(ak, 'diam', waktu + i * 0.5, step);
      }
      continue;
    }

    // 5. AKTIFITAS NORMAL: arahkan kendaraan (maju / belok / stop)
    let terdekat = null;
    let dMin = radiusDeteksi;

    for (const k of kandidat) {
      const d = Math.hypot(k.x - tp.x, k.z - tp.z);
      if (d < dMin) {
        dMin = d;
        terdekat = k;
      }
    }

    let rotTarget = tp.rotDasar;
    let aba = 'maju';

    if (terdekat) {
      const dx = terdekat.x - tp.x;
      const dz = terdekat.z - tp.z;
      rotTarget = Math.atan2(dx, dz);
      const fwdX = Math.sin(terdekat.rot);
      const fwdZ = Math.cos(terdekat.rot);
      const len = Math.max(0.01, dMin);
      const cross = (fwdX * (-dz / len)) - (fwdZ * (-dx / len));
      if (dMin <= 4.8 || terdekat.kec < 0.7) {
        aba = 'stop';
      } else if (Math.abs(cross) > 0.35) {
        aba = 'belok';
      } else {
        aba = 'maju';
      }
      tp.kendaraanTarget = terdekat.nama;
      tp.jarakTarget = Number(dMin.toFixed(1));
    } else {
      const fase = (waktu * 0.25 + i * 0.7) % 3;
      aba = fase < 1.8 ? 'maju' : (fase < 2.5 ? 'belok' : 'stop');
      rotTarget = tp.rotDasar + Math.sin(waktu * 0.65 + i * 1.4) * 0.32;
      tp.kendaraanTarget = null;
      tp.jarakTarget = Infinity;
    }

    tp.aba = aba;
    ak.userData._abaParkir = aba;
    if (ak.rotation) {
      ak.rotation.y += _sudutParkir(ak.rotation.y, rotTarget) * Math.min(1, step * 6.5);
    }
    if (typeof animasikan === 'function') {
      animasikan(ak, 'atur_parkir', waktu + i * 0.9, step);
    }
  }
}

function ambilRingkasanTukangParkir() {
  return {
    jumlah: DAFTAR_TUKANG_PARKIR.length,
    daftar: DAFTAR_TUKANG_PARKIR.map(tp => {
      const stT = _cariStatusTempurParkir(tp.aktor);
      return {
        lokasi: tp.lokasi,
        aba: tp.aba,
        statusPertarungan: stT ? stT.status : 'sehat',
        sedangMelawan: Boolean(tp.sedangMelawan),
        target: tp.kendaraanTarget,
        jarak: Number.isFinite(tp.jarakTarget) ? tp.jarakTarget : null
      };
    })
  };
}
