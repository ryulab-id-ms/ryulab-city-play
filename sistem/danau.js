// ============================================================================
// SISTEM PEMANCINGAN, KOJA, & EKOSISTEM AIR DANAU (sistem/danau.js)
// Mengelola 10 pemancing ('memancing_ikan' & 'strike_fish'), joran lentur,
// koja wadah jaring tercelup (phisics_koja.js), 7 jenis ikan hidup dengan
// ukuran kecil/sedang/besar/monster (15/20/30/60 detik perlawanan),
// gelembung air, VFX renang, serta target kamera POV ikan di dalam air.
// ============================================================================

const SISTEM_DANAU = {
  aktif: false,
  pusat: { x: -240, z: 190 },
  mukaAir: -1.2,
  threeRef: null,
  daftarPemancing: [],
  daftarIkan: [],
  daftarKoja: [],
  daftarGelembung: [],
  vfxIkan: null,
  setAktor: new Set(),
  ikanFokusId: '',
  waktuTerakhir: 0
};

function bersihkanSistemDanau() {
  SISTEM_DANAU.aktif = false;
  SISTEM_DANAU.threeRef = null;
  SISTEM_DANAU.daftarPemancing = [];
  SISTEM_DANAU.daftarIkan = [];
  SISTEM_DANAU.daftarKoja = [];
  SISTEM_DANAU.daftarGelembung = [];
  SISTEM_DANAU.vfxIkan = null;
  SISTEM_DANAU.setAktor.clear();
  SISTEM_DANAU.ikanFokusId = '';
  SISTEM_DANAU.waktuTerakhir = 0;
}

function daftarkanSistemDanau(konfig = {}) {
  bersihkanSistemDanau();
  SISTEM_DANAU.aktif = true;
  SISTEM_DANAU.threeRef = konfig.THREE || (typeof THREE !== 'undefined' ? THREE : null);
  if (konfig.pusat) SISTEM_DANAU.pusat = { x: konfig.pusat.x, z: konfig.pusat.z };
  if (typeof konfig.mukaAir === 'number') SISTEM_DANAU.mukaAir = konfig.mukaAir;
  SISTEM_DANAU.daftarPemancing = Array.isArray(konfig.daftarPemancing) ? konfig.daftarPemancing : [];
  SISTEM_DANAU.daftarIkan = Array.isArray(konfig.daftarIkan) ? konfig.daftarIkan : [];
  SISTEM_DANAU.daftarKoja = Array.isArray(konfig.daftarKoja) ? konfig.daftarKoja : [];
  SISTEM_DANAU.daftarGelembung = Array.isArray(konfig.daftarGelembung) ? konfig.daftarGelembung : [];
  SISTEM_DANAU.vfxIkan = konfig.vfxIkan || null;
  if (SISTEM_DANAU.daftarIkan.length) {
    SISTEM_DANAU.ikanFokusId = SISTEM_DANAU.daftarIkan[0].id;
  }
  for (const ent of SISTEM_DANAU.daftarPemancing) {
    if (ent && ent.aktor) SISTEM_DANAU.setAktor.add(ent.aktor);
  }
  return SISTEM_DANAU;
}

function apakahAktorDanau(aktor) {
  return !!(aktor && SISTEM_DANAU.setAktor.has(aktor));
}

function ambilDaftarIkanDanau() {
  return SISTEM_DANAU.daftarIkan.slice();
}

function pilihKameraIkan(idIkan) {
  if (!idIkan) return SISTEM_DANAU.ikanFokusId;
  const ada = SISTEM_DANAU.daftarIkan.find(ik => ik && ik.id === idIkan);
  if (ada) SISTEM_DANAU.ikanFokusId = ada.id;
  return SISTEM_DANAU.ikanFokusId;
}

function ambilTargetKameraIkan(idIkan = null) {
  const idCari = idIkan || SISTEM_DANAU.ikanFokusId;
  let ik = SISTEM_DANAU.daftarIkan.find(item => item && item.id === idCari) || SISTEM_DANAU.daftarIkan[0] || null;
  if (!ik) return null;
  return {
    id: ik.id,
    nama: `${ik.nama} (${ik.ukuran || 'sedang'})`,
    ukuran: ik.ukuran || 'sedang',
    fasePerilaku: ik.fasePerilaku || 'renang',
    position: { x: ik.x, y: ik.y, z: ik.z },
    rotation: { y: ik.arahY || 0 },
    scale: { y: 0.75 * (ik.skalaDasar || 1.0) },
    userData: { nama: ik.nama, ikanState: ik }
  };
}

// Picu adegan strike pada pemancing tertentu sesuai aturan size ikan (kecil=15d, sedang=20d, besar=30d, monster=60d)
function picuStrikePemancing(targetPemancing = 0, idUkuran = null) {
  if (!SISTEM_DANAU.daftarPemancing.length) return null;
  let ent = null;
  if (typeof targetPemancing === 'number') {
    ent = SISTEM_DANAU.daftarPemancing[Math.max(0, Math.min(SISTEM_DANAU.daftarPemancing.length - 1, targetPemancing))];
  } else if (typeof targetPemancing === 'string') {
    const k = targetPemancing.toLowerCase();
    ent = SISTEM_DANAU.daftarPemancing.find(p => p && (p.nama || '').toLowerCase().includes(k)) || SISTEM_DANAU.daftarPemancing[0];
  } else if (targetPemancing && targetPemancing.aktor) {
    ent = targetPemancing;
  }
  if (!ent) return null;

  const aturan = typeof ambilAturanUkuranIkan === 'function' && idUkuran && idUkuran !== 'acak'
    ? ambilAturanUkuranIkan(idUkuran)
    : (typeof pilihUkuranIkanUntukStrike === 'function'
      ? pilihUkuranIkanUntukStrike(SISTEM_DANAU.waktuTerakhir + (ent.fase || 0))
      : { id: 'sedang', nama: 'Sedang', tingkatKesulitan: 'Sedang', durasiPerlawanan: 20, skalaMesh: 1.08, kekuatanTarik: 1.0, amplitudoLengkungJoran: 0.36, lajuPutarReel: 12.0 });

  // Pilih ikan di danau yang belum terpancing (diutamakan ukuran serasi jika tersedia)
  let ikanTarget = SISTEM_DANAU.daftarIkan.find(ik => ik && ik.fasePerilaku !== 'terpancing' && ik.fasePerilaku !== 'ditangkap' && ik.ukuran === aturan.id)
    || SISTEM_DANAU.daftarIkan.find(ik => ik && ik.fasePerilaku !== 'terpancing' && ik.fasePerilaku !== 'ditangkap')
    || SISTEM_DANAU.daftarIkan[0]
    || null;

  if (ikanTarget) {
    ikanTarget.ukuran = aturan.id;
    ikanTarget.skalaDasar = aturan.skalaMesh;
    ikanTarget.kekuatanTarik = aturan.kekuatanTarik;
    if (ikanTarget.mesh && ikanTarget.mesh.scale && typeof ikanTarget.mesh.scale.setScalar === 'function') {
      ikanTarget.mesh.scale.setScalar(aturan.skalaMesh);
    }
    SISTEM_DANAU.ikanFokusId = ikanTarget.id;
  }

  const durasiTarung = aturan.durasiPerlawanan || 20;
  const durasiTangkap = 4.2; // 2.2d tangkap & lepas kail + 2.0d masukkan koja
  ent.strike = {
    aktif: true,
    ukuran: aturan.id,
    aturan,
    durasiTarung,
    durasiTotal: durasiTarung + durasiTangkap,
    waktu: 0,
    progres: 0,
    tahap: 'strike_tarik',
    ikanTarget,
    sudahMasukKoja: false
  };
  return ent.strike;
}

function perbaruiSistemDanau(dt, waktu = 0) {
  if (!SISTEM_DANAU.aktif) return;
  const h = typeof dt === 'number' && Number.isFinite(dt) ? Math.min(0.1, Math.max(0.005, dt)) : 0.016;
  const t = typeof waktu === 'number' && Number.isFinite(waktu) ? waktu : (SISTEM_DANAU.waktuTerakhir + h);
  SISTEM_DANAU.waktuTerakhir = t;

  const pakaiAnimMemancingIkan = typeof DAFTAR_ANIMASI !== 'undefined' && typeof DAFTAR_ANIMASI.memancing_ikan === 'function';
  const pakaiAnimStrike = typeof DAFTAR_ANIMASI !== 'undefined' && typeof DAFTAR_ANIMASI.strike_fish === 'function';
  const namaGerakDasar = pakaiAnimMemancingIkan ? 'memancing_ikan' : 'memancing';
  const titikKailAktif = [];
  const petaUmpanIkan = new Map();
  const kojaAktifMasuk = new Set();

  // 1. Update pemancing (siklus memancing biasa atau strike + tarik reel + lepas kail + masukkan ke koja)
  for (let i = 0; i < SISTEM_DANAU.daftarPemancing.length; i++) {
    const ent = SISTEM_DANAU.daftarPemancing[i];
    if (!ent || !ent.aktor) continue;
    const tLokal = t + (ent.fase || 0);

    // Pemicu otomatis ringan berkala pada pemancing #0 & #1 saat dunia berjalan lama agar simulasi selalu hidup
    if ((!ent.strike || !ent.strike.aktif) && i < 2) {
      const cekAuto = ((tLokal % 38.0) + 38.0) % 38.0;
      if (cekAuto > 18.0 && cekAuto < 18.0 + h * 1.6 && ent.autoStrikeLalu !== Math.floor(tLokal / 38.0)) {
        ent.autoStrikeLalu = Math.floor(tLokal / 38.0);
        picuStrikePemancing(ent);
      }
    }

    if (ent.strike && ent.strike.aktif) {
      const sk = ent.strike;
      sk.waktu += h;
      const pTarung = sk.waktu / Math.max(1, sk.durasiTarung);
      if (sk.waktu <= sk.durasiTarung) {
        sk.tahap = 'strike_tarik';
        sk.progres = Math.min(0.719, pTarung * 0.72);
      } else {
        const sisaP = (sk.waktu - sk.durasiTarung) / Math.max(0.5, sk.durasiTotal - sk.durasiTarung);
        if (sisaP < 0.52) {
          sk.tahap = 'tangkap_lepas_kail';
          sk.progres = 0.72 + (sisaP / 0.52) * 0.15;
        } else {
          sk.tahap = 'masukkan_koja';
          sk.progres = Math.min(1.0, 0.87 + ((sisaP - 0.52) / 0.48) * 0.13);
          if (ent.kojaState) kojaAktifMasuk.add(ent.kojaState);
          if (!sk.sudahMasukKoja && sisaP >= 0.72) {
            sk.sudahMasukKoja = true;
            if (ent.koja && typeof masukkanIkanKeKoja === 'function') {
              masukkanIkanKeKoja(ent.koja, {
                jenis: sk.ikanTarget ? sk.ikanTarget.jenis : 'ikanNila',
                ukuran: sk.ukuran,
                beratSkala: sk.aturan ? sk.aturan.skalaMesh : 1.0
              }, SISTEM_DANAU.threeRef);
            }
            if (SISTEM_DANAU.vfxIkan && ent.kojaState) {
              SISTEM_DANAU.vfxIkan.munculkanPercikan(ent.kojaState.x, SISTEM_DANAU.mukaAir + 0.08, ent.kojaState.z, 6);
            }
          }
        }
      }

      if (ent.aktor.userData) {
        ent.aktor.userData._strikeInfo = {
          progres: sk.progres,
          tahap: sk.tahap,
          kekuatan: sk.aturan ? sk.aturan.kekuatanTarik : 1.0,
          lajuReel: sk.aturan ? sk.aturan.lajuPutarReel : 12.0
        };
      }
      if (typeof animasikan === 'function') {
        animasikan(ent.aktor, pakaiAnimStrike ? 'strike_fish' : namaGerakDasar, tLokal);
      }

      // Lengkungkan joran & tarik senar masuk ke dalam air Danau saat strike_tarik
      if (ent.joran && ent.joran.userData && ent.joran.userData.joranPancing) {
        const jp = ent.joran.userData.joranPancing;
        const ampLengkung = sk.aturan ? (sk.aturan.amplitudoLengkungJoran || 0.38) : 0.38;
        const isTarung = sk.tahap === 'strike_tarik';
        const lengkungKini = isTarung ? (ampLengkung + Math.sin(t * 9.5) * 0.08) : 0.06;
        const panjangTali = isTarung ? (1.85 - Math.min(1.0, sk.waktu / sk.durasiTarung) * 0.75) : 0.72;
        const putarEngkol = isTarung ? t * (sk.aturan ? sk.aturan.lajuPutarReel : 12.0) : 0;
        if (typeof jp.aturKelenturan === 'function') {
          jp.aturKelenturan(lengkungKini, panjangTali, putarEngkol);
        }
        if (jp.taliGrup && jp.taliGrup.rotation) {
          // Saat ikan menarik ke tengah danau, senar tertarik menjulur ke depan (+X miring ke dalam air danau)
          jp.taliGrup.rotation.x = isTarung ? (-0.42 + Math.sin(t * 7.2) * 0.06) : -0.92;
        }
      }

      if (sk.ikanTarget && ent.titikKail) {
        const progresTarung = Math.min(1, sk.waktu / Math.max(1, sk.durasiTarung));
        const infoKail = {
          x: ent.titikKail.x,
          z: ent.titikKail.z,
          xTepi: ent.titikTepi ? ent.titikTepi.x : ent.titikKail.x,
          zTepi: ent.titikTepi ? ent.titikTepi.z : ent.titikKail.z,
          pemancing: ent.nama,
          tahap: sk.tahap,
          progres: progresTarung
        };
        petaUmpanIkan.set(sk.ikanTarget, infoKail);
        titikKailAktif.push(infoKail);
      }

      if (sk.waktu >= sk.durasiTotal) {
        sk.aktif = false;
        if (ent.aktor.userData) ent.aktor.userData._strikeInfo = null;
        if (sk.ikanTarget) {
          // Kembalikan ikan bebas ke tengah Danau agar populasi tetap lestari
          sk.ikanTarget.fasePerilaku = 'renang';
          sk.ikanTarget.x = SISTEM_DANAU.pusat.x + Math.cos(t + i) * 14;
          sk.ikanTarget.z = SISTEM_DANAU.pusat.z + Math.sin(t + i) * 14;
          sk.ikanTarget.y = SISTEM_DANAU.mukaAir - 0.85;
        }
      }
      continue;
    }

    // Mode memancing normal (sebelum strike)
    if (ent.aktor.userData) ent.aktor.userData._strikeInfo = null;
    if (typeof animasikan === 'function') {
      animasikan(ent.aktor, namaGerakDasar, tLokal);
    }
    const stM = typeof hitungFaseMemancingIkan === 'function'
      ? hitungFaseMemancingIkan(tLokal)
      : { tahap: (ent.aktor.userData && ent.aktor.userData.tahapMemancing) || 'tunggu', progres: 0.5 };

    if (ent.joran && ent.joran.userData && ent.joran.userData.joranPancing) {
      const jp = ent.joran.userData.joranPancing;
      if (typeof jp.aturKelenturan === 'function') {
        const lengk = stM.tahap === 'tarik_ikan' ? 0.25 : 0.02;
        jp.aturKelenturan(lengk, 1.0, stM.tahap === 'tarik_ikan' ? t * 8 : 0);
      }
      if (jp.taliGrup && jp.taliGrup.rotation) {
        const angkatTambahan = stM.tahap === 'tarik_ikan'
          ? Math.sin(stM.progres * Math.PI * 0.85) * 0.42
          : (stM.tahap === 'dapat_ikan' ? 0.28 : 0);
        jp.taliGrup.rotation.x = -0.96 + angkatTambahan + Math.sin(tLokal * 2.8) * 0.03;
      }
      if (jp.pelampung && jp.pelampung.position) {
        jp.pelampung.position.y = -jp.panjangSenar * 0.88 + (stM.tahap === 'disambar' ? Math.sin(t * 24) * 0.08 : Math.sin(tLokal * 2.2) * 0.02);
      }
    }

    if (ent.titikKail) {
      titikKailAktif.push({
        x: ent.titikKail.x,
        z: ent.titikKail.z,
        xTepi: ent.titikTepi ? ent.titikTepi.x : ent.titikKail.x,
        zTepi: ent.titikTepi ? ent.titikTepi.z : ent.titikKail.z,
        pemancing: ent.nama,
        tahap: stM.tahap,
        progres: stM.progres
      });
    }
  }

  // 2. Update fisika renang & animasi seluruh ikan di Danau (phisics_ikan.js + animasi_ikan.js)
  for (let i = 0; i < SISTEM_DANAU.daftarIkan.length; i++) {
    const ik = SISTEM_DANAU.daftarIkan[i];
    if (!ik) continue;
    let umpanTerkait = petaUmpanIkan.get(ik) || null;
    if (!umpanTerkait && titikKailAktif.length > 0) {
      const kl = titikKailAktif[i % titikKailAktif.length];
      if (kl && kl.tahap === 'tunggu' && Math.hypot(kl.x - ik.x, kl.z - ik.z) < 9.5) {
        umpanTerkait = kl;
      }
    }

    if (typeof perbaruiFisikaSatuIkan === 'function') {
      perbaruiFisikaSatuIkan(ik, h, {
        waktu: t,
        pusat: SISTEM_DANAU.pusat,
        mukaAir: SISTEM_DANAU.mukaAir,
        umpan: umpanTerkait
      });
    }
    if (typeof animasikanIkan === 'function' && ik.mesh) {
      const modeIkan = (ik.fasePerilaku === 'terpancing' || ik.fasePerilaku === 'ditangkap') ? 'terpancing' : 'berenang';
      animasikanIkan(ik.mesh, modeIkan, t, { kecepatan: Math.max(0.8, ik.kecepatanKini || ik.kecepatanDasar || 1.2), fase: ik.fase });
    }
  }

  // 3. Update fisika Koja (tercelup air, goyang aktif & percikan air ketika sudah berisi ikan)
  for (let i = 0; i < SISTEM_DANAU.daftarKoja.length; i++) {
    const kj = SISTEM_DANAU.daftarKoja[i];
    if (typeof perbaruiFisikaKoja === 'function') {
      perbaruiFisikaKoja(kj, h, {
        waktu: t,
        sedangMasukKoja: kojaAktifMasuk.has(kj),
        vfxIkan: SISTEM_DANAU.vfxIkan
      });
    }
  }

  // 4. Update gelembung air tepi danau independen (gelembung_air.js)
  for (let i = 0; i < SISTEM_DANAU.daftarGelembung.length; i++) {
    const gb = SISTEM_DANAU.daftarGelembung[i];
    if (gb && gb.userData && gb.userData.gelembungAir && typeof gb.userData.gelembungAir.perbarui === 'function') {
      gb.userData.gelembungAir.perbarui(h, t + i * 0.7);
    }
  }

  // 5. Update VFX riak permukaan & percikan air ikan berenang (vfx_ikan_berenang.js)
  if (SISTEM_DANAU.vfxIkan && typeof SISTEM_DANAU.vfxIkan.perbarui === 'function') {
    SISTEM_DANAU.vfxIkan.perbarui(h, SISTEM_DANAU.daftarIkan, titikKailAktif);
  }
}
