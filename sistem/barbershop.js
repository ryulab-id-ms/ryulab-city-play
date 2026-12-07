// ============================================================================
// SISTEM INTERAKSI & PROSES PENCUKURAN RAMBUT BARBERSHOP (sistem/barbershop.js)
// Mengelola stasiun cukur, gerakan Tukang Cukur memegang mesin cukur,
// efek jatuhan potongan rambut, pertumbuhan tumpukan rambut di lantai,
// transformasi gaya rambut ke model 'botak' (botak.js), & putaran Barber Pole.
// ============================================================================

const DAFTAR_BARBERSHOP = [];

function bersihkanBarbershop() {
  DAFTAR_BARBERSHOP.length = 0;
}

function daftarkanStasiunBarbershop(opsi = {}) {
  const entri = {
    id: opsi.id || `barbershop_${DAFTAR_BARBERSHOP.length + 1}`,
    nama: opsi.nama || 'Kursi Cukur Barbershop',
    tukangCukur: opsi.tukangCukur || null,
    posisiAsalTukang: opsi.posisiAsalTukang || { x: 88, y: 0.1, z: -37.8, rotY: 0 },
    posisiMencukur: opsi.posisiMencukur || { x: 84.55, y: 0.1, z: -38.9, rotY: 0 },
    posisiSapu: opsi.posisiSapu || { x: -5.55, y: 0.1, z: -2.4, rotY: -Math.PI / 2 },
    posisiBankRambut: opsi.posisiBankRambut || { x: -3.4, y: 0.1, z: -4.2, rotY: Math.PI },
    kursiPos: opsi.kursiPos || { x: 84.2, y: 0.1, z: -38.1, rotY: 0 },
    tinggiLantai: opsi.tinggiLantai !== undefined ? opsi.tinggiLantai : 0.1,
    alatMeja: opsi.alatMeja || null,
    alatTangan: opsi.alatTangan || null,
    sapuStand: opsi.sapuStand || null,
    sapuTangan: opsi.sapuTangan || null,
    tumpukanRambut: opsi.tumpukanRambut || null,
    bankRambut: opsi.bankRambut || null,
    tiangBarber: Array.isArray(opsi.tiangBarber) ? opsi.tiangBarber : [],
    sedangCukur: false,
    sedangMembersihkan: false,
    progres: 0,
    progresBersih: 0,
    durasi: opsi.durasi || 4.4,
    durasiBersih: opsi.durasiBersih || 3.4,
    modelTarget: 'botak',
    rambutSudahDiubah: false,
    pelanggan: null,
    sudahSelesai: false,
    sudahSetorBank: false,
    totalSetoranBank: 0,
    sisaNotifSelesai: 0,
    warnaRambutAktif: 0x1f1714
  };
  if (entri.tumpukanRambut && entri.tumpukanRambut.userData && entri.tumpukanRambut.userData.tumpukanRambut) {
    entri.tumpukanRambut.userData.tumpukanRambut.aturProgres(0);
  }
  if (entri.alatTangan) entri.alatTangan.visible = false;
  if (entri.sapuTangan) entri.sapuTangan.visible = false;
  if (entri.sapuStand) entri.sapuStand.visible = true;
  DAFTAR_BARBERSHOP.push(entri);
  return entri;
}

function cariStasiunBarbershopTerdekat(pos) {
  if (!pos || !DAFTAR_BARBERSHOP.length) return null;
  let terbaik = null, jMin = Infinity;
  for (let i = 0; i < DAFTAR_BARBERSHOP.length; i++) {
    const st = DAFTAR_BARBERSHOP[i];
    const d = Math.hypot((pos.x || 0) - st.kursiPos.x, (pos.z || 0) - st.kursiPos.z);
    if (d <= 3.6 && d < jMin) {
      jMin = d;
      terbaik = st;
    }
  }
  return terbaik;
}

function apakahSedangCukur() {
  return DAFTAR_BARBERSHOP.some(st => st.sedangCukur);
}

function ambilStasiunCukurAktif() {
  return DAFTAR_BARBERSHOP.find(st => st.sedangCukur) || null;
}

function ambilStasiunBarberSibuk() {
  return DAFTAR_BARBERSHOP.find(st => st.sedangCukur || st.sedangMembersihkan) || null;
}

function _aturLedAlatCukur(alat, menyala) {
  const ac = alat && alat.userData && alat.userData.alatCukur;
  if (!ac || !ac.ledMat) return;
  if (ac.ledMat.color && typeof ac.ledMat.color.setHex === 'function') {
    ac.ledMat.color.setHex(menyala ? 0x4ade80 : 0x22c55e);
  }
  if (ac.ledMat.emissive && typeof ac.ledMat.emissive.setHex === 'function') {
    ac.ledMat.emissive.setHex(menyala ? 0x22c55e : 0x14532d);
  }
}

function mulaiCukurRambut(pelanggan, opsi = {}) {
  if (!pelanggan) return null;
  const st = opsi.stasiun || cariStasiunBarbershopTerdekat(pelanggan.position) || DAFTAR_BARBERSHOP[0];
  if (!st || st.sedangCukur) return null;

  const model = opsi.model || 'botak';
  const rData = pelanggan.userData && pelanggan.userData.rambut;
  const warnaRambut = (rData && Number.isFinite(rData.warnaRambut)) ? rData.warnaRambut : 0x1f1714;
  const durasiDef = (typeof DAFTAR_GAYA_RAMBUT !== 'undefined' && DAFTAR_GAYA_RAMBUT[model] && DAFTAR_GAYA_RAMBUT[model].durasiCukur) || 4.4;

  st.sedangCukur = true;
  st.sedangMembersihkan = false;
  st.progres = 0;
  st.progresBersih = 0;
  st.durasi = opsi.durasi || durasiDef;
  st.modelTarget = model;
  st.rambutSudahDiubah = false;
  st.sudahSelesai = false;
  st.sudahSetorBank = false;
  st.sisaNotifSelesai = 0;
  st.pelanggan = pelanggan;
  st.warnaRambutAktif = warnaRambut;

  if (st.tumpukanRambut && st.tumpukanRambut.userData && st.tumpukanRambut.userData.tumpukanRambut) {
    st.tumpukanRambut.userData.tumpukanRambut.setWarna(warnaRambut);
    st.tumpukanRambut.userData.tumpukanRambut.aturProgres(0.05);
  }
  if (st.sapuTangan) st.sapuTangan.visible = false;
  if (st.sapuStand) st.sapuStand.visible = true;
  if (st.alatMeja) st.alatMeja.visible = false;
  if (st.alatTangan) {
    st.alatTangan.visible = true;
    _aturLedAlatCukur(st.alatTangan, true);
  }
  return st;
}

function mulaiBersihkanRambut(stasiun = null, opsi = {}) {
  const st = stasiun || DAFTAR_BARBERSHOP[0];
  if (!st) return null;
  st.sedangMembersihkan = true;
  st.progresBersih = 0;
  st.durasiBersih = opsi.durasiBersih || st.durasiBersih || 3.4;
  st.sudahSetorBank = false;
  if (st.sapuStand) st.sapuStand.visible = false;
  if (st.sapuTangan) st.sapuTangan.visible = true;
  return st;
}

function batalkanCukurRambut(stasiun = null) {
  const st = stasiun || ambilStasiunCukurAktif();
  if (!st) return false;
  st.sedangCukur = false;
  st.sedangMembersihkan = false;
  st.pelanggan = null;
  st.progres = 0;
  st.progresBersih = 0;
  if (st.alatMeja) st.alatMeja.visible = true;
  if (st.alatTangan) {
    _aturLedAlatCukur(st.alatTangan, false);
    st.alatTangan.visible = false;
  }
  if (st.sapuTangan) st.sapuTangan.visible = false;
  if (st.sapuStand) st.sapuStand.visible = true;
  if (st.tukangCukur && st.tukangCukur.position) {
    st.tukangCukur.position.set(st.posisiAsalTukang.x, st.posisiAsalTukang.y, st.posisiAsalTukang.z);
    if (st.tukangCukur.rotation) st.tukangCukur.rotation.y = st.posisiAsalTukang.rotY || 0;
  }
  return true;
}

function _lerpTitikBarber(a, b, f) {
  const t = Math.max(0, Math.min(1, f));
  const sm = t * t * (3 - 2 * t);
  return {
    x: a.x + (b.x - a.x) * sm,
    y: a.y + (b.y - a.y) * sm,
    z: a.z + (b.z - a.z) * sm,
    rotY: (a.rotY || 0) + (((b.rotY || 0) - (a.rotY || 0) + Math.PI * 3) % (Math.PI * 2) - Math.PI) * sm
  };
}

function perbaruiBarbershop(dt = 0.016, opsi = {}) {
  const langkah = Math.max(0.001, Math.min(0.1, dt || 0.016));
  let potongRambutVfx = null;
  let baruSelesai = null;
  let baruSelesaiBersih = null;
  let aktif = null;
  let aktifBersih = null;

  for (let i = 0; i < DAFTAR_BARBERSHOP.length; i++) {
    const st = DAFTAR_BARBERSHOP[i];

    // Putar tiang lampu garis merah-putih-biru (Barber Pole) di depan Barbershop
    for (let j = 0; j < st.tiangBarber.length; j++) {
      const tb = st.tiangBarber[j];
      if (tb && tb.rotation) tb.rotation.y += langkah * 2.4;
    }

    if (st.sisaNotifSelesai > 0) {
      st.sisaNotifSelesai = Math.max(0, st.sisaNotifSelesai - langkah);
    }

    const tc = st.tukangCukur;
    if (st.sedangCukur) {
      aktif = st;
      st.progres = Math.min(1, st.progres + langkah / st.durasi);
      const p = st.progres;

      // Pindahkan Tukang Cukur mendekat ke kursi cukur & animasikan gerakan mencukur
      if (tc && tc.position) {
        const mendekat = Math.min(1, p / 0.16);
        const menjauh = p > 0.86 ? (p - 0.86) / 0.14 : 0;
        const faktor = p <= 0.86 ? mendekat : (1 - menjauh);
        const sm = faktor * faktor * (3 - 2 * faktor);
        tc.position.set(
          st.posisiAsalTukang.x + (st.posisiMencukur.x - st.posisiAsalTukang.x) * sm,
          st.posisiAsalTukang.y + (st.posisiMencukur.y - st.posisiAsalTukang.y) * sm,
          st.posisiAsalTukang.z + (st.posisiMencukur.z - st.posisiAsalTukang.z) * sm
        );
        if (tc.rotation) tc.rotation.y = st.posisiMencukur.rotY || 0;
        if (typeof animasikan === 'function') animasikan(tc, 'mencukur', p);
      }

      // Getarkan ringan mesin cukur saat aktif memotong & tumbuhkan tumpukan rambut di lantai
      if (p >= 0.15 && p <= 0.85) {
        const faseCukur = (p - 0.15) / 0.70;
        if (st.alatTangan && st.alatTangan.rotation) {
          st.alatTangan.rotation.z = Math.sin(p * 180) * 0.06;
        }
        if (st.tumpukanRambut && st.tumpukanRambut.userData && st.tumpukanRambut.userData.tumpukanRambut) {
          st.tumpukanRambut.userData.tumpukanRambut.aturProgres(0.08 + faseCukur * 0.92);
        }
        potongRambutVfx = {
          x: st.kursiPos.x + Math.sin(p * 30) * 0.14,
          y: st.tinggiLantai + 1.48,
          z: st.kursiPos.z + Math.cos(p * 24) * 0.12,
          warna: st.warnaRambutAktif,
          jumlah: 4,
          yLantai: st.tinggiLantai + 0.02
        };
      }

      // Transformasikan gaya rambut pelanggan menjadi Botak saat proses menyentuh puncak kepala
      if (!st.rambutSudahDiubah && p >= 0.76) {
        st.rambutSudahDiubah = true;
        if (st.pelanggan && typeof terapkanGayaRambut === 'function') {
          terapkanGayaRambut(st.pelanggan, st.modelTarget || 'botak');
        }
      }

      if (st.pelanggan && typeof animasikan === 'function') {
        animasikan(st.pelanggan, 'dicukur', p);
      }

      if (p >= 1) {
        st.sedangCukur = false;
        st.sudahSelesai = true;
        st.sisaNotifSelesai = 3.2;
        if (st.alatMeja) st.alatMeja.visible = true;
        if (st.alatTangan) {
          _aturLedAlatCukur(st.alatTangan, false);
          st.alatTangan.visible = false;
        }
        if (st.tumpukanRambut && st.tumpukanRambut.userData && st.tumpukanRambut.userData.tumpukanRambut) {
          st.tumpukanRambut.userData.tumpukanRambut.aturProgres(1);
        }
        mulaiBersihkanRambut(st);
        baruSelesai = st;
      }
    } else if (st.sedangMembersihkan) {
      aktifBersih = st;
      st.progresBersih = Math.min(1, st.progresBersih + langkah / st.durasiBersih);
      const q = st.progresBersih;
      if (q < 0.45) {
        const fSapu = q / 0.45;
        const fMasuk = Math.min(1, q / 0.12);
        const pos = _lerpTitikBarber(st.posisiAsalTukang, st.posisiSapu, fMasuk);
        if (tc && tc.position) {
          tc.position.set(pos.x, pos.y, pos.z);
          if (tc.rotation) tc.rotation.y = pos.rotY;
          if (typeof animasikan === 'function') animasikan(tc, 'menyapu_rambut', fSapu);
        }
        if (st.tumpukanRambut && st.tumpukanRambut.userData && st.tumpukanRambut.userData.tumpukanRambut) {
          st.tumpukanRambut.userData.tumpukanRambut.aturProgres(Math.max(0, 1 - fSapu * 1.12));
        }
      } else if (q < 0.70) {
        const fJalan = (q - 0.45) / 0.25;
        const pos = _lerpTitikBarber(st.posisiSapu, st.posisiBankRambut, fJalan);
        if (tc && tc.position) {
          tc.position.set(pos.x, pos.y, pos.z);
          if (tc.rotation) tc.rotation.y = pos.rotY;
          if (typeof animasikan === 'function') animasikan(tc, 'jalan', q * 8);
        }
        if (st.tumpukanRambut && st.tumpukanRambut.userData && st.tumpukanRambut.userData.tumpukanRambut) {
          st.tumpukanRambut.userData.tumpukanRambut.aturProgres(0);
        }
      } else if (q < 0.86) {
        const fTuang = (q - 0.70) / 0.16;
        if (tc && tc.position) {
          tc.position.set(st.posisiBankRambut.x, st.posisiBankRambut.y, st.posisiBankRambut.z);
          if (tc.rotation) tc.rotation.y = st.posisiBankRambut.rotY || Math.PI;
          if (typeof animasikan === 'function') animasikan(tc, 'tuang_rambut', fTuang);
        }
        if (!st.sudahSetorBank && q >= 0.78) {
          st.sudahSetorBank = true;
          st.totalSetoranBank += 1;
          if (st.bankRambut && st.bankRambut.userData && st.bankRambut.userData.bankRambut) {
            st.bankRambut.userData.bankRambut.tambahIsi(0.22, st.warnaRambutAktif);
          }
        }
      } else {
        const fBalik = (q - 0.86) / 0.14;
        const pos = _lerpTitikBarber(st.posisiBankRambut, st.posisiAsalTukang, fBalik);
        if (tc && tc.position) {
          tc.position.set(pos.x, pos.y, pos.z);
          if (tc.rotation) tc.rotation.y = pos.rotY;
          if (typeof animasikan === 'function') animasikan(tc, 'jalan', q * 8);
        }
      }

      if (q >= 1) {
        st.sedangMembersihkan = false;
        if (st.sapuTangan) st.sapuTangan.visible = false;
        if (st.sapuStand) st.sapuStand.visible = true;
        if (tc && tc.position) {
          tc.position.set(st.posisiAsalTukang.x, st.posisiAsalTukang.y, st.posisiAsalTukang.z);
          if (tc.rotation) tc.rotation.y = st.posisiAsalTukang.rotY || 0;
          if (typeof animasikan === 'function') animasikan(tc, 'diam', opsi.waktu || 0);
        }
        baruSelesaiBersih = st;
      }
    }
  }

  return {
    sedangCukur: !!aktif,
    sedangMembersihkan: !!aktifBersih,
    progres: aktif ? aktif.progres : (baruSelesai ? 1 : 0),
    progresBersih: aktifBersih ? aktifBersih.progresBersih : (baruSelesaiBersih ? 1 : 0),
    stasiunAktif: aktif || aktifBersih,
    baruSelesai,
    baruSelesaiBersih,
    potongRambut: potongRambutVfx
  };
}

