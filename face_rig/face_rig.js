// ============================================================================
// SISTEM FACE RIG TERMODULAR (folder face_rig/)
// Mengelola kelopak mata & kedipan, gerakan mulut saat berbicara, dan mimik wajah
// (netral, senang, bahagia, tertawa, sedih, murung, marah, kaget) per file.
// ============================================================================

const ATURAN_FACE_RIG = {
  intervalKedipMin: 2.4,
  intervalKedipMaks: 4.6,
  durasiKedip: 0.16,
  lajuBicara: 12.5,
  kelopakTerbukaRotX: -1.52,
  kelopakTertutupRotX: 0.42,
  kelopakBawahTerbukaRotX: 1.52,
  kelopakBawahTertutupRotX: -0.05
};

const DAFTAR_EKSPRESI_WAJAH = {};
const URUTAN_EKSPRESI_WAJAH = [];
const PENGOLAH_WAJAH = {};

function tambahEkspresiWajah(nama, label, pembuat) {
  if (!DAFTAR_EKSPRESI_WAJAH[nama]) URUTAN_EKSPRESI_WAJAH.push(nama);
  DAFTAR_EKSPRESI_WAJAH[nama] = { nama, label, pembuat };
}

function tambahPengolahWajah(nama, fn) {
  PENGOLAH_WAJAH[nama] = fn;
}

function buatStateFaceRig() {
  return {
    mimik: 'netral',
    berbicara: false,
    fonemBicara: null,
    fonemAktif: null,
    kedipAuto: true,
    tutupKelopakManual: 0,
    bukaMulutManual: 0,
    waktuKedipBerikut: 2.2,
    sisaKedip: 0
  };
}

function picuKedipWajah(state) {
  if (!state) return;
  state.sisaKedip = ATURAN_FACE_RIG.durasiKedip;
}

function perbaruiStateFaceRig(state, dt = 0.016) {
  if (!state) return state;
  const langkah = Math.max(0, Math.min(0.1, dt));
  if (state.sisaKedip > 0) {
    state.sisaKedip = Math.max(0, state.sisaKedip - langkah);
  } else if (state.kedipAuto !== false) {
    state.waktuKedipBerikut -= langkah;
    if (state.waktuKedipBerikut <= 0) {
      state.sisaKedip = ATURAN_FACE_RIG.durasiKedip;
      const rentang = ATURAN_FACE_RIG.intervalKedipMaks - ATURAN_FACE_RIG.intervalKedipMin;
      state.waktuKedipBerikut = ATURAN_FACE_RIG.intervalKedipMin + Math.random() * rentang;
    }
  }
  return state;
}

function buatTargetFaceRigDefault(wajah) {
  return {
    kelopakTutup: 0,
    sipitBawah: 0,
    sipitMataY: 1,
    mataMode: 'normal',
    irisOffsetX: 0,
    irisOffsetY: 0,
    irisScale: 1,
    tampilAirMata: 0,
    tampilLuka: false,
    tampilMemar: false,
    tampilRona: false,
    tampilKeringat: false,
    alisY: 0,
    alisMiring: 0,      // + inner naik (sedih/murung), - inner turun (marah)
    alisAsimetriY: 0,
    alisAsimetriMiring: 0,
    mulutMode: (wajah && wajah.tipeMulut) || 'lebar',
    mulutScaleX: 1,
    mulutScaleY: 0.72,
    mulutY: 0,
    mulutOffsetX: 0,
    mulutRoll: 0,
    bibirScaleX: 1,
    bibirScaleY: 1,
    bibirFlipSedih: false,
    gigiRapat: false,
    tampilGigi: false,
    tampilLidah: false,
    kepalaPitch: 0,
    kepalaRoll: 0,
    kepalaYaw: 0
  };
}

function perbaruiFaceRig(karakter, state, waktu = 0) {
  const wajah = karakter && karakter.userData && karakter.userData.wajah;
  if (!wajah) return null;

  const st = state || buatStateFaceRig();
  const hasil = buatTargetFaceRigDefault(wajah);

  const ekspresi = DAFTAR_EKSPRESI_WAJAH[st.mimik] || DAFTAR_EKSPRESI_WAJAH.netral;
  if (ekspresi && typeof ekspresi.pembuat === 'function') {
    ekspresi.pembuat(hasil, waktu, st, wajah);
  }

  if (typeof PENGOLAH_WAJAH.kelopak_kedip === 'function') {
    PENGOLAH_WAJAH.kelopak_kedip(wajah, hasil, st, waktu);
  }
  if (typeof PENGOLAH_WAJAH.mulut_bicara === 'function') {
    PENGOLAH_WAJAH.mulut_bicara(wajah, hasil, st, waktu);
  }

  // Terapkan ekspresi alis (termasuk dukungan asimetri untuk ekspresi curiga/meremehkan/bingung)
  if (Array.isArray(wajah.alis)) {
    for (let i = 0; i < wajah.alis.length; i++) {
      const a = wajah.alis[i];
      if (!a || !a.mesh) continue;
      const yTotal = Math.max(-0.024, Math.min(0.015, (hasil.alisY || 0) + a.sisi * (hasil.alisAsimetriY || 0)));
      const miringTotal = (hasil.alisMiring || 0) + a.sisi * (hasil.alisAsimetriMiring || 0);
      if (a.mesh.position) a.mesh.position.y = a.dasarY + yTotal;
      if (a.mesh.rotation) a.mesh.rotation.z = a.dasarRz - a.sisi * miringTotal;
    }
  }

  // Terapkan kelopak, iris (offset X/Y & dilatasi pupil), mata silang (tewas), & air mata (menangis)
  if (Array.isArray(wajah.mata)) {
    const modeSilang = hasil.mataMode === 'silang';
    const tAtas = modeSilang ? 0 : Math.max(0, Math.min(1, hasil.kelopakTutup));
    const tBawah = modeSilang ? 0 : Math.max(0, Math.min(1, Math.max(hasil.sipitBawah, Math.max(0, tAtas - 0.45) * 0.85)));
    const rotAtas = ATURAN_FACE_RIG.kelopakTerbukaRotX + (ATURAN_FACE_RIG.kelopakTertutupRotX - ATURAN_FACE_RIG.kelopakTerbukaRotX) * tAtas;
    const rotBawah = ATURAN_FACE_RIG.kelopakBawahTerbukaRotX + (ATURAN_FACE_RIG.kelopakBawahTertutupRotX - ATURAN_FACE_RIG.kelopakBawahTerbukaRotX) * tBawah;
    const geserIrisX = Math.max(-0.028, Math.min(0.028, hasil.irisOffsetX || 0));
    const geserIrisY = Math.max(-0.032, Math.min(0.042, hasil.irisOffsetY || 0));
    const skalaIris = Math.max(0.55, Math.min(1.25, hasil.irisScale || 1));
    const aktifAirMata = (hasil.tampilAirMata || 0) > 0.05;
    for (let i = 0; i < wajah.mata.length; i++) {
      const m = wajah.mata[i];
      if (!m) continue;
      if (m.kelopakAtas) {
        m.kelopakAtas.visible = tAtas > 0.015;
        if (m.kelopakAtas.rotation) m.kelopakAtas.rotation.x = rotAtas;
      }
      if (m.kelopakBawah) {
        m.kelopakBawah.visible = tBawah > 0.015;
        if (m.kelopakBawah.rotation) m.kelopakBawah.rotation.x = rotBawah;
      }
      if (m.irisGrup) {
        m.irisGrup.visible = !modeSilang;
        if (m.irisGrup.position) {
          m.irisGrup.position.x = geserIrisX;
          m.irisGrup.position.y = geserIrisY;
        }
        if (m.irisGrup.scale) m.irisGrup.scale.setScalar(skalaIris);
      }
      if (m.mataX) m.mataX.visible = modeSilang;
      if (m.airMata) {
        m.airMata.visible = aktifAirMata;
        if (aktifAirMata && m.tetesAirMata && m.tetesAirMata.position) {
          const jatuhT = ((waktu || 0) * 1.85 + i * 0.42) % 1;
          m.tetesAirMata.position.y = -0.052 - jatuhT * 0.075;
        }
      }
      if (m.sklera && m.sklera.scale) m.sklera.scale.y = 1.15;
      if (m.iris && m.iris.scale) m.iris.scale.y = 1.15;
    }
  }
  if (wajah.aksen) {
    if (wajah.aksen.luka) wajah.aksen.luka.visible = !!hasil.tampilLuka;
    if (wajah.aksen.memar) wajah.aksen.memar.visible = !!hasil.tampilMemar;
    if (wajah.aksen.rona) wajah.aksen.rona.visible = !!hasil.tampilRona;
    if (wajah.aksen.keringat) wajah.aksen.keringat.visible = !!hasil.tampilKeringat;
  }

  // Terapkan rig mulut (rongga D, rongga bulat O/U, geram kesal, garis datar Em, bibir kurva, gigi, lidah)
  if (wajah.mulut) {
    if (wajah.mulut.position) {
      wajah.mulut.position.x = hasil.mulutOffsetX || 0;
      wajah.mulut.position.y = -0.122 + hasil.mulutY;
    }
    if (wajah.mulut.rotation) wajah.mulut.rotation.z = hasil.mulutRoll || 0;
    const pakaiBulat = hasil.mulutMode === 'bulat';
    const pakaiKesal = hasil.mulutMode === 'kesal';
    const pakaiRongga = hasil.mulutMode === 'rongga' || hasil.mulutMode === 'lebar';
    const pakaiGaris = hasil.mulutMode === 'datar' || hasil.mulutMode === 'garis';
    const sx = Math.max(0.32, hasil.mulutScaleX);
    const sy = pakaiGaris ? Math.max(0.11, Math.min(0.22, hasil.mulutScaleY * 0.24)) : Math.max(0.18, hasil.mulutScaleY);

    if (wajah.rongga) {
      wajah.rongga.visible = pakaiRongga || pakaiKesal;
      if (wajah.rongga.position) wajah.rongga.position.y = pakaiKesal ? -0.022 : 0.024;
      if (wajah.rongga.rotation) wajah.rongga.rotation.z = pakaiKesal ? Math.PI : 0;
      if (wajah.rongga.scale) wajah.rongga.scale.set(sx, sy, 1);
    }
    if (wajah.ronggaBulat) {
      wajah.ronggaBulat.visible = pakaiBulat || pakaiGaris;
      if (wajah.ronggaBulat.scale) {
        wajah.ronggaBulat.scale.set(pakaiGaris ? Math.max(0.55, sx * 1.15) : sx, sy, 1);
      }
    }
    if (wajah.bibir) {
      wajah.bibir.visible = hasil.mulutMode === 'senyum';
      if (wajah.bibir.position) {
        wajah.bibir.position.y = hasil.bibirFlipSedih ? -0.038 : 0.032;
      }
      if (wajah.bibir.rotation) {
        wajah.bibir.rotation.z = hasil.bibirFlipSedih ? Math.PI * 0.14 : Math.PI * 1.14;
      }
      if (wajah.bibir.scale) {
        wajah.bibir.scale.set(Math.max(0.6, hasil.bibirScaleX), Math.max(0.5, hasil.bibirScaleY), 1);
      }
    }
    const tampilIsi = (pakaiRongga || pakaiBulat || pakaiKesal) && sy >= 0.40;
    const gigiRapat = !!hasil.gigiRapat;
    if (wajah.gigi) {
      wajah.gigi.visible = !!hasil.tampilGigi && (tampilIsi || (gigiRapat && sy >= 0.22));
      if (wajah.gigi.position) {
        wajah.gigi.position.y = pakaiKesal ? -0.008 : (gigiRapat ? 0.009 : (pakaiBulat ? 0.018 * Math.max(0.7, sy) : 0.015));
      }
      if (wajah.gigi.scale) {
        const gsx = pakaiBulat ? Math.max(0.45, sx * 0.62) : Math.max(0.45, sx * 0.90);
        const gsy = pakaiKesal ? 0.85 : (gigiRapat ? Math.max(0.75, Math.min(1.35, sy * 1.65)) : 1);
        wajah.gigi.scale.set(gsx, gsy, 1);
      }
    }
    if (wajah.lidah) {
      wajah.lidah.visible = !!hasil.tampilLidah && (pakaiRongga || pakaiBulat) && sy >= 0.54;
      if (wajah.lidah.position) {
        wajah.lidah.position.y = pakaiBulat ? (-0.022 * Math.max(0.7, sy)) : (0.024 - Math.min(0.088, 0.068 * sy));
      }
      if (wajah.lidah.scale) {
        wajah.lidah.scale.set(
          pakaiBulat ? Math.max(0.45, sx * 0.68) : Math.max(0.45, sx * 0.90),
          Math.max(0.45, Math.min(1.0, sy * 0.80)),
          1
        );
      }
    }
  }

  // Tambahkan aksen gerak kepala halus saat tertawa/bicara/pingsan/tewas tanpa menumpuk rotasi antar-frame
  const kepala = karakter.userData && karakter.userData.sendi && karakter.userData.sendi.kepala;
  if (kepala && kepala.rotation) {
    const prevOff = karakter.userData._faceKepalaOffset;
    if (
      prevOff &&
      Math.abs((kepala.rotation.x || 0) - prevOff.akhirX) < 1e-4 &&
      Math.abs((kepala.rotation.y || 0) - prevOff.akhirY) < 1e-4 &&
      Math.abs((kepala.rotation.z || 0) - prevOff.akhirZ) < 1e-4
    ) {
      kepala.rotation.x -= prevOff.dx;
      kepala.rotation.y -= prevOff.dy;
      kepala.rotation.z -= prevOff.dz;
    }
    const dx = hasil.kepalaPitch || 0;
    const dy = hasil.kepalaYaw || 0;
    const dz = hasil.kepalaRoll || 0;
    kepala.rotation.x = (kepala.rotation.x || 0) + dx;
    kepala.rotation.y = (kepala.rotation.y || 0) + dy;
    kepala.rotation.z = (kepala.rotation.z || 0) + dz;
    karakter.userData._faceKepalaOffset = {
      dx, dy, dz,
      akhirX: kepala.rotation.x,
      akhirY: kepala.rotation.y,
      akhirZ: kepala.rotation.z
    };
  }

  return hasil;
}

