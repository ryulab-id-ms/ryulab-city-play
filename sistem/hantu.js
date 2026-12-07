// ============================================================================
// SISTEM PATROLI & ANIMASI 10 HANTU HUTAN KERAMAT (sistem/hantu.js)
// Mengelola seluruh 10 karakter hantu (Pocong, Kuntilanak, Tuyul, Genderewo,
// Sundel Bolong, Lampor, Banaspati, Kuyang, Tengkorak, Hantu Suster Ngesot)
// di hutan belakang kuburan dan hutan lebat menuju gunung dekat curug.
// ============================================================================

const SISTEM_HANTU = {
  aktif: false,
  daftarHantu: [],
  setAktor: new Set(),
  waktuTerakhir: 0
};

function bersihkanSistemHantu() {
  SISTEM_HANTU.aktif = false;
  SISTEM_HANTU.daftarHantu = [];
  SISTEM_HANTU.setAktor.clear();
  SISTEM_HANTU.waktuTerakhir = 0;
}

function daftarkanSistemHantu(konfig = {}) {
  bersihkanSistemHantu();
  SISTEM_HANTU.aktif = true;
  SISTEM_HANTU.daftarHantu = Array.isArray(konfig.daftarHantu) ? konfig.daftarHantu : [];
  for (const ent of SISTEM_HANTU.daftarHantu) {
    if (ent && ent.aktor) SISTEM_HANTU.setAktor.add(ent.aktor);
  }
  return SISTEM_HANTU;
}

function apakahAktorHantu(aktor) {
  return !!(aktor && SISTEM_HANTU.setAktor.has(aktor));
}

function perbaruiSistemHantu(dt, waktu = 0, opsi = {}) {
  if (!SISTEM_HANTU.aktif) return;
  const h = typeof dt === 'number' && Number.isFinite(dt) ? Math.min(0.1, Math.max(0.005, dt)) : 0.016;
  const t = typeof waktu === 'number' && Number.isFinite(waktu) ? waktu : (SISTEM_HANTU.waktuTerakhir + h);
  SISTEM_HANTU.waktuTerakhir = t;
  const faktorMalam = opsi && opsi.waktuHari === 'malam' ? 1.35 : (opsi && opsi.waktuHari === 'sore' ? 1.15 : 0.85);
  const posKam = (opsi && opsi.posisiKamera) || null;
  const fokus = (opsi && opsi.karakterFokus) || null;

  const adaAnimasi = typeof animasikan === 'function';
  const adaTinggi = typeof tinggiPeta === 'function';
  const mukaAir = typeof MUKA_AIR !== 'undefined' ? MUKA_AIR : -1.2;

  for (let i = 0; i < SISTEM_HANTU.daftarHantu.length; i++) {
    const ent = SISTEM_HANTU.daftarHantu[i];
    if (!ent || !ent.aktor || !ent.aktor.position) continue;
    const aktor = ent.aktor;
    const fase = ent.fase || 0;
    const sud = t * (ent.kecepatan || 0.36) + fase;
    const rx = ent.radiusX || 5.5;
    const rz = ent.radiusZ || 4.8;

    const nx = ent.pusatX + Math.cos(sud) * rx;
    const nz = ent.pusatZ + Math.sin(sud) * rz;
    const dx = -Math.sin(sud) * rx;
    const dz = Math.cos(sud) * rz;
    const hTanah = adaTinggi ? Math.max(tinggiPeta(nx, nz), mukaAir + 0.35) : (ent.yDasar || 1.0);
    const ny = hTanah + (ent.tinggiTerbang || 0);

    aktor.position.x = nx;
    aktor.position.y = ny;
    aktor.position.z = nz;
    if (aktor.rotation) {
      aktor.rotation.y = Math.atan2(dx, dz);
    }

    const apiB = aktor.userData && aktor.userData.apiBanaspati;
    if (apiB && typeof apiB.perbarui === 'function') {
      apiB._diperbaruiEksternal = true;
      apiB.perbarui(h, { waktu: t + fase });
    }
    if (adaAnimasi) {
      let bolehAnim = true;
      let dtAnim = h;
      if (typeof evaluasiLODAnimasiAktor === 'function') {
        const stLod = evaluasiLODAnimasiAktor(aktor, h, { posisiKamera: posKam, wajibTampil: aktor === fokus });
        bolehAnim = stLod.update;
        dtAnim = stLod.dt;
      }
      if (aktor.userData) aktor.userData._gerakAktif = ent.gerak || 'diam';
      if (bolehAnim) animasikan(aktor, ent.gerak || 'diam', t * faktorMalam + fase, dtAnim);
    }
  }
}

