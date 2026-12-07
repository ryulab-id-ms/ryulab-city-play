// ============================================================================
// ANIMASI INTERAKSI SMARTPHONE: AMBIL DARI SAKU -> TATAP LAYAR -> SCROLL -> MASUK SAKU
// ============================================================================

(function () {
  const _halus = (v) => {
    const x = Math.max(0, Math.min(1, v));
    return x * x * (3 - 2 * x);
  };
  const _lerp = (a, b, t) => a + (b - a) * t;

  function _aturAlatSmartphone(karakter, tampil, modeLayar = 'scroll', infoFase = {}) {
    if (!karakter || !karakter.userData) return;
    const hp = karakter.userData.alatSmartphone;
    if (hp) {
      hp.visible = !!tampil;
      if (tampil && hp.userData && hp.userData.smartphone && typeof hp.userData.smartphone.aturLayar === 'function') {
        hp.userData.smartphone.aturLayar(modeLayar);
      }
    }
    karakter.userData._sedangPakaiSmartphone = {
      aktif: true,
      jenis: 'smartphone',
      tampilHP: !!tampil,
      berbicara: false,
      ...infoFase
    };
  }

  // Siklus utuh (7.5 detik):
  // 0.00-0.16: Ambil smartphone dari saku celana kanan -> angkat ke depan wajah
  // 0.16-0.36: Menatap layar smartphone dengan fokus
  // 0.36-0.78: Scroll layar smartphone naik-turun sambil menatap layar
  // 0.78-1.00: Memasukkan smartphone kembali ke saku celana kanan & kembali tegak
  tambahAnimasi('smartphone', (s, t = 0, karakter = null) => {
    const durasi = 7.5;
    const siklus = (((t || 0) % durasi) + durasi) % durasi / durasi;

    // Posisi dasar berdiri nyaman (sedikit bobbing halus)
    s.pinggul.position.y = 0.99;
    s.kakiKiri.paha.rotation.set(0.02, 0, 0.04);
    s.kakiKiri.lutut.rotation.set(0.04, 0, 0);
    s.kakiKanan.paha.rotation.set(-0.02, 0, -0.04);
    s.kakiKanan.lutut.rotation.set(0.04, 0, 0);

    // Koordinat pose kunci terkalibrasi (saku kanan, tatap layar tegak, jari kiri sentuh/scroll di depan layar)
    const bahuSantai = [-0.04, 0, -0.06];
    const sikuSantai = [-0.10, 0, 0];
    const bahuSaku = [0.08, 0, 0.14];
    const sikuSaku = [-0.24, 0, 0.08];
    const bahuTatap = [-0.64, 0.22, 0.48];
    const sikuTatap = [-1.32, 0.10, 0.20];
    const bahuSentuh = [-0.90, -0.20, -0.70];
    const sikuSentuh = [-1.30, 0, -0.30];

    if (siklus < 0.08) {
      // Tahap 1a: Tangan kanan merogoh masuk ke saku celana kanan
      const f = _halus(siklus / 0.08);
      s.badan.rotation.set(_lerp(0, 0.04, f), _lerp(0, -0.04, f), 0);
      s.kepala.rotation.set(_lerp(0, 0.12, f), _lerp(0, -0.05, f), 0);
      s.lenganKanan.bahu.rotation.set(_lerp(bahuSantai[0], bahuSaku[0], f), _lerp(bahuSantai[1], bahuSaku[1], f), _lerp(bahuSantai[2], bahuSaku[2], f));
      s.lenganKanan.siku.rotation.set(_lerp(sikuSantai[0], sikuSaku[0], f), 0, _lerp(sikuSantai[2], sikuSaku[2], f));
      s.lenganKiri.bahu.rotation.set(0.02, 0, 0.06);
      s.lenganKiri.siku.rotation.set(-0.14, 0, 0);
      _aturAlatSmartphone(karakter, false, 'scroll', { tahap: 'ambil_saku' });
    } else if (siklus < 0.20) {
      // Tahap 1b: Mengangkat smartphone keluar dari saku ke depan dada/wajah
      const f = _halus((siklus - 0.08) / 0.12);
      s.badan.rotation.set(_lerp(0.04, 0.06, f), _lerp(-0.04, 0, f), 0);
      s.kepala.rotation.set(_lerp(0.12, 0.28, f), _lerp(-0.05, 0, f), 0);
      s.lenganKanan.bahu.rotation.set(_lerp(bahuSaku[0], bahuTatap[0], f), _lerp(bahuSaku[1], bahuTatap[1], f), _lerp(bahuSaku[2], bahuTatap[2], f));
      s.lenganKanan.siku.rotation.set(_lerp(sikuSaku[0], sikuTatap[0], f), _lerp(sikuSaku[1], sikuTatap[1], f), _lerp(sikuSaku[2], sikuTatap[2], f));
      s.lenganKiri.bahu.rotation.set(_lerp(0.02, -0.58, f), _lerp(0, -0.16, f), _lerp(0.06, -0.35, f));
      s.lenganKiri.siku.rotation.set(_lerp(-0.14, -0.95, f), 0, _lerp(0, -0.18, f));
      _aturAlatSmartphone(karakter, true, 'scroll', { tahap: 'keluar_saku' });
    } else if (siklus < 0.36) {
      // Tahap 2: Menatap layar smartphone dengan serius/tenang
      const f = (siklus - 0.20) / 0.16;
      const goyang = Math.sin(f * Math.PI * 2) * 0.015;
      s.badan.rotation.set(0.06, 0, 0);
      s.kepala.rotation.set(0.28 + goyang, 0, 0);
      s.lenganKanan.bahu.rotation.set(bahuTatap[0], bahuTatap[1], bahuTatap[2]);
      s.lenganKanan.siku.rotation.set(sikuTatap[0], sikuTatap[1], sikuTatap[2]);
      s.lenganKiri.bahu.rotation.set(-0.68, -0.18, -0.45);
      s.lenganKiri.siku.rotation.set(-1.05, 0, -0.22);
      _aturAlatSmartphone(karakter, true, 'scroll', { tahap: 'tatap_layar' });
    } else if (siklus < 0.78) {
      // Tahap 3: Scroll layar smartphone (tangan kiri tepat di depan layar melakukan sapuan scroll naik-turun)
      const f = (siklus - 0.36) / 0.42;
      const geserScroll = Math.sin(f * Math.PI * 6.0);
      s.badan.rotation.set(0.06, 0, 0);
      s.kepala.rotation.set(0.28 + geserScroll * 0.03, Math.sin(f * Math.PI * 2.0) * 0.035, 0);
      s.lenganKanan.bahu.rotation.set(bahuTatap[0] + geserScroll * 0.02, bahuTatap[1], bahuTatap[2]);
      s.lenganKanan.siku.rotation.set(sikuTatap[0] + geserScroll * 0.03, sikuTatap[1], sikuTatap[2]);
      s.lenganKiri.bahu.rotation.set(bahuSentuh[0] + geserScroll * 0.08, bahuSentuh[1], bahuSentuh[2]);
      s.lenganKiri.siku.rotation.set(sikuSentuh[0] - geserScroll * 0.14, 0, sikuSentuh[2]);
      _aturAlatSmartphone(karakter, true, 'scroll', { tahap: 'scroll' });
    } else if (siklus < 0.92) {
      // Tahap 4a: Menurunkan smartphone & memasukkannya kembali ke saku celana kanan
      const f = _halus((siklus - 0.78) / 0.14);
      s.badan.rotation.set(_lerp(0.06, 0.04, f), _lerp(0, -0.04, f), 0);
      s.kepala.rotation.set(_lerp(0.28, 0.12, f), _lerp(0, -0.05, f), 0);
      s.lenganKanan.bahu.rotation.set(_lerp(bahuTatap[0], bahuSaku[0], f), _lerp(bahuTatap[1], bahuSaku[1], f), _lerp(bahuTatap[2], bahuSaku[2], f));
      s.lenganKanan.siku.rotation.set(_lerp(sikuTatap[0], sikuSaku[0], f), _lerp(sikuTatap[1], sikuSaku[1], f), _lerp(sikuTatap[2], sikuSaku[2], f));
      s.lenganKiri.bahu.rotation.set(_lerp(bahuSentuh[0], 0.02, f), _lerp(bahuSentuh[1], 0, f), _lerp(bahuSentuh[2], 0.06, f));
      s.lenganKiri.siku.rotation.set(_lerp(sikuSentuh[0], -0.14, f), 0, _lerp(sikuSentuh[2], 0, f));
      _aturAlatSmartphone(karakter, f < 0.85, 'scroll', { tahap: 'masuk_saku' });
    } else {
      // Tahap 4b: Smartphone sudah tersimpan rapi di saku celana, tangan kembali ke samping
      const f = _halus((siklus - 0.92) / 0.08);
      s.badan.rotation.set(_lerp(0.04, 0, f), _lerp(-0.04, 0, f), 0);
      s.kepala.rotation.set(_lerp(0.12, 0, f), _lerp(-0.05, 0, f), 0);
      s.lenganKanan.bahu.rotation.set(_lerp(bahuSaku[0], bahuSantai[0], f), _lerp(bahuSaku[1], bahuSantai[1], f), _lerp(bahuSaku[2], bahuSantai[2], f));
      s.lenganKanan.siku.rotation.set(_lerp(sikuSaku[0], sikuSantai[0], f), 0, _lerp(sikuSaku[2], sikuSantai[2], f));
      s.lenganKiri.bahu.rotation.set(0.02, 0, 0.06);
      s.lenganKiri.siku.rotation.set(-0.14, 0, 0);
      _aturAlatSmartphone(karakter, false, 'mati', { tahap: 'selesai_saku' });
    }
  });
})();

