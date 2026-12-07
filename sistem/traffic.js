// ============================================================================
// SISTEM LALU LINTAS ADAPTIF, LAMPU LALU LINTAS, & KECELAKAAN (sistem/traffic.js)
// Mengelola:
// 1. AI siklus Lampu Lalu Lintas (merah, oranye, hijau) di persimpangan utama.
// 2. Fleet kendaraan NPC AI (mobil & motor/skuter) 2 jalur kanan/kiri tanpa stuck.
// 3. Hindar tabrakan pejalan kaki antar-NPC yang berbelok mulus (anti-bentur).
// 4. Fisika pantulan tabrakan kendaraan agar realistis terpental & tidak macet.
// 5. Deteksi tabrakan kendaraan ke NPC -> korban terpental/terluka/pingsan/tewas,
//    panggil Tim Medis (medis.js), dan Polisi menuju TKP mencatat lalu pulang.
// ============================================================================

const ATURAN_TRAFFIC = {
  siklus: {
    hijauBT: 7.5,
    oranyeBT: 2.2,
    jedaMerah1: 1.0,
    hijauUS: 6.5,
    oranyeUS: 2.2,
    jedaMerah2: 1.0
  },
  jarakDeteksiLampu: 17.5,
  jarakGarisHenti: 6.2,
  jarakSensorDepan: 13.5,
  lebarSensorDepan: 3.1,
  jarakSensorPejalanKaki: 7.0,
  kecepatanMobilMin: 8.5,
  kecepatanMobilMax: 13.5,
  kecepatanMotorMin: 9.5,
  kecepatanMotorMax: 15.0,
  cooldownTabrakDetik: 1.6
};

const STATUS_SIMPANG_LALU_LINTAS = {};
const DAFTAR_KENDARAAN_TRAFFIC_AI = [];
const DAFTAR_LAPORAN_LAKA_POLISI = [];
const _daftarAktorDiKendaraan = new Set();
if (typeof globalThis !== 'undefined') {
  globalThis.DAFTAR_KENDARAAN_TRAFFIC_AI = DAFTAR_KENDARAAN_TRAFFIC_AI;
  globalThis.DAFTAR_LAPORAN_LAKA_POLISI = DAFTAR_LAPORAN_LAKA_POLISI;
}

function bersihkanTrafficAI() {
  DAFTAR_KENDARAAN_TRAFFIC_AI.length = 0;
  DAFTAR_LAPORAN_LAKA_POLISI.length = 0;
  _daftarAktorDiKendaraan.clear();
  for (const k of Object.keys(STATUS_SIMPANG_LALU_LINTAS)) delete STATUS_SIMPANG_LALU_LINTAS[k];
}

function apakahAktorMengemudiTraffic(aktor) {
  return !!aktor && _daftarAktorDiKendaraan.has(aktor);
}

function _daftarSimpangTraffic() {
  return [
    { id: 'simpang_pusat', x: 0, z: -8 },
    { id: 'simpang_pasar', x: 105, z: -8 },
    { id: 'simpang_timur', x: 200, z: -8 },
    { id: 'simpang_utara', x: 0, z: -140 }
  ];
}

function hitungFaseSimpangDariWaktu(waktu = 0, offsetSiklus = 0) {
  const S = ATURAN_TRAFFIC.siklus;
  const total = S.hijauBT + S.oranyeBT + S.jedaMerah1 + S.hijauUS + S.oranyeUS + S.jedaMerah2;
  const t = ((waktu + offsetSiklus) % total + total) % total;
  let batas = S.hijauBT;
  if (t < batas) return { barat_timur: 'hijau', utara_selatan: 'merah' };
  batas += S.oranyeBT;
  if (t < batas) return { barat_timur: 'oranye', utara_selatan: 'merah' };
  batas += S.jedaMerah1;
  if (t < batas) return { barat_timur: 'merah', utara_selatan: 'merah' };
  batas += S.hijauUS;
  if (t < batas) return { barat_timur: 'merah', utara_selatan: 'hijau' };
  batas += S.oranyeUS;
  if (t < batas) return { barat_timur: 'merah', utara_selatan: 'oranye' };
  return { barat_timur: 'merah', utara_selatan: 'merah' };
}

function aturFaseLampuTrafficManual(simpangId, arah, fase) {
  if (!simpangId) return;
  if (!STATUS_SIMPANG_LALU_LINTAS[simpangId]) {
    STATUS_SIMPANG_LALU_LINTAS[simpangId] = { barat_timur: 'hijau', utara_selatan: 'merah', manual: null };
  }
  const st = STATUS_SIMPANG_LALU_LINTAS[simpangId];
  if (!fase || fase === 'otomatis') {
    st.manual = null;
    return;
  }
  st.manual = st.manual || {};
  if (arah === 'barat_timur' || arah === 'utara_selatan') {
    st.manual[arah] = fase;
    st[arah] = fase;
  } else {
    st.manual.barat_timur = fase;
    st.manual.utara_selatan = fase === 'hijau' ? 'merah' : 'hijau';
    st.barat_timur = st.manual.barat_timur;
    st.utara_selatan = st.manual.utara_selatan;
  }
  _sinkronLampu3D();
}

function _sinkronLampu3D() {
  if (typeof DAFTAR_LAMPU_LALU_LINTAS === 'undefined') return;
  for (let i = 0; i < DAFTAR_LAMPU_LALU_LINTAS.length; i++) {
    const item = DAFTAR_LAMPU_LALU_LINTAS[i];
    const st = STATUS_SIMPANG_LALU_LINTAS[item.simpangId];
    if (!st || !item.grup || !item.grup.userData || !item.grup.userData.lampuLaluLintas) continue;
    const fase = st[item.arah] || 'merah';
    item.grup.userData.lampuLaluLintas.aturFase(fase);
  }
}

function perbaruiSiklusLampuLaluLintas(waktu = 0) {
  const daftar = _daftarSimpangTraffic();
  for (let i = 0; i < daftar.length; i++) {
    const sp = daftar[i];
    const otomatis = hitungFaseSimpangDariWaktu(waktu, i * 3.2);
    const prev = STATUS_SIMPANG_LALU_LINTAS[sp.id] || { barat_timur: 'hijau', utara_selatan: 'merah', manual: null };
    if (prev.manual) {
      prev.barat_timur = prev.manual.barat_timur || otomatis.barat_timur;
      prev.utara_selatan = prev.manual.utara_selatan || otomatis.utara_selatan;
    } else {
      prev.barat_timur = otomatis.barat_timur;
      prev.utara_selatan = otomatis.utara_selatan;
    }
    STATUS_SIMPANG_LALU_LINTAS[sp.id] = prev;
  }
  _sinkronLampu3D();
}

function statusLampuUntukKendaraan(x, z, vx, vz) {
  const spd = Math.hypot(vx, vz);
  if (spd < 0.05) return { lampu: 'hijau', harusBerhenti: false, simpangId: null, jarakKeGaris: Infinity };
  const ux = vx / spd, uz = vz / spd;
  const sumbuBT = Math.abs(ux) >= Math.abs(uz);
  const daftar = _daftarSimpangTraffic();

  for (let i = 0; i < daftar.length; i++) {
    const sp = daftar[i];
    const st = STATUS_SIMPANG_LALU_LINTAS[sp.id];
    if (!st) continue;
    const dx = sp.x - x, dz = sp.z - z;
    // Hanya cek kendaraan di koridor yang menghadap & mendekati simpangan sebelum garis henti
    if (sumbuBT) {
      if (Math.abs(dz) > 6.5) continue;
      const majuKeSimpang = dx * ux;
      if (majuKeSimpang > ATURAN_TRAFFIC.jarakGarisHenti && majuKeSimpang <= ATURAN_TRAFFIC.jarakDeteksiLampu) {
        const fase = st.barat_timur || 'hijau';
        return {
          lampu: fase,
          harusBerhenti: fase === 'merah' || (fase === 'oranye' && majuKeSimpang > 9.5),
          simpangId: sp.id,
          jarakKeGaris: majuKeSimpang - ATURAN_TRAFFIC.jarakGarisHenti
        };
      }
    } else {
      if (Math.abs(dx) > 6.5) continue;
      const majuKeSimpang = dz * uz;
      if (majuKeSimpang > ATURAN_TRAFFIC.jarakGarisHenti && majuKeSimpang <= ATURAN_TRAFFIC.jarakDeteksiLampu) {
        const fase = st.utara_selatan || 'hijau';
        return {
          lampu: fase,
          harusBerhenti: fase === 'merah' || (fase === 'oranye' && majuKeSimpang > 9.5),
          simpangId: sp.id,
          jarakKeGaris: majuKeSimpang - ATURAN_TRAFFIC.jarakGarisHenti
        };
      }
    }
  }
  return { lampu: 'hijau', harusBerhenti: false, simpangId: null, jarakKeGaris: Infinity };
}

// ----------------------------------------------------------------------------
// 2. HINDAR TABRAKAN PEJALAN KAKI ANTAR-NPC YANG BERBELOK MULUS
// ----------------------------------------------------------------------------
function hitungHindarPejalanKakiHalus(karakter, sudutDasar, dt, opsi = {}) {
  if (!karakter || !karakter.position) return sudutDasar;
  const daftar = Array.isArray(opsi.aktor) ? opsi.aktor : [];
  const pdx = karakter.position.x, pdz = karakter.position.z;
  const dirX = Math.sin(sudutDasar), dirZ = Math.cos(sudutDasar);

  let geserSudut = 0;
  let terdekat = Infinity;
  const cands = daftar.slice();
  if (opsi.pemain && opsi.pemain !== karakter) cands.push(opsi.pemain);

  for (let i = 0; i < cands.length; i++) {
    const lain = cands[i];
    if (!lain || lain === karakter || !lain.position || lain.visible === false) continue;
    if (_daftarAktorDiKendaraan.has(lain)) continue;
    if (Math.abs((lain.position.y || 0) - (karakter.position.y || 0)) > 1.3) continue;

    const dx = lain.position.x - pdx;
    const dz = lain.position.z - pdz;
    const d = Math.hypot(dx, dz);
    if (d < 0.05 || d > 2.6) continue;

    const proj = (dx * dirX + dz * dirZ) / d; // cosinus sudut terhadap arah jalan
    if (proj < 0.15) continue; // hanya yang di depan jalur gerak

    if (d < terdekat) {
      terdekat = d;
      // Cross product 2D: tentukan apakah aktor lain sedikit di kiri atau kanan, lalu belok menjauh halus
      const cross = dirX * dz - dirZ * dx;
      const arahBelok = cross >= 0 ? -1 : 1;
      const bobot = Math.min(1, (2.6 - d) / 1.8);
      geserSudut = arahBelok * (0.45 + 0.65 * bobot);
    }
  }
  return sudutDasar + geserSudut;
}

// ----------------------------------------------------------------------------
// 3. INISIALISASI FLEET KENDARAAN TRAFFIC AI (MOBIL & MOTOR 2 JALUR)
// ----------------------------------------------------------------------------
function _bangunTitikRuteTraffic(daftarTujuan, lajur = 'kanan') {
  const titik = [];
  for (let i = 0; i < daftarTujuan.length; i++) {
    const a = daftarTujuan[i];
    const b = daftarTujuan[(i + 1) % daftarTujuan.length];
    if (typeof cariRuteJalan === 'function') {
      const r = cariRuteJalan(a, b, { lajur });
      if (r && r.titik && r.titik.length) {
        for (let k = 0; k < r.titik.length; k++) {
          const t = r.titik[k];
          const last = titik[titik.length - 1];
          if (!last || Math.hypot(t.x - last.x, t.z - last.z) > 0.6) titik.push({ x: t.x, z: t.z });
        }
        continue;
      }
    }
    titik.push({ x: b.x, z: b.z });
  }
  return titik;
}

function _tempatkanPengemudiDiKendaraan(entri, waktu, dt) {
  const { kendaraan, pengemudi, jenis } = entri;
  if (!kendaraan || !pengemudi || !kendaraan.position) return;
  const kd = (kendaraan.userData && kendaraan.userData.kendaraan) || {};
  const ry = kendaraan.rotation ? kendaraan.rotation.y : 0;
  const s = Math.sin(ry), c = Math.cos(ry);
  const kursiDefault = jenis === 'mobil'
    ? { x: -0.44, y: 0.28, z: 0.14 }
    : (jenis === 'skuter' ? { x: 0, y: 0.53, z: -0.18 } : { x: 0, y: 0.57, z: -0.22 });
  const kursi = kd.kursiSupir || kursiDefault;
  const lx = typeof kursi.x === 'number' ? kursi.x : kursiDefault.x;
  const ly = typeof kursi.y === 'number' ? kursi.y : kursiDefault.y;
  const lz = typeof kursi.z === 'number' ? kursi.z : kursiDefault.z;
  const yDasarBodi = (kd.porosWheelie && kd.titikPorosWheelie && typeof kd.titikPorosWheelie.y === 'number')
    ? kd.titikPorosWheelie.y
    : 0;
  const ayunY = (kd.bodi && kd.bodi.position && typeof kd.bodi.position.y === 'number')
    ? (kd.bodi.position.y + yDasarBodi)
    : 0;

  const wx = kendaraan.position.x + lx * c + lz * s;
  const wz = kendaraan.position.z - lx * s + lz * c;
  const wy = (kendaraan.position.y || 0) + ly + ayunY;
  if (kd.standar && kd.standar.rotation) {
    kd.standar.rotation.x = 1.48;
    kd.standar.rotation.z = -0.03;
  }
  const sk = pengemudi.userData && pengemudi.userData.skalaAsli ? pengemudi.userData.skalaAsli : 0.72;
  if (pengemudi.scale) {
    const skalaTarget = (jenis === 'motor' || jenis === 'skuter')
      ? (kd.skalaSupir || sk)
      : (kd.skalaSupir || sk * 0.82);
    pengemudi.scale.setScalar(skalaTarget);
  }
  if (entri.status === 'berkendara') {
    if (kendaraan.rotation) {
      kendaraan.rotation.x = 0;
      kendaraan.rotation.z = 0;
    }
    kd.rollJatuh = 0;
    kd.sudutWheelie = 0;
    if (kd.bodi && kd.bodi.rotation) {
      kd.bodi.rotation.x = 0;
      kd.bodi.rotation.z = 0;
    }
    if (kendaraan.userData && kendaraan.userData.dinamika) {
      kendaraan.userData.dinamika.sedangJatuh = false;
      kendaraan.userData.dinamika.rollJatuh = 0;
    }
    _daftarAktorDiKendaraan.add(pengemudi);
    if (typeof DAFTAR_TARGET_PERTARUNGAN !== 'undefined') {
      const stP = DAFTAR_TARGET_PERTARUNGAN.find(t => t && t.karakter === pengemudi);
      if (stP && stP.status !== 'sehat') {
        stP.status = 'sehat';
        stP.terluka = false;
        stP.memar = false;
        stP.vx = 0;
        stP.vz = 0;
        if (typeof resetPoseHalus === 'function') resetPoseHalus(pengemudi);
      }
    }
  }
  if (typeof _aturPosisiDuniaAktor === 'function') {
    _aturPosisiDuniaAktor(pengemudi, wx, wy, wz, ry);
  } else {
    pengemudi.position.set(wx, wy, wz);
    if (pengemudi.rotation) pengemudi.rotation.y = ry;
  }
  const din = kendaraan.userData && kendaraan.userData.dinamika;
  if (din && din.sedangJatuh && pengemudi.rotation) {
    pengemudi.rotation.x = 0;
    pengemudi.rotation.z = kendaraan.rotation.z || 0;
  } else if (pengemudi.rotation) {
    pengemudi.rotation.x = 0;
    pengemudi.rotation.z = 0;
  }
  const animPose = jenis === 'motor'
    ? 'duduk_motor'
    : (jenis === 'skuter' ? 'duduk_skuter' : 'duduk');
  if (!pengemudi.userData) pengemudi.userData = {};
  pengemudi.userData.animasiAktifTraffic = animPose;
  if (typeof animasikan === 'function') {
    const paramPose = (jenis === 'motor' || jenis === 'skuter')
      ? { miring: -(kd.sudutStir || 0) * 0.42, wheelie: kd.sudutWheelie || 0 }
      : waktu;
    animasikan(pengemudi, animPose, paramPose, dt);
  }
}

function inisialisasiTrafficAI(THREE, grup, opsi = {}) {
  bersihkanTrafficAI();
  perbaruiSiklusLampuLaluLintas(0);
  if (typeof buatProperti !== 'function') return [];

  const ambilTinggi = opsi.tinggiPermukaan || (typeof tinggiPermukaanPeta === 'function' ? tinggiPermukaanPeta : (() => 0.2));

  // 4 jalur loop 2-lajur (berlawanan & saling silang melalui lampu lalu lintas)
  const ruteTemplate = [
    {
      nama: 'Koridor Utama & Utara',
      prop: 'mobilParkir', jenis: 'mobil', warna: 0x2563eb, lajur: 'kanan', kec: 11.5,
      titik: [{ x: 18, z: -8 }, { x: 105, z: -8 }, { x: 200, z: -8 }, { x: 200, z: -140 }, { x: 0, z: -140 }, { x: 0, z: -8 }]
    },
    {
      nama: 'Patroli Pasar Timur-Barat',
      prop: 'mobilParkir', jenis: 'mobil', warna: 0x0d9488, lajur: 'kanan', kec: 10.2,
      titik: [{ x: 185, z: -8 }, { x: 105, z: -8 }, { x: 0, z: -8 }, { x: 0, z: 135 }, { x: 200, z: 135 }, { x: 200, z: -8 }]
    },
    {
      nama: 'Motor Pengantar Pasar',
      prop: 'motorParkir', jenis: 'motor', warna: 0xdc2626, lajur: 'kanan', kec: 13.0,
      titik: [{ x: 92, z: -8 }, { x: 0, z: -8 }, { x: 0, z: -140 }, { x: 105, z: -140 }, { x: 105, z: -8 }]
    },
    {
      nama: 'Skuter Keliling Kota',
      prop: 'skuterMatic', jenis: 'skuter', warna: 0xf59e0b, lajur: 'kanan', kec: 12.2,
      titik: [{ x: 145, z: -140 }, { x: 200, z: -140 }, { x: 200, z: -8 }, { x: 105, z: -8 }, { x: 105, z: -140 }]
    },
    {
      nama: 'Mobil Keluarga Selatan',
      prop: 'mobilParkir', jenis: 'mobil', warna: 0x64748b, lajur: 'kanan', kec: 10.8,
      titik: [{ x: 125, z: -8 }, { x: 280, z: -8 }, { x: 200, z: -8 }, { x: 200, z: 135 }, { x: 0, z: 135 }, { x: 0, z: -8 }]
    },
    {
      nama: 'Motor Harian Barat',
      prop: 'motorParkir', jenis: 'motor', warna: 0x7c3aed, lajur: 'kanan', kec: 13.6,
      titik: [{ x: 35, z: -8 }, { x: 190, z: -8 }, { x: 105, z: -8 }, { x: 105, z: -140 }, { x: 0, z: -140 }, { x: 0, z: -8 }]
    }
  ];

  for (let i = 0; i < ruteTemplate.length; i++) {
    const cfg = ruteTemplate[i];
    const wp = _bangunTitikRuteTraffic(cfg.titik, cfg.lajur);
    if (wp.length < 2) continue;

    const p0 = wp[0];
    const p1 = wp[1];
    const rotY = Math.atan2(p1.x - p0.x, p1.z - p0.z);
    const y0 = ambilTinggi(p0.x, p0.z) ?? 0.2;

    const kend = buatProperti(cfg.prop, THREE, grup, {
      x: p0.x, y: y0, z: p0.z, warna: cfg.warna, putarY: rotY, tanpaLOD: true
    });
    if (typeof daftarkanKendaraanPeta === 'function') {
      daftarkanKendaraanPeta(kend, grup);
    }

    let pengemudi = null;
    if (typeof buatKarakter === 'function') {
      const kRes = buatKarakter(THREE, {
        rambut: 'pendek',
        ransel: false,
        lambai: false,
        aksesori: i % 2 === 1 ? ['kacamata'] : [],
        warna: {
          jaket: i % 2 === 0 ? 0x1e3a8a : 0x334155,
          celana: 0x1f2937,
          rambut: i % 3 === 0 ? 0x2b1d12 : 0x111827
        }
      });
      pengemudi = kRes.grup || kRes;
      pengemudi.userData.peran = `pengemudi_${cfg.jenis}`;
      pengemudi.userData.skalaAsli = 0.72;
      if (grup) grup.add(pengemudi);
      _daftarAktorDiKendaraan.add(pengemudi);
    }

    const entri = {
      id: `traffic_${i + 1}`,
      nama: cfg.nama,
      jenis: cfg.jenis,
      status: 'berkendara',
      kendaraan: kend,
      pengemudi,
      ruteAsli: wp.slice(),
      rute: wp,
      idxWp: 1 % wp.length,
      kecepatanTarget: cfg.kec,
      kecepatanKini: 0,
      geserSamping: 0,
      timerMacet: 0,
      timerMundur: 0,
      timerPulihTabrak: 0,
      posTerakhir: { x: p0.x, z: p0.z },
      statusLampu: 'hijau',
      sedangMenghindar: false,
      menungguDiamankanPolisi: false,
      lokasiAmankanPolisi: null,
      laporanAktif: null,
      ruteAmbil: [],
      idxRuteAmbil: 0,
      navAmbil: { arahHindar: 1, timerDetour: 0, jalurDetour: [], posCheck: null, timerStuck: 0 },
      timerNaikKembali: 0,
      bbm: 44 + ((i * 11) % 52),
      kondisi: 66 + ((i * 9) % 34),
      jenisKerusakan: null,
      banBocor: false,
      jumlahLubangBocor: 0,
      _cooldownPaku: 0,
      _pengemudiTurun: false
    };
    if (pengemudi && (cfg.jenis === 'motor' || cfg.jenis === 'skuter')) {
      pengemudi.userData.entriTrafficMotor = entri;
      if (typeof daftarkanTargetPertarungan === 'function') {
        daftarkanTargetPertarungan(pengemudi, { id: `pengendara_${entri.id}`, nama: `Pengendara ${cfg.nama}` });
      }
    }
    kend.userData.kendaraanAI = entri;
    if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(kend);
    _tempatkanPengemudiDiKendaraan(entri, 0, 0.016);
    DAFTAR_KENDARAAN_TRAFFIC_AI.push(entri);
  }
  return DAFTAR_KENDARAAN_TRAFFIC_AI;
}

// ----------------------------------------------------------------------------
// 4. RESPONS TABRAKAN KENDARAAN & KECELAKAAN NPC (TERPENTAL, MEDIS, POLISI TKP)
// ----------------------------------------------------------------------------
function catatKecelakaanLaluLintas(kendaraan, targetKorban, kecepatanTabrak = 10.0) {
  if (!kendaraan || !targetKorban || targetKorban._sedangDievakuasiMedis) return null;
  if (_daftarAktorDiKendaraan.has(targetKorban.karakter)) return null;

  const kx = kendaraan.position.x, kz = kendaraan.position.z;
  const nx0 = (targetKorban.posisiDunia ? targetKorban.posisiDunia.x : targetKorban.karakter.position.x) - kx;
  const nz0 = (targetKorban.posisiDunia ? targetKorban.posisiDunia.z : targetKorban.karakter.position.z) - kz;
  const len = Math.hypot(nx0, nz0) || 1;
  const dirX = nx0 / len, dirZ = nz0 / len;

  const kec = Math.max(0, Number(kecepatanTabrak) || 0);
  // Dorongan terpental kuat menjauhi bumper kendaraan
  const kekuatanLempar = Math.min(18.0, Math.max(7.5, kec * 1.15));
  const lukaBerat = Math.round(Math.min(100, 35 + kec * 5.2));

  targetKorban.hp = Math.max(0, (targetKorban.hp ?? 100) - lukaBerat);
  targetKorban.terluka = true;
  targetKorban.memar = true;
  targetKorban.sumberLaka = true;
  targetKorban._cooldownTabrak = ATURAN_TRAFFIC.cooldownTabrakDetik;
  targetKorban.timerBangkit = 0;
  targetKorban.timerStatus = 0;
  targetKorban.vx = dirX * kekuatanLempar;
  targetKorban.vz = dirZ * kekuatanLempar;

  if (targetKorban.hp <= 0 && kec >= 16.5) {
    targetKorban.status = 'tewas';
  } else if (targetKorban.hp <= 35 || kec >= 11.5) {
    targetKorban.status = 'pingsan';
  } else {
    targetKorban.status = 'terjatuh';
    targetKorban.timerStatus = 1.65;
  }

  const kondisi = targetKorban.status === 'tewas'
    ? 'tewas'
    : (targetKorban.status === 'pingsan' ? 'pingsan' : 'terluka');

  if ((kondisi === 'pingsan' || kondisi === 'tewas') && typeof panggilTimMedis === 'function') {
    panggilTimMedis(targetKorban);
  }

  const kdInfo = (kendaraan.userData && kendaraan.userData.kendaraan) || {};
  // Jika korban adalah Hansip 2 yang sedang mengendarai Motor Patroli Hansip -> jatuhkan motor & tugaskan Polisi Lalu Lintas mengamankannya!
  let unitHanLaka = null;
  let motorHanLaka = null;
  if (typeof DAFTAR_HANSIP_AI !== 'undefined' && Array.isArray(DAFTAR_HANSIP_AI)) {
    const uh = DAFTAR_HANSIP_AI.find(h => h && h.hansip === targetKorban.karakter && h.peranPos === 'pendamping' && h.motorHansip && h.motorHansip.position);
    const sedangNaik = uh && ['darurat_tunggu_bonceng', 'support_kejar', 'kawalan_kembali_curian', 'temani_medis', 'jemput_berkendara', 'antar_pulang_berdua', 'darurat_naik_motor', 'temani_naik_motor', 'jemput_naik_motor'].includes(uh.fase);
    if (uh && sedangNaik) {
      unitHanLaka = uh;
      motorHanLaka = uh.motorHansip;
      uh.statusMotorLaka = 'menunggu_polantas';
      motorHanLaka.userData = motorHanLaka.userData || {};
      motorHanLaka.userData.sedangKecelakaan = true;
      motorHanLaka.userData.pemilikHansip = true;
      if (!motorHanLaka.userData.dinamika) motorHanLaka.userData.dinamika = { vx: 0, vz: 0, vRotY: 0, rotJatuh: 0, vRoll: 0 };
      motorHanLaka.userData.dinamika.sedangJatuh = true;
      motorHanLaka.userData.dinamika.rollJatuh = 1.28;
      if (motorHanLaka.userData.kendaraan) motorHanLaka.userData.kendaraan.rollJatuh = 1.28;
      if (typeof putarRodaMobil === 'function') putarRodaMobil(motorHanLaka, 0, 0, { kecepatan: 0, aktif: false, rollJatuh: 1.28 });
    }
  }
  const laporan = {
    id: `laka_${DAFTAR_LAPORAN_LAKA_POLISI.length + 1}`,
    jenisKasus: motorHanLaka ? 'laka_motor_hansip' : 'laka_umum',
    waktuKejadian: Date.now(),
    jenisKendaraan: motorHanLaka ? 'motor' : (kdInfo.jenis || (kendaraan.userData && kendaraan.userData.kendaraanAI && kendaraan.userData.kendaraanAI.jenis) || 'mobil'),
    lokasi: {
      x: Math.round((targetKorban.posisiDunia ? targetKorban.posisiDunia.x : kz) * 10) / 10,
      z: Math.round((targetKorban.posisiDunia ? targetKorban.posisiDunia.z : kz) * 10) / 10
    },
    namaKorban: targetKorban.nama || targetKorban.peran || 'Warga NPC',
    kondisi,
    statusPolisi: 'menunggu_tkp',
    catatan: motorHanLaka
      ? `Kecelakaan Motor Patroli Hansip (${targetKorban.nama || 'Hansip 2'}); Polisi Lalu Lintas mengamankan Motor Hansip ke Kantor Polisi hingga Hansip 2 sembuh.`
      : `Kecelakaan ${kdInfo.jenis || 'kendaraan'} (kecepatan ${kecepatanTabrak.toFixed(1)} m/s) menabrak ${targetKorban.nama || 'NPC'} (${kondisi}).`,
    selesaiDicatat: false,
    kendaraanDiamankan: false,
    kendaraanDiambilPemilik: false,
    kendaraanMotor: motorHanLaka,
    unitHansipPendamping: unitHanLaka
  };
  // Cegah laporan ganda untuk kendaraan motor yang sama jika masih ada laporan aktif
  if (motorHanLaka) {
    const lapAda = DAFTAR_LAPORAN_LAKA_POLISI.find(l => l && l.kendaraanMotor === motorHanLaka && !l.kendaraanDiambilPemilik && !l.kendaraanDiamankan);
    if (lapAda) return lapAda;
  }
  if (unitHanLaka) unitHanLaka.laporanMotorLaka = laporan;
  DAFTAR_LAPORAN_LAKA_POLISI.push(laporan);

  // Prioritaskan Polisi Lalu Lintas khusus (jika siaga); jika sedang sibuk, fallback Polisi Patroli dengan kunci ditanganiOleh agar tidak rebutan
  const unitPolantas = typeof ambilUnitPolisiLaluLintasSiaga === 'function' ? ambilUnitPolisiLaluLintasSiaga() : null;
  if (unitPolantas && typeof tugaskanPolisiLaluLintasKeTkp === 'function') {
    tugaskanPolisiLaluLintasKeTkp(unitPolantas, laporan);
  } else if (typeof DAFTAR_UNIT_POLISI_AI !== 'undefined') {
    const unitPol = DAFTAR_UNIT_POLISI_AI.find(u => u && u.polisi && u.fasePol === 'siaga' && !u.misiLaka);
    if (unitPol) {
      ugapkanPolisiKeTkpLaka(unitPol, laporan);
    }
  }
  return laporan;
}

function tanganiTabrakPemotor(mobilPenabrak, targetMotorAtauEntri, kecepatanTabrak = 12.0) {
  const entriMotor = targetMotorAtauEntri && targetMotorAtauEntri.kendaraan
    ? targetMotorAtauEntri
    : DAFTAR_KENDARAAN_TRAFFIC_AI.find(e => e.kendaraan === targetMotorAtauEntri);
  if (!entriMotor || (entriMotor.jenis !== 'motor' && entriMotor.jenis !== 'skuter')) return null;
  if (entriMotor.status !== 'berkendara') return entriMotor.laporanAktif || null;

  const m = entriMotor.kendaraan;
  const p = entriMotor.pengemudi;
  const mx = m.position.x, my = m.position.y, mz = m.position.z;
  let dirX = 0.7, dirZ = 0.7;
  if (mobilPenabrak && mobilPenabrak.position) {
    const dx = mx - mobilPenabrak.position.x, dz = mz - mobilPenabrak.position.z;
    const len = Math.hypot(dx, dz) || 1;
    dirX = dx / len; dirZ = dz / len;
  }
  const kec = Math.max(8.5, Number(kecepatanTabrak) || 12.0);

  // 1. Motor terjatuh dan menunggu diamankan Polisi sebagai kendaraan kecelakaan
  entriMotor.status = 'jatuh_tertabrak';
  entriMotor.menungguDiamankanPolisi = true;
  entriMotor.kecepatanKini = 0;
  m.userData = m.userData || {};
  m.userData.sedangKecelakaan = true;
  if (!m.userData.dinamika) m.userData.dinamika = { vx: 0, vz: 0, vRotY: 0, rotJatuh: 0, vRoll: 0 };
  m.userData.dinamika.sedangJatuh = true;
  m.userData.dinamika.arahRollJatuh = 1;
  m.userData.dinamika.vx = dirX * Math.min(8.5, kec * 0.55);
  m.userData.dinamika.vz = dirZ * Math.min(8.5, kec * 0.55);
  m.userData.dinamika.vRotY = 1.8;
  if (m.userData.kendaraan) m.userData.kendaraan.rollJatuh = 1.32;

  // 2. Pengendara NPC terjatuh dari motor, pingsan/terluka & ditangani Tim Medis RS
  let stTarget = null;
  if (p) {
    _daftarAktorDiKendaraan.delete(p);
    const sk = p.userData && p.userData.skalaAsli ? p.userData.skalaAsli : 0.72;
    if (p.scale) p.scale.setScalar(sk);
    if (p.rotation) p.rotation.z = 0;
    const rx = mx + (-dirZ * 1.45 + dirX * 0.8);
    const rz = mz + (dirX * 1.45 + dirZ * 0.8);
    if (typeof _aturPosisiDuniaAktor === 'function') _aturPosisiDuniaAktor(p, rx, my, rz, 0);
    else p.position.set(rx, my, rz);

    if (typeof daftarkanTargetPertarungan === 'function') {
      stTarget = daftarkanTargetPertarungan(p, { id: `pengendara_${entriMotor.id}`, nama: `Pengendara ${entriMotor.nama}` });
    }
    if (!stTarget && typeof DAFTAR_TARGET_PERTARUNGAN !== 'undefined') {
      stTarget = DAFTAR_TARGET_PERTARUNGAN.find(t => t.karakter === p) || null;
    }
    if (stTarget) {
      stTarget.sumberLaka = true;
      stTarget.hentiDiDepanRS = true;
      stTarget.status = 'pingsan';
      stTarget.terluka = true;
      stTarget.memar = true;
      stTarget.hp = Math.min(stTarget.hp || 100, 20);
      stTarget.vx = dirX * 6.5;
      stTarget.vz = dirZ * 6.5;
      stTarget.posisiDunia = { x: rx, y: my, z: rz, rotY: 0 };
      if (typeof panggilTimMedis === 'function') {
        if (panggilTimMedis(stTarget)) stTarget.sudahPanggilMedis = true;
      }
    }
    if (typeof animasikan === 'function') animasikan(p, 'terkapar_pingsan', 0, 0.016);
  }

  // 3. Catat laporan & tugaskan Polisi mengamankan motor ke Kantor Polisi (Kendaraan Kecelakaan)
  const laporan = {
    id: `laka_${DAFTAR_LAPORAN_LAKA_POLISI.length + 1}`,
    jenisKasus: 'tabrak_pemotor',
    waktuKejadian: Date.now(),
    jenisKendaraan: entriMotor.jenis,
    lokasi: { x: Math.round(mx * 10) / 10, z: Math.round(mz * 10) / 10 },
    namaKorban: `Pengendara ${entriMotor.nama}`,
    kondisi: 'pingsan',
    statusPolisi: 'menunggu_tkp',
    catatan: `Kecelakaan mobil menabrak pengendara ${entriMotor.jenis} (${entriMotor.nama}); Tim Medis mengevakuasi korban & Polisi mengamankan kendaraan kecelakaan ke Kantor Polisi.`,
    selesaiDicatat: false,
    kendaraanDiamankan: false,
    kendaraanDiambilPemilik: false,
    entriMotor,
    kendaraanMotor: m
  };
  entriMotor.laporanAktif = laporan;
  DAFTAR_LAPORAN_LAKA_POLISI.push(laporan);

  const unitPolantas = typeof ambilUnitPolisiLaluLintasSiaga === 'function' ? ambilUnitPolisiLaluLintasSiaga() : null;
  if (unitPolantas && typeof tugaskanPolisiLaluLintasKeTkp === 'function') {
    tugaskanPolisiLaluLintasKeTkp(unitPolantas, laporan);
  } else if (typeof DAFTAR_UNIT_POLISI_AI !== 'undefined') {
    const unitPol = DAFTAR_UNIT_POLISI_AI.find(u => u && u.polisi && u.fasePol === 'siaga' && !u.misiLaka);
    if (unitPol) ugapkanPolisiKeTkpLaka(unitPol, laporan);
  }
  return laporan;
}

function ugapkanPolisiKeTkpLaka(unitPol, laporan) {
  if (!unitPol || !laporan) return false;
  if (laporan.ditanganiOleh && laporan.ditanganiOleh !== (unitPol.id || 'polisi_patroli')) return false;
  if (laporan.kendaraanDiamankan || laporan.selesaiDicatat) return false;
  if (unitPol.mobilCarrier && typeof tugaskanPolisiLaluLintasKeTkp === 'function') {
    return tugaskanPolisiLaluLintasKeTkp(unitPol, laporan);
  }
  unitPol.misiLaka = laporan;
  laporan.ditanganiOleh = unitPol.id || 'polisi_patroli';
  laporan.statusPolisi = 'polisi_menuju_tkp';
  unitPol.lokasiKejadianLaka = { x: laporan.lokasi.x, z: laporan.lokasi.z };
  if (typeof _titikParkirPolisiTKP === 'function') {
    unitPol.titikParkirLaka = _titikParkirPolisiTKP(unitPol.lokasiKejadianLaka, {});
  } else {
    unitPol.titikParkirLaka = { x: laporan.lokasi.x + 3.0, z: laporan.lokasi.z + 3.0, rotY: 0 };
  }
  unitPol.fasePol = 'lari_ke_mobil_laka';
  unitPol.waktuFasePol = 0;
  unitPol.polPulangMeja = false;
  unitPol.rutePol = [
    { x: 145.0, z: -179.5 },
    { x: 145.0, z: -175.5 },
    { x: 145.0, z: -171.2 },
    { x: unitPol.posMobilAwal ? unitPol.posMobilAwal.x + 1.55 : 153.0, z: unitPol.posMobilAwal ? unitPol.posMobilAwal.z + 0.34 : -166.16 }
  ];
  unitPol.idxRutePol = 0;
  return true;
}

function periksaTabrakanKendaraanKeNPC(daftarKendaraanAktif, dt) {
  if (typeof DAFTAR_TARGET_PERTARUNGAN === 'undefined' || !daftarKendaraanAktif.length) return;
  for (let tIdx = 0; tIdx < DAFTAR_TARGET_PERTARUNGAN.length; tIdx++) {
    const t = DAFTAR_TARGET_PERTARUNGAN[tIdx];
    if (!t || !t.karakter || !t.karakter.position) continue;
    if (t._cooldownTabrak > 0) t._cooldownTabrak = Math.max(0, t._cooldownTabrak - dt);
    if (t._cooldownTabrak > 0 || t._sedangDievakuasiMedis || t.status === 'pingsan' || t.status === 'tewas') continue;
    if (_daftarAktorDiKendaraan.has(t.karakter)) continue;
    // Abaikan aktor Polisi/Medis yang sedang berada di dalam mobil/ambulan
    if (t.karakter.scale && t.karakter.scale.y < 0.62) continue;
    // Abaikan Hansip yang sedang mengendarai/membonceng Motor Patroli Hansip dari tabrakan motornya sendiri
    const hansipDiMotor = (typeof DAFTAR_HANSIP_AI !== 'undefined' && Array.isArray(DAFTAR_HANSIP_AI))
      ? DAFTAR_HANSIP_AI.find(h => h && h.hansip === t.karakter && (
          h.sedangDibonceng ||
          ['darurat_tunggu_bonceng', 'support_kejar', 'kawalan_kembali_curian', 'temani_medis', 'jemput_berkendara', 'antar_pulang_berdua', 'darurat_bonceng', 'bonceng_hansip'].includes(h.fase)
        ))
      : null;

    const tx = t.posisiDunia ? t.posisiDunia.x : t.karakter.position.x;
    const tz = t.posisiDunia ? t.posisiDunia.z : t.karakter.position.z;
    const ty = t.posisiDunia ? t.posisiDunia.y : t.karakter.position.y;

    for (let kIdx = 0; kIdx < daftarKendaraanAktif.length; kIdx++) {
      const kInfo = daftarKendaraanAktif[kIdx];
      const m = kInfo.kendaraan;
      if (!m || !m.position || kInfo.kecepatan < 2.3) continue;
      if (hansipDiMotor && (m === hansipDiMotor.motorHansip || (hansipDiMotor.rekanPenjemput && m === hansipDiMotor.rekanPenjemput.motorHansip))) continue;
      if (Math.abs((m.position.y || 0) - ty) > 1.8) continue;
      const radKend = (kInfo.lebar || 1.9) * 0.55 + 0.62;
      const d = Math.hypot(m.position.x - tx, m.position.z - tz);
      if (d <= radKend) {
        catatKecelakaanLaluLintas(m, t, kInfo.kecepatan);
        break;
      }
    }
  }
}

function _apakahMotorBeradaDiKantorPolisi(e, m) {
  if (!m || !m.position) return false;
  if (m.userData && (m.userData.sedangHilangCurian || m.userData.sedangDiangkutPolantas)) return false;
  const diAreaKantor = Math.hypot(m.position.x - 148.0, m.position.z - (-169.5)) <= 24.0 && m.position.z <= -156.0;
  if (!diAreaKantor) return false;
  return !!(
    (e && e.motorSudahDiKantorPolisi) ||
    (e && e.status === 'diamankan_polisi') ||
    (e && e.laporanAktif && e.laporanAktif.kendaraanDiamankan) ||
    (m.userData && m.userData.kendaraanKecelakaan)
  );
}

function _buatRuteMasukMejaPolantas(asalPos) {
  const tujuanMeja = { x: 142.4, z: -181.2 };
  if (!asalPos) return [{ x: 145.0, z: -171.2 }, { x: 145.0, z: -176.2 }, { x: 145.0, z: -179.5 }, tujuanMeja];
  const sudahDalamKantor = asalPos.x >= 133 && asalPos.x <= 157 && asalPos.z >= -193 && asalPos.z <= -175.8;
  if (sudahDalamKantor) return [tujuanMeja];
  const diHalamanKantor = asalPos.x >= 125 && asalPos.x <= 165 && asalPos.z > -176.2 && asalPos.z <= -156.0;
  if (diHalamanKantor) {
    return [{ x: 145.0, z: -171.2 }, { x: 145.0, z: -176.2 }, { x: 145.0, z: -179.5 }, tujuanMeja];
  }
  const rute = typeof rencanakanRuteKeluarMasuk === 'function'
    ? rencanakanRuteKeluarMasuk(asalPos, { x: 145.0, z: -171.2 })
    : [{ x: 145.0, z: -171.2 }];
  rute.push({ x: 145.0, z: -176.2 }, { x: 145.0, z: -179.5 }, tujuanMeja);
  return rute;
}

function _buatRuteKeluarKeParkirPolisi(asalPos, tujuan) {
  if (!tujuan) return [];
  const sudahDalamKantor = asalPos && asalPos.x >= 133 && asalPos.x <= 157 && asalPos.z >= -193 && asalPos.z <= -175.8;
  if (sudahDalamKantor) {
    return [{ x: 145.0, z: -179.5 }, { x: 145.0, z: -176.2 }, { x: 145.0, z: -171.2 }, { x: tujuan.x, z: tujuan.z }];
  }
  if (typeof rencanakanRuteKeluarMasuk === 'function' && asalPos) {
    return rencanakanRuteKeluarMasuk(asalPos, tujuan);
  }
  return [{ x: tujuan.x, z: tujuan.z }];
}

function tandaiMotorCurianPemilikLaka(entriAtauMotor) {
  const e = entriAtauMotor && entriAtauMotor.kendaraan
    ? entriAtauMotor
    : DAFTAR_KENDARAAN_TRAFFIC_AI.find(k => k && k.kendaraan === entriAtauMotor);
  if (!e || !e.kendaraan) return false;
  const m = e.kendaraan;
  e.dicuriSaatLaka = true;
  e.sudahLaporPolantas = false;
  e.izinAmbilPolantas = false;
  e.motorSudahDiKantorPolisi = false;
  e.sudahDiRuangTungguPolisi = false;
  if (!m.userData) m.userData = {};
  m.userData.dicuriSaatPemilikLaka = true;
  m.userData.sedangHilangCurian = true;
  m.userData.posisiAsalCurian = { x: 158.5, y: 0.1, z: -169.5, rotY: 0 };
  if (e.laporanAktif) {
    e.laporanAktif.motorDicuriSaatLaka = true;
    e.laporanAktif.kendaraanDiamankan = false;
    e.laporanAktif.statusPolisi = 'motor_dicuri_pemilik_tunggu_kantor';
  }
  return true;
}

// ----------------------------------------------------------------------------
// 5. UPDATE UTAMA TRAFFIC AI (KENDARAAN + ADAPTIVE AVOIDANCE + CRASH RECOVERY)
// ----------------------------------------------------------------------------
function perbaruiTrafficAI(dt = 0.016, opsi = {}) {
  const langkah = Math.max(0.001, Math.min(0.1, dt || 0.016));
  const waktu = opsi.waktu ?? 0;
  perbaruiSiklusLampuLaluLintas(waktu);

  // Alokasikan laporan laka antrean yang belum diklaim siapapun: prioritaskan Polisi Lalu Lintas, fallback Polisi Patroli
  const antreLaka = DAFTAR_LAPORAN_LAKA_POLISI.find(l => l && !l.selesaiDicatat && !l.kendaraanDiamankan && !l.ditanganiOleh && !l.ditugaskanPolantas && l.statusPolisi === 'menunggu_tkp');
  if (antreLaka) {
    const unitPolantasAntre = typeof ambilUnitPolisiLaluLintasSiaga === 'function' ? ambilUnitPolisiLaluLintasSiaga() : null;
    if (unitPolantasAntre && typeof tugaskanPolisiLaluLintasKeTkp === 'function') {
      tugaskanPolisiLaluLintasKeTkp(unitPolantasAntre, antreLaka);
    } else if (typeof DAFTAR_UNIT_POLISI_AI !== 'undefined') {
      const unitPol = DAFTAR_UNIT_POLISI_AI.find(u => u && u.polisi && u.fasePol === 'siaga' && !u.misiLaka);
      if (unitPol) ugapkanPolisiKeTkpLaka(unitPol, antreLaka);
    }
  }

  const ambilTinggi = opsi.pijakanDasar || (typeof tinggiPermukaanPeta === 'function' ? tinggiPermukaanPeta : (() => 0.2));
  const daftarKendaraanAktif = [];

  for (let i = 0; i < DAFTAR_KENDARAAN_TRAFFIC_AI.length; i++) {
    const e = DAFTAR_KENDARAAN_TRAFFIC_AI[i];
    const m = e.kendaraan;
    if (!m || !m.position) continue;
    const kd = (m.userData && m.userData.kendaraan) || {};
    const din = (m.userData && m.userData.dinamika) || null;
    if (e.timerPulihTabrak > 0) e.timerPulihTabrak = Math.max(0, e.timerPulihTabrak - langkah);

    // Kelola siklus non-berkendara:
    // 1. Motor laka biasa -> diamankan polisi -> NPC sembuh ambil ke kantor polisi -> aktif lagi
    // 2. Motor dicuri pencuri & pemiliknya kecelakaan -> NPC wajib menunggu di Kantor Polisi;
    //    baru setelah motornya berada di Kantor Polisi, pemilik melapor ke Polisi Lalu Lintas lalu mengambil motornya.
    if (e.status !== 'berkendara') {
      // Status layanan otomotif dikelola langsung oleh spbu.js / bengkel_mobil.js / bengkel_motor.js / tambal_ban.js
      if (typeof e.status === 'string' && (
        e.status.startsWith('spbu_') ||
        e.status.startsWith('bengkel_mobil_') ||
        e.status.startsWith('bengkel_motor_') ||
        e.status.startsWith('tambal_ban_')
      )) {
        continue;
      }
      const p = e.pengemudi;
      const stTarget = (p && typeof DAFTAR_TARGET_PERTARUNGAN !== 'undefined')
        ? DAFTAR_TARGET_PERTARUNGAN.find(t => t.karakter === p)
        : null;
      const kasusCurianLaka = !!(e.dicuriSaatLaka || (m.userData && (m.userData.dicuriSaatPemilikLaka || m.userData.sedangHilangCurian)));
      const motorDiKantorPolisi = _apakahMotorBeradaDiKantorPolisi(e, m);

      if (e.status === 'jatuh_tertabrak') {
        if (!m.userData.sedangHilangCurian && m.userData && m.userData.kendaraan && m.userData.dinamika && m.userData.dinamika.sedangJatuh) {
          m.userData.kendaraan.rollJatuh = 1.32;
          if (typeof putarRodaMobil === 'function') putarRodaMobil(m, 0, 0, { kecepatan: 0, aktif: false, rollJatuh: 1.32 });
        }
        // Jika motor dicuri pencuri sementara pemiliknya kecelakaan & sudah sembuh -> langsung menuju & menunggu di Kantor Polisi!
        if (kasusCurianLaka && stTarget && stTarget.status === 'sehat' && p) {
          e.dicuriSaatLaka = true;
          e.status = 'menunggu_di_kantor_polisi';
          e.sudahDiRuangTungguPolisi = false;
          e.ruteAmbil = _buatRuteMasukMejaPolantas(p.position);
          e.idxRuteAmbil = 0;
        }
        continue;
      }

      if (e.status === 'dibawa_polisi') {
        if (kasusCurianLaka && stTarget && stTarget.status === 'sehat' && p) {
          e.dicuriSaatLaka = true;
          e.status = 'menunggu_di_kantor_polisi';
          e.sudahDiRuangTungguPolisi = false;
          e.ruteAmbil = _buatRuteMasukMejaPolantas(p.position);
          e.idxRuteAmbil = 0;
        }
        continue;
      }

      if (e.status === 'menunggu_di_kantor_polisi' && p) {
        const posTunggu = { x: 142.4, z: -181.2 };
        const jTunggu = Math.hypot(posTunggu.x - p.position.x, posTunggu.z - p.position.z);
        if (jTunggu > 1.15) {
          if (!e.ruteAmbil || !e.ruteAmbil.length) {
            e.ruteAmbil = _buatRuteMasukMejaPolantas(p.position);
            e.idxRuteAmbil = 0;
          }
          const wpT = e.ruteAmbil[Math.min(e.idxRuteAmbil, e.ruteAmbil.length - 1)] || posTunggu;
          if (typeof navigasiLangkahAI === 'function') {
            const hT = navigasiLangkahAI(p, wpT, langkah, {
              kecepatan: 4.8,
              pijakanDasar: ambilTinggi,
              aktor: [],
              kolisi3D: opsi.kolisi3D,
              stateNav: e.navAmbil,
              radiusSampai: 0.65
            });
            if (hT.sampai && e.idxRuteAmbil + 1 < e.ruteAmbil.length) e.idxRuteAmbil += 1;
            if (typeof animasikan === 'function') animasikan(p, hT.menungguPintu ? 'diam' : 'jalan', waktu, langkah);
          } else {
            const dxT = posTunggu.x - p.position.x, dzT = posTunggu.z - p.position.z;
            const lT = Math.hypot(dxT, dzT) || 1;
            const stepT = Math.min(lT, 4.8 * langkah);
            p.position.set(p.position.x + (dxT / lT) * stepT, ambilTinggi(p.position.x, p.position.z) ?? 0.1, p.position.z + (dzT / lT) * stepT);
          }
        } else {
          e.sudahDiRuangTungguPolisi = true;
          if (p.rotation) p.rotation.y = Math.PI; // menghadap meja Polisi Lalu Lintas (z=-183.4)
          if (typeof animasikan === 'function') animasikan(p, 'diam', waktu, langkah);
          // Baru boleh lanjut melapor ke Polisi Lalu Lintas SETELAH motornya sudah berada di Kantor Polisi!
          if (motorDiKantorPolisi) {
            e.status = 'lapor_polisi_lalulintas';
            e.timerLaporPolantas = 0;
            if (e.laporanAktif) e.laporanAktif.statusPolisi = 'pemilik_melapor_polantas';
          }
        }
        continue;
      }

      if (e.status === 'lapor_polisi_lalulintas' && p) {
        // Jika motor ternyata belum/tidak ada di Kantor Polisi, kembali menunggu di ruang tunggu Kantor Polisi
        if (!motorDiKantorPolisi) {
          e.status = 'menunggu_di_kantor_polisi';
          e.timerLaporPolantas = 0;
          continue;
        }
        const posMejaPolantas = { x: 142.4, z: -181.4 };
        const jMeja = Math.hypot(posMejaPolantas.x - p.position.x, posMejaPolantas.z - p.position.z);
        if (jMeja > 1.25) {
          if (!e.ruteAmbil || !e.ruteAmbil.length) {
            e.ruteAmbil = _buatRuteMasukMejaPolantas(p.position);
            e.idxRuteAmbil = 0;
          }
          const wpL = e.ruteAmbil[Math.min(e.idxRuteAmbil, e.ruteAmbil.length - 1)] || posMejaPolantas;
          if (typeof navigasiLangkahAI === 'function') {
            const hL = navigasiLangkahAI(p, wpL, langkah, {
              kecepatan: 4.5,
              pijakanDasar: ambilTinggi,
              aktor: [],
              kolisi3D: opsi.kolisi3D,
              stateNav: e.navAmbil,
              radiusSampai: 0.65
            });
            if (hL.sampai && e.idxRuteAmbil + 1 < e.ruteAmbil.length) e.idxRuteAmbil += 1;
            if (typeof animasikan === 'function') animasikan(p, hL.menungguPintu ? 'diam' : 'jalan', waktu, langkah);
          }
        } else {
          e.sudahDiRuangTungguPolisi = true;
          e.timerLaporPolantas = (e.timerLaporPolantas || 0) + langkah;
          if (p.rotation) p.rotation.y = Math.PI; // menghadap Polisi Lalu Lintas
          if (typeof animasikan === 'function') animasikan(p, 'lambai', waktu, langkah);
          if (e.timerLaporPolantas >= 1.6) {
            e.sudahLaporPolantas = true;
            e.izinAmbilPolantas = true;
            if (typeof DAFTAR_POLISI_LALULINTAS !== 'undefined' && DAFTAR_POLISI_LALULINTAS.length) {
              const uPT = DAFTAR_POLISI_LALULINTAS[0];
              if (uPT) {
                uPT.totalLaporanAmbilMotor = (uPT.totalLaporanAmbilMotor || 0) + 1;
                uPT.catatanStatus = `Izin ambil motor ${e.nama} disetujui`;
              }
            }
            if (e.laporanAktif) {
              e.laporanAktif.sudahLaporPolantas = true;
              e.laporanAktif.statusPolisi = 'disetujui_polantas_diambil';
            }
            const lokParkir = e.lokasiAmankanPolisi || { x: m.position.x, y: m.position.y, z: m.position.z };
            e.lokasiAmankanPolisi = lokParkir;
            e.status = 'menuju_kantor_polisi';
            e.ruteAmbil = _buatRuteKeluarKeParkirPolisi(p.position, lokParkir);
            e.idxRuteAmbil = 0;
          }
        }
        continue;
      }

      if (e.status === 'diamankan_polisi') {
        if (e.lokasiAmankanPolisi && !m.userData.sedangHilangCurian) {
          m.position.set(e.lokasiAmankanPolisi.x, ambilTinggi(e.lokasiAmankanPolisi.x, e.lokasiAmankanPolisi.z) ?? 0.1, e.lokasiAmankanPolisi.z);
        }
        // Begitu pengendara selesai dirawat Medis & sehat kembali (berada di luar RS):
        if (stTarget && stTarget.status === 'sehat' && p) {
          if (kasusCurianLaka) {
            // Aturan curanmor + pemilik laka: wajib ke Kantor Polisi dulu (tunggu bila motor belum tiba, atau lapor Polantas bila sudah tiba)
            e.dicuriSaatLaka = true;
            e.status = motorDiKantorPolisi ? 'lapor_polisi_lalulintas' : 'menunggu_di_kantor_polisi';
            e.timerLaporPolantas = 0;
            e.sudahDiRuangTungguPolisi = false;
            e.ruteAmbil = _buatRuteMasukMejaPolantas(p.position);
            e.idxRuteAmbil = 0;
          } else if (e.lokasiAmankanPolisi) {
            e.status = 'menuju_kantor_polisi';
            e.ruteAmbil = (typeof rencanakanRuteKeluarMasuk === 'function')
              ? rencanakanRuteKeluarMasuk(p.position, e.lokasiAmankanPolisi)
              : [e.lokasiAmankanPolisi];
            e.idxRuteAmbil = 0;
          }
        }
        continue;
      }

      if (e.status === 'menuju_kantor_polisi' && p) {
        // Proteksi aturan: jika kasus motor dicuri & pemilik laka, dilarang ambil sebelum motor ada di Kantor Polisi & sudah lapor Polantas!
        if (kasusCurianLaka && (!motorDiKantorPolisi || !e.sudahLaporPolantas)) {
          e.dicuriSaatLaka = true;
          e.status = motorDiKantorPolisi ? 'lapor_polisi_lalulintas' : 'menunggu_di_kantor_polisi';
          e.timerLaporPolantas = 0;
          e.ruteAmbil = _buatRuteMasukMejaPolantas(p.position);
          e.idxRuteAmbil = 0;
          continue;
        }
        const tujuanAmbil = e.lokasiAmankanPolisi || m.position;
        const distMotor = Math.hypot(tujuanAmbil.x - p.position.x, tujuanAmbil.z - p.position.z);
        if (distMotor <= 2.3) {
          e.status = 'naik_motor_kembali';
          e.timerNaikKembali = 0;
        } else {
          const wpA = (e.ruteAmbil && e.ruteAmbil[Math.min(e.idxRuteAmbil, e.ruteAmbil.length - 1)]) || tujuanAmbil;
          if (typeof navigasiLangkahAI === 'function') {
            const hA = navigasiLangkahAI(p, wpA, langkah, {
              kecepatan: 4.8,
              pijakanDasar: ambilTinggi,
              aktor: opsi.aktor || [],
              kolisi3D: opsi.kolisi3D,
              stateNav: e.navAmbil,
              radiusSampai: 0.7
            });
            if (hA.sampai && e.ruteAmbil && e.idxRuteAmbil + 1 < e.ruteAmbil.length) e.idxRuteAmbil += 1;
            if (typeof animasikan === 'function') animasikan(p, hA.menungguPintu ? 'diam' : 'jalan', waktu, langkah);
          } else {
            const dxA = tujuanAmbil.x - p.position.x, dzA = tujuanAmbil.z - p.position.z;
            const lA = Math.hypot(dxA, dzA) || 1;
            const stepA = Math.min(lA, 5.2 * langkah);
            p.position.set(p.position.x + (dxA / lA) * stepA, ambilTinggi(p.position.x, p.position.z) ?? 0.1, p.position.z + (dzA / lA) * stepA);
          }
        }
        continue;
      }

      if (e.status === 'naik_motor_kembali' && p) {
        e.timerNaikKembali = (e.timerNaikKembali || 0) + langkah;
        const animNaik = e.jenis === 'skuter' ? 'masuk_skuter' : 'masuk_motor';
        const pr = Math.min(1, e.timerNaikKembali / 0.75);
        const hadapM = Math.atan2(m.position.x - p.position.x, m.position.z - p.position.z);
        if (p.rotation) p.rotation.y = hadapM;
        if (typeof animasikan === 'function') animasikan(p, animNaik, pr, langkah);
        if (e.timerNaikKembali >= 0.75) {
          m.userData.kendaraanKecelakaan = false;
          m.userData.sedangKecelakaan = false;
          m.userData.sedangHilangCurian = false;
          m.userData.dicuriSaatPemilikLaka = false;
          e.dicuriSaatLaka = false;
          e.motorSudahDiKantorPolisi = false;
          e.sudahDiRuangTungguPolisi = false;
          if (din) { din.sedangJatuh = false; din.vx = 0; din.vz = 0; din.vRotY = 0; }
          if (kd) kd.rollJatuh = 0;
          if (e.laporanAktif) {
            e.laporanAktif.kendaraanDiambilPemilik = true;
            e.laporanAktif.statusPolisi = 'diambil_pemilik_kembali_aktif';
            e.laporanAktif.catatan = `${e.laporanAktif.catatan} [Pemilik sembuh${e.sudahLaporPolantas ? ', lapor Polisi Lalu Lintas,' : ''} & mengambil motor dari Kantor Polisi]`;
          }
          _daftarAktorDiKendaraan.add(p);
          _tempatkanPengemudiDiKendaraan(e, waktu, langkah);
          // Keluar dari Kantor Polisi menuju jaringan jalan raya 2 jalur lalu lanjut rute aktif semula
          e.rute = [
            { x: 172, z: -166.5 },
            { x: 172, z: -140 },
            ...e.ruteAsli
          ];
          e.idxWp = 0;
          e.kecepatanKini = 0;
          e.status = 'berkendara';
        }
        continue;
      }
      continue;
    }

    // Jika motor/skuter baru terkena benturan keras dari mobil pemain/AI -> picu mekanisme jatuh + medis + polisi amankan motor
    const dinSpeed = din ? Math.hypot(din.vx || 0, din.vz || 0) : 0;
    if ((e.jenis === 'motor' || e.jenis === 'skuter') && din && din.sedangJatuh) {
      tanganiTabrakPemotor(null, e, Math.max(12.0, dinSpeed));
      continue;
    }

    // Jika mobil sedang terpental akibat tabrakan keras, tunggu stabil lalu pulihkan adaptif
    if (din && dinSpeed > 2.0) {
      e.timerPulihTabrak = Math.max(e.timerPulihTabrak, 0.9);
      e.kecepatanKini = Math.max(0, e.kecepatanKini * 0.85);
      _tempatkanPengemudiDiKendaraan(e, waktu, langkah);
      daftarKendaraanAktif.push({ kendaraan: m, kecepatan: dinSpeed, lebar: kd.lebar || 1.9 });
      continue;
    }

    const wp = e.rute[e.idxWp] || e.rute[0];
    const dx = wp.x - m.position.x, dz = wp.z - m.position.z;
    const jarakWp = Math.hypot(dx, dz);
    if (jarakWp <= 3.2) {
      e.idxWp = (e.idxWp + 1) % e.rute.length;
    }

    const targetWp = e.rute[e.idxWp];
    const tdx = targetWp.x - m.position.x, tdz = targetWp.z - m.position.z;
    const tLen = Math.hypot(tdx, tdz) || 1;
    const dirX = tdx / tLen, dirZ = tdz / tLen;
    const nxKanan = -dirZ, nzKanan = dirX;

    // Sensor Lampu Lalu Lintas
    const cekLampu = statusLampuUntukKendaraan(m.position.x, m.position.z, dirX, dirZ);
    e.statusLampu = cekLampu.lampu;

    // Sensor Kendaraan & Pejalan Kaki di depan (Adaptive Awareness)
    let faktorSkalaKec = cekLampu.harusBerhenti ? 0 : (cekLampu.lampu === 'oranye' ? 0.45 : 1.0);
    let targetGeser = 0;
    e.sedangMenghindar = false;

    if (typeof DAFTAR_KENDARAAN_PETA !== 'undefined') {
      for (let j = 0; j < DAFTAR_KENDARAAN_PETA.length; j++) {
        const kLain = DAFTAR_KENDARAAN_PETA[j];
        if (!kLain || kLain === m || !kLain.position) continue;
        const ox = kLain.position.x - m.position.x;
        const oz = kLain.position.z - m.position.z;
        const majuProj = ox * dirX + oz * dirZ;
        const sampingProj = ox * nxKanan + oz * nzKanan;
        if (majuProj > 0.4 && majuProj < ATURAN_TRAFFIC.jarakSensorDepan && Math.abs(sampingProj) < ATURAN_TRAFFIC.lebarSensorDepan) {
          e.sedangMenghindar = true;
          if (majuProj < 6.0 && Math.abs(sampingProj) < 1.9) {
            faktorSkalaKec = Math.min(faktorSkalaKec, 0.08);
          } else {
            faktorSkalaKec = Math.min(faktorSkalaKec, 0.55);
          }
          // Menyalip / bergeser halus menjauhi posisi lateral kendaraan penghalang
          targetGeser = sampingProj >= 0 ? -1.45 : 1.45;
          break;
        }
      }
    }

    if (typeof DAFTAR_NPC_AI !== 'undefined') {
      for (let nIdx = 0; nIdx < DAFTAR_NPC_AI.length; nIdx++) {
        const npc = DAFTAR_NPC_AI[nIdx].karakter;
        if (!npc || !npc.position || _daftarAktorDiKendaraan.has(npc)) continue;
        const ox = npc.position.x - m.position.x;
        const oz = npc.position.z - m.position.z;
        const majuProj = ox * dirX + oz * dirZ;
        const sampingProj = ox * nxKanan + oz * nzKanan;
        if (majuProj > 0.5 && majuProj < ATURAN_TRAFFIC.jarakSensorPejalanKaki && Math.abs(sampingProj) < 2.2) {
          e.sedangMenghindar = true;
          faktorSkalaKec = Math.min(faktorSkalaKec, majuProj < 4.0 ? 0.15 : 0.5);
          targetGeser = sampingProj >= 0 ? -1.2 : 1.2;
          break;
        }
      }
    }

    // Pemulihan anti-stuck adaptif jika terhalang lama bukan karena lampu merah
    const perpindahan = Math.hypot(m.position.x - e.posTerakhir.x, m.position.z - e.posTerakhir.z);
    if (!cekLampu.harusBerhenti && faktorSkalaKec > 0.25 && perpindahan < 0.12 * langkah * 60 * 0.05) {
      e.timerMacet += langkah;
      if (e.timerMacet > 1.35) {
        e.timerMundur = 0.72;
        e.timerMacet = 0;
        e.geserSamping = (i % 2 === 0 ? 1 : -1) * 1.7;
      }
    } else {
      e.timerMacet = Math.max(0, e.timerMacet - langkah * 2);
    }
    e.posTerakhir.x = m.position.x;
    e.posTerakhir.z = m.position.z;

    e.geserSamping += (targetGeser - e.geserSamping) * Math.min(1, langkah * 4.5);

    let gerakDirX = dirX, gerakDirZ = dirZ;
    if (e.timerMundur > 0) {
      e.timerMundur = Math.max(0, e.timerMundur - langkah);
      gerakDirX = -dirX * 0.75 + nxKanan * (e.geserSamping >= 0 ? 0.65 : -0.65);
      gerakDirZ = -dirZ * 0.75 + nzKanan * (e.geserSamping >= 0 ? 0.65 : -0.65);
      e.kecepatanKini = -4.2;
    } else {
      const kecIngin = e.kecepatanTarget * faktorSkalaKec;
      e.kecepatanKini += (kecIngin - e.kecepatanKini) * Math.min(1, langkah * 5.2);
      const bx = dirX + nxKanan * (e.geserSamping * 0.38);
      const bz = dirZ + nzKanan * (e.geserSamping * 0.38);
      const bLen = Math.hypot(bx, bz) || 1;
      gerakDirX = bx / bLen;
      gerakDirZ = bz / bLen;
    }

    const langkahJarak = e.kecepatanKini * langkah;
    const targetRotY = Math.atan2(dirX + nxKanan * e.geserSamping * 0.22, dirZ + nzKanan * e.geserSamping * 0.22);
    if (m.rotation) {
      let diffR = targetRotY - m.rotation.y;
      while (diffR > Math.PI) diffR -= Math.PI * 2;
      while (diffR < -Math.PI) diffR += Math.PI * 2;
      m.rotation.y += diffR * Math.min(1, langkah * 6.5);
    }

    const candX = m.position.x + gerakDirX * Math.abs(langkahJarak) * (e.timerMundur > 0 ? 1 : Math.sign(e.kecepatanKini || 1));
    const candZ = m.position.z + gerakDirZ * Math.abs(langkahJarak) * (e.timerMundur > 0 ? 1 : Math.sign(e.kecepatanKini || 1));

    if (typeof gerakMobilDenganKolisi3D === 'function') {
      const r3 = gerakMobilDenganKolisi3D({
        x: m.position.x,
        y: m.position.y,
        z: m.position.z,
        nx: candX,
        nz: candZ,
        rotY: m.rotation ? m.rotation.y : targetRotY,
        lebar: kd.lebar || (e.jenis === 'mobil' ? 1.96 : 0.85),
        panjang: kd.panjang || (e.jenis === 'mobil' ? 4.30 : 1.95),
        tinggi: kd.tinggi || 1.48,
        kecepatan: Math.abs(e.kecepatanKini),
        pijakanDasar: ambilTinggi,
        konteks: {
          abaikanKendaraan: m,
          kolisiAktif: opsi.kolisiAktif !== false,
          waktu
        }
      });
      m.position.set(r3.x, r3.lantaiY ?? m.position.y, r3.z);
      if (r3.terbentur && e.timerMundur <= 0 && !cekLampu.harusBerhenti) {
        e.geserSamping = (e.geserSamping >= 0 ? -1 : 1) * 1.6;
        if (r3.daftarTumbukan && r3.daftarTumbukan.length && din) {
          const tb = r3.daftarTumbukan[0];
          const entriB = tb.target && tb.target.userData && tb.target.userData.kendaraanAI;
          if (e.jenis === 'mobil' && entriB && (entriB.jenis === 'motor' || entriB.jenis === 'skuter') && entriB.status === 'berkendara') {
            tanganiTabrakPemotor(m, entriB, Math.max(12.0, Math.abs(e.kecepatanKini)));
          }
          const kecBentur = Math.max(3.5, Math.abs(e.kecepatanKini) * 0.65);
          din.vx = (tb.nx || -gerakDirX) * kecBentur;
          din.vz = (tb.nz || -gerakDirZ) * kecBentur;
          din.vRotY = (e.geserSamping >= 0 ? 1 : -1) * 1.6;
          if (e.jenis === 'motor' || e.jenis === 'skuter') {
            din.sedangJatuh = true;
            din.arahRollJatuh = e.geserSamping >= 0 ? 1 : -1;
            if (entriB && entriB.jenis === 'mobil') {
              tanganiTabrakPemotor(tb.target, e, Math.max(12.0, Math.abs(e.kecepatanKini)));
            }
          }
          e.timerPulihTabrak = 1.2;
          e.kecepatanKini *= 0.2;
          e.kondisi = Math.max(18, (e.kondisi ?? 100) - 12);
        }
      }
    } else {
      m.position.set(candX, ambilTinggi(candX, candZ) ?? m.position.y, candZ);
    }

    if (typeof putarRodaMobil === 'function') {
      putarRodaMobil(m, langkah, e.geserSamping * 0.25, {
        kecepatan: Math.abs(e.kecepatanKini),
        aktif: Math.abs(e.kecepatanKini) > 0.3,
        lampuAktif: opsi.malam || false
      });
    }
    if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(m);
    _tempatkanPengemudiDiKendaraan(e, waktu, langkah);

    // Konsumsi BBM, keausan mesin, & deteksi ranjau paku saat berkendara normal
    const jarakTempuh = Math.abs(e.kecepatanKini || 0) * langkah;
    if ((e._cooldownPaku || 0) > 0) e._cooldownPaku = Math.max(0, e._cooldownPaku - langkah);
    if (jarakTempuh > 0.001) {
      const lajuBbm = (typeof ATURAN_SPBU !== 'undefined' && ATURAN_SPBU.lajuKonsumsiPerMeter) || 0.045;
      e.bbm = Math.max(5, (e.bbm ?? 80) - jarakTempuh * lajuBbm);
      const lajuAus = e.jenis === 'mobil'
        ? ((typeof ATURAN_BENGKEL_MOBIL !== 'undefined' && ATURAN_BENGKEL_MOBIL.lajuAusPerMeter) || 0.014)
        : ((typeof ATURAN_BENGKEL_MOTOR !== 'undefined' && ATURAN_BENGKEL_MOTOR.lajuAusPerMeter) || 0.015);
      e.kondisi = Math.max(15, (e.kondisi ?? 90) - jarakTempuh * lajuAus);
    }
    if (typeof periksaRanjauPakuKendaraan === 'function') {
      const kenaPaku = periksaRanjauPakuKendaraan(e);
      if (kenaPaku) continue;
    }
    // Pengalihan otomatis ke SPBU / Bengkel bila sedang di koridor utara (pause saat prosesi pemakaman aktif!)
    const sedangDuka = typeof apakahSedangProsesPemakaman === 'function' && apakahSedangProsesPemakaman();
    const autoIzinkan = !sedangDuka && (typeof ATURAN_KEBAKARAN === 'undefined' ? true : ATURAN_KEBAKARAN.autoAktif);
    if (autoIzinkan && waktu > 30 && m.position.z < 5 && m.position.x > 140) {
      if (e.bbm <= ((typeof ATURAN_SPBU !== 'undefined' && ATURAN_SPBU.ambangIsiAuto) || 22) && typeof daftarkanKendaraanKeSPBU === 'function') {
        if (daftarkanKendaraanKeSPBU(e, { dekat: false })) continue;
      }
      if (e.kondisi <= 35) {
        if (e.jenis === 'mobil' && typeof daftarkanMobilKeBengkel === 'function') {
          if (daftarkanMobilKeBengkel(e, 'overheat_mesin', { dekat: false })) continue;
        } else if ((e.jenis === 'motor' || e.jenis === 'skuter') && typeof daftarkanMotorKeBengkel === 'function') {
          if (daftarkanMotorKeBengkel(e, 'mesin_brebet', { dekat: false })) continue;
        }
      }
    }
    daftarKendaraanAktif.push({
      kendaraan: m,
      kecepatan: Math.abs(e.kecepatanKini),
      lebar: kd.lebar || (e.jenis === 'mobil' ? 1.96 : 0.85)
    });
  }

  // Sertakan kendaraan pemain bila sedang dikendarai ke pemeriksaan tabrakan NPC
  if (opsi.kendaraanPemain && opsi.kendaraanPemain.position) {
    const kdP = (opsi.kendaraanPemain.userData && opsi.kendaraanPemain.userData.kendaraan) || {};
    daftarKendaraanAktif.push({
      kendaraan: opsi.kendaraanPemain,
      kecepatan: Math.abs(opsi.kecepatanPemain || 0),
      lebar: kdP.lebar || 1.96
    });
  }

  periksaTabrakanKendaraanKeNPC(daftarKendaraanAktif, langkah);
}

function ambilRingkasanTrafficAI() {
  const daftarSimpang = Object.keys(STATUS_SIMPANG_LALU_LINTAS).map(id => ({
    id,
    barat_timur: STATUS_SIMPANG_LALU_LINTAS[id].barat_timur,
    utara_selatan: STATUS_SIMPANG_LALU_LINTAS[id].utara_selatan
  }));
  return {
    totalKendaraan: DAFTAR_KENDARAAN_TRAFFIC_AI.length,
    kendaraan: DAFTAR_KENDARAAN_TRAFFIC_AI.map(e => ({
      id: e.id,
      nama: e.nama,
      jenis: e.jenis,
      status: e.status,
      kendaraanKecelakaan: !!(e.kendaraan && e.kendaraan.userData && e.kendaraan.userData.kendaraanKecelakaan),
      kecepatan: Math.round(Math.abs(e.kecepatanKini) * 10) / 10,
      lampu: e.statusLampu,
      menghindar: e.sedangMenghindar
    })),
    simpang: daftarSimpang,
    totalLaka: DAFTAR_LAPORAN_LAKA_POLISI.length,
    laporanLaka: DAFTAR_LAPORAN_LAKA_POLISI.slice(-5)
  };
}
