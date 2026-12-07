// ============================================================================
// ANIMASI RENANG & TARIKAN IKAN 3D (animasi/animasi_ikan.js)
// Menggerakkan sendi badanDepan, badanBelakang, ekor, siripKiri, dan siripKanan
// pada model ikan dari properti/ikan/ikan.js sesuai fase renang atau terpancing.
// ============================================================================

const DAFTAR_ANIMASI_IKAN = {};

function tambahAnimasiIkan(nama, pembuat) {
  DAFTAR_ANIMASI_IKAN[nama] = pembuat;
}

tambahAnimasiIkan('berenang', (sendi, t, opsi = {}) => {
  const kec = Math.max(0.6, opsi.kecepatan || 1.2);
  const f = t * (4.4 + kec * 2.4) + (opsi.fase || 0);
  const amp = 0.14 + Math.min(0.14, kec * 0.05);

  if (sendi.badanDepan && sendi.badanDepan.rotation) {
    sendi.badanDepan.rotation.y = Math.sin(f) * (amp * 0.42);
    sendi.badanDepan.rotation.z = Math.sin(f * 0.5) * 0.05;
  }
  if (sendi.badanBelakang && sendi.badanBelakang.rotation) {
    sendi.badanBelakang.rotation.y = Math.sin(f - 0.85) * (amp * 1.45);
  }
  if (sendi.ekor && sendi.ekor.rotation) {
    sendi.ekor.rotation.y = Math.sin(f - 1.65) * (amp * 2.35);
  }
  if (sendi.siripKiri && sendi.siripKiri.rotation) {
    sendi.siripKiri.rotation.y = Math.sin(f * 0.8) * 0.28;
    sendi.siripKiri.rotation.z = Math.cos(f * 0.8) * 0.12;
  }
  if (sendi.siripKanan && sendi.siripKanan.rotation) {
    sendi.siripKanan.rotation.y = -Math.sin(f * 0.8) * 0.28;
    sendi.siripKanan.rotation.z = -Math.cos(f * 0.8) * 0.12;
  }
});

tambahAnimasiIkan('terpancing', (sendi, t, opsi = {}) => {
  // Menggelepar cepat saat menyambar kail dan ditarik ke atas air
  const f = t * 18.0 + (opsi.fase || 0);
  if (sendi.badanDepan && sendi.badanDepan.rotation) {
    sendi.badanDepan.rotation.y = Math.sin(f) * 0.24;
    sendi.badanDepan.rotation.z = Math.cos(f * 0.7) * 0.35;
  }
  if (sendi.badanBelakang && sendi.badanBelakang.rotation) {
    sendi.badanBelakang.rotation.y = Math.sin(f - 0.7) * 0.48;
  }
  if (sendi.ekor && sendi.ekor.rotation) {
    sendi.ekor.rotation.y = Math.sin(f - 1.4) * 0.72;
  }
  if (sendi.siripKiri && sendi.siripKiri.rotation) {
    sendi.siripKiri.rotation.z = Math.sin(f * 1.2) * 0.42;
  }
  if (sendi.siripKanan && sendi.siripKanan.rotation) {
    sendi.siripKanan.rotation.z = -Math.sin(f * 1.2) * 0.42;
  }
});

function animasikanIkan(ikanObj, mode = 'berenang', t = 0, opsi = {}) {
  const sendi = ikanObj && ikanObj.userData && ikanObj.userData.ikan && ikanObj.userData.ikan.sendi;
  if (!sendi) return;
  const fn = DAFTAR_ANIMASI_IKAN[mode] || DAFTAR_ANIMASI_IKAN.berenang;
  if (typeof fn === 'function') fn(sendi, t, opsi);
}

