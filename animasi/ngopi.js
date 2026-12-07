// ============================================================================
// ANIMASI MENIKMATI KOPI HANGAT: DUDUK, MENIUP CANGKIR, & MEMINUM KOPI (animasi/ngopi.js)
// Mengatur urutan gerakan realistis Hansip duduk santai di Pos Ronda:
// memegang cangkir tegak di pangkuan -> mengangkat cangkir ke depan bibir ('meniup_kopi') ->
// mengarahkan bibir cangkir tepat ke mulut ('minum_kopi') -> menurunkan cangkir ke pangkuan.
// ============================================================================

(function () {
  const _halus = (v) => {
    const x = Math.max(0, Math.min(1, v));
    return x * x * (3 - 2 * x);
  };
  const _lerp = (a, b, t) => a + (b - a) * t;

  function _terapkanPoseDudukPosKopi(s) {
    s.pinggul.position.y = 0.68;
    if (s.pinggul.rotation) s.pinggul.rotation.set(0, 0, 0);
    s.badan.rotation.set(-0.04, 0, 0);
    if (s.leher && s.leher.rotation) s.leher.rotation.set(0, 0, 0);
    s.kakiKiri.paha.rotation.set(-1.36, 0, 0.07);
    s.kakiKiri.lutut.rotation.set(1.36, 0, 0);
    s.kakiKanan.paha.rotation.set(-1.36, 0, -0.07);
    s.kakiKanan.lutut.rotation.set(1.36, 0, 0);
    // Tangan kiri bersantai bertumpu di paha kiri
    s.lenganKiri.bahu.rotation.set(-0.52, -0.08, -0.10);
    s.lenganKiri.siku.rotation.set(-0.74, 0, 0);
  }

  // Sudut terkalibrasi kinematika XYZ Three.js agar cangkir tegak saat santai & pas di bibir saat minum:
  // Istirahat: bahu [-0.42, 0.05, 0.06], siku [-1.15, 0, 0.05] -> cangkir tegak di pangkuan
  // Meniup:    bahu [-1.32, 0.10, 0.45], siku [-0.62, 0, 0.14] -> bibir cangkir di depan mulut untuk ditiup
  // Minum:     bahu [-1.72, 0.15, 0.55], siku [-0.58, 0, 0.12] -> bibir cangkir menyentuh tepat ke mulut

  // 1. Gerakan khusus meniup cangkir kopi panas di depan mulut
  tambahAnimasi('meniup_kopi', (s, t = 0) => {
    const tiup = Math.sin((t || 0) * 5.2);
    _terapkanPoseDudukPosKopi(s);
    s.badan.rotation.set(0.06 + tiup * 0.02, 0, 0);
    s.kepala.rotation.set(0.24 + Math.max(0, tiup) * 0.05, 0, 0);
    s.lenganKanan.bahu.rotation.set(-1.32, 0.10, 0.45);
    s.lenganKanan.siku.rotation.set(-0.62 + tiup * 0.03, 0, 0.14);
  });

  // 2. Gerakan khusus menyeruput / meminum kopi: bibir cangkir mengarah tepat ke mulut
  tambahAnimasi('minum_kopi', (s, t = 0) => {
    const teguk = Math.sin((t || 0) * 3.8) * 0.5 + 0.5;
    _terapkanPoseDudukPosKopi(s);
    s.badan.rotation.set(-0.04 - teguk * 0.05, 0, 0);
    s.kepala.rotation.set(-0.04 - teguk * 0.10, 0, 0);
    s.lenganKanan.bahu.rotation.set(-1.68 - teguk * 0.06, 0.15, 0.55);
    s.lenganKanan.siku.rotation.set(-0.56 - teguk * 0.05, 0, 0.12);
  });

  // 3. Siklus utuh duduk santai menikmati kopi (6 detik): pegang di pangkuan -> angkat -> tiup -> minum ke mulut -> turunkan
  tambahAnimasi('duduk_ngopi', (s, t = 0) => {
    const siklus = (((t || 0) % 6.0) + 6.0) % 6.0 / 6.0;
    _terapkanPoseDudukPosKopi(s);

    if (siklus < 0.22) {
      // Tahap 1: Memegang santai di pangkuan lalu mulai mengangkat cangkir ke depan wajah
      const f = _halus(Math.max(0, (siklus - 0.06) / 0.16));
      s.badan.rotation.set(_lerp(-0.04, 0.06, f), 0, 0);
      s.kepala.rotation.set(_lerp(0.02, 0.22, f), 0, 0);
      s.lenganKanan.bahu.rotation.set(_lerp(-0.42, -1.32, f), _lerp(0.05, 0.10, f), _lerp(0.06, 0.45, f));
      s.lenganKanan.siku.rotation.set(_lerp(-1.15, -0.62, f), 0, _lerp(0.05, 0.14, f));
    } else if (siklus < 0.48) {
      // Tahap 2: Meniup uap panas kopi tepat di depan mulut (2 embusan lembut)
      const f = (siklus - 0.22) / 0.26;
      const tiup = Math.sin(f * Math.PI * 3.0);
      s.badan.rotation.set(0.06 + tiup * 0.02, 0, 0);
      s.kepala.rotation.set(0.24 + Math.max(0, tiup) * 0.05, 0, 0);
      s.lenganKanan.bahu.rotation.set(-1.32, 0.10, 0.45);
      s.lenganKanan.siku.rotation.set(-0.62 + tiup * 0.03, 0, 0.14);
    } else if (siklus < 0.78) {
      // Tahap 3: Mengarahkan cangkir langsung ke mulut untuk menyeruput kopi hangat
      const sub = (siklus - 0.48) / 0.30;
      const f = sub < 0.35
        ? _halus(sub / 0.35)
        : (sub > 0.72 ? _halus((1 - sub) / 0.28) : 1);
      s.badan.rotation.set(_lerp(0.06, -0.07, f), 0, 0);
      s.kepala.rotation.set(_lerp(0.22, -0.11, f), 0, 0);
      s.lenganKanan.bahu.rotation.set(_lerp(-1.32, -1.72, f), _lerp(0.10, 0.15, f), _lerp(0.45, 0.55, f));
      s.lenganKanan.siku.rotation.set(_lerp(-0.62, -0.58, f), 0, _lerp(0.14, 0.12, f));
    } else {
      // Tahap 4: Menurunkan cangkir kembali tegak di pangkuan dengan tenang
      const f = _halus((siklus - 0.78) / 0.22);
      s.badan.rotation.set(_lerp(0.06, -0.04, f), 0, 0);
      s.kepala.rotation.set(_lerp(0.18, 0.02, f), Math.sin((t || 0) * 0.8) * 0.06 * f, 0);
      s.lenganKanan.bahu.rotation.set(_lerp(-1.32, -0.42, f), _lerp(0.10, 0.05, f), _lerp(0.45, 0.06, f));
      s.lenganKanan.siku.rotation.set(_lerp(-0.62, -1.15, f), 0, _lerp(0.14, 0.05, f));
    }
  });
})();
