// ============================================================================
// CONTROLLER KARAKTER & KENDARAAN (WASD, R Lari, SPACE Lompat / Turbo, E Masuk Mobil)
// Mengatur input keyboard, arah gerak relatif terhadap kamera, fisika lompat,
// pergeseran mulus di dinding (wall sliding), serta kontrol mengemudi mobil.
// ============================================================================

const _phys = typeof ATURAN_PHYSICS !== 'undefined' ? ATURAN_PHYSICS : null;
const ATURAN_CONTROLLER = {
  kecepatanJalan: _phys ? _phys.karakter.kecepatanJalan : 4.5,
  kecepatanLari: _phys ? _phys.karakter.kecepatanLari : 13.5,
  kecepatanJongkok: _phys ? _phys.karakter.kecepatanJongkok : 2.4,
  kecepatanTiarap: _phys ? _phys.karakter.kecepatanTiarap : 1.5,
  kecepatanJalanDunia: _phys ? _phys.karakter.kecepatanJalanDunia : 2.0,
  kecepatanLariDunia: _phys ? _phys.karakter.kecepatanLariDunia : 5.0,
  kecepatanLompat: _phys ? _phys.karakter.kecepatanLompat : 9.2,
  gravitasi: _phys ? _phys.gravitasi.percepatan : 24,
  batasTapLariMs: 280,     // tekan singkat 'R' = toggle lari; tahan lama = lari selama ditahan
  redamanPutar: _phys ? _phys.karakter.redamanPutar : 14,
  jarakMasukMobil: 4.8,
  mobilAkselerasi: _phys ? _phys.kendaraan.akselerasi : 18,
  mobilAkselerasiTurbo: _phys ? _phys.kendaraan.akselerasiTurbo : 36,
  mobilRem: _phys ? _phys.kendaraan.gayaRem : 34,
  mobilMundur: _phys ? _phys.kendaraan.kecepatanMundur : 12,
  mobilKecepatanMaks: _phys ? _phys.kendaraan.kecepatanMaks : 26,
  mobilKecepatanTurbo: _phys ? _phys.kendaraan.kecepatanTurbo : 46,
  mobilGesekan: _phys ? _phys.kendaraan.gesekanBan : 9,
  mobilStirMaks: _phys ? _phys.kendaraan.stirMaks : 0.52,
  mobilJarakSumbu: _phys ? _phys.kendaraan.panjangSumbu : 2.64
};

function buatControllerKarakter(opsi = {}) {
  const A = ATURAN_CONTROLLER;
  const tombol = new Set();
  const state = {
    jalanToggle: false,
    waktuTekanQ: 0,
    lariToggle: false,
    waktuTekanR: 0,
    tinggiLompat: 0,
    kecepatanY: 0,
    diTanah: true,
    aktifInput: false,
    sedangMengemudi: false,
    mobilAktif: null,
    transisiMobil: null,
    kelajuanMobil: 0,
    sudutStir: 0,
    sedangTurbo: false,
    mobilDiAir: false,
    mobilMengapung: false,
    diAir: false,
    berenang: false,
    sedangJongkok: false,
    sedangTiarap: false,
    sedangDuduk: false,
    dudukTempat: null,
    transisiPose: null,
    lampuAktif: true,
    skalaAsliKarakter: 1,
    suspensi: { depan: 0, belakang: 0, vDepan: 0, vBelakang: 0, yLalu: null },
    wheelie: { sudut: 0, vSudut: 0, aktif: false, target: 0, menyentuhTanah: false, impulsTurun: 0 },
    jatuhMotor: null,
    ekspresiOtomatis: { mimik: null, sisa: 0 },
    analog: { maju: 0, samping: 0, aktif: false }
  };

  function adalahInputForm(target) {
    if (!target || !target.tagName) return false;
    const tag = target.tagName.toUpperCase();
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
  }

  function selisihSudut(target, saatIni) {
    let d = (target - saatIni) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  function padaKeyDown(e) {
    if (adalahInputForm(e.target)) return;
    const kode = e.code || '';
    const k = (e.key || '').toLowerCase();

    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(kode)) {
      if (typeof e.preventDefault === 'function') e.preventDefault();
    }

    if (kode === 'KeyW' || kode === 'ArrowUp' || k === 'w') tombol.add('w');
    if (kode === 'KeyS' || kode === 'ArrowDown' || k === 's') tombol.add('s');
    if (kode === 'KeyA' || kode === 'ArrowLeft' || k === 'a') tombol.add('a');
    if (kode === 'KeyD' || kode === 'ArrowRight' || k === 'd') tombol.add('d');
    if (kode === 'ShiftLeft' || kode === 'ShiftRight' || k === 'shift') tombol.add('shift');

    if ((kode === 'KeyE' || k === 'e') && !e.repeat) {
      if (typeof opsi.padaTriggerInteraksi === 'function') opsi.padaTriggerInteraksi();
    }

    if ((kode === 'KeyX' || k === 'x') && !e.repeat) {
      if (!state.sedangMengemudi && !state.transisiMobil && !state.berenang && !state.jatuhMotor) {
        const sedangCukur = typeof apakahSedangCukur === 'function' && apakahSedangCukur();
        if (!sedangCukur) {
          if (state.sedangDuduk) {
            const karD = typeof opsi.ambilKarakter === 'function' ? opsi.ambilKarakter() : null;
            aturDuduk(false, { karakter: karD, instan: true });
            if (typeof opsi.padaUbahDuduk === 'function') opsi.padaUbahDuduk(false, null);
          }
          state.sedangJongkok = false;
          state.sedangTiarap = false;
          if (typeof opsi.padaTriggerSerang === 'function') opsi.padaTriggerSerang();
        }
      }
    }

    if ((kode === 'KeyZ' || k === 'z') && !e.repeat) {
      if (!state.sedangMengemudi && !state.transisiMobil && !state.berenang && !state.jatuhMotor) {
        if (typeof opsi.padaTriggerDuduk === 'function') {
          opsi.padaTriggerDuduk();
        } else {
          const kar = typeof opsi.ambilKarakter === 'function' ? opsi.ambilKarakter() : null;
          const okDuduk = aturDuduk(!state.sedangDuduk, { karakter: kar });
          if ((okDuduk || !state.sedangDuduk) && typeof opsi.padaUbahDuduk === 'function') {
            opsi.padaUbahDuduk(state.sedangDuduk, state.dudukTempat);
          }
        }
      }
    }

    if ((kode === 'KeyJ' || k === 'j') && !e.repeat) {
      if (!state.sedangMengemudi && !state.transisiMobil && !state.berenang && !state.jatuhMotor) {
        aturJongkok(!state.sedangJongkok);
        if (typeof opsi.padaUbahJongkok === 'function') opsi.padaUbahJongkok(state.sedangJongkok);
      }
    }

    if ((kode === 'KeyT' || k === 't') && !e.repeat) {
      if (!state.sedangMengemudi && !state.transisiMobil && !state.berenang && !state.jatuhMotor) {
        aturTiarap(!state.sedangTiarap);
        if (typeof opsi.padaUbahTiarap === 'function') opsi.padaUbahTiarap(state.sedangTiarap);
      }
    }

    if ((kode === 'KeyQ' || k === 'q') && !e.repeat) {
      if (!state.sedangMengemudi && !state.transisiMobil && !state.berenang && !state.jatuhMotor) {
        state.waktuTekanQ = Date.now();
        state.jalanToggle = !state.jalanToggle;
        if (state.jalanToggle) {
          tombol.add('q');
          state.lariToggle = false;
          state.sedangJongkok = false;
          state.sedangTiarap = false;
          _hentikanDudukSaatGantiPose();
        } else {
          tombol.delete('q');
        }
        if (typeof opsi.padaUbahJalan === 'function') opsi.padaUbahJalan(sedangJalan());
      }
    }

    if ((kode === 'KeyR' || k === 'r') && !e.repeat) {
      tombol.add('r');
      state.waktuTekanR = Date.now();
      state.lariToggle = !state.lariToggle;
      if (state.lariToggle) {
        state.jalanToggle = false;
        aturJongkok(false);
        aturTiarap(false);
      }
      if (typeof opsi.padaUbahLari === 'function') opsi.padaUbahLari(sedangLari());
    }

    if ((kode === 'KeyL' || k === 'l') && !e.repeat) {
      if (state.sedangMengemudi) {
        state.lampuAktif = !state.lampuAktif;
      }
    }

    if (kode === 'Space' || k === ' ') {
      tombol.add('space');
      if (!e.repeat && !state.sedangMengemudi && !state.jatuhMotor) lompat();
    }
  }

  function padaKeyUp(e) {
    const kode = e.code || '';
    const k = (e.key || '').toLowerCase();

    if (kode === 'KeyW' || kode === 'ArrowUp' || k === 'w') tombol.delete('w');
    if (kode === 'KeyS' || kode === 'ArrowDown' || k === 's') tombol.delete('s');
    if (kode === 'KeyA' || kode === 'ArrowLeft' || k === 'a') tombol.delete('a');
    if (kode === 'KeyD' || kode === 'ArrowRight' || k === 'd') tombol.delete('d');
    if (kode === 'ShiftLeft' || kode === 'ShiftRight' || k === 'shift') tombol.delete('shift');
    if (kode === 'Space' || k === ' ') tombol.delete('space');

    if (kode === 'KeyQ' || k === 'q') {
      tombol.delete('q');
      if (Date.now() - state.waktuTekanQ > A.batasTapLariMs) {
        state.jalanToggle = false;
        if (typeof opsi.padaUbahJalan === 'function') opsi.padaUbahJalan(sedangJalan());
      }
    }

    if (kode === 'KeyR' || k === 'r') {
      tombol.delete('r');
      if (Date.now() - state.waktuTekanR > A.batasTapLariMs) {
        state.lariToggle = false;
        if (typeof opsi.padaUbahLari === 'function') opsi.padaUbahLari(sedangLari());
      }
    }
  }

  function bersihkanTombol() {
    tombol.clear();
    state.analog.maju = 0;
    state.analog.samping = 0;
    state.analog.aktif = false;
  }

  function aturInputAnalog(samping = 0, maju = 0) {
    const sx = Number.isFinite(samping) ? Math.max(-1, Math.min(1, samping)) : 0;
    const my = Number.isFinite(maju) ? Math.max(-1, Math.min(1, maju)) : 0;
    const aktif = Math.hypot(sx, my) > 0.08;
    state.analog.samping = aktif ? sx : 0;
    state.analog.maju = aktif ? my : 0;
    state.analog.aktif = aktif;
    return { maju: state.analog.maju, samping: state.analog.samping, aktif };
  }

  function pasang(target = typeof window !== 'undefined' ? window : null) {
    if (!target || typeof target.addEventListener !== 'function') return () => {};
    target.addEventListener('keydown', padaKeyDown);
    target.addEventListener('keyup', padaKeyUp);
    target.addEventListener('blur', bersihkanTombol);
    return () => {
      target.removeEventListener('keydown', padaKeyDown);
      target.removeEventListener('keyup', padaKeyUp);
      target.removeEventListener('blur', bersihkanTombol);
    };
  }

  function lompat(kecepatanAwal = A.kecepatanLompat) {
    if (!state.diTanah) return false;
    if (state.sedangDuduk) {
      const kar = typeof opsi.ambilKarakter === 'function' ? opsi.ambilKarakter() : null;
      aturDuduk(false, { karakter: kar });
      if (typeof opsi.padaUbahDuduk === 'function') opsi.padaUbahDuduk(false, null);
    }
    state.sedangJongkok = false;
    state.sedangTiarap = false;
    state.kecepatanY = kecepatanAwal;
    state.diTanah = false;
    return true;
  }

  function _hentikanDudukSaatGantiPose(kar) {
    if (!state.sedangDuduk) return;
    aturDuduk(false, { karakter: kar || (typeof opsi.ambilKarakter === 'function' ? opsi.ambilKarakter() : null) });
  }

  function aturJalan(aktif) {
    state.jalanToggle = !!aktif;
    if (state.jalanToggle) {
      state.lariToggle = false;
      state.sedangJongkok = false;
      state.sedangTiarap = false;
      _hentikanDudukSaatGantiPose();
    }
  }

  function aturLari(aktif) {
    state.lariToggle = !!aktif;
    if (state.lariToggle) {
      state.jalanToggle = false;
      state.sedangJongkok = false;
      state.sedangTiarap = false;
      _hentikanDudukSaatGantiPose();
    }
  }

  function aturJongkok(aktif) {
    state.sedangJongkok = !!aktif;
    if (state.sedangJongkok) {
      state.jalanToggle = false;
      state.lariToggle = false;
      state.sedangTiarap = false;
      _hentikanDudukSaatGantiPose();
    }
  }

  function aturTiarap(aktif) {
    state.sedangTiarap = !!aktif;
    if (state.sedangTiarap) {
      state.jalanToggle = false;
      state.lariToggle = false;
      state.sedangJongkok = false;
      _hentikanDudukSaatGantiPose();
    }
  }

  function aturDuduk(aktif, konteks = {}) {
    const kar = konteks.karakter || (typeof opsi.ambilKarakter === 'function' ? opsi.ambilKarakter() : null);
    if (!aktif) {
      if (!state.sedangDuduk && (!state.transisiPose || state.transisiPose.jenis !== 'duduk_masuk')) return false;
      const dtTemp = state.dudukTempat || (state.transisiPose && state.transisiPose.tempat) || { mode: 'tanah', x: 0, y: 0, z: 0, rotY: 0, asal: null };
      const mode = dtTemp.mode || 'tanah';
      state.sedangDuduk = false;
      const animKeluarMap = {
        posRonda: 'duduk_pos_keluar',
        kursiCukur: 'duduk_cukur_keluar',
        kursiTunggu: 'duduk_tunggu_keluar'
      };
      if (mode === 'kursiCukur' && typeof batalkanCukurRambut === 'function' && typeof apakahSedangCukur === 'function' && apakahSedangCukur()) {
        batalkanCukurRambut();
      }
      if (konteks.instan) {
        if (mode !== 'tanah' && dtTemp.asal && kar && kar.position) {
          let ex = dtTemp.asal.x, ez = dtTemp.asal.z;
          if (typeof dorongKeluarKolisi3D === 'function' && typeof kumpulkanKotak3D === 'function' && konteks.kolisi3D !== false) {
            const skK = (kar.scale && kar.scale.y) || 1;
            const aman = dorongKeluarKolisi3D(ex, dtTemp.asal.y, ez, skK, kumpulkanKotak3D(konteks), undefined, dtTemp.asal.rotY || 0);
            ex = aman.x; ez = aman.z;
          }
          kar.position.set(ex, dtTemp.asal.y, ez);
          if (kar.rotation) kar.rotation.y = dtTemp.asal.rotY || 0;
        }
        if (dtTemp.slotObj && (!kar || dtTemp.slotObj.penghuni === kar)) {
          dtTemp.slotObj.penghuni = null;
        }
        state.transisiPose = null;
        state.dudukTempat = null;
        return false;
      }
      state.transisiPose = {
        jenis: 'duduk_keluar',
        mode,
        anim: animKeluarMap[mode] || 'duduk_santai_keluar',
        progres: 0,
        durasi: 0.72,
        awalX: kar && kar.position ? kar.position.x : dtTemp.x,
        awalY: kar && kar.position ? kar.position.y : dtTemp.y,
        awalZ: kar && kar.position ? kar.position.z : dtTemp.z,
        awalRotY: kar && kar.rotation ? kar.rotation.y : (dtTemp.rotY || 0),
        tujuan: dtTemp.asal || (kar && kar.position ? { x: kar.position.x, y: kar.position.y, z: kar.position.z, rotY: (kar.rotation && kar.rotation.y) || 0 } : null),
        tempat: dtTemp
      };
      state.dudukTempat = null;
      return false;
    }
    if (state.sedangMengemudi || state.transisiMobil || state.berenang || !state.diTanah) return false;
    state.jalanToggle = false;
    state.lariToggle = false;
    state.sedangJongkok = false;
    state.sedangTiarap = false;

    let tempatBaru;
    if (kar && kar.position) {
      const terdekat = konteks.hanyaTanah !== true && typeof cariTempatDudukTerdekat === 'function'
        ? cariTempatDudukTerdekat(kar.position, { karakter: kar, aktor: konteks.aktor })
        : null;
      if (terdekat && terdekat.slot) {
        const sl = terdekat.slot;
        const rotSeat = sl.rotY || 0;
        const yDasarKursi = terdekat.tempat.yDasar !== undefined ? terdekat.tempat.yDasar : sl.y;
        const asalDefault = {
          x: sl.x + Math.sin(rotSeat) * 0.90,
          y: yDasarKursi,
          z: sl.z + Math.cos(rotSeat) * 0.90,
          rotY: rotSeat
        };
        const asalMentah = sl.asal || ((Math.abs((kar.position.y || 0) - yDasarKursi) <= 0.45 && Math.hypot((kar.position.x || 0) - sl.x, (kar.position.z || 0) - sl.z) >= 0.72)
          ? { x: kar.position.x, y: kar.position.y, z: kar.position.z, rotY: (kar.rotation && kar.rotation.y) || 0 }
          : asalDefault);
        let asalAman = { ...asalMentah };
        if (typeof dorongKeluarKolisi3D === 'function' && typeof kumpulkanKotak3D === 'function' && konteks.kolisi3D !== false) {
          const skK = (kar.scale && kar.scale.y) || 1;
          const pAman = dorongKeluarKolisi3D(asalAman.x, asalAman.y, asalAman.z, skK, kumpulkanKotak3D(konteks), undefined, asalAman.rotY || 0);
          asalAman.x = pAman.x;
          asalAman.z = pAman.z;
        }
        const poseTempat = terdekat.tempat.pose || 'duduk_pos';
        const modeTempat = poseTempat === 'duduk_cukur' ? 'kursiCukur' : (poseTempat === 'duduk_tunggu' ? 'kursiTunggu' : 'posRonda');
        sl.penghuni = kar;
        tempatBaru = {
          idTempat: terdekat.tempat.id,
          indeksSlot: terdekat.indeksSlot || 0,
          slotObj: sl,
          mode: modeTempat,
          pose: poseTempat,
          nama: terdekat.tempat.nama || 'Pos Ronda',
          x: sl.x, y: sl.y, z: sl.z, rotY: rotSeat,
          yDasar: yDasarKursi,
          asal: asalAman
        };
      } else if (konteks.hanyaTanah !== true && typeof cariKursiPenuhTerdekat === 'function' && cariKursiPenuhTerdekat(kar.position, { abaikan: kar, aktor: konteks.aktor })) {
        // Kursi di sekitar sedang diduduki karakter lain -> fungsi [Z] duduk dinonaktifkan sampai kursi kosong
        return false;
      } else {
        tempatBaru = {
          mode: 'tanah',
          pose: 'duduk_santai',
          nama: 'Rumput / Jalan',
          x: kar.position.x, y: kar.position.y, z: kar.position.z,
          rotY: (kar.rotation && kar.rotation.y) || 0,
          asal: null
        };
      }
    } else {
      tempatBaru = { mode: 'tanah', pose: 'duduk_santai', nama: 'Rumput / Jalan', asal: null };
    }

    state.dudukTempat = tempatBaru;
    state.sedangDuduk = true;
    if (konteks.instan) {
      if (kar && kar.position && tempatBaru.mode !== 'tanah') {
        kar.position.set(tempatBaru.x, tempatBaru.y, tempatBaru.z);
        if (kar.rotation) kar.rotation.y = tempatBaru.rotY || 0;
      }
      state.transisiPose = null;
      return true;
    }

    const animMasukMap = {
      posRonda: 'duduk_pos_masuk',
      kursiCukur: 'duduk_cukur_masuk',
      kursiTunggu: 'duduk_tunggu_masuk'
    };
    state.transisiPose = {
      jenis: 'duduk_masuk',
      mode: tempatBaru.mode,
      anim: animMasukMap[tempatBaru.mode] || 'duduk_santai_masuk',
      progres: 0,
      durasi: 0.74,
      awalX: kar && kar.position ? kar.position.x : (tempatBaru.x || 0),
      awalY: kar && kar.position ? kar.position.y : (tempatBaru.y || 0),
      awalZ: kar && kar.position ? kar.position.z : (tempatBaru.z || 0),
      awalRotY: kar && kar.rotation ? kar.rotation.y : (tempatBaru.rotY || 0),
      tempat: tempatBaru
    };
    return true;
  }

  function sedangJalan() {
    return !state.sedangJongkok && !state.sedangTiarap && !state.sedangDuduk && !sedangLari() && (state.jalanToggle || tombol.has('q'));
  }

  function sedangLari() {
    return !state.sedangJongkok && !state.sedangTiarap && !state.sedangDuduk && (state.lariToggle || tombol.has('shift') || tombol.has('r'));
  }

  function arahInput() {
    const kMaju = (tombol.has('w') ? 1 : 0) - (tombol.has('s') ? 1 : 0);
    const kSamping = (tombol.has('d') ? 1 : 0) - (tombol.has('a') ? 1 : 0);
    const maju = kMaju !== 0 ? kMaju : (state.analog.aktif ? state.analog.maju : 0);
    const samping = kSamping !== 0 ? kSamping : (state.analog.aktif ? state.analog.samping : 0);
    const mag = Math.hypot(maju, samping);
    return { maju, samping, kekuatan: Math.min(1, mag), bergerak: mag > 0.08 };
  }

  function perbaruiFisikaLompat(dt, skalaDunia = 1) {
    if (state.diTanah && state.kecepatanY === 0) return 0;
    state.tinggiLompat += state.kecepatanY * dt;
    state.kecepatanY -= A.gravitasi * skalaDunia * dt;
    if (state.tinggiLompat <= 0) {
      state.tinggiLompat = 0;
      state.kecepatanY = 0;
      state.diTanah = true;
    }
    return state.tinggiLompat;
  }

  // Hitung langkah gerak (dengan kolisi 3D: dinding, atap/kepala terbentur, atas objek, & wall sliding)
  function perbarui(dt, karakter, konteks = {}) {
    if (!karakter) return { bergerak: false, gerak: 'diam', tinggiLompat: 0, diTanah: true };
    if (state.jatuhMotor) return perbaruiJatuhMotor(dt, karakter, konteks);
    const input = arahInput();
    const autoJalan = !input.bergerak && (state.jalanToggle || tombol.has('q')) && !state.sedangDuduk && !state.transisiPose;
    const maju = autoJalan ? 1 : input.maju;
    const samping = input.samping;
    const bergerak = input.bergerak || autoJalan;

    if (state.transisiPose) {
      const tr = state.transisiPose;
      if (bergerak && tr.jenis === 'duduk_masuk') {
        aturDuduk(false, { ...konteks, karakter, instan: true });
        if (typeof opsi.padaUbahDuduk === 'function') opsi.padaUbahDuduk(false, null);
      } else {
        const langkah = Math.max(0.001, Math.min(0.1, dt || 0.016));
        tr.progres = Math.min(1, tr.progres + langkah / tr.durasi);
        const sm = tr.progres * tr.progres * (3 - 2 * tr.progres);
        if (tr.jenis === 'duduk_masuk' && tr.mode !== 'tanah' && tr.tempat && karakter.position) {
          karakter.position.set(
            tr.awalX + (tr.tempat.x - tr.awalX) * sm,
            tr.awalY + (tr.tempat.y - tr.awalY) * sm,
            tr.awalZ + (tr.tempat.z - tr.awalZ) * sm
          );
          if (karakter.rotation) karakter.rotation.y = tr.awalRotY + selisihSudut(tr.tempat.rotY || 0, tr.awalRotY) * sm;
        } else if (tr.jenis === 'duduk_keluar' && tr.mode !== 'tanah' && tr.tujuan && karakter.position) {
          karakter.position.set(
            tr.awalX + (tr.tujuan.x - tr.awalX) * sm,
            tr.awalY + (tr.tujuan.y - tr.awalY) * sm,
            tr.awalZ + (tr.tujuan.z - tr.awalZ) * sm
          );
          if (karakter.rotation) karakter.rotation.y = tr.awalRotY + selisihSudut(tr.tujuan.rotY || 0, tr.awalRotY) * sm;
        }
        const namaAnimTransisi = tr.anim;
        const pTransisi = tr.progres;
        if (tr.progres >= 1) {
          if (tr.jenis === 'duduk_keluar' && tr.tempat && tr.tempat.slotObj && (!karakter || tr.tempat.slotObj.penghuni === karakter)) {
            tr.tempat.slotObj.penghuni = null;
          }
          state.transisiPose = null;
        }
        state.aktifInput = false;
        return {
          bergerak: false,
          lari: false,
          jongkok: false,
          tiarap: false,
          duduk: tr.jenis === 'duduk_masuk' || pTransisi < 1,
          modeDuduk: tr.mode,
          transisi: tr.jenis,
          progresAnimasi: pTransisi,
          gerak: namaAnimTransisi,
          tinggiLompat: 0,
          diTanah: true,
          diAir: false,
          berenang: false,
          dangkal: false,
          kedalamanAir: 0,
          terbenturDinding: false
        };
      }
    }

    if (state.sedangDuduk) {
      const sedangCukurPelanggan = state.dudukTempat && state.dudukTempat.pose === 'duduk_cukur' && typeof apakahSedangCukur === 'function' && apakahSedangCukur();
      if (bergerak && !sedangCukurPelanggan) {
        aturDuduk(false, { ...konteks, karakter, instan: state.dudukTempat && state.dudukTempat.mode === 'tanah' });
        if (typeof opsi.padaUbahDuduk === 'function') opsi.padaUbahDuduk(false, null);
        if (state.transisiPose && state.transisiPose.mode !== 'tanah') {
          aturDuduk(false, { ...konteks, karakter, instan: true });
        }
      } else {
        const dtTemp = state.dudukTempat || { mode: 'tanah', pose: 'duduk_santai' };
        if (dtTemp.mode !== 'tanah' && dtTemp.x !== undefined && karakter.position) {
          karakter.position.set(dtTemp.x, dtTemp.y, dtTemp.z);
          if (karakter.rotation) karakter.rotation.y = dtTemp.rotY || 0;
        }
        state.aktifInput = false;
        return {
          bergerak: false,
          lari: false,
          jongkok: false,
          tiarap: false,
          duduk: true,
          modeDuduk: dtTemp.mode,
          gerak: dtTemp.pose || 'duduk_santai',
          tinggiLompat: 0,
          diTanah: true,
          diAir: false,
          berenang: false,
          dangkal: false,
          kedalamanAir: 0,
          terbenturDinding: false
        };
      }
    }
    state.aktifInput = bergerak;
    const lari = sedangLari();
    const skalaDunia = konteks.skalaDunia || 1;
    const skalaKar = (karakter.scale && karakter.scale.y) || 1;
    const permAwal = typeof evaluasiPermukaanFisik === 'function'
      ? evaluasiPermukaanFisik(karakter.position.x, karakter.position.z, konteks)
      : null;

    let nx = karakter.position.x;
    let nz = karakter.position.z;
    let vx = 0, vz = 0;

    if (bergerak) {
      const sudutKamera = konteks.sudutKamera || 0;
      const majuX = -Math.sin(sudutKamera), majuZ = -Math.cos(sudutKamera);
      const kananX = Math.cos(sudutKamera), kananZ = -Math.sin(sudutKamera);

      vx = majuX * maju + kananX * samping;
      vz = majuZ * maju + kananZ * samping;
      const panjang = Math.hypot(vx, vz) || 1;
      vx /= panjang;
      vz /= panjang;

      let laju = konteks.kecepatan !== undefined
        ? konteks.kecepatan
        : (state.sedangTiarap
          ? (konteks.kecepatanTiarap ?? A.kecepatanTiarap)
          : (state.sedangJongkok
            ? (konteks.kecepatanJongkok ?? A.kecepatanJongkok)
            : (lari ? (konteks.kecepatanLari ?? A.kecepatanLari) : (konteks.kecepatanJalan ?? A.kecepatanJalan))));
      if (permAwal && permAwal.diAir && typeof ATURAN_PHYSICS !== 'undefined') {
        const sedangRenang = permAwal.kedalaman >= ATURAN_PHYSICS.air.ambangBerenang * skalaKar && karakter.position.y <= permAwal.mukaAir + 0.1;
        if (sedangRenang) {
          laju = lari ? ATURAN_PHYSICS.karakter.kecepatanBerenangCepat : ATURAN_PHYSICS.karakter.kecepatanBerenang;
        } else if (permAwal.kedalaman > ATURAN_PHYSICS.air.ambangDangkal * skalaKar) {
          laju *= ATURAN_PHYSICS.air.pengaliKecepatanDangkal;
        }
      }

      nx += vx * laju * dt;
      nz += vz * laju * dt;

      if (typeof konteks.jepit === 'function') {
        const j = konteks.jepit(nx, nz);
        nx = j.x;
        nz = j.z;
      }
    }

    // Jalur kolisi 3D penuh (jika kolisi.js tersedia & diaktifkan)
    if (typeof gerakDenganKolisi3D === 'function' && konteks.kolisi3D !== false) {
      const pDasar = konteks.pijakanDasar || konteks.pijakan || (() => (konteks.dasarY || 0));
      const res3D = gerakDenganKolisi3D({
        x: karakter.position.x,
        y: karakter.position.y,
        z: karakter.position.z,
        nx,
        nz,
        skala: skalaKar,
        pijakanDasar: pDasar,
        konteks: {
          ...konteks,
          rotY: (karakter.rotation && karakter.rotation.y) || 0,
          sendi: karakter.userData && karakter.userData.sendi,
          punyaRansel: karakter.userData ? karakter.userData.punyaRansel !== false : true
        }
      });

      const permAkhir = res3D.permukaan || (typeof evaluasiPermukaanFisik === 'function'
        ? evaluasiPermukaanFisik(res3D.x, res3D.z, { ...konteks, pijakanDasar: pDasar })
        : null);

      let yBaru = karakter.position.y + state.kecepatanY * dt;
      let fisAir = { diAir: false, berenang: false, dangkal: false, gerakAir: null, kedalaman: 0 };

      const ambangRenangKar = (typeof ATURAN_PHYSICS !== 'undefined' ? ATURAN_PHYSICS.air.ambangBerenang : 0.68) * skalaKar;
      const tenggelamDiAirDalam = permAkhir && permAkhir.diAir && permAkhir.kedalaman >= ambangRenangKar &&
        karakter.position.y <= permAkhir.mukaAir - 0.1 * skalaKar &&
        res3D.lantaiY <= permAkhir.mukaAir - ambangRenangKar * 0.5;

      if (tenggelamDiAirDalam && typeof perbaruiFisikaAirKarakter === 'function') {
        fisAir = perbaruiFisikaAirKarakter({
          x: res3D.x,
          y: karakter.position.y,
          z: res3D.z,
          dt,
          waktu: konteks.waktu || 0,
          skala: skalaKar,
          kecepatanY: state.kecepatanY,
          inginNaik: tombol.has('space'),
          bergerak,
          lari
        }, permAkhir);
        yBaru = fisAir.y;
        state.kecepatanY = fisAir.kecepatanY;
        state.diTanah = true;
        state.tinggiLompat = 0;
      } else {
        if (permAkhir && permAkhir.diAir && typeof ATURAN_PHYSICS !== 'undefined' && permAkhir.kedalaman > ATURAN_PHYSICS.air.ambangDangkal * skalaKar) {
          fisAir.diAir = true;
          fisAir.dangkal = true;
          fisAir.kedalaman = permAkhir.kedalaman;
        }
        const diTanahSebelum = state.diTanah;
        if (!diTanahSebelum || state.kecepatanY !== 0) {
          state.kecepatanY -= A.gravitasi * skalaDunia * dt;
        }
        if (res3D.atapY !== null && yBaru + res3D.tinggiKarakter > res3D.atapY) {
          yBaru = Math.max(res3D.lantaiY, res3D.atapY - res3D.tinggiKarakter);
          if (state.kecepatanY > 0) state.kecepatanY = 0;
        }
        // Menapak mulus menuruni lereng bukit/rumput agar tidak memicu pose lompat (A-pose) saat berjalan turun
        const turunLereng = diTanahSebelum && state.kecepatanY <= 0 &&
          yBaru > res3D.lantaiY && (yBaru - res3D.lantaiY) <= 0.45 * skalaKar;
        if (yBaru <= res3D.lantaiY || turunLereng) {
          yBaru = res3D.lantaiY;
          state.kecepatanY = 0;
          state.diTanah = true;
        } else {
          state.diTanah = false;
        }
        state.tinggiLompat = Math.max(0, yBaru - res3D.lantaiY);
      }

      karakter.position.set(res3D.x, yBaru, res3D.z);
      state.diAir = fisAir.diAir;
      state.berenang = fisAir.berenang;
      if (fisAir.berenang) {
        state.sedangJongkok = false;
        state.sedangTiarap = false;
      }

      if (bergerak) {
        const targetHadap = Math.atan2(vx, vz);
        karakter.rotation.y += selisihSudut(targetHadap, karakter.rotation.y) * Math.min(1, A.redamanPutar * dt);
      }

      const animJalanJongkok = (typeof DAFTAR_ANIMASI !== 'undefined' && DAFTAR_ANIMASI.jalan_jongkok) ? 'jalan_jongkok' : 'jongkok';
      const animJalanTiarap = (typeof DAFTAR_ANIMASI !== 'undefined' && DAFTAR_ANIMASI.jalan_tiarap) ? 'jalan_tiarap' : 'tiarap';
      const gerakLantai = fisAir.berenang
        ? (fisAir.gerakAir || 'mengambang')
        : (state.sedangTiarap
          ? (bergerak ? animJalanTiarap : 'tiarap')
          : (state.sedangJongkok
            ? (bergerak ? animJalanJongkok : 'jongkok')
            : (bergerak ? (lari ? 'lari' : 'jalan') : (konteks.gerakCadangan || 'diam'))));
      const gerakAnimasi = (!state.diTanah && !fisAir.berenang) ? 'lompat' : gerakLantai;
      return {
        bergerak,
        lari,
        jongkok: state.sedangJongkok,
        tiarap: state.sedangTiarap,
        gerak: gerakAnimasi,
        tinggiLompat: state.tinggiLompat,
        diTanah: state.diTanah,
        diAir: fisAir.diAir,
        berenang: fisAir.berenang,
        dangkal: fisAir.dangkal,
        kedalamanAir: fisAir.kedalaman || 0,
        terbenturDinding: res3D.terbenturDinding
      };
    }

    // Fallback tanpa kolisi.js
    const tinggiLompat = perbaruiFisikaLompat(dt, skalaDunia);
    const gerakLantai = bergerak ? (lari ? 'lari' : 'jalan') : (konteks.gerakCadangan || 'diam');
    const gerakAnimasi = !state.diTanah ? 'lompat' : gerakLantai;

    if (bergerak) {
      if (typeof konteks.pijakan === 'function') {
        let ny = konteks.pijakan(nx, nz);
        if (ny === null) {
          const nyX = konteks.pijakan(nx, karakter.position.z);
          const nyZ = konteks.pijakan(karakter.position.x, nz);
          if (nyX !== null) { nz = karakter.position.z; ny = nyX; }
          else if (nyZ !== null) { nx = karakter.position.x; ny = nyZ; }
        }
        if (ny !== null && ny !== undefined) karakter.position.set(nx, ny + tinggiLompat, nz);
      } else {
        karakter.position.set(nx, (konteks.dasarY || 0) + tinggiLompat, nz);
      }
      const targetHadap = Math.atan2(vx, vz);
      karakter.rotation.y += selisihSudut(targetHadap, karakter.rotation.y) * Math.min(1, A.redamanPutar * dt);
    } else if (typeof konteks.pijakan === 'function') {
      const ny = konteks.pijakan(karakter.position.x, karakter.position.z);
      if (ny !== null && ny !== undefined) karakter.position.y = ny + tinggiLompat;
    } else if (konteks.dasarY !== undefined) {
      karakter.position.y = konteks.dasarY + tinggiLompat;
    }

    return {
      bergerak,
      lari,
      gerak: gerakAnimasi,
      tinggiLompat,
      diTanah: state.diTanah
    };
  }

  function cariMobilTerdekat(posisi, daftarMobil, jarakMaks = A.jarakMasukMobil) {
    if (!posisi || !Array.isArray(daftarMobil)) return null;
    let terbaik = null, jMin = jarakMaks;
    for (let i = 0; i < daftarMobil.length; i++) {
      const m = daftarMobil[i];
      const kd = m && m.userData && m.userData.kendaraan;
      if (!m || !kd || kd.tidakKendarai || !m.position) continue;
      let d = Math.hypot(m.position.x - posisi.x, m.position.z - posisi.z);
      if (typeof kd.ambangZ === 'number' && Math.abs(kd.ambangZ) > 0.4) {
        const pk = _posLokalMobil(m, 0, 0, kd.ambangZ);
        d = Math.min(d, Math.hypot(pk.x - posisi.x, pk.z - posisi.z));
      }
      if (d <= jMin) { jMin = d; terbaik = m; }
    }
    return terbaik;
  }

  function _posLokalMobil(mobil, lx, ly, lz, ikutiWheelie = false) {
    let bx = lx, by = ly, bz = lz;
    const kd = mobil && mobil.userData && mobil.userData.kendaraan;
    const sw = ikutiWheelie && kd ? (kd.sudutWheelie || 0) : 0;
    if (sw && kd && kd.titikPorosWheelie) {
      const py = kd.titikPorosWheelie.y || 0;
      const pz = kd.titikPorosWheelie.z || 0;
      const dy = by - py;
      const dz = bz - pz;
      const rxW = -sw;
      const cw = Math.cos(rxW), swSin = Math.sin(rxW);
      by = py + dy * cw - dz * swSin;
      bz = pz + dy * swSin + dz * cw;
    }
    const ry = (mobil.rotation && mobil.rotation.y) || 0;
    const rx = (mobil.rotation && mobil.rotation.x) || 0;
    const rz = (mobil.rotation && mobil.rotation.z) || 0;
    // Transformasi lokal kursi mengikuti pitch & roll medan agar pengemudi selalu menempel di kursi
    const yTilt = by * Math.cos(rx) - bz * Math.sin(rx) + bx * Math.sin(rz);
    const zTilt = by * Math.sin(rx) + bz * Math.cos(rx);
    const xTilt = bx * Math.cos(rz) - by * Math.sin(rz);
    const c = Math.cos(ry), s = Math.sin(ry);
    return {
      x: mobil.position.x + xTilt * c + zTilt * s,
      y: mobil.position.y + yTilt,
      z: mobil.position.z - xTilt * s + zTilt * c
    };
  }

  function sinkronKarakterDiMobil(mobil, karakter) {
    if (!mobil || !karakter || !mobil.position || !karakter.position) return;
    const kd = (mobil.userData && mobil.userData.kendaraan) || {};
    const kursi = kd.kursiSupir || { x: -0.38, y: 0.26, z: -0.02 };
    const yDasarBodi = kd.porosWheelie && kd.titikPorosWheelie ? kd.titikPorosWheelie.y : 0;
    const ayunY = kd.bodi && kd.bodi.position ? ((kd.bodi.position.y || 0) + yDasarBodi) : 0;
    const wp = _posLokalMobil(mobil, kursi.x, kursi.y + ayunY, kursi.z, true);
    karakter.position.set(wp.x, wp.y, wp.z);
    if (karakter.rotation) {
      if ('order' in karakter.rotation) karakter.rotation.order = 'YXZ';
      karakter.rotation.y = (mobil.rotation && mobil.rotation.y) || 0;
      karakter.rotation.x = ((mobil.rotation && mobil.rotation.x) || 0) - (kd.sudutWheelie || 0);
      karakter.rotation.z = (mobil.rotation && mobil.rotation.z) || 0;
    }
  }

  function cariPosisiKeluar(mobil, karakter, konteks = {}) {
    const kd = (mobil.userData && mobil.userData.kendaraan) || {};
    const adalahRoda2 = kd.jenis === 'motor' || kd.jenis === 'skuter';
    const jarakSisi = adalahRoda2 ? 0.95 : (kd.offsetAmbang || 1.55);
    const ambangZ = typeof kd.ambangZ === 'number' ? kd.ambangZ : -0.05;
    const jarakUjung = adalahRoda2 ? 1.65 : Math.max(2.8, ((kd.panjang || 4.3) * 0.5) + 0.75);
    const skAsli = state.skalaAsliKarakter || 1;
    const ry = (mobil.rotation && mobil.rotation.y) || 0;
    const kandidat = [
      { lx: -jarakSisi, lz: ambangZ, sisi: 'kanan' },
      { lx: jarakSisi, lz: ambangZ, sisi: 'kiri' },
      { lx: 0, lz: -jarakUjung, sisi: 'kanan' },
      { lx: 0, lz: jarakUjung, sisi: 'kanan' }
    ];
    const pDasar = konteks.pijakanDasar || konteks.pijakan;
    const yAirKeluar = (tx, tz, yDasar) => {
      if (typeof evaluasiPermukaanFisik !== 'function') return yDasar;
      const perm = evaluasiPermukaanFisik(tx, tz, { ...konteks, pijakanDasar: pDasar });
      if (!perm) return yDasar;
      const ambang = (ATURAN_PHYSICS.air.ambangBerenang || 0.68) * skAsli;
      if (perm.kedalaman >= ambang) {
        return Math.max(perm.tinggiDasar + 0.02, perm.mukaAir - ATURAN_PHYSICS.air.kedalamanApungKarakter * skAsli);
      }
      return perm.tinggiDasar;
    };
    let hasil = { ..._posLokalMobil(mobil, -jarakSisi, 0, ambangZ), sisi: 'kanan' };
    hasil.y = yAirKeluar(hasil.x, hasil.z, mobil.position.y);
    for (const k of kandidat) {
      const wp = _posLokalMobil(mobil, k.lx, 0, k.lz);
      const yD = typeof ambilTinggiDasarFisik === 'function'
        ? ambilTinggiDasarFisik(wp.x, wp.z, { ...konteks, pijakanDasar: pDasar })
        : (typeof pDasar === 'function' ? pDasar(wp.x, wp.z) : mobil.position.y);
      if (yD === null || yD === undefined) continue;
      if (typeof gerakDenganKolisi3D === 'function' && karakter) {
        const cek = gerakDenganKolisi3D({
          x: wp.x, y: yD, z: wp.z, nx: wp.x, nz: wp.z, skala: skAsli,
          pijakanDasar: pDasar,
          konteks: { ...konteks, rotY: ry, sendi: karakter.userData && karakter.userData.sendi }
        });
        if (!cek.terbenturDinding) {
          hasil = { x: cek.x, y: yAirKeluar(cek.x, cek.z, cek.lantaiY), z: cek.z, sisi: k.sisi };
          break;
        }
      } else {
        hasil = { x: wp.x, y: yAirKeluar(wp.x, wp.z, yD), z: wp.z, sisi: k.sisi };
        break;
      }
    }
    return hasil;
  }

  function masukMobil(mobil, karakter, opsi = {}) {
    if (!mobil || !mobil.userData || !mobil.userData.kendaraan || state.transisiMobil) return false;
    const kd = mobil.userData.kendaraan;
    const adalahRoda2 = kd.jenis === 'motor' || kd.jenis === 'skuter';
    const skalaSupir = kd.skalaSupir || (adalahRoda2 ? 0.72 : 0.48);
    const awalSkala = (karakter && karakter.scale && karakter.scale.y) || 1;
    state.skalaAsliKarakter = awalSkala;
    state.mobilAktif = mobil;
    state.kelajuanMobil = 0;
    state.sudutStir = 0;
    state.sedangTurbo = false;
    state.suspensi.depan = 0;
    state.suspensi.belakang = 0;
    state.suspensi.vDepan = 0;
    state.suspensi.vBelakang = 0;
    state.suspensi.yLalu = mobil && mobil.position ? mobil.position.y : null;
    state.wheelie.sudut = 0;
    state.wheelie.vSudut = 0;
    state.wheelie.aktif = false;
    state.wheelie.target = 0;
    state.wheelie.menyentuhTanah = false;
    state.wheelie.impulsTurun = 0;
    state.jatuhMotor = null;
    if (mobil.userData && mobil.userData.dinamika) {
      mobil.userData.dinamika.sedangJatuh = false;
      mobil.userData.dinamika.vx = 0;
      mobil.userData.dinamika.vz = 0;
      mobil.userData.dinamika.vRotY = 0;
    }
    kd.rollJatuh = 0;
    kd.sudutWheelie = 0;
    if (mobil.rotation) { mobil.rotation.z = 0; mobil.rotation.x = 0; }
    state.sedangJongkok = false;
    state.sedangTiarap = false;
    state.sedangDuduk = false;
    state.dudukTempat = null;
    state.diTanah = true;
    state.kecepatanY = 0;
    state.tinggiLompat = 0;

    if (opsi.instan) {
      state.sedangMengemudi = true;
      state.transisiMobil = null;
      if (typeof aturPintuMobil === 'function') aturPintuMobil(mobil, 'semua', 0);
      if (kd.standar && kd.standar.rotation) {
        kd.standar.rotation.x = 1.48;
        kd.standar.rotation.z = -0.03;
      }
      if (typeof putarRodaMobil === 'function') {
        putarRodaMobil(mobil, 0, 0, { akselerasi: 0, turbo: false, rem: false, kecepatan: 0, aktif: true, lampuAktif: state.lampuAktif });
      }
      if (karakter) {
        if (karakter.scale && typeof karakter.scale.setScalar === 'function') {
          karakter.scale.setScalar(Math.min(awalSkala, skalaSupir));
        }
        sinkronKarakterDiMobil(mobil, karakter);
      }
      return true;
    }

    // Tentukan sisi masuk paling dekat dengan karakter (kanan/kiri)
    const offsetAmbang = adalahRoda2 ? 0.92 : (kd.offsetAmbang || 1.45);
    const ambangZ = typeof kd.ambangZ === 'number' ? kd.ambangZ : -0.05;
    const pKanan = _posLokalMobil(mobil, -offsetAmbang, 0, ambangZ);
    const pKiri = _posLokalMobil(mobil, offsetAmbang, 0, ambangZ);
    let sisi = 'kanan';
    if (karakter && karakter.position) {
      const dKa = Math.hypot(karakter.position.x - pKanan.x, karakter.position.z - pKanan.z);
      const dKi = Math.hypot(karakter.position.x - pKiri.x, karakter.position.z - pKiri.z);
      if (dKi + 0.15 < dKa) sisi = 'kiri';
    }
    if (kd.pintu && kd.pintu[sisi]) kd.pintu[sisi].target = 1;
    state.sedangMengemudi = false;
    state.transisiMobil = {
      jenis: 'masuk',
      jenisKendaraan: kd.jenis || 'mobil',
      sisi,
      progres: 0,
      durasi: adalahRoda2 ? 0.68 : 1.15,
      mobil,
      skalaSupir: Math.min(awalSkala, skalaSupir),
      awalSkala,
      awalPos: karakter && karakter.position
        ? { x: karakter.position.x, y: karakter.position.y, z: karakter.position.z }
        : _posLokalMobil(mobil, sisi === 'kiri' ? offsetAmbang : -offsetAmbang, 0, ambangZ),
      awalRotY: karakter && karakter.rotation ? karakter.rotation.y : 0
    };
    return true;
  }

  function keluarMobil(karakter, konteks = {}) {
    const mobil = state.mobilAktif;
    if (!mobil) return false;
    const kd = (mobil.userData && mobil.userData.kendaraan) || {};
    const adalahRoda2 = kd.jenis === 'motor' || kd.jenis === 'skuter';
    state.kelajuanMobil = 0;
    state.sudutStir = 0;
    state.sedangTurbo = false;
    state.suspensi.depan = 0;
    state.suspensi.belakang = 0;
    state.suspensi.vDepan = 0;
    state.suspensi.vBelakang = 0;
    state.suspensi.yLalu = mobil && mobil.position ? mobil.position.y : null;
    state.wheelie.sudut = 0;
    state.wheelie.vSudut = 0;
    state.wheelie.aktif = false;
    kd.sudutWheelie = 0;
    if (typeof putarRodaMobil === 'function') {
      putarRodaMobil(mobil, 0, 0, { akselerasi: 0, turbo: false, rem: false, kecepatan: 0, aktif: false, lampuAktif: false, sudutWheelie: 0 });
    }
    if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(mobil);

    const tujuan = cariPosisiKeluar(mobil, karakter, konteks);
    const skAsli = state.skalaAsliKarakter || 1;

    if (konteks.instan || !karakter) {
      state.sedangMengemudi = false;
      state.transisiMobil = null;
      state.mobilAktif = null;
      if (typeof aturPintuMobil === 'function') aturPintuMobil(mobil, 'semua', 0);
      if (kd.standar && kd.standar.rotation) {
        kd.standar.rotation.x = 0.10;
        kd.standar.rotation.z = -0.28;
      }
      if (karakter) {
        if (karakter.scale && typeof karakter.scale.setScalar === 'function') {
          karakter.scale.setScalar(skAsli);
        }
        karakter.position.set(tujuan.x, tujuan.y, tujuan.z);
        if (karakter.rotation) karakter.rotation.y = (mobil.rotation && mobil.rotation.y) || 0;
      }
      return true;
    }

    if (kd.pintu && kd.pintu[tujuan.sisi]) kd.pintu[tujuan.sisi].target = 1;
    state.sedangMengemudi = false;
    state.transisiMobil = {
      jenis: 'keluar',
      jenisKendaraan: kd.jenis || 'mobil',
      sisi: tujuan.sisi,
      progres: 0,
      durasi: adalahRoda2 ? 0.64 : 1.10,
      mobil,
      skalaSupir: kd.skalaSupir || (adalahRoda2 ? 0.72 : 0.48),
      skalaAsli: skAsli,
      tujuanPos: { x: tujuan.x, y: tujuan.y, z: tujuan.z },
      tujuanRotY: (mobil.rotation && mobil.rotation.y) || 0
    };
    return true;
  }

  function perbaruiTransisiMobil(dt, karakter) {
    const tr = state.transisiMobil;
    if (!tr || !tr.mobil) return null;
    const mobil = tr.mobil;
    const kd = (mobil.userData && mobil.userData.kendaraan) || {};
    const jenisK = tr.jenisKendaraan || kd.jenis || 'mobil';
    const adalahRoda2 = jenisK === 'motor' || jenisK === 'skuter';
    const kursi = kd.kursiSupir || { x: adalahRoda2 ? 0 : -0.38, y: jenisK === 'skuter' ? 0.45 : (adalahRoda2 ? 0.49 : 0.26), z: adalahRoda2 ? -0.22 : -0.02 };
    const wpKursi = _posLokalMobil(mobil, kursi.x, kursi.y, kursi.z);
    const ambangOffset = adalahRoda2 ? 0.92 : (kd.offsetAmbang || 1.48);
    const ambangZ = typeof kd.ambangZ === 'number' ? kd.ambangZ : -0.05;
    const ambangX = tr.sisi === 'kiri' ? ambangOffset : -ambangOffset;
    const wpAmbang = _posLokalMobil(mobil, ambangX, 0, ambangZ);
    const ryMobil = (mobil.rotation && mobil.rotation.y) || 0;
    const pintuSisi = kd.pintu && kd.pintu[tr.sisi];
    const namaAnim = tr.jenis === 'masuk'
      ? (jenisK === 'skuter' ? 'masuk_skuter' : (jenisK === 'motor' ? 'masuk_motor' : 'masuk_mobil'))
      : (jenisK === 'skuter' ? 'keluar_skuter' : (jenisK === 'motor' ? 'keluar_motor' : 'keluar_mobil'));

    tr.progres = Math.min(1, tr.progres + dt / tr.durasi);
    const p = tr.progres;

    if (tr.jenis === 'masuk') {
      if (p < 0.32) {
        const f = p / 0.32;
        if (pintuSisi) pintuSisi.target = 1;
        if (karakter && karakter.position) {
          karakter.position.set(
            tr.awalPos.x + (wpAmbang.x - tr.awalPos.x) * f,
            tr.awalPos.y + (wpAmbang.y - tr.awalPos.y) * f,
            tr.awalPos.z + (wpAmbang.z - tr.awalPos.z) * f
          );
          const rotPintu = ryMobil + (tr.sisi === 'kiri' ? -Math.PI * 0.5 : Math.PI * 0.5);
          if (karakter.rotation) karakter.rotation.y = tr.awalRotY + selisihSudut(rotPintu, tr.awalRotY) * f;
        }
      } else if (p < 0.78) {
        const f = (p - 0.32) / 0.46;
        const sm = f * f * (3 - 2 * f);
        if (pintuSisi) pintuSisi.target = 1;
        if (karakter && karakter.position) {
          karakter.position.set(
            wpAmbang.x + (wpKursi.x - wpAmbang.x) * sm,
            wpAmbang.y + (wpKursi.y - wpAmbang.y) * sm + Math.sin(f * Math.PI) * 0.06,
            wpAmbang.z + (wpKursi.z - wpAmbang.z) * sm
          );
          const sk = tr.awalSkala + (tr.skalaSupir - tr.awalSkala) * sm;
          if (karakter.scale && typeof karakter.scale.setScalar === 'function') karakter.scale.setScalar(sk);
          const rotPintu = ryMobil + (tr.sisi === 'kiri' ? -Math.PI * 0.5 : Math.PI * 0.5);
          if (karakter.rotation) karakter.rotation.y = rotPintu + selisihSudut(ryMobil, rotPintu) * sm;
        }
      } else {
        if (pintuSisi) pintuSisi.target = 0;
        if (karakter && karakter.scale && typeof karakter.scale.setScalar === 'function') {
          karakter.scale.setScalar(tr.skalaSupir);
        }
        sinkronKarakterDiMobil(mobil, karakter);
      }

      if (typeof perbaruiPintuMobil === 'function') perbaruiPintuMobil(mobil, dt, 5.0);
      if (kd.standar && kd.standar.rotation) {
        const lipat = Math.min(1, p * 1.4);
        kd.standar.rotation.x = 0.10 + lipat * 1.38;
        kd.standar.rotation.z = -0.28 + lipat * 0.25;
      }
      if (typeof animasikan === 'function' && karakter && karakter.userData && karakter.userData.sendi) {
        animasikan(karakter, namaAnim, p);
      }
      if (p >= 1) {
        if (pintuSisi) pintuSisi.target = 0;
        if (kd.standar && kd.standar.rotation) {
          kd.standar.rotation.x = 1.48;
          kd.standar.rotation.z = -0.03;
        }
        state.transisiMobil = null;
        state.sedangMengemudi = true;
        if (typeof putarRodaMobil === 'function') {
          putarRodaMobil(mobil, 0, 0, { akselerasi: 0, turbo: false, rem: false, kecepatan: 0, aktif: true, lampuAktif: state.lampuAktif });
        }
        sinkronKarakterDiMobil(mobil, karakter);
      }
      return {
        mengemudi: true,
        jenis: kd.jenis || 'mobil',
        transisi: 'masuk',
        animasi: namaAnim,
        progresAnimasi: p,
        kecepatan: 0,
        turbo: false,
        sudutStir: 0,
        terbentur: false,
        gerakKamera: 'diam'
      };
    }

    // Transisi keluar mobil
    const targetKeluar = tr.tujuanPos || wpAmbang;
    if (p < 0.28) {
      if (pintuSisi) pintuSisi.target = 1;
      sinkronKarakterDiMobil(mobil, karakter);
    } else if (p < 0.74) {
      const f = (p - 0.28) / 0.46;
      const sm = f * f * (3 - 2 * f);
      if (pintuSisi) pintuSisi.target = 1;
      if (karakter && karakter.position) {
        karakter.position.set(
          wpKursi.x + (targetKeluar.x - wpKursi.x) * sm,
          wpKursi.y + (targetKeluar.y - wpKursi.y) * sm + Math.sin(f * Math.PI) * 0.06,
          wpKursi.z + (targetKeluar.z - wpKursi.z) * sm
        );
        const sk = tr.skalaSupir + (tr.skalaAsli - tr.skalaSupir) * sm;
        if (karakter.scale && typeof karakter.scale.setScalar === 'function') karakter.scale.setScalar(sk);
        const rotHadap = ryMobil + (tr.sisi === 'kiri' ? Math.PI * 0.4 : -Math.PI * 0.4);
        if (karakter.rotation) karakter.rotation.y = ryMobil + selisihSudut(rotHadap, ryMobil) * sm;
      }
    } else {
      const f = (p - 0.74) / 0.26;
      if (pintuSisi) pintuSisi.target = 0;
      if (karakter && karakter.position) {
        karakter.position.set(targetKeluar.x, targetKeluar.y, targetKeluar.z);
        if (karakter.scale && typeof karakter.scale.setScalar === 'function') karakter.scale.setScalar(tr.skalaAsli);
        const rotHadap = ryMobil + (tr.sisi === 'kiri' ? Math.PI * 0.4 : -Math.PI * 0.4);
        if (karakter.rotation) karakter.rotation.y = rotHadap + selisihSudut(ryMobil, rotHadap) * f;
      }
    }

    if (typeof perbaruiPintuMobil === 'function') perbaruiPintuMobil(mobil, dt, 5.0);
    if (kd.standar && kd.standar.rotation) {
      kd.standar.rotation.x = 1.48 - p * 1.38;
      kd.standar.rotation.z = -0.03 - p * 0.25;
    }
    if (typeof animasikan === 'function' && karakter && karakter.userData && karakter.userData.sendi) {
      animasikan(karakter, namaAnim, p);
    }
    if (p >= 1) {
      if (pintuSisi) pintuSisi.target = 0;
      if (kd.standar && kd.standar.rotation) {
        kd.standar.rotation.x = 0.10;
        kd.standar.rotation.z = -0.28;
      }
      if (karakter) {
        karakter.position.set(targetKeluar.x, targetKeluar.y, targetKeluar.z);
        if (karakter.scale && typeof karakter.scale.setScalar === 'function') karakter.scale.setScalar(tr.skalaAsli);
        if (karakter.rotation) {
          karakter.rotation.y = tr.tujuanRotY;
          karakter.rotation.x = 0;
          karakter.rotation.z = 0;
        }
      }
      state.transisiMobil = null;
      state.sedangMengemudi = false;
      state.mobilAktif = null;
    }
    return {
      mengemudi: true,
      jenis: kd.jenis || 'mobil',
      transisi: 'keluar',
      animasi: namaAnim,
      progresAnimasi: p,
      kecepatan: 0,
      turbo: false,
      sudutStir: 0,
      terbentur: false,
      gerakKamera: 'diam'
    };
  }

  function picuJatuhDariMotor(mobil, karakter, info = {}) {
    if (!mobil || !karakter) return null;
    const kd = (mobil.userData && mobil.userData.kendaraan) || {};
    const jenisK = kd.jenis || 'motor';
    const ry = (mobil.rotation && mobil.rotation.y) || 0;
    const kecepatan = Math.max(8, info.kecepatanImpak || Math.abs(state.kelajuanMobil) || 12);
    const nx = info.nx || 0, nz = info.nz || 0;
    const arahDefleksi = (Math.cos(ry) * nx - Math.sin(ry) * nz) >= 0 ? 1 : -1;

    // 1. Lepas kendaraan & jalankan fisika motor tumbang/meluncur miring ke samping
    mobil.userData = mobil.userData || {};
    const din = mobil.userData.dinamika || { vx: 0, vz: 0, vRotY: 0 };
    const sudutLuncur = ry + arahDefleksi * 0.28;
    const vMotorLuncur = Math.min(22, kecepatan * 0.56);
    din.vx = Math.sin(sudutLuncur) * vMotorLuncur + nx * 2.2;
    din.vz = Math.cos(sudutLuncur) * vMotorLuncur + nz * 2.2;
    din.vRotY = arahDefleksi * Math.min(4.2, 1.4 + kecepatan * 0.10);
    din.sedangJatuh = true;
    din.arahRollJatuh = arahDefleksi;
    mobil.userData.dinamika = din;

    kd.sudutWheelie = 0;
    kd.turbo = false;
    if (typeof putarRodaMobil === 'function') {
      putarRodaMobil(mobil, 0, arahDefleksi * 0.45, {
        akselerasi: 0, turbo: false, rem: false, kecepatan: 0, aktif: false, lampuAktif: false, sudutWheelie: 0
      });
    }
    if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(mobil);

    // 2. Terpelantingkan pengendara ke depan dari jok motor dengan skala penuh & kecepatan balistik
    const kursi = kd.kursiSupir || { x: 0, y: 0.58, z: -0.14 };
    const posMulai = _posLokalMobil(mobil, kursi.x, kursi.y + 0.15, kursi.z + 0.25, true);
    const skAsli = state.skalaAsliKarakter || 1;
    const sudutTerlempar = ry - arahDefleksi * 0.14;
    const vHorizontal = Math.min(24, kecepatan * 0.64);
    const vVertikal = Math.max(4.4, Math.min(7.8, 3.6 + kecepatan * 0.18));

    karakter.position.set(posMulai.x, posMulai.y, posMulai.z);
    if (karakter.rotation) {
      karakter.rotation.order = 'YXZ';
      karakter.rotation.x = 0;
      karakter.rotation.z = 0;
      karakter.rotation.y = sudutTerlempar;
    }

    state.sedangMengemudi = false;
    state.transisiMobil = null;
    state.mobilAktif = null;
    state.kelajuanMobil = 0;
    state.sudutStir = 0;
    state.sedangTurbo = false;
    state.wheelie.sudut = 0;
    state.wheelie.vSudut = 0;
    state.wheelie.aktif = false;
    state.suspensi.depan = 0;
    state.suspensi.belakang = 0;
    state.suspensi.vDepan = 0;
    state.suspensi.vBelakang = 0;
    state.diTanah = false;
    state.kecepatanY = 0;

    state.jatuhMotor = {
      fase: 'terpelanting',
      waktuFase: 0,
      durasiBangkit: 0.85,
      vx: Math.sin(sudutTerlempar) * vHorizontal + nx * 1.4,
      vy: vVertikal,
      vz: Math.cos(sudutTerlempar) * vHorizontal + nz * 1.4,
      arahYaw: sudutTerlempar,
      motor: mobil,
      jenisKendaraan: jenisK,
      kecepatanImpak: kecepatan,
      sudahBenturTanah: false,
      skalaAsli: skAsli,
      skalaSupir: kd.skalaSupir || 0.72
    };
    state.ekspresiOtomatis = { mimik: 'panik', sisa: 2.2 };
    return state.jatuhMotor;
  }

  function perbaruiJatuhMotor(dt, karakter, konteks = {}) {
    const jm = state.jatuhMotor;
    if (!jm || !karakter || !karakter.position) return { mengemudi: false, jatuhMotor: false };
    const langkah = Math.max(0.001, Math.min(0.05, dt || 0.016));
    const skalaDunia = konteks.skalaDunia || 1;
    const pDasar = konteks.pijakanDasar || konteks.pijakan || (() => 0);
    jm.waktuFase += langkah;

    // Pulihkan skala supir ke skala karakter dunia secara mulus dalam 0.16 detik awal
    const progSkala = Math.min(1, jm.waktuFase / 0.16);
    if (karakter.scale && typeof karakter.scale.setScalar === 'function') {
      const skNow = jm.fase === 'terpelanting'
        ? jm.skalaSupir + (jm.skalaAsli - jm.skalaSupir) * progSkala
        : jm.skalaAsli;
      karakter.scale.setScalar(skNow);
    }

    let benturanTanah = null;
    let guncangan = 0;
    let efekMeluncur = null;

    if (jm.fase === 'terpelanting' || jm.fase === 'meluncur') {
      const nx = karakter.position.x + jm.vx * langkah;
      const nz = karakter.position.z + jm.vz * langkah;
      let rx = nx, rz = nz, lantaiY = karakter.position.y, perm = null;

      if (typeof gerakDenganKolisi3D === 'function' && konteks.kolisi3D !== false) {
        const res = gerakDenganKolisi3D({
          x: karakter.position.x,
          y: karakter.position.y,
          z: karakter.position.z,
          nx,
          nz,
          skala: jm.skalaAsli,
          pijakanDasar: pDasar,
          konteks: {
            ...konteks,
            rotY: jm.arahYaw,
            abaikanKendaraan: jm.waktuFase < 0.30 ? jm.motor : null,
            sendi: karakter.userData && karakter.userData.sendi
          }
        });
        rx = res.x;
        rz = res.z;
        lantaiY = res.lantaiY;
        perm = res.permukaan;
        if (res.terbenturDinding) {
          if (Math.abs(rx - nx) > 0.01) jm.vx *= -0.32;
          if (Math.abs(rz - nz) > 0.01) jm.vz *= -0.32;
        }
      } else {
        const yP = typeof pDasar === 'function' ? pDasar(nx, nz) : 0;
        lantaiY = (yP !== null && yP !== undefined) ? yP : karakter.position.y;
      }

      // Cek jatuh ke air dalam -> otomatis beralih menjadi berenang aman
      const ambangAir = (typeof ATURAN_PHYSICS !== 'undefined' ? ATURAN_PHYSICS.air.ambangBerenang : 0.68) * jm.skalaAsli;
      if (perm && perm.diAir && perm.kedalaman >= ambangAir && karakter.position.y <= perm.mukaAir + 0.1) {
        if (karakter.scale && typeof karakter.scale.setScalar === 'function') karakter.scale.setScalar(jm.skalaAsli);
        karakter.position.set(rx, Math.max(perm.tinggiDasar + 0.04, perm.mukaAir - ATURAN_PHYSICS.air.kedalamanApungKarakter * jm.skalaAsli), rz);
        state.jatuhMotor = null;
        state.ekspresiOtomatis = { mimik: 'kaget', sisa: 0.7 };
        state.diTanah = true;
        state.diAir = true;
        state.berenang = true;
        return {
          mengemudi: false,
          jatuhMotor: false,
          gerak: 'mengambang',
          diAir: true,
          berenang: true,
          ekspresiDisarankan: 'kaget',
          benturan: { x: rx, y: perm.mukaAir, z: rz, kekuatan: 6, air: true, jumlahDebu: 10 }
        };
      }

      if (jm.fase === 'terpelanting') {
        jm.vy -= A.gravitasi * skalaDunia * langkah;
        let yBaru = karakter.position.y + jm.vy * langkah;
        if (yBaru <= lantaiY) {
          yBaru = lantaiY;
          const impakTanah = Math.abs(jm.vy);
          jm.vy = 0;
          jm.vx *= 0.72;
          jm.vz *= 0.72;
          jm.fase = 'meluncur';
          jm.waktuFase = 0;
          jm.sudahBenturTanah = true;
          state.ekspresiOtomatis = { mimik: 'meringis', sisa: 2.2 };
          benturanTanah = { x: rx, y: lantaiY + 0.08, z: rz, kekuatan: Math.max(5, impakTanah), jumlahPercikan: 5, jumlahDebu: 12 };
          guncangan = Math.min(0.65, 0.25 + impakTanah * 0.03);
        }
        karakter.position.set(rx, yBaru, rz);
      } else {
        karakter.position.set(rx, lantaiY, rz);
        const lajuLuncur = Math.hypot(jm.vx, jm.vz);
        const gesekLuncur = 11.5;
        if (lajuLuncur <= gesekLuncur * langkah || lajuLuncur < 0.75) {
          jm.vx = 0; jm.vz = 0;
          jm.fase = 'terkapar';
          jm.waktuFase = 0;
        } else {
          const rasio = (lajuLuncur - gesekLuncur * langkah) / lajuLuncur;
          jm.vx *= rasio;
          jm.vz *= rasio;
          efekMeluncur = { meluncur: true, x: rx, y: lantaiY, z: rz };
        }
      }
      if (karakter.rotation) karakter.rotation.y = jm.arahYaw;
    } else if (jm.fase === 'terkapar') {
      const yTanah = typeof pDasar === 'function' ? pDasar(karakter.position.x, karakter.position.z) : karakter.position.y;
      if (yTanah !== null && yTanah !== undefined) karakter.position.y = yTanah;
      const gerakInput = arahInput();
      const tekanBangkit = gerakInput.bergerak || tombol.has('space');
      if (jm.waktuFase >= 1.25 || (jm.waktuFase >= 0.45 && tekanBangkit)) {
        jm.fase = 'bangkit';
        jm.waktuFase = 0;
        state.ekspresiOtomatis = { mimik: 'wajah_terluka', sisa: jm.durasiBangkit };
      }
    } else if (jm.fase === 'bangkit') {
      const yTanah = typeof pDasar === 'function' ? pDasar(karakter.position.x, karakter.position.z) : karakter.position.y;
      if (yTanah !== null && yTanah !== undefined) karakter.position.y = yTanah;
      if (jm.waktuFase >= jm.durasiBangkit) {
        if (karakter.scale && typeof karakter.scale.setScalar === 'function') karakter.scale.setScalar(jm.skalaAsli);
        if (karakter.rotation) {
          karakter.rotation.x = 0;
          karakter.rotation.z = 0;
          karakter.rotation.y = jm.arahYaw;
        }
        state.jatuhMotor = null;
        state.diTanah = true;
        state.kecepatanY = 0;
        state.tinggiLompat = 0;
        state.ekspresiOtomatis = { mimik: null, sisa: 0 };
        return {
          mengemudi: false,
          jatuhMotor: false,
          selesaiBangkit: true,
          gerak: 'diam',
          tinggiLompat: 0,
          diTanah: true,
          ekspresiDisarankan: null
        };
      }
    }

    const animMap = {
      terpelanting: 'jatuh_terpelanting',
      meluncur: 'jatuh_meluncur',
      terkapar: 'jatuh_terkapar',
      bangkit: 'bangkit_jatuh'
    };
    const ekspMap = {
      terpelanting: 'panik',
      meluncur: 'meringis',
      terkapar: 'meringis',
      bangkit: 'wajah_terluka'
    };
    const pAnim = jm.fase === 'bangkit' ? Math.min(1, jm.waktuFase / jm.durasiBangkit) : jm.waktuFase;

    return {
      mengemudi: false,
      jatuhMotor: true,
      faseJatuh: jm.fase,
      gerak: animMap[jm.fase] || 'jatuh_terkapar',
      progresAnimasi: pAnim,
      tinggiLompat: 0,
      diTanah: jm.fase !== 'terpelanting',
      ekspresiDisarankan: ekspMap[jm.fase] || 'meringis',
      benturan: benturanTanah,
      guncangan,
      efekJatuhKarakter: efekMeluncur,
      gerakKamera: jm.fase === 'terpelanting' ? 'lari' : 'diam'
    };
  }

  function perbaruiMobil(dt, karakter, konteks = {}) {
    if (state.jatuhMotor) return perbaruiJatuhMotor(dt, karakter, konteks);
    if (state.transisiMobil) return perbaruiTransisiMobil(dt, karakter);
    const mobil = state.mobilAktif;
    if (!state.sedangMengemudi || !mobil || !mobil.position) return { mengemudi: false };
    const kd = (mobil.userData && mobil.userData.kendaraan) || {};
    const jenisK = kd.jenis || 'mobil';
    const adalahRoda2 = jenisK === 'motor' || jenisK === 'skuter';
    const { maju, samping } = arahInput();
    const turbo = tombol.has('space') && (maju >= 0 || state.kelajuanMobil > 1);
    state.sedangTurbo = turbo;

    if (state.ekspresiOtomatis.sisa > 0) {
      state.ekspresiOtomatis.sisa = Math.max(0, state.ekspresiOtomatis.sisa - dt);
      if (state.ekspresiOtomatis.sisa <= 0) state.ekspresiOtomatis.mimik = null;
    }

    const pijakanDasar = konteks.pijakanDasar || konteks.pijakan;
    const gas = turbo && maju === 0 ? 1 : maju;
    const kelSebelum = state.kelajuanMobil;
    const wheelieSebelum = state.wheelie.sudut || 0;
    const remAktif = gas < 0 && state.kelajuanMobil > 0.4;
    const lampuRemAktif = remAktif || (gas < 0 && state.kelajuanMobil >= -0.45);

    if (typeof perbaruiDinamikaLajuMobil === 'function') {
      state.kelajuanMobil = perbaruiDinamikaLajuMobil({
        kecepatan: state.kelajuanMobil,
        gas,
        turbo,
        rem: remAktif,
        mengapung: state.mobilMengapung,
        diAir: state.mobilDiAir,
        jenis: jenisK,
        dt
      });
    } else {
      const maksMaju = turbo ? A.mobilKecepatanTurbo : A.mobilKecepatanMaks;
      const aks = turbo ? A.mobilAkselerasiTurbo : A.mobilAkselerasi;
      if (gas > 0) state.kelajuanMobil = Math.min(maksMaju, state.kelajuanMobil + aks * gas * dt);
      else if (gas < 0) state.kelajuanMobil = Math.max(-A.mobilMundur, state.kelajuanMobil - A.mobilRem * dt);
      else state.kelajuanMobil = Math.abs(state.kelajuanMobil) <= A.mobilGesekan * dt ? 0 : state.kelajuanMobil - Math.sign(state.kelajuanMobil) * A.mobilGesekan * dt;
    }

    // Mekanisme standing/wheelie terukur saat mengendarai motor/skuter dan menekan SPACE
    if (adalahRoda2 && typeof perbaruiFisikaWheelie === 'function') {
      perbaruiFisikaWheelie(state.wheelie, {
        jenis: jenisK,
        kecepatan: state.kelajuanMobil,
        gas,
        turbo,
        rem: remAktif,
        mengapung: state.mobilMengapung,
        sudutStir: state.sudutStir,
        dt
      });
      if (state.wheelie.menyentuhTanah && state.wheelie.impulsTurun > 0) {
        state.suspensi.vDepan += state.wheelie.impulsTurun * 14;
      }
    } else {
      state.wheelie.sudut = 0;
      state.wheelie.vSudut = 0;
      state.wheelie.aktif = false;
      state.wheelie.menyentuhTanah = false;
      state.wheelie.impulsTurun = 0;
    }

    const stirMaks = jenisK === 'skuter' ? 0.64 : (jenisK === 'motor' ? 0.58 : A.mobilStirMaks);
    const panjangSumbu = kd.panjangSumbu || (jenisK === 'skuter' ? 1.38 : (jenisK === 'motor' ? 1.46 : A.mobilJarakSumbu));
    const efekStirWheelie = (adalahRoda2 && state.wheelie.aktif) ? Math.max(0.35, 1 - state.wheelie.sudut * 1.15) : 1.0;
    const stirBatas = (stirMaks / (1 + Math.abs(state.kelajuanMobil) * (adalahRoda2 ? 0.045 : 0.032))) * efekStirWheelie;
    const targetStir = -samping * stirBatas;
    state.sudutStir += (targetStir - state.sudutStir) * Math.min(1, (adalahRoda2 ? 12 : 10) * dt);

    let ry = (mobil.rotation && mobil.rotation.y) || 0;
    const efekKemudiAir = state.mobilMengapung ? 0.65 : 1.0;
    if ((Math.abs(state.kelajuanMobil) > 0.08 || (state.mobilMengapung && Math.abs(samping) > 0)) && Math.abs(state.sudutStir) > 0.002) {
      const lajuPutar = state.mobilMengapung && Math.abs(state.kelajuanMobil) < 1.2
        ? Math.sign(state.sudutStir) * 0.85
        : (state.kelajuanMobil / panjangSumbu) * Math.tan(state.sudutStir) * efekKemudiAir;
      ry += lajuPutar * dt;
      if (mobil.rotation) mobil.rotation.y = ry;
    }

    const jarakTempuh = state.kelajuanMobil * dt;
    const nx = mobil.position.x + Math.sin(ry) * jarakTempuh;
    const nz = mobil.position.z + Math.cos(ry) * jarakTempuh;

    let fx = nx, fz = nz, fy = mobil.position.y, terbentur = false;
    let benturStatis = false, daftarTumbukan = [];
    let normalBenturX = 0, normalBenturZ = 0;
    let pitchTarget = 0, rollTarget = 0, diAir = false, mengapung = false, kedalaman = 0;

    if (typeof gerakMobilDenganKolisi3D === 'function' && konteks.kolisi3D !== false) {
      const massaA = typeof ambilMassaKendaraan === 'function' ? ambilMassaKendaraan(mobil) : (jenisK === 'skuter' ? 115 : (jenisK === 'motor' ? 175 : 1350));
      const res = gerakMobilDenganKolisi3D({
        x: mobil.position.x,
        y: mobil.position.y,
        z: mobil.position.z,
        nx,
        nz,
        rotY: ry,
        lebar: kd.lebar || 1.96,
        panjang: kd.panjang || 4.30,
        tinggi: kd.tinggi || 1.54,
        lebarSumbu: kd.lebarSumbu,
        panjangSumbu: kd.panjangSumbu,
        kecepatan: state.kelajuanMobil,
        massa: massaA,
        pijakanDasar,
        konteks: { ...konteks, abaikanKendaraan: mobil, abaikanAktor: karakter }
      });
      fx = res.x;
      fz = res.z;
      const faktorVert = Math.min(1, (res.mengapung ? 8 : 18) * dt);
      fy = mobil.position.y + (res.lantaiY - mobil.position.y) * faktorVert;
      pitchTarget = res.pitchTarget || 0;
      rollTarget = res.rollTarget || 0;
      diAir = !!res.diAir;
      mengapung = !!res.mengapung;
      kedalaman = res.kedalaman || 0;
      terbentur = !!res.terbentur;
      benturStatis = !!res.benturStatis;
      daftarTumbukan = Array.isArray(res.daftarTumbukan) ? res.daftarTumbukan : [];
      normalBenturX = res.normalStatisX || 0;
      normalBenturZ = res.normalStatisZ || 0;
    } else if (typeof pijakanDasar === 'function') {
      const d = pijakanDasar(nx, nz);
      if (d !== null && d !== undefined) fy = d;
      else { fx = mobil.position.x; fz = mobil.position.z; terbentur = true; benturStatis = true; }
    }

    state.mobilDiAir = diAir;
    state.mobilMengapung = mengapung;

    // Hitung intensitas benturan aktual & kelola fisika tumbukan realistis
    const mA = typeof ambilMassaKendaraan === 'function' ? ambilMassaKendaraan(mobil) : 1350;
    let kekuatanImpak = 0;
    let benturanVfx = null;
    let guncangan = 0;

    if (daftarTumbukan.length > 0) {
      let massaMaxB = 0;
      for (let i = 0; i < daftarTumbukan.length; i++) {
        const tb = daftarTumbukan[i];
        if ((tb.kekuatan || 0) > kekuatanImpak) {
          kekuatanImpak = tb.kekuatan || 0;
          normalBenturX = tb.nx || normalBenturX;
          normalBenturZ = tb.nz || normalBenturZ;
        }
        massaMaxB = Math.max(massaMaxB, tb.massaB || 45);
      }
      // Kendaraan berat yang menabrak motor/pot hanya melambat sedikit dan terus menggeser tanpa stuck
      const faktorBertahan = Math.max(0.22, Math.min(0.92, mA / (mA + massaMaxB * 0.65)));
      state.kelajuanMobil *= faktorBertahan;
      if (benturStatis && fx === mobil.position.x && fz === mobil.position.z) {
        state.kelajuanMobil = -kelSebelum * (typeof ATURAN_PHYSICS !== 'undefined' ? ATURAN_PHYSICS.tumbukan.koefisienPantul : 0.16);
      }
    } else if (benturStatis) {
      const arahV = kelSebelum >= 0 ? 1 : -1;
      const proyeksiNormal = Math.abs((Math.sin(ry) * arahV) * normalBenturX + (Math.cos(ry) * arahV) * normalBenturZ);
      const macetTotal = (fx === mobil.position.x && fz === mobil.position.z);
      kekuatanImpak = macetTotal ? Math.abs(kelSebelum) : Math.abs(kelSebelum) * Math.max(0.35, proyeksiNormal);
      if (macetTotal) {
        state.kelajuanMobil = -kelSebelum * (typeof ATURAN_PHYSICS !== 'undefined' ? ATURAN_PHYSICS.tumbukan.koefisienPantul : 0.16);
        if (Math.abs(state.kelajuanMobil) < 0.8) state.kelajuanMobil = 0;
      } else {
        state.kelajuanMobil *= (typeof ATURAN_PHYSICS !== 'undefined' ? ATURAN_PHYSICS.tumbukan.redamanGeserDinding : 0.62);
      }
    }

    if (terbentur && kekuatanImpak >= 2.6) {
      const depanTanda = kelSebelum >= 0 ? 1 : -1;
      const titikImpak = _posLokalMobil(mobil, 0, 0.55, (kd.panjang || 2.2) * 0.45 * depanTanda, false);
      benturanVfx = {
        x: titikImpak.x, y: titikImpak.y, z: titikImpak.z,
        kekuatan: kekuatanImpak,
        nx: normalBenturX, nz: normalBenturZ,
        jumlahPercikan: Math.min(18, Math.round(4 + kekuatanImpak * 0.6)),
        jumlahDebu: Math.min(14, Math.round(3 + kekuatanImpak * 0.45)),
        air: diAir
      };
      guncangan = Math.min(0.95, 0.08 + kekuatanImpak * 0.032);
      state.suspensi.vDepan += Math.min(1.8, kekuatanImpak * 0.12);
      state.suspensi.vBelakang -= Math.min(1.2, kekuatanImpak * 0.08);
      if (kekuatanImpak >= (typeof ATURAN_PHYSICS !== 'undefined' ? ATURAN_PHYSICS.tumbukan.ambangImpakSedang : 6.2)) {
        state.ekspresiOtomatis = { mimik: 'kaget', sisa: 0.75 };
      }

      // Cek kondisi jatuh dari motor / skuter matic akibat tabrakan keras atau wheelie tidak stabil
      const T = typeof ATURAN_PHYSICS !== 'undefined' ? ATURAN_PHYSICS.tumbukan : {};
      const ambangJatuh = wheelieSebelum > 0.22
        ? (T.ambangWheelieJatuh || 7.2)
        : (jenisK === 'skuter' ? (T.ambangImpakJatuhSkuter || 9.2) : (T.ambangImpakJatuhMotor || 10.5));
      const kecepatanTabrak = Math.max(kekuatanImpak, Math.abs(kelSebelum) * 0.92);
      const hanyaObjekRingan = daftarTumbukan.length > 0 && !benturStatis && daftarTumbukan.every(t => (t.massaB || 0) < 90);

      if (adalahRoda2 && !mengapung && !hanyaObjekRingan && kecepatanTabrak >= ambangJatuh) {
        mobil.position.set(fx, fy, fz);
        picuJatuhDariMotor(mobil, karakter, {
          kecepatanImpak: kecepatanTabrak,
          nx: normalBenturX,
          nz: normalBenturZ,
          pijakanDasar,
          diAir
        });
        return {
          mengemudi: false,
          baruJatuhMotor: true,
          jatuhMotor: true,
          faseJatuh: 'terpelanting',
          jenis: jenisK,
          gerak: 'jatuh_terpelanting',
          progresAnimasi: 0,
          ekspresiDisarankan: 'panik',
          benturan: benturanVfx,
          guncangan: Math.max(0.45, guncangan),
          terbentur: true,
          gerakKamera: 'lari'
        };
      }
    }

    const ySebelum = mobil.position.y;
    const jarakAktual = Math.hypot(fx - mobil.position.x, fz - mobil.position.z) * (state.kelajuanMobil >= 0 ? 1 : -1);
    mobil.position.set(fx, fy, fz);
    if (mobil.rotation) {
      const fSusp = Math.min(1, 14 * dt);
      mobil.rotation.x += (pitchTarget - (mobil.rotation.x || 0)) * fSusp;
      mobil.rotation.z += (rollTarget - (mobil.rotation.z || 0)) * fSusp;
    }

    const aksel = dt > 0 ? (state.kelajuanMobil - kelSebelum) / dt : 0;
    const vyMedan = dt > 0 ? (fy - ySebelum) / dt : 0;
    if (typeof perbaruiFisikaSuspensiKendaraan === 'function') {
      perbaruiFisikaSuspensiKendaraan(state.suspensi, {
        dt,
        waktu: konteks.waktu || 0,
        jenis: kd.jenis || 'mobil',
        akselerasi: aksel,
        kecepatan: state.kelajuanMobil,
        impulsMedan: -vyMedan * 0.35
      });
    }

    if (typeof putarRodaMobil === 'function') {
      putarRodaMobil(mobil, jarakAktual, state.sudutStir, {
        akselerasi: aksel,
        turbo,
        rem: lampuRemAktif,
        aktif: true,
        lampuAktif: state.lampuAktif,
        faktorBerkas: konteks.faktorBerkas,
        kecepatan: state.kelajuanMobil,
        kompresiDepan: state.suspensi.depan,
        kompresiBelakang: state.suspensi.belakang,
        sudutWheelie: state.wheelie.sudut
      });
    }
    if (typeof perbaruiPintuMobil === 'function') perbaruiPintuMobil(mobil, dt, 5.0);
    if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(mobil);
    sinkronKarakterDiMobil(mobil, karakter);

    const ekspresiSekarang = state.ekspresiOtomatis.sisa > 0
      ? state.ekspresiOtomatis.mimik
      : (adalahRoda2 && state.wheelie.sudut > 0.22 ? 'senang' : null);

    return {
      mengemudi: true,
      jenis: jenisK,
      pose: jenisK === 'skuter' ? 'duduk_skuter' : (jenisK === 'motor' ? 'duduk_motor' : 'duduk'),
      sudutMiring: kd.bodi && kd.bodi.rotation ? kd.bodi.rotation.z : 0,
      sudutWheelie: state.wheelie.sudut || 0,
      sedangWheelie: !!state.wheelie.aktif,
      kecepatan: state.kelajuanMobil,
      gas,
      rem: remAktif,
      lampuRem: lampuRemAktif,
      lampuAktif: state.lampuAktif,
      turbo,
      sudutStir: state.sudutStir,
      kompresiDepan: state.suspensi.depan,
      kompresiBelakang: state.suspensi.belakang,
      terbentur,
      benturStatis,
      kekuatanImpak,
      benturan: benturanVfx,
      guncangan,
      ekspresiDisarankan: ekspresiSekarang,
      diAir,
      mengapung,
      kedalaman,
      gerakKamera: turbo ? 'lari' : (Math.abs(state.kelajuanMobil) > 1 ? 'jalan' : 'diam')
    };
  }

  return {
    aturan: A,
    state,
    tombol,
    pasang,
    padaKeyDown,
    padaKeyUp,
    bersihkanTombol,
    aturInputAnalog,
    lompat,
    aturJalan,
    aturLari,
    aturJongkok,
    aturTiarap,
    aturDuduk,
    sedangJalan,
    sedangLari,
    arahInput,
    perbaruiFisikaLompat,
    perbarui,
    cariMobilTerdekat,
    masukMobil,
    keluarMobil,
    picuJatuhDariMotor,
    perbaruiJatuhMotor,
    perbaruiMobil
  };
}

