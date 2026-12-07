// ============================================================================
// ANIMASI MENELEPON (animasi/calling.js):
// Ambil smartphone dari saku -> tatap layar -> tekan nomor di layar ->
// tempel smartphone di pipi kanan sambil berbicara -> selesai: tatap layar & tekan akhiri -> masukkan lagi ke saku
// ============================================================================

(function () {
  const _halus = (v) => {
    const x = Math.max(0, Math.min(1, v));
    return x * x * (3 - 2 * x);
  };
  const _lerp = (a, b, t) => a + (b - a) * t;

  function _aturAlatCall(karakter, tampil, modeLayar = 'panggil', infoFase = {}) {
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
      jenis: 'menelepon',
      tampilHP: !!tampil,
      berbicara: !!infoFase.berbicara,
      ...infoFase
    };
  }

  // Siklus utuh (9.5 detik):
  // 0.00-0.14: Ambil smartphone dari saku celana kanan -> angkat ke depan wajah
  // 0.14-0.32: Menatap layar & menekan tombol angka telepon di layar
  // 0.32-0.72: Menempelkan smartphone ke pipi kanan lalu berbicara (face rig ikut aktif berbicara!)
  // 0.72-0.86: Menurunkan ke depan wajah -> tatap layar & tekan layar tutup telepon
  // 0.86-1.00: Memasukkan smartphone kembali ke saku celana kanan
  tambahAnimasi('menelepon', (s, t = 0, karakter = null) => {
    const durasi = 9.5;
    const siklus = (((t || 0) % durasi) + durasi) % durasi / durasi;

    s.pinggul.position.y = 0.99;
    s.kakiKiri.paha.rotation.set(0.02, 0, 0.04);
    s.kakiKiri.lutut.rotation.set(0.04, 0, 0);
    s.kakiKanan.paha.rotation.set(-0.02, 0, -0.04);
    s.kakiKanan.lutut.rotation.set(0.04, 0, 0);

    const bahuSantai = [-0.04, 0, -0.06];
    const sikuSantai = [-0.10, 0, 0];
    const bahuSaku = [0.08, 0, 0.14];
    const sikuSaku = [-0.24, 0, 0.08];
    const bahuLayar = [-0.64, 0.22, 0.48];
    const sikuLayar = [-1.32, 0.10, 0.20];
    const bahuSentuh = [-0.90, -0.20, -0.70];
    const sikuSentuh = [-1.30, 0, -0.30];
    const bahuPipi = [-1.80, -0.60, 0.20];
    const sikuPipi = [-2.00, 1.35, 0.15];

    if (siklus < 0.06) {
      // Tahap 1a: Tangan kanan merogoh ke saku celana
      const f = _halus(siklus / 0.06);
      s.badan.rotation.set(_lerp(0, 0.04, f), _lerp(0, -0.04, f), 0);
      s.kepala.rotation.set(_lerp(0, 0.12, f), _lerp(0, -0.05, f), 0);
      s.lenganKanan.bahu.rotation.set(_lerp(bahuSantai[0], bahuSaku[0], f), _lerp(bahuSantai[1], bahuSaku[1], f), _lerp(bahuSantai[2], bahuSaku[2], f));
      s.lenganKanan.siku.rotation.set(_lerp(sikuSantai[0], sikuSaku[0], f), 0, _lerp(sikuSantai[2], sikuSaku[2], f));
      s.lenganKiri.bahu.rotation.set(0.02, 0, 0.06);
      s.lenganKiri.siku.rotation.set(-0.14, 0, 0);
      _aturAlatCall(karakter, false, 'panggil', { tahap: 'ambil_saku', berbicara: false });
    } else if (siklus < 0.14) {
      // Tahap 1b: Mengeluarkan smartphone dari saku & mengangkat ke depan mata
      const f = _halus((siklus - 0.06) / 0.08);
      s.badan.rotation.set(_lerp(0.04, 0.06, f), _lerp(-0.04, 0, f), 0);
      s.kepala.rotation.set(_lerp(0.12, 0.28, f), _lerp(-0.05, 0, f), 0);
      s.lenganKanan.bahu.rotation.set(_lerp(bahuSaku[0], bahuLayar[0], f), _lerp(bahuSaku[1], bahuLayar[1], f), _lerp(bahuSaku[2], bahuLayar[2], f));
      s.lenganKanan.siku.rotation.set(_lerp(sikuSaku[0], sikuLayar[0], f), _lerp(sikuSaku[1], sikuLayar[1], f), _lerp(sikuSaku[2], sikuLayar[2], f));
      s.lenganKiri.bahu.rotation.set(_lerp(0.02, bahuSentuh[0], f), _lerp(0, bahuSentuh[1], f), _lerp(0.06, bahuSentuh[2], f));
      s.lenganKiri.siku.rotation.set(_lerp(-0.14, sikuSentuh[0], f), 0, _lerp(0, sikuSentuh[2], f));
      _aturAlatCall(karakter, true, 'panggil', { tahap: 'tatap_awal', berbicara: false });
    } else if (siklus < 0.30) {
      // Tahap 2: Menatap layar smartphone & menekan tombol nomor (beberapa ketukan jari tangan kiri di layar)
      const f = (siklus - 0.14) / 0.16;
      const ketuk = Math.abs(Math.sin(f * Math.PI * 5.0));
      const geserKiriKanan = Math.sin(f * Math.PI * 3.0) * 0.05;
      s.badan.rotation.set(0.06, 0, 0);
      s.kepala.rotation.set(0.28, 0, 0);
      s.lenganKanan.bahu.rotation.set(bahuLayar[0], bahuLayar[1], bahuLayar[2]);
      s.lenganKanan.siku.rotation.set(sikuLayar[0] + ketuk * 0.025, sikuLayar[1], sikuLayar[2]);
      s.lenganKiri.bahu.rotation.set(bahuSentuh[0] - ketuk * 0.06, bahuSentuh[1] + geserKiriKanan, bahuSentuh[2]);
      s.lenganKiri.siku.rotation.set(sikuSentuh[0] - ketuk * 0.12, 0, sikuSentuh[2] + geserKiriKanan * 0.5);
      _aturAlatCall(karakter, true, 'panggil', { tahap: 'tekan_nomor', berbicara: false });
    } else if (siklus < 0.38) {
      // Tahap 3a: Mengangkat smartphone dari depan wajah menempel tepat ke pipi/telinga kanan
      const f = _halus((siklus - 0.30) / 0.08);
      s.badan.rotation.set(_lerp(0.06, 0.01, f), 0, 0);
      s.kepala.rotation.set(_lerp(0.28, 0.04, f), _lerp(0, -0.05, f), _lerp(0, -0.07, f));
      s.lenganKanan.bahu.rotation.set(_lerp(bahuLayar[0], bahuPipi[0], f), _lerp(bahuLayar[1], bahuPipi[1], f), _lerp(bahuLayar[2], bahuPipi[2], f));
      s.lenganKanan.siku.rotation.set(_lerp(sikuLayar[0], sikuPipi[0], f), _lerp(sikuLayar[1], sikuPipi[1], f), _lerp(sikuLayar[2], sikuPipi[2], f));
      s.lenganKiri.bahu.rotation.set(_lerp(bahuSentuh[0], -0.06, f), _lerp(bahuSentuh[1], 0, f), _lerp(bahuSentuh[2], 0.08, f));
      s.lenganKiri.siku.rotation.set(_lerp(sikuSentuh[0], -0.24, f), 0, _lerp(sikuSentuh[2], 0, f));
      _aturAlatCall(karakter, true, f > 0.65 ? 'mati' : 'panggil', { tahap: 'tempel_pipi', berbicara: f > 0.7 });
    } else if (siklus < 0.70) {
      // Tahap 3b: Menempelkan smartphone tepat di pipi kanan sambil berbicara aktif & gestur tangan kiri alami
      const f = (siklus - 0.38) / 0.32;
      const angguk = Math.sin(f * Math.PI * 6.0) * 0.04;
      const gesturKiri = Math.sin(f * Math.PI * 4.0);
      s.badan.rotation.set(0.01 + angguk * 0.25, Math.sin(f * Math.PI * 2.0) * 0.05, 0);
      s.kepala.rotation.set(0.04 + angguk, -0.05 + Math.sin(f * Math.PI * 3.0) * 0.04, -0.07);
      s.lenganKanan.bahu.rotation.set(bahuPipi[0] + angguk * 0.2, bahuPipi[1], bahuPipi[2]);
      s.lenganKanan.siku.rotation.set(sikuPipi[0], sikuPipi[1], sikuPipi[2]);
      s.lenganKiri.bahu.rotation.set(-0.28 - gesturKiri * 0.14, 0.04, 0.14 + gesturKiri * 0.06);
      s.lenganKiri.siku.rotation.set(-0.62 - Math.abs(gesturKiri) * 0.22, 0, -0.08);
      _aturAlatCall(karakter, true, 'mati', { tahap: 'berbicara', berbicara: true });
    } else if (siklus < 0.77) {
      // Tahap 4a: Selesai bicara -> menurunkan smartphone kembali ke depan wajah menatap layar
      const f = _halus((siklus - 0.70) / 0.07);
      s.badan.rotation.set(_lerp(0.01, 0.06, f), 0, 0);
      s.kepala.rotation.set(_lerp(0.04, 0.28, f), _lerp(-0.05, 0, f), _lerp(-0.07, 0, f));
      s.lenganKanan.bahu.rotation.set(_lerp(bahuPipi[0], bahuLayar[0], f), _lerp(bahuPipi[1], bahuLayar[1], f), _lerp(bahuPipi[2], bahuLayar[2], f));
      s.lenganKanan.siku.rotation.set(_lerp(sikuPipi[0], sikuLayar[0], f), _lerp(sikuPipi[1], sikuLayar[1], f), _lerp(sikuPipi[2], sikuLayar[2], f));
      s.lenganKiri.bahu.rotation.set(_lerp(-0.28, bahuSentuh[0], f), _lerp(0, bahuSentuh[1], f), _lerp(0.14, bahuSentuh[2], f));
      s.lenganKiri.siku.rotation.set(_lerp(-0.62, sikuSentuh[0], f), 0, _lerp(-0.08, sikuSentuh[2], f));
      _aturAlatCall(karakter, true, 'panggil', { tahap: 'lihat_selesai', berbicara: false });
    } else if (siklus < 0.86) {
      // Tahap 4b: Menatap layar & menekan tombol tutup/akhiri panggilan di layar
      const f = (siklus - 0.77) / 0.09;
      const pencet = Math.sin(f * Math.PI);
      s.badan.rotation.set(0.06, 0, 0);
      s.kepala.rotation.set(0.28, 0, 0);
      s.lenganKanan.bahu.rotation.set(bahuLayar[0], bahuLayar[1], bahuLayar[2]);
      s.lenganKanan.siku.rotation.set(sikuLayar[0] + pencet * 0.03, sikuLayar[1], sikuLayar[2]);
      s.lenganKiri.bahu.rotation.set(bahuSentuh[0] - pencet * 0.09, bahuSentuh[1], bahuSentuh[2]);
      s.lenganKiri.siku.rotation.set(sikuSentuh[0] - pencet * 0.14, 0, sikuSentuh[2]);
      _aturAlatCall(karakter, true, pencet > 0.6 ? 'scroll' : 'panggil', { tahap: 'tekan_tutup', berbicara: false });
    } else if (siklus < 0.94) {
      // Tahap 5a: Memasukkan smartphone kembali ke saku celana kanan
      const f = _halus((siklus - 0.86) / 0.08);
      s.badan.rotation.set(_lerp(0.06, 0.04, f), _lerp(0, -0.04, f), 0);
      s.kepala.rotation.set(_lerp(0.28, 0.12, f), _lerp(0, -0.05, f), 0);
      s.lenganKanan.bahu.rotation.set(_lerp(bahuLayar[0], bahuSaku[0], f), _lerp(bahuLayar[1], bahuSaku[1], f), _lerp(bahuLayar[2], bahuSaku[2], f));
      s.lenganKanan.siku.rotation.set(_lerp(sikuLayar[0], sikuSaku[0], f), _lerp(sikuLayar[1], sikuSaku[1], f), _lerp(sikuLayar[2], sikuSaku[2], f));
      s.lenganKiri.bahu.rotation.set(_lerp(bahuSentuh[0], 0.02, f), _lerp(bahuSentuh[1], 0, f), _lerp(bahuSentuh[2], 0.06, f));
      s.lenganKiri.siku.rotation.set(_lerp(sikuSentuh[0], -0.14, f), 0, _lerp(sikuSentuh[2], 0, f));
      _aturAlatCall(karakter, f < 0.82, 'scroll', { tahap: 'masuk_saku', berbicara: false });
    } else {
      // Tahap 5b: Selesai, tangan kembali rileks ke samping tubuh & HP tersimpan di saku
      const f = _halus((siklus - 0.94) / 0.06);
      s.badan.rotation.set(_lerp(0.04, 0, f), _lerp(-0.04, 0, f), 0);
      s.kepala.rotation.set(_lerp(0.12, 0, f), _lerp(-0.05, 0, f), 0);
      s.lenganKanan.bahu.rotation.set(_lerp(bahuSaku[0], bahuSantai[0], f), _lerp(bahuSaku[1], bahuSantai[1], f), _lerp(bahuSaku[2], bahuSantai[2], f));
      s.lenganKanan.siku.rotation.set(_lerp(sikuSaku[0], sikuSantai[0], f), 0, _lerp(sikuSaku[2], sikuSantai[2], f));
      s.lenganKiri.bahu.rotation.set(0.02, 0, 0.06);
      s.lenganKiri.siku.rotation.set(-0.14, 0, 0);
      _aturAlatCall(karakter, false, 'mati', { tahap: 'selesai_saku', berbicara: false });
    }
  });
})();

