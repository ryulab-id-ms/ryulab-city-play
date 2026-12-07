// ============================================================================
// SISTEM REGISTRASI & PEMBUAT 3D IKAN DANAU (properti/ikan/ikan.js)
// Menyimpan katalog 7 jenis ikan air tawar Danau (ikan_nila, ikan_bawal,
// ikan_patin, ikan_lele, ikan_nilem, ikan_mas_orange, ikan_mas_biasa) beserta
// rig sendi berenang (badanBelakang, ekor, siripKiri, siripKanan) agar dapat
// dianimasikan halus oleh animasi/animasi_ikan.js & sistem/phisics_ikan.js.
// ============================================================================

const DAFTAR_IKAN = {};

function buatModelIkanDasar(THREE, g, konfig, alat) {
  const { kotak, tabung, bola, kerucut } = alat;
  const panjang = konfig.panjang || 0.42;
  const tinggi = konfig.tinggi || 0.16;
  const lebar = konfig.lebar || 0.085;
  const warnaUtama = konfig.warnaUtama || 0x94a3b8;
  const warnaPerut = konfig.warnaPerut || 0xe2e8f0;
  const warnaSirip = konfig.warnaSirip || 0x64748b;
  const warnaGaris = konfig.warnaGaris || null;
  const kumis = !!konfig.kumis;
  const bentukPipih = !!konfig.pipih;

  // 1. Kepala & badan depan (+Z menghadap arah renang)
  const badanDepan = new THREE.Group();
  g.add(badanDepan);

  const tubuh = bola(badanDepan, 0.5, 12, 10, warnaUtama, 0, 0, 0.04 * panjang);
  tubuh.scale.set(lebar, tinggi, panjang * 0.62);

  // Perut lebih terang / berwarna khas spesies
  const perut = bola(badanDepan, 0.46, 10, 8, warnaPerut, 0, -tinggi * 0.14, 0.03 * panjang);
  perut.scale.set(lebar * 0.88, tinggi * 0.64, panjang * 0.52);

  // Corak garis vertikal (mis. ikan nila) atau bintik ekor (ikan nilem)
  if (warnaGaris) {
    for (let i = -2; i <= 2; i++) {
      kotak(badanDepan, lebar * 0.96, tinggi * 0.62, panjang * 0.045, warnaGaris, 0, tinggi * 0.06, i * panjang * 0.095);
    }
  }

  // Mata kiri & kanan + pupil hitam
  for (const s of [-1, 1]) {
    bola(badanDepan, Math.max(0.014, tinggi * 0.13), 8, 6, 0xf8fafc, s * lebar * 0.36, tinggi * 0.14, panjang * 0.22);
    bola(badanDepan, Math.max(0.008, tinggi * 0.075), 6, 5, 0x0f172a, s * lebar * 0.43, tinggi * 0.14, panjang * 0.245);
  }

  // Sirip punggung (dorsal)
  const dorsal = kotak(badanDepan, Math.max(0.012, lebar * 0.14), tinggi * (bentukPipih ? 0.52 : 0.44), panjang * 0.42, warnaSirip, 0, tinggi * 0.54, -panjang * 0.02);
  dorsal.rotation.x = -0.18;

  // Kumis panjang khas ikan lele / patin / mas
  if (kumis) {
    const pKumis = konfig.panjangKumis || 0.16;
    for (const s of [-1, 1]) {
      const k1 = tabung(badanDepan, 0.004, 0.007, pKumis, 5, warnaSirip, s * lebar * 0.42, -tinggi * 0.05, panjang * 0.34);
      k1.rotation.z = s * 1.15;
      k1.rotation.x = 0.35;
      const k2 = tabung(badanDepan, 0.003, 0.005, pKumis * 0.72, 5, warnaSirip, s * lebar * 0.34, -tinggi * 0.16, panjang * 0.32);
      k2.rotation.z = s * 1.35;
      k2.rotation.x = 0.20;
    }
  }

  // Sirip dada kiri & kanan berengsel (digerakkan oleh animasi_ikan.js)
  const siripKiri = new THREE.Group();
  siripKiri.position.set(lebar * 0.42, -tinggi * 0.10, panjang * 0.10);
  const meshSKi = kotak(siripKiri, lebar * 0.58, 0.014, panjang * 0.22, warnaSirip, lebar * 0.24, 0, -panjang * 0.04);
  meshSKi.rotation.y = -0.35;
  badanDepan.add(siripKiri);

  const siripKanan = new THREE.Group();
  siripKanan.position.set(-lebar * 0.42, -tinggi * 0.10, panjang * 0.10);
  const meshSKa = kotak(siripKanan, lebar * 0.58, 0.014, panjang * 0.22, warnaSirip, -lebar * 0.24, 0, -panjang * 0.04);
  meshSKa.rotation.y = 0.35;
  badanDepan.add(siripKanan);

  // 2. Segmen badan belakang (artikulasi pinggang renang)
  const badanBelakang = new THREE.Group();
  badanBelakang.position.set(0, 0, -panjang * 0.20);
  g.add(badanBelakang);
  const pangkal = kerucut(badanBelakang, tinggi * 0.42, panjang * 0.34, 8, warnaUtama, 0, 0, -panjang * 0.14);
  pangkal.rotation.x = -Math.PI / 2;
  pangkal.scale.set(lebar / Math.max(tinggi, 0.05), 1, 1);

  if (konfig.bintikEkor) {
    bola(badanBelakang, tinggi * 0.14, 7, 6, konfig.bintikEkor, 0, 0, -panjang * 0.22);
  }

  // 3. Sirip ekor (caudal) berengsel terpisah untuk kibasan cepat
  const ekor = new THREE.Group();
  ekor.position.set(0, 0, -panjang * 0.28);
  badanBelakang.add(ekor);
  const ekorAtas = kotak(ekor, Math.max(0.012, lebar * 0.12), tinggi * 0.48, panjang * 0.26, warnaSirip, 0, tinggi * 0.18, -panjang * 0.10);
  ekorAtas.rotation.x = 0.42;
  const ekorBawah = kotak(ekor, Math.max(0.012, lebar * 0.12), tinggi * 0.48, panjang * 0.26, warnaSirip, 0, -tinggi * 0.18, -panjang * 0.10);
  ekorBawah.rotation.x = -0.42;

  g.userData.ikan = {
    id: konfig.id,
    nama: konfig.nama,
    panjang,
    tinggi,
    lebar,
    sendi: { badanDepan, badanBelakang, ekor, siripKiri, siripKanan }
  };
}

function tambahIkan(konfig) {
  if (!konfig || !konfig.id) return;
  DAFTAR_IKAN[konfig.id] = konfig;
  if (typeof tambahProperti === 'function') {
    tambahProperti(konfig.id, (g, opsi, alat) => {
      const sk = (opsi && opsi.skala) || 1.0;
      const cfg = {
        ...konfig,
        panjang: (konfig.panjang || 0.42) * sk,
        tinggi: (konfig.tinggi || 0.16) * sk,
        lebar: (konfig.lebar || 0.085) * sk
      };
      buatModelIkanDasar(alat.THREE, g, cfg, alat);
    }, { tipe: 'ikan' });
  }
}

function buatIkan(idIkan, THREE, induk, opsi = {}) {
  const kunci = DAFTAR_IKAN[idIkan] ? idIkan : Object.keys(DAFTAR_IKAN)[0];
  if (!kunci || typeof buatProperti !== 'function') return null;
  return buatProperti(kunci, THREE, induk, { tanpaLOD: true, ...opsi });
}

function ambilDaftarJenisIkan() {
  return Object.keys(DAFTAR_IKAN);
}

