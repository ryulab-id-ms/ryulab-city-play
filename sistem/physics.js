// ============================================================================
// SISTEM ATURAN PHYSICS 3D (DARAT, LERENG/MEDAN, KENDARAAN, & AIR)
// Mengelola gravitasi, gaya apung Archimedes di air, hambatan hidrodinamik,
// batas kemiringan tebing, keselarasan 4 roda pada medan, serta respons tumbukan.
// ============================================================================

const ATURAN_PHYSICS = {
  gravitasi: {
    percepatan: 24,
    kecepatanJatuhMaks: 42
  },
  karakter: {
    massa: 68,
    kecepatanJalan: 4.5,
    kecepatanLari: 13.5,
    kecepatanJongkok: 2.4,
    kecepatanTiarap: 1.5,
    kecepatanJalanDunia: 2.0,
    kecepatanLariDunia: 5.0,
    kecepatanLompat: 9.2,
    kecepatanBerenang: 3.6,
    kecepatanBerenangCepat: 6.2,
    hambatanUdara: 0.04,
    redamanPutar: 14,
    batasKemiringanJalan: 1.45
  },
  kendaraan: {
    massa: 1350,
    akselerasi: 18,
    akselerasiTurbo: 36,
    gayaRem: 34,
    kecepatanMaks: 26,
    kecepatanTurbo: 46,
    kecepatanMundur: 12,
    gesekanBan: 9,
    hambatanUdara: 0.015,
    panjangSumbu: 2.64,
    lebarSumbu: 1.76,
    stirMaks: 0.52,
    batasTanjakan: 1.15,
    batasUndakanTebing: 1.35,
    redamanSuspensi: 16,
    motor: {
      massa: 175,
      akselerasi: 24,
      akselerasiTurbo: 44,
      gayaRem: 42,
      kecepatanMaks: 30,
      kecepatanTurbo: 52,
      kecepatanMundur: 8,
      gesekanBan: 8,
      panjangSumbu: 1.46,
      lebarSumbu: 0.44,
      stirMaks: 0.58
    },
    skuter: {
      massa: 115,
      akselerasi: 21,
      akselerasiTurbo: 38,
      gayaRem: 36,
      kecepatanMaks: 25,
      kecepatanTurbo: 44,
      kecepatanMundur: 7,
      gesekanBan: 7,
      panjangSumbu: 1.38,
      lebarSumbu: 0.42,
      stirMaks: 0.64
    },
    wheelie: {
      motor: {
        sudutMaks: 0.46,
        sudutPuncakKecepatan: 0.30,
        kecepatanMin: 1.2,
        kecepatanPuncak: 18,
        kekakuan: 54,
        redaman: 11.5,
        faktorKemudi: 0.44,
        impulsTurun: 0.055
      },
      skuter: {
        sudutMaks: 0.28,
        sudutPuncakKecepatan: 0.18,
        kecepatanMin: 1.4,
        kecepatanPuncak: 15,
        kekakuan: 48,
        redaman: 12.0,
        faktorKemudi: 0.52,
        impulsTurun: 0.042
      }
    },
    suspensi: {
      kekakuan: 130,
      redaman: 14,
      maksKompresi: 0.09,
      sensitivitasAksel: 0.0028,
      sensitivitasBentur: 0.042
    }
  },
  air: {
    mukaAir: typeof MUKA_AIR !== 'undefined' ? MUKA_AIR : -1.2,
    ambangDangkal: 0.20,
    ambangBerenang: 0.68,
    ambangApungMobil: 0.50,
    kedalamanApungKarakter: 1.12,
    kedalamanApungMobil: 0.56,
    gayaApungKarakter: 32,
    gayaApungMobil: 28,
    hambatanAirKarakter: 6.5,
    hambatanAirMobil: 3.6,
    pengaliKecepatanDangkal: 0.76,
    pengaliKecepatanBerenang: 0.72,
    pengaliKecepatanAirMobil: 0.44,
    amplitudoGelombang: 0.045,
    frekuensiGelombang: 2.4
  },
  tumbukan: {
    koefisienPantul: 0.16,
    koefisienPantulKendaraan: 0.28,
    redamanGeserDinding: 0.62,
    gesekanKendaraanTerdorong: 11.5,
    gesekanMotorJatuh: 6.4,
    massaObjekRingan: 45,
    ambangImpakSedang: 6.2,
    ambangImpakJatuhMotor: 10.5,
    ambangImpakJatuhSkuter: 9.2,
    ambangWheelieJatuh: 7.2
  }
};

function _bacaMukaAir(konteks = {}) {
  if (Number.isFinite(konteks.mukaAir)) return konteks.mukaAir;
  if (typeof MUKA_AIR !== 'undefined' && Number.isFinite(MUKA_AIR)) return MUKA_AIR;
  return ATURAN_PHYSICS.air.mukaAir;
}

// Ambil ketinggian dasar medan nyata (termasuk dasar sungai/danau agar fisik masuk ke air aktif)
function ambilTinggiDasarFisik(x, z, konteks = {}) {
  const pDasar = konteks.pijakanDasar || konteks.pijakan;
  const pakaiNyata = !konteks.abaikanAir && typeof tinggiTanahNyataPeta === 'function';
  if (pakaiNyata && (!pDasar || pDasar === (typeof tinggiPermukaanPeta !== 'undefined' ? tinggiPermukaanPeta : null))) {
    return tinggiTanahNyataPeta(x, z);
  }
  if (typeof pDasar === 'function') {
    return pDasar(x, z);
  }
  return 0;
}

// Evaluasi permukaan darat & air pada koordinat (x, z)
function evaluasiPermukaanFisik(x, z, konteks = {}) {
  const h = ambilTinggiDasarFisik(x, z, konteks);
  if (h === null || h === undefined || !Number.isFinite(h)) return null;
  const cekAir = konteks.airAktif !== false;
  const mukaAir = cekAir ? _bacaMukaAir(konteks) : -Infinity;
  const kedalaman = cekAir ? Math.max(0, mukaAir - h) : 0;
  return {
    tinggiDasar: h,
    mukaAir,
    kedalaman,
    diAir: kedalaman > 0.01,
    diAirDangkal: kedalaman > ATURAN_PHYSICS.air.ambangDangkal,
    diAirDalam: kedalaman >= ATURAN_PHYSICS.air.ambangBerenang
  };
}

// Terapkan gaya apung Archimedes, hambatan air, & kontrol berenang karakter saat masuk ke air
function perbaruiFisikaAirKarakter(opsi, permukaan) {
  const A = ATURAN_PHYSICS;
  const skala = opsi.skala || 1;
  const dt = Math.max(0.0001, Math.min(0.05, opsi.dt || 0.016));
  const waktu = opsi.waktu || 0;
  const x = opsi.x || 0;
  const z = opsi.z || 0;
  let y = opsi.y || 0;
  let vy = opsi.kecepatanY || 0;

  if (!permukaan) {
    return { y, kecepatanY: vy, diAir: false, berenang: false, dangkal: false, faktorLaju: 1, gerakAir: null };
  }

  const kd = permukaan.kedalaman;
  const ambangRenang = A.air.ambangBerenang * skala;
  const ambangDangkal = A.air.ambangDangkal * skala;

  if (kd >= ambangRenang) {
    // Mengapung & berenang di air dalam: dorong lembut menuju permukaan air sesuai posisi dada
    const gelombang = Math.sin(waktu * A.air.frekuensiGelombang + x * 0.4 + z * 0.4) * A.air.amplitudoGelombang;
    const targetApung = permukaan.mukaAir - A.air.kedalamanApungKarakter * skala + gelombang;
    const simpangan = targetApung - y;
    const dorongAtas = opsi.inginNaik ? 8.5 : 0;
    const aksApung = simpangan * A.air.gayaApungKarakter - vy * A.air.hambatanAirKarakter + dorongAtas;
    vy += aksApung * dt;
    vy = Math.max(-9, Math.min(9, vy));
    y = Math.max(permukaan.tinggiDasar + 0.02, y + vy * dt);
    return {
      y,
      kecepatanY: vy,
      diAir: true,
      berenang: true,
      dangkal: false,
      faktorLaju: opsi.lari ? A.karakter.kecepatanBerenangCepat / A.karakter.kecepatanLari : A.air.pengaliKecepatanBerenang,
      gerakAir: opsi.bergerak ? 'berenang' : 'mengambang',
      kedalaman: kd
    };
  }

  if (kd > ambangDangkal) {
    return {
      y,
      kecepatanY: vy,
      diAir: true,
      berenang: false,
      dangkal: true,
      faktorLaju: A.air.pengaliKecepatanDangkal,
      gerakAir: null,
      kedalaman: kd
    };
  }

  return { y, kecepatanY: vy, diAir: false, berenang: false, dangkal: false, faktorLaju: 1, gerakAir: null, kedalaman: kd };
}

// Hitung posisi vertikal (Y), sudut tanjakan (pitch X), & kemiringan samping (roll Z) mobil dari 4 titik roda
function hitungOrientasiMedan4Roda(x, z, rotY = 0, opsi = {}, konteks = {}) {
  const A = ATURAN_PHYSICS;
  const hx = opsi.lebarSumbu ? opsi.lebarSumbu * 0.5 : 0.88;
  const hz = opsi.panjangSumbu ? opsi.panjangSumbu * 0.5 : 1.32;
  const c = Math.cos(rotY);
  const s = Math.sin(rotY);

  const baca = (lx, lz) => {
    const wx = x + lx * c + lz * s;
    const wz = z - lx * s + lz * c;
    return evaluasiPermukaanFisik(wx, wz, konteks);
  };

  const pC = baca(0, 0);
  if (!pC) return null;
  const pFL = baca(hx, hz) || pC;
  const pFR = baca(-hx, hz) || pC;
  const pRL = baca(hx, -hz) || pC;
  const pRR = baca(-hx, -hz) || pC;

  const yMin = Math.min(pFL.tinggiDasar, pFR.tinggiDasar, pRL.tinggiDasar, pRR.tinggiDasar, pC.tinggiDasar);
  const yMax = Math.max(pFL.tinggiDasar, pFR.tinggiDasar, pRL.tinggiDasar, pRR.tinggiDasar, pC.tinggiDasar);

  const gelombang = Math.sin((opsi.waktu || 0) * A.air.frekuensiGelombang + x * 0.3) * A.air.amplitudoGelombang;
  const yRodaEfektif = (p) => {
    if (p.kedalaman >= A.air.ambangApungMobil) {
      return Math.max(p.tinggiDasar + 0.04, p.mukaAir - A.air.kedalamanApungMobil + gelombang);
    }
    return p.tinggiDasar;
  };

  const yFL = yRodaEfektif(pFL);
  const yFR = yRodaEfektif(pFR);
  const yRL = yRodaEfektif(pRL);
  const yRR = yRodaEfektif(pRR);
  const yCenterEf = yRodaEfektif(pC);

  const yDepan = (yFL + yFR) * 0.5;
  const yBelakang = (yRL + yRR) * 0.5;
  const yKiri = (yFL + yRL) * 0.5;
  const yKanan = (yFR + yRR) * 0.5;

  const mengapung = pC.kedalaman >= A.air.ambangApungMobil;
  const batasSudutPitch = mengapung ? 0.16 : 0.72;
  const batasSudutRoll = mengapung ? 0.14 : 0.62;

  const pitchTarget = Math.max(-batasSudutPitch, Math.min(batasSudutPitch, -Math.atan2(yDepan - yBelakang, 2 * hz)));
  const rollTarget = Math.max(-batasSudutRoll, Math.min(batasSudutRoll, Math.atan2(yKiri - yKanan, 2 * hx)));

  // Rata-rata bidang 4 roda + jaminan dasar tengah tidak tenggelam di puncak gundukan/lereng
  const yBidang = (yFL + yFR + yRL + yRR) * 0.25;
  const yTarget = mengapung ? Math.max(yBidang, yCenterEf) : Math.max(yBidang, yCenterEf - 0.04);

  return {
    yTarget,
    pitchTarget,
    rollTarget,
    tinggiDasar: pC.tinggiDasar,
    mukaAir: pC.mukaAir,
    kedalaman: pC.kedalaman,
    diAir: pC.diAir,
    mengapung,
    bedaTinggiTepi: yMax - yMin
  };
}

// Perbarui laju mobil/motor/skuter sesuai gaya penggerak, gesekan ban, aerodinamika udara, & hambatan air
function perbaruiDinamikaLajuMobil({ kecepatan = 0, gas = 0, turbo = false, rem = false, mengapung = false, diAir = false, jenis = 'mobil', dt = 0.016 }) {
  const V = ATURAN_PHYSICS.kendaraan;
  const W = ATURAN_PHYSICS.air;
  const spec = (jenis === 'skuter' && V.skuter) || (jenis === 'motor' && V.motor) || V;
  let v = kecepatan;

  const pengaliAir = mengapung ? W.pengaliKecepatanAirMobil : (diAir ? 0.72 : 1.0);
  const maksMaju = (turbo ? spec.kecepatanTurbo : spec.kecepatanMaks) * pengaliAir;
  const maksMundur = spec.kecepatanMundur * pengaliAir;
  const aks = (turbo ? spec.akselerasiTurbo : spec.akselerasi) * (mengapung ? 0.65 : 1.0);
  const gayaRem = spec.gayaRem || V.gayaRem;
  const gesekanBan = spec.gesekanBan || V.gesekanBan;

  if (gas > 0) {
    v = Math.min(maksMaju, v + aks * gas * dt);
  } else if (gas < 0) {
    if (v > 0.4) {
      v = Math.max(0, v - gayaRem * (mengapung ? 0.55 : 1.0) * dt);
    } else {
      v = Math.max(-maksMundur, v - (spec.akselerasi || V.akselerasi) * 0.7 * (mengapung ? 0.65 : 1.0) * dt);
    }
  } else {
    const gesek = gesekanBan * (mengapung ? 0.45 : 1.0);
    if (Math.abs(v) <= gesek * dt) v = 0;
    else v -= Math.sign(v) * gesek * dt;
  }

  // Hambatan hidrodinamik air & drag udara
  if (mengapung || diAir) {
    const dragAir = (mengapung ? W.hambatanAirMobil : W.hambatanAirMobil * 0.45) * dt;
    v *= Math.max(0.2, 1 - dragAir);
  } else {
    v *= Math.max(0, 1 - V.hambatanUdara * Math.abs(v) * dt * 0.04);
  }

  return v;
}

// Simulasi pegas & peredam shockbreaker depan-belakang (dive saat ngerem, squat saat gas/turbo, & pantulan medan)
function perbaruiFisikaSuspensiKendaraan(state, masukan = {}) {
  const S = ATURAN_PHYSICS.kendaraan.suspensi;
  const st = state || { depan: 0, belakang: 0, vDepan: 0, vBelakang: 0 };
  const langkah = Math.max(0.001, Math.min(0.05, masukan.dt || 0.016));
  const adalahSkuter = masukan.jenis === 'skuter';
  const adalahMotor = masukan.jenis === 'motor' || adalahSkuter;
  const pengali = adalahSkuter ? 1.45 : (adalahMotor ? 1.35 : 0.65);
  const kekakuan = adalahSkuter ? S.kekakuan * 0.85 : S.kekakuan;
  const redaman = adalahSkuter ? S.redaman * 0.84 : S.redaman;
  const aks = Math.max(-45, Math.min(45, masukan.akselerasi || 0));
  const v = Math.abs(masukan.kecepatan || 0);
  const impulsMedan = Math.max(-1.6, Math.min(1.6, masukan.impulsMedan || 0));
  const getarJalan = v > 0.8 ? Math.sin((masukan.waktu || 0) * (10 + v * 0.45)) * Math.min(0.012, v * 0.0004) : 0;

  // Rem -> depan menukik kompresi (+), Gas/Turbo -> belakang tertekan (+) & depan terangkat (-)
  const bebanAksel = aks * S.sensitivitasAksel * pengali;
  const targetDepan = -bebanAksel + impulsMedan * S.sensitivitasBentur * pengali + getarJalan;
  const targetBelakang = bebanAksel * 0.92 + impulsMedan * S.sensitivitasBentur * pengali - getarJalan * 0.8;

  const langkahPegas = (pos, vel, target) => {
    const gaya = (target - pos) * kekakuan - vel * redaman;
    const velBaru = vel + gaya * langkah;
    const posBaru = Math.max(-S.maksKompresi, Math.min(S.maksKompresi, pos + velBaru * langkah));
    return [posBaru, velBaru];
  };

  [st.depan, st.vDepan] = langkahPegas(st.depan || 0, st.vDepan || 0, targetDepan);
  [st.belakang, st.vBelakang] = langkahPegas(st.belakang || 0, st.vBelakang || 0, targetBelakang);
  return st;
}

// Fisika wheelie motor/skuter terukur: mengangkat ban depan saat SPACE/turbo secara terkontrol di titik keseimbangan
function perbaruiFisikaWheelie(stateWheelie, masukan = {}) {
  const WAll = ATURAN_PHYSICS.kendaraan.wheelie;
  const spec = masukan.jenis === 'skuter' ? WAll.skuter : WAll.motor;
  const st = stateWheelie || { sudut: 0, vSudut: 0, aktif: false, menyentuhTanah: false, impulsTurun: 0 };
  const dt = Math.max(0.001, Math.min(0.05, masukan.dt || 0.016));
  const v = masukan.kecepatan || 0;
  const vAbs = Math.abs(v);
  const sudutLalu = st.sudut || 0;

  let target = 0;
  const bolehStanding = (masukan.jenis === 'motor' || masukan.jenis === 'skuter')
    && !!masukan.turbo
    && (masukan.gas === undefined || masukan.gas >= 0)
    && !masukan.rem
    && !masukan.mengapung
    && !masukan.jatuh
    && v >= -0.2;

  if (bolehStanding && vAbs >= 0.15) {
    // Torsi puncak pada akselerasi awal-menengah lalu merata terukur pada kecepatan puncak agar tidak terbalik
    const rasioNaik = Math.min(1, Math.max(0.22, (vAbs + 1.2) / spec.kecepatanMin) * 0.45 + Math.min(1, vAbs / spec.kecepatanPuncak) * 0.55);
    const batasAero = vAbs > spec.kecepatanPuncak
      ? Math.max(0, Math.min(1, (vAbs - spec.kecepatanPuncak) / 24))
      : 0;
    const targetKecepatan = spec.sudutMaks + (spec.sudutPuncakKecepatan - spec.sudutMaks) * batasAero;
    const penahanBelok = Math.max(0.55, 1 - Math.abs(masukan.sudutStir || 0) * 0.9);
    target = targetKecepatan * rasioNaik * penahanBelok;
  }

  const kekakuan = masukan.rem ? spec.kekakuan * 1.9 : (bolehStanding ? spec.kekakuan : spec.kekakuan * 1.35);
  const redaman = masukan.rem ? spec.redaman * 1.25 : spec.redaman;
  const gaya = (target - sudutLalu) * kekakuan - (st.vSudut || 0) * redaman;
  let vSudutBaru = (st.vSudut || 0) + gaya * dt;
  let sudutBaru = sudutLalu + vSudutBaru * dt;

  // Pembatas sudut aman terukur agar motor tidak jungkir balik 90 derajat
  const batasAtas = spec.sudutMaks + 0.03;
  if (sudutBaru > batasAtas) {
    sudutBaru = batasAtas;
    if (vSudutBaru > 0) vSudutBaru *= -0.15;
  }

  let menyentuhTanah = false;
  let impulsTurun = 0;
  if (sudutBaru <= 0) {
    if (sudutLalu > 0.05) {
      menyentuhTanah = true;
      impulsTurun = Math.max(0.018, Math.min(spec.impulsTurun, Math.abs(vSudutBaru) * 0.022 + sudutLalu * 0.06));
    }
    sudutBaru = 0;
    if (vSudutBaru < 0) vSudutBaru = 0;
  }

  st.sudut = sudutBaru;
  st.vSudut = vSudutBaru;
  st.target = target;
  st.aktif = sudutBaru > 0.06;
  st.menyentuhTanah = menyentuhTanah;
  st.impulsTurun = impulsTurun;
  return st;
}

// Hitung impuls & transfer momentum realistis saat kendaraan menabrak kendaraan lain atau objek ber-massa
function hitungImpulsTabrakanKendaraan({
  mA = 1350,
  vAx = 0,
  vAz = 0,
  mB = 1350,
  vBx = 0,
  vBz = 0,
  nx = 0,
  nz = 1,
  xA = 0,
  zA = 0,
  xB = 0,
  zB = 0,
  restitusi
} = {}) {
  const len = Math.hypot(nx, nz) || 1;
  const ux = nx / len;
  const uz = nz / len;
  // nx, nz mengarah mendorong A menjauh dari B -> arah dorong pada B adalah (-ux, -uz)
  const relVx = vAx - vBx;
  const relVz = vAz - vBz;
  const velSep = relVx * ux + relVz * uz; // negatif jika A mendekati B
  const e = Number.isFinite(restitusi) ? restitusi : ATURAN_PHYSICS.tumbukan.koefisienPantulKendaraan;
  const invMA = mA > 0 ? 1 / mA : 0;
  const invMB = mB > 0 ? 1 / mB : 0;
  const denom = invMA + invMB || 1;

  const lajuMendekat = Math.max(0, -velSep);
  const doronganMin = 1.6;
  const j = (1 + e) * Math.max(lajuMendekat, doronganMin) / denom;

  const vAxBaru = vAx + j * invMA * ux;
  const vAzBaru = vAz + j * invMA * uz;
  const vBxBaru = vBx - j * invMB * ux;
  const vBzBaru = vBz - j * invMB * uz;

  // Torsi putar (yaw) jika titik tabrakan meleset dari pusat massa B
  const rx = xA - xB;
  const rz = zA - zB;
  const rLen = Math.hypot(rx, rz) || 1;
  const silang = (rx / rLen) * (-uz) - (rz / rLen) * (-ux);
  const kecepatanTumbuk = Math.max(lajuMendekat, Math.hypot(vAx, vAz) * 0.45);
  const impulsYawB = silang * kecepatanTumbuk * Math.min(1.6, mA / Math.max(80, mB)) * 0.45;

  return {
    vAx: vAxBaru,
    vAz: vAzBaru,
    vBx: vBxBaru,
    vBz: vBzBaru,
    impulsYawB,
    kekuatanBenturan: Math.max(lajuMendekat, Math.hypot(vAx - vBx, vAz - vBz) * 0.5),
    rasioMassaB: (invMB) / denom
  };
}

// Ambil massa standar suatu kendaraan atau properti dinamis
function ambilMassaKendaraan(obj) {
  const V = ATURAN_PHYSICS.kendaraan;
  if (!obj) return V.massa;
  const kd = obj.userData && obj.userData.kendaraan;
  if (kd) {
    if (Number.isFinite(kd.massa)) return kd.massa;
    if (kd.jenis === 'skuter') return V.skuter.massa;
    if (kd.jenis === 'motor') return V.motor.massa;
    if (kd.jenis === 'ambulan') return 2250;
    return V.massa;
  }
  const massaUd = obj.userData && obj.userData.massa;
  if (Number.isFinite(massaUd)) return massaUd;
  return ATURAN_PHYSICS.tumbukan.massaObjekRingan;
}
