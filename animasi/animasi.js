// ============================================================================
// SISTEM POSE & ANIMASI KARAKTER TERPISAH (folder animasi/)
// Tiap pose dan animasi didaftarkan dari file masing-masing di folder animasi/
// agar rapi, mudah dirawat, dan bebas transisi antar-pose tanpa sisa sudut.
// ============================================================================

const GERAKAN = ['diam', 'jalan', 'lari', 'lambai', 'jongkok', 'tiarap', 'duduk_santai'];
const DAFTAR_ANIMASI = {};

function tambahAnimasi(nama, pembuat) {
  DAFTAR_ANIMASI[nama] = pembuat;
}

function poseNetral(s) {
  if (s.pinggul.position && typeof s.pinggul.position.set === 'function') {
    s.pinggul.position.set(0, 1.0, 0);
  } else if (s.pinggul.position) {
    s.pinggul.position.y = 1.0;
  }
  s.pinggul.rotation.set(0, 0, 0);
  s.badan.rotation.set(0, 0, 0);
  if (s.leher && s.leher.rotation) s.leher.rotation.set(0, 0, 0);
  s.kepala.rotation.set(0, 0, 0);
  for (const [l, sisi] of [[s.lenganKiri, 1], [s.lenganKanan, -1]]) {
    l.bahu.rotation.set(0, 0, sisi * 0.04);
    l.siku.rotation.set(0, 0, 0);
  }
  for (const k of [s.kakiKiri, s.kakiKanan]) {
    k.paha.rotation.set(0, 0, 0);
    k.lutut.rotation.set(0, 0, 0);
  }
}

function animasikan(karakter, gerak, t, dtHalus) {
  const s = karakter && karakter.userData && karakter.userData.sendi;
  if (!s) return;
  if (gerak !== 'smartphone' && gerak !== 'menelepon' && karakter.userData) {
    if (karakter.userData.alatSmartphone) karakter.userData.alatSmartphone.visible = false;
    karakter.userData._sedangPakaiSmartphone = null;
  }
  const pakaiHalus = typeof dtHalus === 'number' && Number.isFinite(dtHalus) && dtHalus > 0 && typeof tangkapPoseSendi === 'function' && typeof paduPoseHalus === 'function';
  poseNetral(s);
  const pembuat = DAFTAR_ANIMASI[gerak] || DAFTAR_ANIMASI.diam;
  if (typeof pembuat === 'function') pembuat(s, t, karakter);
  if (pakaiHalus) {
    const target = tangkapPoseSendi(s);
    paduPoseHalus(karakter, target, dtHalus, gerak || 'diam');
  } else if (typeof resetPoseHalus === 'function') {
    resetPoseHalus(karakter);
  }
}
