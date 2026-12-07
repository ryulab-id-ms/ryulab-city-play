// ============================================================================
// SISTEM PROPERTI 3D TERPISAH (folder properti/)
// Tiap objek properti (meja, komputer, botol, snack, dll.) didaftarkan dari
// file masing-masing di properti/ agar mudah dicari, dipakai ulang, dan dirawat.
// ============================================================================

const DAFTAR_PROPERTI = {};

const DAFTAR_TIPE_PROPERTI = [
  { id: 'buah', label: 'Buah-buahan' },
  { id: 'pasar', label: 'Barang Pasar' },
  { id: 'snack', label: 'Snack & Minuman' },
  { id: 'elektronik', label: 'Alat Elektronik' },
  { id: 'rumah_tangga', label: 'Alat Rumah Tangga' },
  { id: 'kendaraan', label: 'Kendaraan' },
  { id: 'fasilitas', label: 'Fasilitas & Parkir' },
  { id: 'peralatan', label: 'Peralatan Profesi' },
  { id: 'alam', label: 'Tanaman & Alam Jalan' },
  { id: 'ikan', label: 'Ikan Air Tawar Danau' },
  { id: 'perkemahan', label: 'Perkemahan' }
];

const TIPE_PROPERTI = {
  apel: 'buah',
  jeruk: 'buah',
  pisang: 'buah',
  melon: 'buah',
  semangka: 'buah',
  anggur: 'buah',
  buah: 'buah',

  ikanSegar: 'pasar',
  ayamPotong: 'pasar',
  sayuranSegar: 'pasar',
  tahuTempe: 'pasar',
  kelapaSegar: 'pasar',
  berasKarung: 'pasar',
  telurTray: 'pasar',
  timbanganPasar: 'pasar',

  snack: 'snack',
  wafer: 'snack',
  snackTabung: 'snack',
  cokelat: 'snack',
  roti: 'snack',
  botol: 'snack',
  kotakSusu: 'snack',
  kaleng: 'snack',

  komputer: 'elektronik',
  smartphone: 'elektronik',
  showcasePendingin: 'elektronik',
  tiangLampu: 'elektronik',
  palangParkir: 'elektronik',
  colokanListrik: 'elektronik',
  lampuRuangan: 'elektronik',
  lampuLaluLintas: 'elektronik',
  alatCukur: 'elektronik',
  barberPole: 'elektronik',
  monitorMedis: 'elektronik',
  lampuStadion: 'elektronik',
  xrayBagasi: 'elektronik',

  keranjang: 'rumah_tangga',
  troli: 'rumah_tangga',
  mejaKasir: 'rumah_tangga',
  mejaPolisi: 'rumah_tangga',
  rakGondola: 'rumah_tangga',
  showcaseBuah: 'rumah_tangga',
  potTanaman: 'rumah_tangga',
  penandaHarga: 'rumah_tangga',
  kursiCukur: 'rumah_tangga',
  kursiTunggu: 'rumah_tangga',
  majalah: 'rumah_tangga',
  sapuBarbershop: 'rumah_tangga',
  ranjangPasien: 'rumah_tangga',
  mejaResepsionis: 'rumah_tangga',
  kursiStandby: 'rumah_tangga',
  cangkirKopi: 'rumah_tangga',
  kemoceng: 'rumah_tangga',
  rakSepatuMasjid: 'rumah_tangga',

  mobilParkir: 'kendaraan',
  mobilAmbulan: 'kendaraan',
  mobilPolisi: 'kendaraan',
  mobilPolisiLaluLintas: 'kendaraan',
  mobilPemadam: 'kendaraan',
  perahuSar: 'kendaraan',
  motorParkir: 'kendaraan',
  motorHansip: 'kendaraan',
  skuterMatic: 'kendaraan',
  pesawatTerbang: 'kendaraan',

  rambuParkir: 'fasilitas',
  halamanParkir: 'fasilitas',
  parkiranBarbershop: 'fasilitas',
  plangJalan: 'fasilitas',
  posterRambut: 'fasilitas',
  hiasanDinding: 'fasilitas',
  tumpukanRambut: 'fasilitas',
  bankRambut: 'fasilitas',
  tanduMedis: 'fasilitas',
  blankar: 'fasilitas',
  borgol: 'fasilitas',
  selPenjara: 'fasilitas',
  lemariMedis: 'fasilitas',
  alatPeriksa: 'fasilitas',
  zebraCross: 'fasilitas',
  pembatasJalan: 'fasilitas',
  trotoarJalan: 'fasilitas',
  jembatanPenyeberangan: 'fasilitas',
  hidranAir: 'fasilitas',
  batuNisan: 'fasilitas',
  menaraPantauSar: 'fasilitas',
  saungSawah: 'fasilitas',
  gubukPanen: 'fasilitas',
  bedugMasjid: 'fasilitas',
  mimbarMasjid: 'fasilitas',
  tempatWudhu: 'fasilitas',
  sajadah: 'fasilitas',
  kandangTernak: 'fasilitas',
  menaraPenjagaPantai: 'fasilitas',
  payungPantai: 'fasilitas',
  papanSelancar: 'fasilitas',
  joranPancing: 'fasilitas',
  tikarPayungMancing: 'fasilitas',
  koja: 'fasilitas',
  mesinKonveyor: 'fasilitas',
  rakPalet: 'fasilitas',
  siloIndustri: 'fasilitas',
  rakSelangDamkar: 'fasilitas',
  tabungApar: 'fasilitas',
  lokerPetugas: 'fasilitas',
  mejaKomando: 'fasilitas',
  rakPeralatanSar: 'fasilitas',
  kompresorAngin: 'fasilitas',
  tribunPenonton: 'fasilitas',
  papanSkor: 'fasilitas',
  gawangBola: 'fasilitas',
  gazeboTaman: 'fasilitas',
  bangkuTaman: 'fasilitas',
  tempatSampah: 'fasilitas',
  ayunanTaman: 'fasilitas',
  perosotanTaman: 'fasilitas',
  jungkatJungkit: 'fasilitas',
  komidiPutar: 'fasilitas',
  mejaCheckin: 'fasilitas',
  papanAntrianServis: 'fasilitas',
  kerucutParkir: 'fasilitas',
  puingKebakaran: 'fasilitas',
  perancahBangunan: 'fasilitas',
  rambuPakuBahaya: 'fasilitas',

  kunciPas: 'peralatan',
  paluTambal: 'peralatan',
  nozzleBbm: 'peralatan',
  teropong: 'peralatan',
  radioHt: 'peralatan',
  clipboardMedis: 'peralatan',
  bukuSpidol: 'peralatan',
  scannerKasir: 'peralatan',
  keranjangTeh: 'peralatan',
  tongkatPendaki: 'peralatan',
  cangkul: 'peralatan',
  kardusLogistik: 'peralatan',
  nampanKopi: 'peralatan',
  tasBelanja: 'peralatan',
  sapuLidi: 'peralatan',
  stikParkir: 'peralatan',
  ranjauPaku: 'peralatan',
  banDalamBocor: 'peralatan',
  alatPressTambal: 'peralatan',
  selangDamkar: 'peralatan',
  selangHisapAir: 'peralatan',
  paluTukang: 'peralatan',
  kuasCatRoll: 'peralatan',
  dongkrakMobil: 'peralatan',
  corongOli: 'peralatan',
  benderaKuningTangan: 'peralatan',
  payungHitam: 'peralatan',
  emberGayungJenazah: 'peralatan',
  sekopKubur: 'peralatan',
  pahatNisan: 'peralatan',
  keranjangBungaTabur: 'peralatan',
  kacamataHitamDuka: 'peralatan',
  mobilJenazah: 'kendaraan',
  mejaJenazah: 'fasilitas',
  lemariPendinginJenazah: 'fasilitas',
  benderaKuning: 'fasilitas',
  tendaDuka: 'fasilitas',
  kursiPelayat: 'fasilitas',
  karanganBungaDuka: 'fasilitas',
  mejaMandikanJenazah: 'fasilitas',
  jenazahKafan: 'fasilitas',
  kerandaJenazah: 'fasilitas',
  kainKerandaHijau: 'fasilitas',
  rangkaianBungaKeranda: 'fasilitas',
  lubangKuburan: 'fasilitas',
  papanLiangLahat: 'fasilitas',
  nisanUkiran: 'fasilitas',
  taburanBungaMakam: 'fasilitas',

  tanamanJalan: 'alam',
  pohonJalan: 'alam',
  bungaLiar: 'alam',
  pohonKamboja: 'alam',
  padiSawah: 'alam',
  bedenganSayur: 'alam',
  tanamanJagung: 'alam',
  sapiTernak: 'alam',
  kambingTernak: 'alam',
  pohonKelapa: 'alam',
  gelembungAir: 'alam',
  daunEcengGondok: 'alam',
  daunTeratai: 'alam',
  rumputPinggirDanau: 'alam',

  api: 'perkemahan',
  apiUnggun: 'perkemahan',
  batuUnggun: 'perkemahan',
  batangDuduk: 'perkemahan',
  tenda: 'perkemahan'
};

function ambilTipeProperti(nama) {
  return TIPE_PROPERTI[nama] || 'fasilitas';
}

function kelompokkanProperti(daftarNama) {
  const sumber = Array.isArray(daftarNama) ? daftarNama : Object.keys(DAFTAR_PROPERTI);
  const hasil = [];
  for (let i = 0; i < DAFTAR_TIPE_PROPERTI.length; i++) {
    const t = DAFTAR_TIPE_PROPERTI[i];
    const item = sumber.filter(n => ambilTipeProperti(n) === t.id);
    if (item.length) hasil.push({ id: t.id, label: t.label, item });
  }
  return hasil;
}

function tambahProperti(nama, pembuat, opsi) {
  DAFTAR_PROPERTI[nama] = pembuat;
  if (opsi && opsi.tipe) TIPE_PROPERTI[nama] = opsi.tipe;
}

function buatAlatProperti(THREE) {
  const bahanMap = new Map();
  const geoMap = new Map();

  const bahan = (warna, opsi = {}) => {
    const trans = opsi.opacity !== undefined && opsi.opacity < 1;
    const dw = opsi.depthWrite !== undefined ? opsi.depthWrite : !trans;
    const k = `${warna}:${opsi.opacity ?? 1}:${opsi.emissive ?? 0}:${opsi.side ?? 0}:${dw ? 1 : 0}`;
    if (!bahanMap.has(k)) {
      bahanMap.set(k, new THREE.MeshLambertMaterial({
        color: warna,
        transparent: trans,
        opacity: opsi.opacity ?? 1,
        depthWrite: dw,
        emissive: opsi.emissive ?? 0,
        side: opsi.side ?? THREE.FrontSide
      }));
    }
    return bahanMap.get(k);
  };

  const geo = (kunci, buat) => {
    if (!geoMap.has(kunci)) geoMap.set(kunci, buat());
    return geoMap.get(kunci);
  };

  const geoKotak = geo('kotak', () => new THREE.BoxGeometry(1, 1, 1));

  function benda(induk, geometri, warna, x = 0, y = 0, z = 0, opsiMat) {
    const m = typeof warna === 'object' ? warna : bahan(warna, opsiMat);
    const o = new THREE.Mesh(geometri, m);
    o.position.set(x, y, z);
    induk.add(o);
    return o;
  }

  function kotak(induk, w, h, d, warna, x = 0, y = 0, z = 0, opsiMat) {
    const o = benda(induk, geoKotak, warna, x, y, z, opsiMat);
    o.scale.set(w, h, d);
    return o;
  }

  function tabung(induk, rAtas, rBawah, tinggi, segmen, warna, x = 0, y = 0, z = 0, opsiMat) {
    const g = geo(`tab:${rAtas}:${rBawah}:${tinggi}:${segmen}`,
      () => new THREE.CylinderGeometry(rAtas, rBawah, tinggi, segmen));
    return benda(induk, g, warna, x, y, z, opsiMat);
  }

  function bola(induk, r, segW, segH, warna, x = 0, y = 0, z = 0, opsiMat) {
    const g = geo(`bola:${r}:${segW}:${segH}`, () => new THREE.SphereGeometry(r, segW, segH));
    return benda(induk, g, warna, x, y, z, opsiMat);
  }

  function kerucut(induk, r, tinggi, segmen, warna, x = 0, y = 0, z = 0, opsiMat) {
    const g = geo(`ker:${r}:${tinggi}:${segmen}`, () => new THREE.ConeGeometry(r, tinggi, segmen));
    return benda(induk, g, warna, x, y, z, opsiMat);
  }

  function cincin(induk, r, pipa, segR, segT, warna, x = 0, y = 0, z = 0, arc = Math.PI * 2) {
    const g = geo(`tor:${r}:${pipa}:${segR}:${segT}:${arc}`,
      () => new THREE.TorusGeometry(r, pipa, segR, segT, arc));
    return benda(induk, g, warna, x, y, z);
  }

  // Daun organik: dikelola oleh file khusus daun.js (buatDaun / ATURAN_DAUN)
  function daun(induk, opsi = {}) {
    if (typeof buatDaun === 'function') {
      return buatDaun(THREE, induk, opsi, { geo, bahanMap, bahan });
    }
    const panjang = opsi.panjang || 0.065;
    const lebar = opsi.lebar || 0.036;
    const helaian = kotak(induk, panjang, 0.005, lebar, opsi.warna || 0x3b8f42, opsi.x || 0, opsi.y || 0, opsi.z || 0);
    helaian.rotation.set(opsi.rx || 0, opsi.ry || 0, opsi.rz || 0);
    return helaian;
  }

  function kanvas(induk, w, h, warnaLatar, gambarFn, x = 0, y = 0, z = 0, ukuranKanvas = [256, 192]) {
    if (typeof document === 'undefined') return kotak(induk, w, h, 0.01, 0x223344, x, y, z);
    const c = document.createElement('canvas');
    c.width = ukuranKanvas[0];
    c.height = ukuranKanvas[1];
    const g = c.getContext('2d');
    g.fillStyle = warnaLatar;
    g.fillRect(0, 0, c.width, c.height);
    if (typeof gambarFn === 'function') gambarFn(g, c.width, c.height);
    const tex = new THREE.CanvasTexture(c);
    const mat = new THREE.MeshBasicMaterial({ map: tex });
    return benda(induk, geo(`plane:${w}:${h}`, () => new THREE.PlaneGeometry(w, h)), mat, x, y, z);
  }

  return { THREE, bahan, benda, kotak, tabung, bola, kerucut, cincin, daun, kanvas };
}

const _alatCache = new WeakMap();
function ambilAlatProperti(THREE) {
  if (!_alatCache.has(THREE)) _alatCache.set(THREE, buatAlatProperti(THREE));
  return _alatCache.get(THREE);
}

function buatProperti(nama, THREE, induk, opsi = {}) {
  const fn = DAFTAR_PROPERTI[nama];
  if (!fn) throw new Error('Properti tidak ditemukan: ' + nama);
  const g = new THREE.Group();
  const alat = ambilAlatProperti(THREE);
  fn(g, opsi, alat);
  if (!opsi.tanpaLOD && typeof jarakLODUntukProperti === 'function') {
    const jLod = jarakLODUntukProperti(nama);
    if (jLod) g.userData.jarakLOD = jLod;
  }
  if (opsi.x !== undefined || opsi.y !== undefined || opsi.z !== undefined) {
    g.position.set(opsi.x || 0, opsi.y || 0, opsi.z || 0);
  }
  if (opsi.putarY !== undefined) g.rotation.y = opsi.putarY;
  if (opsi.skala !== undefined) g.scale.setScalar(opsi.skala);
  if (induk) induk.add(g);
  return g;
}

