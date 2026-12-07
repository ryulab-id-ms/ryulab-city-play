// Animasi tugas khusus seluruh karakter profesi — multi-fase smoothstep biomekanis,
// distribusi toleh leher + kepala (aturTolehLeherKepala), serta reaksi kedekatan pemain.
// Sekolah, Pasar & Supermarket, Otomotif & SPBU, Warung Kopi, Pertanian & Alam,
// Damkar & SAR, serta RYULAB CITY TOWER.

function _ss(x) {
  return typeof kurvaHalus === 'function' ? kurvaHalus(x) : Math.max(0, Math.min(1, x));
}

function _mix(a, b, f) {
  return a + (b - a) * f;
}

function _kepala(s, rx, ry, rz = 0) {
  if (typeof aturTolehLeherKepala === 'function') aturTolehLeherKepala(s, rx, ry, rz);
  else if (s.kepala && s.kepala.rotation) s.kepala.rotation.set(rx, ry, rz);
}

// Bobot lembut untuk fase [mulai..akhir] dalam siklus periodik berdurasi `periode`
function _bobotFase(t, periode, mulai, akhir, trans = 0.08) {
  const u = (((t % periode) + periode) % periode) / periode;
  const naik = _ss((u - mulai) / trans);
  const turun = 1 - _ss((u - (akhir - trans)) / trans);
  return Math.max(0, Math.min(1, naik * turun));
}

function _resetKakiBerdiri(s, t, goyang = 0.02) {
  const geser = Math.sin(t * 0.55);
  const napas = Math.sin(t * 2.0);
  if (s.pinggul.position && typeof s.pinggul.position.set === 'function') {
    s.pinggul.position.set(geser * 0.010, 1.00 + napas * 0.007, 0);
  } else {
    s.pinggul.position.y = 1.00 + napas * 0.007;
  }
  s.pinggul.rotation.set(0, Math.sin(t * 0.9) * goyang, geser * 0.012);
  s.kakiKiri.paha.rotation.set(-0.025, 0, 0.015);
  s.kakiKiri.lutut.rotation.set(0.05, 0, 0);
  s.kakiKanan.paha.rotation.set(-0.025, 0, -0.015);
  s.kakiKanan.lutut.rotation.set(0.05, 0, 0);
}

// 1. Sekolah — mengajar 3 sub-fase: jelaskan kelas -> tulis papan -> baca buku catatan
tambahAnimasi('mengajar', (s, t = 0) => {
  _resetKakiBerdiri(s, t, 0.035);
  const fTulis = _bobotFase(t, 16, 0.42, 0.72, 0.09);
  const fBuku = _bobotFase(t, 16, 0.74, 0.96, 0.08);
  const jelaskan = Math.sin(t * 2.2);
  const gores = Math.sin(t * 5.8);

  const badanRx = _mix(0.03, 0.09, fBuku) - fTulis * 0.05;
  const badanRy = _mix(Math.sin(t * 0.9) * 0.13, -0.45, fTulis);
  s.badan.rotation.set(badanRx, badanRy, 0);
  _kepala(s,
    _mix(0.03, 0.24, fBuku) - fTulis * 0.12,
    _mix(Math.sin(t * 1.2) * 0.24, -0.35, fTulis)
  );
  // Tangan kiri memegang buku/spidol dekat dada
  s.lenganKiri.bahu.rotation.set(_mix(-0.36, -0.62, fBuku), 0.06, 0.16);
  s.lenganKiri.siku.rotation.set(_mix(-1.16, -1.28, fBuku), 0, 0);
  // Tangan kanan menjelaskan / menulis papan / menunjuk buku
  const bxR = _mix(-0.66 + jelaskan * 0.22, -1.68 + gores * 0.10, fTulis);
  const bzR = _mix(-0.24 + Math.cos(t * 2.2) * 0.12, -0.30 + Math.cos(t * 3.2) * 0.14, fTulis);
  const sxR = _mix(-0.84 + jelaskan * 0.18, -0.52 + gores * 0.12, fTulis);
  s.lenganKanan.bahu.rotation.set(_mix(bxR, -0.58, fBuku), 0.10, _mix(bzR, -0.14, fBuku));
  s.lenganKanan.siku.rotation.set(_mix(sxR, -1.12, fBuku), 0, 0);
});

tambahAnimasi('kerja_kantor', (s, t = 0) => {
  _resetKakiBerdiri(s, t, 0.018);
  const fCek = _bobotFase(t, 14, 0.58, 0.88, 0.09);
  const ketik = Math.sin(t * 6.4);
  s.badan.rotation.set(_mix(0.10, 0.04, fCek), Math.sin(t * 0.75) * 0.06, 0);
  _kepala(s, _mix(0.16, -0.04, fCek) + Math.sin(t * 1.3) * 0.03, Math.sin(t * 0.85) * 0.14);
  s.lenganKanan.bahu.rotation.set(_mix(-0.56 + ketik * 0.05, -0.76, fCek), 0, -0.14);
  s.lenganKanan.siku.rotation.set(_mix(-1.05 - ketik * 0.08, -1.16, fCek), 0, 0);
  s.lenganKiri.bahu.rotation.set(_mix(-0.56 - ketik * 0.05, -0.44, fCek), 0, 0.14);
  s.lenganKiri.siku.rotation.set(_mix(-1.05 + ketik * 0.08, -0.92, fCek), 0, 0);
});

tambahAnimasi('belajar_kelas', (s, t = 0) => {
  const tulis = Math.sin(t * 4.6);
  const fAngkat = _ss((Math.sin(t * 0.55) - 0.72) / 0.24);
  s.pinggul.position.set(0, 0.62, 0);
  s.pinggul.rotation.set(0, 0, 0);
  s.badan.rotation.set(0.12 - fAngkat * 0.08, 0, 0);
  _kepala(s, 0.18 - fAngkat * 0.24, Math.sin(t * 0.9) * 0.12);

  s.lenganKanan.bahu.rotation.set(_mix(-0.64 + tulis * 0.06, -2.22, fAngkat), 0, _mix(-0.12, -0.38, fAngkat));
  s.lenganKanan.siku.rotation.set(_mix(-1.02 + tulis * 0.08, -0.24, fAngkat), 0, 0);
  s.lenganKiri.bahu.rotation.set(-0.62, 0, 0.16);
  s.lenganKiri.siku.rotation.set(-1.04, 0, 0);

  s.kakiKiri.paha.rotation.set(-1.46, 0, 0.04);
  s.kakiKiri.lutut.rotation.set(1.48, 0, 0);
  s.kakiKanan.paha.rotation.set(-1.46, 0, -0.04);
  s.kakiKanan.lutut.rotation.set(1.48, 0, 0);
});

tambahAnimasi('istirahat_uks', (s, t = 0) => {
  const napas = Math.sin(t * 1.6);
  s.pinggul.position.set(0, 0.60, 0);
  s.pinggul.rotation.set(0, 0, 0);
  s.badan.rotation.set(-0.08 + napas * 0.025, 0, 0.02);
  _kepala(s, 0.15 + napas * 0.03, Math.sin(t * 0.7) * 0.09, 0.07);
  s.lenganKiri.bahu.rotation.set(-0.32, 0, 0.16);
  s.lenganKiri.siku.rotation.set(-0.78, 0, 0);
  s.lenganKanan.bahu.rotation.set(-0.32, 0, -0.16);
  s.lenganKanan.siku.rotation.set(-0.78, 0, 0);
  s.kakiKiri.paha.rotation.set(-1.44, 0, 0.05);
  s.kakiKiri.lutut.rotation.set(1.42, 0, 0);
  s.kakiKanan.paha.rotation.set(-1.44, 0, -0.05);
  s.kakiKanan.lutut.rotation.set(1.42, 0, 0);
});

tambahAnimasi('bermain_halaman', (s, t = 0) => {
  const ceria = Math.sin(t * 3.6);
  s.pinggul.position.set(0, 1.00 + Math.abs(ceria) * 0.036, 0);
  s.pinggul.rotation.set(0, Math.sin(t * 1.4) * 0.12, ceria * 0.025);
  s.badan.rotation.set(0.03, Math.sin(t * 1.6) * 0.10, -ceria * 0.02);
  _kepala(s, -0.04, Math.sin(t * 1.9) * 0.22);
  s.lenganKanan.bahu.rotation.set(-0.55 + ceria * 0.30, 0, -0.26);
  s.lenganKanan.siku.rotation.set(-0.62 - ceria * 0.18, 0, 0);
  s.lenganKiri.bahu.rotation.set(-0.30 - ceria * 0.22, 0, 0.20);
  s.lenganKiri.siku.rotation.set(-0.45, 0, 0);
  s.kakiKiri.paha.rotation.set(ceria * 0.12, 0, 0);
  s.kakiKiri.lutut.rotation.set(Math.max(0, -ceria * 0.16), 0, 0);
  s.kakiKanan.paha.rotation.set(-ceria * 0.12, 0, 0);
  s.kakiKanan.lutut.rotation.set(Math.max(0, ceria * 0.16), 0, 0);
});

// 2. Pasar & Supermarket — multi-fase: tata barang -> timbang -> tawar/sapa
tambahAnimasi('melayani_dagang', (s, t = 0) => {
  _resetKakiBerdiri(s, t, 0.035);
  const fTimbang = _bobotFase(t, 15, 0.36, 0.66, 0.09);
  const fSapa = _bobotFase(t, 15, 0.70, 0.94, 0.08);
  const gerak = Math.sin(t * 2.8);
  s.badan.rotation.set(_mix(0.08, 0.03, fSapa), _mix(Math.sin(t * 1.2) * 0.10, 0.18, fTimbang), 0);
  _kepala(s, _mix(0.10, -0.02, fSapa), _mix(Math.sin(t * 1.4) * 0.18, 0.22, fTimbang));
  s.lenganKanan.bahu.rotation.set(_mix(-0.62 + gerak * 0.18, -0.92 + gerak * 0.14, fSapa), 0, _mix(-0.20, -0.34, fSapa));
  s.lenganKanan.siku.rotation.set(_mix(-0.82 + gerak * 0.14, -0.58, fSapa), 0, 0);
  s.lenganKiri.bahu.rotation.set(_mix(-0.48 - gerak * 0.12, -0.74, fTimbang), 0, 0.18);
  s.lenganKiri.siku.rotation.set(_mix(-0.88, -1.04, fTimbang), 0, 0);
});

// Kasir: scan barcode -> input POS -> serahkan tas belanja
tambahAnimasi('kasir_pos', (s, t = 0) => {
  _resetKakiBerdiri(s, t, 0.02);
  const fKetik = _bobotFase(t, 12, 0.40, 0.68, 0.08);
  const fSerah = _bobotFase(t, 12, 0.72, 0.94, 0.08);
  const scan = Math.sin(t * 4.0);
  const ketik = Math.sin(t * 7.2);
  s.badan.rotation.set(_mix(0.08, 0.04, fSerah), _mix(scan * 0.06, -0.10, fKetik), 0);
  _kepala(s, _mix(0.13, 0.0, fSerah), _mix(scan * 0.14, -0.12, fKetik));
  const bxR = _mix(-0.68 + scan * 0.14, -0.56 + ketik * 0.04, fKetik);
  s.lenganKanan.bahu.rotation.set(_mix(bxR, -0.88, fSerah), 0, _mix(-0.16 + scan * 0.14, -0.12, fSerah));
  s.lenganKanan.siku.rotation.set(_mix(-0.98, -0.45, fSerah), 0, 0);
  s.lenganKiri.bahu.rotation.set(_mix(-0.58 - scan * 0.10, -0.82, fSerah), 0, 0.16);
  s.lenganKiri.siku.rotation.set(_mix(-0.96, -0.52, fSerah), 0, 0);
});

// 3. Otomotif, SPBU, & Warung Kopi
// Tambal ban: jongkok cungkil/pompa -> berdiri seka keringat
tambahAnimasi('tambal_ban', (s, t = 0) => {
  const fSeka = _bobotFase(t, 16, 0.72, 0.95, 0.10);
  const pompa = Math.sin(t * 4.4);
  const tekuk = _mix(0.28, 0.04, fSeka);
  s.pinggul.position.set(0, 0.12 + 0.88 * Math.cos(tekuk), 0);
  s.pinggul.rotation.set(0, 0, 0);
  s.badan.rotation.set(_mix(0.28 + pompa * 0.06, -0.02, fSeka), 0, 0);
  _kepala(s, _mix(0.20, -0.06, fSeka), Math.sin(t * 1.2) * 0.12);
  s.lenganKanan.bahu.rotation.set(_mix(-0.72 + pompa * 0.22, -1.68, fSeka), 0, _mix(-0.18, -0.26, fSeka));
  s.lenganKanan.siku.rotation.set(_mix(-0.76 - pompa * 0.18, -1.35 + Math.sin(t * 5) * 0.16, fSeka), 0, 0);
  s.lenganKiri.bahu.rotation.set(_mix(-0.72 + pompa * 0.22, -0.14, fSeka), 0, 0.18);
  s.lenganKiri.siku.rotation.set(_mix(-0.76 - pompa * 0.18, -0.35, fSeka), 0, 0);
  s.kakiKiri.paha.rotation.set(-tekuk, 0, 0);
  s.kakiKiri.lutut.rotation.set(tekuk * 2, 0, 0);
  s.kakiKanan.paha.rotation.set(-tekuk, 0, 0);
  s.kakiKanan.lutut.rotation.set(tekuk * 2, 0, 0);
});

tambahAnimasi('servis_motor', (s, t = 0) => {
  const fCek = _bobotFase(t, 14, 0.66, 0.92, 0.09);
  const putar = Math.sin(t * 5.2);
  const tekuk = _mix(0.26, 0.08, fCek);
  s.pinggul.position.set(0, 0.12 + 0.88 * Math.cos(tekuk), 0);
  s.pinggul.rotation.set(0, Math.sin(t * 0.8) * 0.05, 0);
  s.badan.rotation.set(_mix(0.26, 0.10, fCek), Math.sin(t * 1.0) * 0.09, 0);
  _kepala(s, _mix(0.22, 0.04, fCek), Math.sin(t * 1.3) * 0.16);
  s.lenganKanan.bahu.rotation.set(_mix(-0.78 + putar * 0.10, -0.45, fCek), 0, -0.18 + putar * 0.12 * (1 - fCek));
  s.lenganKanan.siku.rotation.set(_mix(-0.88 + putar * 0.14, -0.65, fCek), 0, 0);
  s.lenganKiri.bahu.rotation.set(_mix(-0.68, -0.38, fCek), 0, 0.16);
  s.lenganKiri.siku.rotation.set(_mix(-0.78, -0.58, fCek), 0, 0);
  s.kakiKiri.paha.rotation.set(-tekuk, 0, 0);
  s.kakiKiri.lutut.rotation.set(tekuk * 2, 0, 0);
  s.kakiKanan.paha.rotation.set(-tekuk, 0, 0);
  s.kakiKanan.lutut.rotation.set(tekuk * 2, 0, 0);
});

tambahAnimasi('servis_mobil', (s, t = 0) => {
  _resetKakiBerdiri(s, t, 0.03);
  const fCatat = _bobotFase(t, 16, 0.68, 0.94, 0.10);
  const cek = Math.sin(t * 4.2);
  s.badan.rotation.set(_mix(-0.07, 0.06, fCatat), Math.sin(t * 1.0) * 0.10, 0);
  _kepala(s, _mix(-0.30, 0.14, fCatat), Math.sin(t * 1.2) * 0.18);
  s.lenganKanan.bahu.rotation.set(_mix(-1.92 + cek * 0.14, -0.62, fCatat), 0, _mix(-0.26, -0.16, fCatat));
  s.lenganKanan.siku.rotation.set(_mix(-0.56 + cek * 0.16, -1.04, fCatat), 0, 0);
  s.lenganKiri.bahu.rotation.set(_mix(-1.62 - cek * 0.10, -0.54, fCatat), 0, _mix(0.26, 0.16, fCatat));
  s.lenganKiri.siku.rotation.set(_mix(-0.64, -1.02, fCatat), 0, 0);
});

tambahAnimasi('isi_bensin', (s, t = 0) => {
  _resetKakiBerdiri(s, t, 0.03);
  const fSalam = _bobotFase(t, 15, 0.02, 0.26, 0.07);
  const tekan = Math.sin(t * 2.6);
  s.badan.rotation.set(_mix(0.06, 0.02, fSalam), _mix(0.10 + Math.sin(t * 0.9) * 0.06, 0, fSalam), 0);
  _kepala(s, _mix(0.08, -0.02, fSalam), _mix(-0.10 + Math.sin(t * 1.1) * 0.14, 0.08, fSalam));
  s.lenganKanan.bahu.rotation.set(_mix(-0.84 + tekan * 0.08, -1.12, fSalam), 0.12, _mix(-0.18, -0.28, fSalam));
  s.lenganKanan.siku.rotation.set(_mix(-0.72, -0.62, fSalam), 0, 0);
  s.lenganKiri.bahu.rotation.set(_mix(-0.46, -0.68, fSalam), 0, 0.18);
  s.lenganKiri.siku.rotation.set(_mix(-0.92, -1.08, fSalam), 0, 0);
});

tambahAnimasi('racik_kopi', (s, t = 0) => {
  _resetKakiBerdiri(s, t, 0.03);
  const fSaji = _bobotFase(t, 14, 0.64, 0.92, 0.09);
  const aduk = Math.sin(t * 6.0);
  const adukCos = Math.cos(t * 6.0);
  s.badan.rotation.set(_mix(0.09, 0.03, fSaji), Math.sin(t * 1.0) * 0.09, 0);
  _kepala(s, _mix(0.15, 0.0, fSaji), Math.sin(t * 1.3) * 0.16);
  s.lenganKanan.bahu.rotation.set(_mix(-0.70 + aduk * 0.07, -0.82, fSaji), 0.06, _mix(-0.16 + adukCos * 0.10, -0.18, fSaji));
  s.lenganKanan.siku.rotation.set(_mix(-1.02 + aduk * 0.10, -0.68, fSaji), 0, 0);
  s.lenganKiri.bahu.rotation.set(_mix(-0.62, -0.80, fSaji), 0, 0.16);
  s.lenganKiri.siku.rotation.set(_mix(-0.98, -0.72, fSaji), 0, 0);
});

// 4. Pertanian, Damkar, SAR, Teh, & Gunung
tambahAnimasi('bertani', (s, t = 0) => {
  const fSeka = _bobotFase(t, 18, 0.74, 0.95, 0.09);
  const ayun = Math.sin(t * 2.8);
  const tekuk = _mix(0.16, 0.03, fSeka);
  s.pinggul.position.set(0, 0.12 + 0.88 * Math.cos(tekuk), 0);
  s.pinggul.rotation.set(0, Math.sin(t * 1.4) * 0.06 * (1 - fSeka), 0);
  s.badan.rotation.set(_mix(0.18 - ayun * 0.12, -0.02, fSeka), 0, 0);
  _kepala(s, _mix(0.14 - ayun * 0.06, -0.06, fSeka), Math.sin(t * 1.1) * 0.14);
  s.lenganKanan.bahu.rotation.set(_mix(-0.64 - ayun * 0.26, -1.62, fSeka), 0.08, _mix(-0.14, -0.26, fSeka));
  s.lenganKanan.siku.rotation.set(_mix(-0.82 - ayun * 0.10, -1.32 + Math.sin(t * 4.5) * 0.14, fSeka), 0, 0);
  s.lenganKiri.bahu.rotation.set(_mix(-0.56 - ayun * 0.22, -0.22, fSeka), -0.08, 0.14);
  s.lenganKiri.siku.rotation.set(_mix(-0.92 - ayun * 0.08, -0.45, fSeka), 0, 0);
  s.kakiKiri.paha.rotation.set(-tekuk, 0, 0);
  s.kakiKiri.lutut.rotation.set(tekuk * 2, 0, 0);
  s.kakiKanan.paha.rotation.set(-tekuk, 0, 0);
  s.kakiKanan.lutut.rotation.set(tekuk * 2, 0, 0);
});

tambahAnimasi('siaga_damkar', (s, t = 0) => {
  _resetKakiBerdiri(s, t, 0.02);
  const fHt = _bobotFase(t, 14, 0.56, 0.86, 0.09);
  const cek = Math.sin(t * 2.0);
  s.badan.rotation.set(0.02, Math.sin(t * 1.0) * 0.08, 0);
  _kepala(s, _mix(-0.03, 0.05, fHt), Math.sin(t * 1.3) * 0.24);
  s.lenganKanan.bahu.rotation.set(_mix(-0.58 + cek * 0.12, -1.16, fHt), 0, _mix(-0.18, -0.22, fHt));
  s.lenganKanan.siku.rotation.set(_mix(-0.98, -1.38, fHt), 0, 0);
  s.lenganKiri.bahu.rotation.set(-0.28, 0, 0.18);
  s.lenganKiri.siku.rotation.set(-0.52, 0, 0);
});

tambahAnimasi('pantau_sar', (s, t = 0) => {
  _resetKakiBerdiri(s, t, 0.02);
  const fTurun = _bobotFase(t, 15, 0.68, 0.94, 0.09);
  const sapu = Math.sin(t * 1.0);
  s.badan.rotation.set(0.02, sapu * 0.14 * (1 - fTurun * 0.6), 0);
  _kepala(s, _mix(-0.05, 0.06, fTurun), sapu * 0.32);
  s.lenganKanan.bahu.rotation.set(_mix(-1.32, -0.62, fTurun), 0, -0.24);
  s.lenganKanan.siku.rotation.set(_mix(-1.26, -1.02, fTurun), 0, 0);
  s.lenganKiri.bahu.rotation.set(_mix(-1.28, -0.28, fTurun), 0, 0.24);
  s.lenganKiri.siku.rotation.set(_mix(-1.22, -0.54, fTurun), 0, 0);
});

// Pemetik teh: petik pucuk kiri-kanan -> lempar daun ke keranjang punggung!
tambahAnimasi('metik_teh', (s, t = 0) => {
  _resetKakiBerdiri(s, t, 0.03);
  const fLempar = _bobotFase(t, 7.5, 0.66, 0.90, 0.08);
  const petik = Math.sin(t * 4.4);
  s.badan.rotation.set(_mix(0.18, -0.02, fLempar), Math.sin(t * 1.2) * 0.10, 0);
  _kepala(s, _mix(0.18, -0.04, fLempar), Math.sin(t * 1.5) * 0.14);
  s.lenganKanan.bahu.rotation.set(_mix(-0.76 + petik * 0.18, -2.28, fLempar), 0, _mix(-0.18 + Math.cos(t * 4.4) * 0.12, -0.24, fLempar));
  s.lenganKanan.siku.rotation.set(_mix(-0.84, -1.25, fLempar), 0, 0);
  s.lenganKiri.bahu.rotation.set(_mix(-0.72 - petik * 0.16, -0.45, fLempar), 0, 0.18);
  s.lenganKiri.siku.rotation.set(_mix(-0.88, -0.78, fLempar), 0, 0);
});

tambahAnimasi('mendaki', (s, t = 0) => {
  const langkah = Math.sin(t * 3.4);
  s.pinggul.position.set(0, 0.98 + Math.abs(langkah) * 0.03, 0);
  s.pinggul.rotation.set(0, -langkah * 0.05, langkah * 0.02);
  s.badan.rotation.set(0.14, langkah * 0.09, 0);
  _kepala(s, -0.04, Math.sin(t * 1.1) * 0.16);
  s.lenganKanan.bahu.rotation.set(-0.56 + langkah * 0.36, 0, -0.16);
  s.lenganKanan.siku.rotation.set(-0.68, 0, 0);
  s.lenganKiri.bahu.rotation.set(-0.56 - langkah * 0.36, 0, 0.16);
  s.lenganKiri.siku.rotation.set(-0.68, 0, 0);
  s.kakiKiri.paha.rotation.set(langkah * 0.42, 0, 0);
  s.kakiKiri.lutut.rotation.set(Math.max(0, -langkah * 0.48), 0, 0);
  s.kakiKanan.paha.rotation.set(-langkah * 0.42, 0, 0);
  s.kakiKanan.lutut.rotation.set(Math.max(0, langkah * 0.48), 0, 0);
});

// 5. RYULAB CITY TOWER — mendukung reaksi jarak pemain (userData._jarakPemain)!
tambahAnimasi('jaga_security', (s, t = 0, k) => {
  _resetKakiBerdiri(s, t, 0.015);
  const jPem = k && k.userData && Number.isFinite(k.userData._jarakPemain) ? k.userData._jarakPemain : 99;
  const dekat = jPem <= 4.8;
  const pantau = Math.sin(t * 1.15);
  const fSalam = dekat ? 1 : _ss((Math.sin(t * 0.65) - 0.68) / 0.26);
  s.badan.rotation.set(-0.02, dekat ? 0 : pantau * 0.06, 0);
  _kepala(s, -0.02, dekat ? 0 : pantau * 0.26);
  s.lenganKiri.bahu.rotation.set(-0.18, 0, 0.16);
  s.lenganKiri.siku.rotation.set(-0.52, 0, 0);
  s.lenganKanan.bahu.rotation.set(_mix(-0.18, -1.42, fSalam), 0, _mix(-0.16, -0.26, fSalam));
  s.lenganKanan.siku.rotation.set(_mix(-0.48, -1.38, fSalam), 0, 0);
});

tambahAnimasi('terima_tamu', (s, t = 0, k) => {
  _resetKakiBerdiri(s, t, 0.02);
  const jPem = k && k.userData && Number.isFinite(k.userData._jarakPemain) ? k.userData._jarakPemain : 99;
  const dekat = jPem <= 5.2;
  const sapa = Math.sin(t * 1.8);
  const ketik = Math.sin(t * 5.2);
  // Smoothstep (bebas snap!) antara mengetik & menyapa tamu (langsung menyapa saat pemain mendekat)
  const fSapa = dekat ? 1 : _ss((Math.sin(t * 0.52) + 0.18) / 0.36);
  s.badan.rotation.set(_mix(0.10, 0.04, fSapa), Math.sin(t * 0.9) * 0.07 * (dekat ? 0.3 : 1), 0);
  _kepala(s, _mix(0.14, 0.01, fSapa), Math.sin(t * 1.2) * (dekat ? 0.06 : 0.18));
  s.lenganKanan.bahu.rotation.set(_mix(-0.54 + ketik * 0.04, -0.60 + sapa * 0.12, fSapa), 0.08 * fSapa, _mix(-0.14, -0.24, fSapa));
  s.lenganKanan.siku.rotation.set(_mix(-1.02 - ketik * 0.06, -0.74 + sapa * 0.10, fSapa), 0, 0);
  s.lenganKiri.bahu.rotation.set(_mix(-0.54 - ketik * 0.04, -0.44, fSapa), 0, _mix(0.14, 0.18, fSapa));
  s.lenganKiri.siku.rotation.set(_mix(-1.02 + ketik * 0.06, -0.96, fSapa), 0, 0);
});

tambahAnimasi('bos_eksekutif', (s, t = 0) => {
  _resetKakiBerdiri(s, t, 0.015);
  const fTelp = _bobotFase(t, 18, 0.64, 0.90, 0.09);
  const wibawa = Math.sin(t * 1.4);
  s.badan.rotation.set(-0.02, Math.sin(t * 0.65) * 0.09, 0);
  _kepala(s, _mix(-0.02 + Math.sin(t * 1.1) * 0.03, 0.02, fTelp), Math.sin(t * 0.85) * 0.18, fTelp * -0.06);
  s.lenganKiri.bahu.rotation.set(-0.32, 0, 0.16);
  s.lenganKiri.siku.rotation.set(-0.88, 0, 0);
  s.lenganKanan.bahu.rotation.set(_mix(-0.52 + wibawa * 0.14, -1.28, fTelp), 0.06, _mix(-0.20 + Math.cos(t * 1.4) * 0.06, -0.22, fTelp));
  s.lenganKanan.siku.rotation.set(_mix(-0.86 + wibawa * 0.12, -1.48, fTelp), 0, 0);
});

tambahAnimasi('kawal_bodyguard', (s, t = 0, k) => {
  const jPem = k && k.userData && Number.isFinite(k.userData._jarakPemain) ? k.userData._jarakPemain : 99;
  const sigap = jPem <= 6.5;
  s.pinggul.position.set(0, 1.00 + Math.sin(t * 1.6) * 0.006, 0);
  s.pinggul.rotation.set(0, 0, 0);
  s.kakiKiri.paha.rotation.set(0, 0, 0.06);
  s.kakiKiri.lutut.rotation.set(0, 0, 0);
  s.kakiKanan.paha.rotation.set(0, 0, -0.06);
  s.kakiKanan.lutut.rotation.set(0, 0, 0);

  const scan = Math.sin(t * (sigap ? 1.45 : 0.95));
  const fEar = sigap ? 0.92 : _ss((Math.sin(t * 0.5) - 0.62) / 0.28);
  s.badan.rotation.set(-0.02, scan * 0.05, 0);
  _kepala(s, -0.02, scan * (sigap ? 0.18 : 0.28));

  s.lenganKiri.bahu.rotation.set(-0.34, 0.24, 0.12);
  s.lenganKiri.siku.rotation.set(-1.12, 0, 0.34);
  s.lenganKanan.bahu.rotation.set(_mix(-0.34, -1.26, fEar), _mix(-0.24, 0.04, fEar), _mix(-0.12, -0.28, fEar));
  s.lenganKanan.siku.rotation.set(_mix(-1.12, -1.52, fEar), 0, _mix(-0.34, 0, fEar));
});
