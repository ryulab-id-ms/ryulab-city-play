// ============================================================================
// SISTEM PENGHALUS & TRANSISI POSE MANUSIA (animasi/pose.js)
// Menyimpan status sendi per karakter lalu memadukan pose secara eksponensial
// bebas-loncatan (frame-rate independent) sehingga transisi diam -> duduk ->
// berdiri -> diam maupun antar-gerakan tampak luwes dan realistis.
// ============================================================================

const ATURAN_POSE = {
  kecepatanUmum: 14,
  kecepatanDuduk: 10.5,
  kecepatanGerak: 17.5,
  kecepatanCepat: 28,
  dudukKursi: {
    pinggulY: 0.64,
    badanRx: -0.06,
    pahaRx: -1.42,
    pahaRy: 0.05,
    pahaRz: 0.04,
    lututRx: 1.42,
    bahuRx: -0.14,
    bahuRy: 0.06,
    bahuRz: -0.16,
    sikuRx: -0.72,
    sikuRz: -0.24
  }
};

function kurvaHalus(x) {
  const c = Math.max(0, Math.min(1, Number.isFinite(x) ? x : 0));
  return c * c * (3 - 2 * c);
}

// Distribusikan rotasi kepala secara biomekanis: 35% ke sendi leher, 65% ke kepala
function aturTolehLeherKepala(s, pitch = 0, yaw = 0, roll = 0, porsiLeher = 0.35) {
  if (!s) return;
  const p = Number.isFinite(pitch) ? pitch : 0;
  const y = Number.isFinite(yaw) ? yaw : 0;
  const r = Number.isFinite(roll) ? roll : 0;
  if (s.leher && s.leher.rotation) {
    const fl = Math.max(0, Math.min(0.6, porsiLeher));
    const fk = 1 - fl;
    s.leher.rotation.set(p * fl, y * fl, r * fl);
    if (s.kepala && s.kepala.rotation) s.kepala.rotation.set(p * fk, y * fk, r * fk);
  } else if (s.kepala && s.kepala.rotation) {
    s.kepala.rotation.set(p, y, r);
  }
}

function poseDudukKursi(s, t = 0, opsi = {}) {
  if (!s) return;
  const k = ATURAN_POSE.dudukKursi;
  const sm = opsi.faktor !== undefined ? Math.max(0, Math.min(1, opsi.faktor)) : 1;
  const napas = opsi.napas !== false && sm >= 0.99 ? Math.sin((t || 0) * 1.85) : 0;
  const pinggulTarget = opsi.pinggulY !== undefined ? opsi.pinggulY : k.pinggulY;
  const miringKepala = opsi.miringKepala || 0;
  const tundukKepala = opsi.tundukKepala !== undefined ? opsi.tundukKepala : (opsi.kepalaRx !== undefined ? opsi.kepalaRx : 0.04);
  const tengokKepala = opsi.tengokKepala !== undefined ? opsi.tengokKepala : Math.sin((t || 0) * 0.55) * 0.10;

  if (s.pinggul && s.pinggul.position) {
    s.pinggul.position.y = 1.0 + (pinggulTarget - 1.0) * sm + napas * 0.003;
  }
  if (s.pinggul && s.pinggul.rotation) s.pinggul.rotation.set(0, 0, 0);
  if (s.badan && s.badan.rotation) {
    s.badan.rotation.set((opsi.badanRx !== undefined ? opsi.badanRx : k.badanRx) * sm + napas * 0.01, 0, 0);
  }
  aturTolehLeherKepala(s, tundukKepala * sm, tengokKepala * sm, miringKepala * sm);
  for (const [kk, sisi] of [[s.kakiKiri, 1], [s.kakiKanan, -1]]) {
    if (!kk) continue;
    kk.paha.rotation.set(k.pahaRx * sm, sisi * k.pahaRy * sm, sisi * k.pahaRz * sm);
    kk.lutut.rotation.set(k.lututRx * sm, 0, 0);
  }
  // Posisi lengan rileks menumpu alami di atas paha (bukan terangkat maju seperti stang motor)
  for (const [ll, sisi] of [[s.lenganKiri, 1], [s.lenganKanan, -1]]) {
    if (!ll) continue;
    const rzBahu = sisi * 0.04 * (1 - sm) + sisi * k.bahuRz * sm;
    ll.bahu.rotation.set(k.bahuRx * sm, sisi * k.bahuRy * sm, rzBahu);
    ll.siku.rotation.set(k.sikuRx * sm, 0, sisi * k.sikuRz * sm);
  }
}

function _salinVec3(dst, src, defX = 0, defY = 0, defZ = 0) {
  dst.x = src && Number.isFinite(src.x) ? src.x : defX;
  dst.y = src && Number.isFinite(src.y) ? src.y : defY;
  dst.z = src && Number.isFinite(src.z) ? src.z : defZ;
}

function _sudutTerdekat(target, saatIni) {
  let d = (target - saatIni) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return saatIni + d;
}

function _haluskanVec3(aktual, target, faktor, sudut = true) {
  if (!aktual || !target) return;
  const tx = sudut ? _sudutTerdekat(target.x, aktual.x || 0) : target.x;
  const ty = sudut ? _sudutTerdekat(target.y, aktual.y || 0) : target.y;
  const tz = sudut ? _sudutTerdekat(target.z, aktual.z || 0) : target.z;
  const nx = (aktual.x || 0) + (tx - (aktual.x || 0)) * faktor;
  const ny = (aktual.y || 0) + (ty - (aktual.y || 0)) * faktor;
  const nz = (aktual.z || 0) + (tz - (aktual.z || 0)) * faktor;
  if (typeof aktual.set === 'function') aktual.set(nx, ny, nz);
  else {
    aktual.x = nx;
    aktual.y = ny;
    aktual.z = nz;
  }
}

function tangkapPoseSendi(s) {
  const p = {
    pinggulPos: { x: 0, y: 1, z: 0 },
    pinggulRot: { x: 0, y: 0, z: 0 },
    badanRot: { x: 0, y: 0, z: 0 },
    leherRot: { x: 0, y: 0, z: 0 },
    kepalaRot: { x: 0, y: 0, z: 0 },
    lenganKiriBahu: { x: 0, y: 0, z: 0.04 },
    lenganKiriSiku: { x: 0, y: 0, z: 0 },
    lenganKananBahu: { x: 0, y: 0, z: -0.04 },
    lenganKananSiku: { x: 0, y: 0, z: 0 },
    kakiKiriPaha: { x: 0, y: 0, z: 0 },
    kakiKiriLutut: { x: 0, y: 0, z: 0 },
    kakiKananPaha: { x: 0, y: 0, z: 0 },
    kakiKananLutut: { x: 0, y: 0, z: 0 }
  };
  if (!s) return p;
  _salinVec3(p.pinggulPos, s.pinggul && s.pinggul.position, 0, 1, 0);
  _salinVec3(p.pinggulRot, s.pinggul && s.pinggul.rotation);
  _salinVec3(p.badanRot, s.badan && s.badan.rotation);
  _salinVec3(p.leherRot, s.leher && s.leher.rotation);
  _salinVec3(p.kepalaRot, s.kepala && s.kepala.rotation);
  _salinVec3(p.lenganKiriBahu, s.lenganKiri && s.lenganKiri.bahu && s.lenganKiri.bahu.rotation, 0, 0, 0.04);
  _salinVec3(p.lenganKiriSiku, s.lenganKiri && s.lenganKiri.siku && s.lenganKiri.siku.rotation);
  _salinVec3(p.lenganKananBahu, s.lenganKanan && s.lenganKanan.bahu && s.lenganKanan.bahu.rotation, 0, 0, -0.04);
  _salinVec3(p.lenganKananSiku, s.lenganKanan && s.lenganKanan.siku && s.lenganKanan.siku.rotation);
  _salinVec3(p.kakiKiriPaha, s.kakiKiri && s.kakiKiri.paha && s.kakiKiri.paha.rotation);
  _salinVec3(p.kakiKiriLutut, s.kakiKiri && s.kakiKiri.lutut && s.kakiKiri.lutut.rotation);
  _salinVec3(p.kakiKananPaha, s.kakiKanan && s.kakiKanan.paha && s.kakiKanan.paha.rotation);
  _salinVec3(p.kakiKananLutut, s.kakiKanan && s.kakiKanan.lutut && s.kakiKanan.lutut.rotation);
  return p;
}

function terapkanPoseSendi(s, p) {
  if (!s || !p) return;
  if (s.pinggul) {
    if (s.pinggul.position && typeof s.pinggul.position.set === 'function') {
      s.pinggul.position.set(p.pinggulPos.x, p.pinggulPos.y, p.pinggulPos.z);
    } else if (s.pinggul.position) {
      s.pinggul.position.y = p.pinggulPos.y;
    }
    if (s.pinggul.rotation && typeof s.pinggul.rotation.set === 'function') {
      s.pinggul.rotation.set(p.pinggulRot.x, p.pinggulRot.y, p.pinggulRot.z);
    }
  }
  if (s.badan && s.badan.rotation) s.badan.rotation.set(p.badanRot.x, p.badanRot.y, p.badanRot.z);
  if (s.leher && s.leher.rotation) s.leher.rotation.set(p.leherRot.x, p.leherRot.y, p.leherRot.z);
  if (s.kepala && s.kepala.rotation) s.kepala.rotation.set(p.kepalaRot.x, p.kepalaRot.y, p.kepalaRot.z);
  if (s.lenganKiri) {
    s.lenganKiri.bahu.rotation.set(p.lenganKiriBahu.x, p.lenganKiriBahu.y, p.lenganKiriBahu.z);
    s.lenganKiri.siku.rotation.set(p.lenganKiriSiku.x, p.lenganKiriSiku.y, p.lenganKiriSiku.z);
  }
  if (s.lenganKanan) {
    s.lenganKanan.bahu.rotation.set(p.lenganKananBahu.x, p.lenganKananBahu.y, p.lenganKananBahu.z);
    s.lenganKanan.siku.rotation.set(p.lenganKananSiku.x, p.lenganKananSiku.y, p.lenganKananSiku.z);
  }
  if (s.kakiKiri) {
    s.kakiKiri.paha.rotation.set(p.kakiKiriPaha.x, p.kakiKiriPaha.y, p.kakiKiriPaha.z);
    s.kakiKiri.lutut.rotation.set(p.kakiKiriLutut.x, p.kakiKiriLutut.y, p.kakiKiriLutut.z);
  }
  if (s.kakiKanan) {
    s.kakiKanan.paha.rotation.set(p.kakiKananPaha.x, p.kakiKananPaha.y, p.kakiKananPaha.z);
    s.kakiKanan.lutut.rotation.set(p.kakiKananLutut.x, p.kakiKananLutut.y, p.kakiKananLutut.z);
  }
}

function paduPoseHalus(karakter, target, dt, gerak = '') {
  const s = karakter && karakter.userData && karakter.userData.sendi;
  if (!s || !target) return;
  if (!karakter.userData.poseHalus) {
    karakter.userData.poseHalus = tangkapPoseSendi(s);
    karakter.userData.poseTerakhir = gerak;
  }
  const cache = karakter.userData.poseHalus;
  const langkah = Math.max(0.001, Math.min(0.1, dt || 0.016));
  const adalahDuduk = gerak.startsWith('duduk');
  const cepat = gerak === 'lari' || gerak === 'jalan';
  const aksiCepat = gerak === 'pukul_kanan' || gerak === 'pukul_kiri' || gerak === 'tendang' ||
    gerak === 'injak' || gerak === 'tendang_bawah' || gerak === 'kena_pukul';
  const kec = aksiCepat
    ? ATURAN_POSE.kecepatanCepat
    : (adalahDuduk ? ATURAN_POSE.kecepatanDuduk : (cepat ? ATURAN_POSE.kecepatanGerak : ATURAN_POSE.kecepatanUmum));
  const faktor = 1 - Math.exp(-kec * langkah);

  _haluskanVec3(cache.pinggulPos, target.pinggulPos, faktor, false);
  _haluskanVec3(cache.pinggulRot, target.pinggulRot, faktor, true);
  _haluskanVec3(cache.badanRot, target.badanRot, faktor, true);
  _haluskanVec3(cache.leherRot, target.leherRot, faktor, true);
  _haluskanVec3(cache.kepalaRot, target.kepalaRot, faktor, true);
  _haluskanVec3(cache.lenganKiriBahu, target.lenganKiriBahu, faktor, true);
  _haluskanVec3(cache.lenganKiriSiku, target.lenganKiriSiku, faktor, true);
  _haluskanVec3(cache.lenganKananBahu, target.lenganKananBahu, faktor, true);
  _haluskanVec3(cache.lenganKananSiku, target.lenganKananSiku, faktor, true);
  _haluskanVec3(cache.kakiKiriPaha, target.kakiKiriPaha, faktor, true);
  _haluskanVec3(cache.kakiKiriLutut, target.kakiKiriLutut, faktor, true);
  _haluskanVec3(cache.kakiKananPaha, target.kakiKananPaha, faktor, true);
  _haluskanVec3(cache.kakiKananLutut, target.kakiKananLutut, faktor, true);
  karakter.userData.poseTerakhir = gerak;
  terapkanPoseSendi(s, cache);
}

function resetPoseHalus(karakter) {
  if (karakter && karakter.userData) {
    delete karakter.userData.poseHalus;
    delete karakter.userData.poseTerakhir;
  }
}

