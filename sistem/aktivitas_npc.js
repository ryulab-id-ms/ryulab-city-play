// ============================================================================
// SISTEM AKTIVITAS TUGAS, PROP TANGAN MODULAR, & EKSPRESI WAJAH NPC
// (sistem/aktivitas_npc.js)
// - Memetakan seluruh karakter profesi & standby ke animasi tugas kontekstual
//   yang sadar waktuHari & cuaca.
// - Memasang alat tangan modular dari properti/peralatan/*.js secara otomatis.
// - Memetakan ekspresi wajah face_rig per-role & per-animasi.
// ============================================================================

const PETA_GERAK_TUGAS_TOKOH = {
  'Guru': 'mengajar',
  'Kepala Sekolah': 'kerja_kantor',
  'Kasir': 'kasir_pos',
  'Pedagang Ikan': 'melayani_dagang',
  'Pedagang Ayam Potong': 'melayani_dagang',
  'Pedagang Sayur & Buah': 'melayani_dagang',
  'Pedagang Tahu & Tempe': 'melayani_dagang',
  'Pedagang Kelapa': 'melayani_dagang',
  'Pedagang Beras & Telur': 'melayani_dagang',
  'Tukang Tambal Ban': 'tambal_ban',
  'Montir Motor': 'servis_motor',
  'Montir Mobil': 'servis_mobil',
  'Pegawai Pom Bensin': 'isi_bensin',
  'Ibu Warung': 'racik_kopi',
  'Petani': 'bertani',
  'Pemadam': 'siaga_damkar',
  'Tim SAR': 'pantau_sar',
  'Pemetik teh': 'metik_teh',
  'Pendaki': 'mendaki',
  'Security': 'jaga_security',
  'Receptionist': 'terima_tamu',
  'Boss Raden': 'bos_eksekutif',
  'Bodyguard': 'kawal_bodyguard',
  // Standby RS, Barbershop, & Karakter Baru
  'Dokter': 'cek_rekam_medis',
  'Perawat': 'cek_rekam_medis',
  'Resepsionis': 'cek_rekam_medis',
  'Tim Medis': 'siaga_medis',
  'Tukang Cukur': 'siaga_barber',
  'Pekerja Pabrik': 'kerja_logistik',
  'Penjaga Makam': 'menyapu_makam',
  'Pilot': 'bos_eksekutif',
  'Petugas Bandara': 'terima_tamu',
  'Tukang Parkir': 'atur_parkir',
  'Tukang Bangunan': 'renovasi_bangunan',
  'Resepsionis Bengkel': 'layani_antrian_bengkel',
  'Supir Damkar': 'siaga_damkar',
  'Pengurus Jenazah': 'diam',
  'Pak RT': 'terima_tamu',
  'Tukang Gali Kubur': 'gali_kubur',
  'Tukang Ukir Nisan': 'ukir_nisan',
  'Supir Mobil Jenazah': 'diam'
};

// Pemetaan otomatis alat tangan/punggung modular (properti/peralatan/*.js)
const PETA_ALAT_TANGAN_TOKOH = {
  'Montir Motor': { prop: 'kunciPas', target: 'kanan', pos: [0, -0.34, 0.06], rot: [Math.PI * 0.45, 0, 0], skala: 0.95 },
  'Montir Mobil': { prop: 'kunciPas', target: 'kanan', pos: [0, -0.34, 0.06], rot: [Math.PI * 0.45, 0, 0], skala: 1.0 },
  'Tukang Tambal Ban': { prop: 'paluTambal', target: 'kanan', pos: [0, -0.34, 0.06], rot: [Math.PI * 0.48, 0, 0], skala: 0.95 },
  'Pegawai Pom Bensin': { prop: 'nozzleBbm', target: 'kanan', pos: [0, -0.35, 0.08], rot: [0.35, 0, 0], skala: 1.0 },
  'Tim SAR': { prop: 'teropong', target: 'kanan', pos: [-0.04, -0.34, 0.08], rot: [-0.35, 0, 0], skala: 1.05 },
  'Pemadam': { prop: 'radioHt', target: 'kanan', pos: [0, -0.34, 0.06], rot: [0.25, 0, 0], skala: 1.0 },
  'Security': { prop: 'radioHt', target: 'kiri', pos: [0, -0.34, 0.06], rot: [0.25, 0, 0], skala: 0.95 },
  'Petugas Bandara': { prop: 'radioHt', target: 'kanan', pos: [0, -0.34, 0.06], rot: [0.25, 0, 0], skala: 0.95 },
  'Dokter': { prop: 'clipboardMedis', target: 'kiri', pos: [0.02, -0.34, 0.08], rot: [-0.45, 0.15, 0], skala: 0.92 },
  'Perawat': { prop: 'clipboardMedis', target: 'kiri', pos: [0.02, -0.34, 0.08], rot: [-0.45, 0.15, 0], skala: 0.90 },
  'Resepsionis': { prop: 'clipboardMedis', target: 'kiri', pos: [0.02, -0.34, 0.08], rot: [-0.45, 0.15, 0], skala: 0.90 },
  'Kepala Sekolah': { prop: 'clipboardMedis', target: 'kiri', pos: [0.02, -0.34, 0.08], rot: [-0.45, 0.15, 0], skala: 0.92 },
  'Guru': { prop: 'bukuSpidol', target: 'kiri', pos: [0.02, -0.34, 0.08], rot: [-0.42, 0.18, 0], skala: 0.95 },
  'Kasir': { prop: 'scannerKasir', target: 'kanan', pos: [0, -0.34, 0.07], rot: [0.35, 0, 0], skala: 1.0 },
  'Pemetik teh': { prop: 'keranjangTeh', target: 'punggung', pos: [0, 0.16, -0.34], rot: [0.10, 0, 0], skala: 1.0 },
  'Pendaki': { prop: 'tongkatPendaki', target: 'kanan', pos: [0, -0.34, 0.06], rot: [Math.PI * 0.88, 0, 0], skala: 0.92 },
  'Petani': { prop: 'cangkul', target: 'kanan', pos: [0, -0.34, 0.04], rot: [Math.PI * 0.72, 0, 0], skala: 1.0 },
  'Pekerja Pabrik': { prop: 'kardusLogistik', target: 'kanan', pos: [-0.14, -0.36, 0.14], rot: [0.2, 0, 0], skala: 0.78 },
  'Ibu Warung': { prop: 'nampanKopi', target: 'kiri', pos: [0.08, -0.34, 0.14], rot: [0.12, 0, 0], skala: 0.92 },
  'Penjaga Makam': { prop: 'sapuLidi', target: 'kanan', pos: [0, -0.32, 0.06], rot: [Math.PI * 0.85, 0, 0], skala: 0.96 },
  'Tukang Parkir': { prop: 'stikParkir', target: 'kanan', pos: [0, -0.34, 0.08], rot: [0.22, 0, 0], skala: 1.02 },
  'Tukang Bangunan': { prop: 'paluTukang', target: 'kanan', pos: [0, -0.34, 0.06], rot: [Math.PI * 0.45, 0, 0], skala: 1.0 },
  'Resepsionis Bengkel': { prop: 'clipboardMedis', target: 'kiri', pos: [0.02, -0.34, 0.08], rot: [-0.45, 0.15, 0], skala: 0.92 },
  'Supir Damkar': { prop: 'radioHt', target: 'kanan', pos: [0, -0.34, 0.06], rot: [0.25, 0, 0], skala: 0.98 },
  'Tukang Gali Kubur': { prop: 'sekopKubur', target: 'kanan', pos: [0, -0.34, 0.06], rot: [Math.PI * 0.72, 0, 0], skala: 1.0 },
  'Tukang Ukir Nisan': { prop: 'pahatNisan', target: 'kanan', pos: [0, -0.34, 0.06], rot: [Math.PI * 0.45, 0, 0], skala: 0.95 },
  'Pak RT': { prop: 'clipboardMedis', target: 'kiri', pos: [0.02, -0.34, 0.08], rot: [-0.45, 0.15, 0], skala: 0.90 }
};

function pasangAlatTanganAktor(aktor, THREE) {
  if (!aktor || !aktor.userData || !THREE || typeof buatProperti !== 'function') return null;
  if (aktor.userData.alatTangan || aktor.userData.alatKemoceng || aktor.userData.joranPancing) return aktor.userData.alatTangan || null;
  if (typeof DAFTAR_PROPERTI === 'undefined') return null;
  const nama = aktor.userData.namaTokoh || aktor.userData.nama || '';
  const spec = PETA_ALAT_TANGAN_TOKOH[nama];
  if (!spec || !DAFTAR_PROPERTI[spec.prop]) return null;
  const s = aktor.userData.sendi;
  if (!s) return null;
  let induk = null;
  if (spec.target === 'kanan') induk = s.lenganKanan && s.lenganKanan.siku;
  else if (spec.target === 'kiri') induk = s.lenganKiri && s.lenganKiri.siku;
  else if (spec.target === 'punggung') induk = s.badan;
  if (!induk) return null;
  const obj = buatProperti(spec.prop, THREE, induk, {
    x: spec.pos[0], y: spec.pos[1], z: spec.pos[2],
    skala: spec.skala || 1,
    tanpaLOD: true
  });
  if (obj && obj.rotation && Array.isArray(spec.rot)) {
    obj.rotation.set(spec.rot[0], spec.rot[1], spec.rot[2]);
  }
  aktor.userData.alatTangan = obj;
  aktor.userData.namaAlatTangan = spec.prop;
  return obj;
}

function aturTasBelanjaNPC(aktor, THREE, tampil) {
  if (!aktor || !aktor.userData || !aktor.userData.sendi) return;
  const kiri = aktor.userData.sendi.lenganKiri && aktor.userData.sendi.lenganKiri.siku;
  if (!kiri) return;
  if (!aktor.userData.alatTasBelanja && tampil && THREE && typeof buatProperti === 'function' && typeof DAFTAR_PROPERTI !== 'undefined' && DAFTAR_PROPERTI.tasBelanja) {
    const warnaList = [0x16a34a, 0x2563eb, 0xea580c, 0xdc2626, 0x9333ea];
    const hash = String(aktor.userData.nama || '').length % warnaList.length;
    const tas = buatProperti('tasBelanja', THREE, kiri, {
      x: 0.04, y: -0.46, z: 0.02,
      skala: 0.88,
      warna: warnaList[hash],
      tanpaLOD: true
    });
    aktor.userData.alatTasBelanja = tas;
  }
  if (aktor.userData.alatTasBelanja) {
    aktor.userData.alatTasBelanja.visible = !!tampil;
  }
}

function ambilGerakTugasAktor(aktor, konteks = {}) {
  if (!aktor || !aktor.userData) return 'diam';
  const nama = aktor.userData.namaTokoh || aktor.userData.nama || '';
  const waktuHari = konteks.waktuHari || 'siang';
  const cuaca = konteks.cuaca || 'cerah';

  // Reaksi kontekstual terhadap cuaca hujan & waktu hari
  if (cuaca === 'hujan') {
    if (nama === 'Pemadam' || nama === 'Tim SAR' || nama === 'Petugas Bandara') return 'lapor_radio_ht';
    if (nama === 'Ibu Warung') return 'sajikan_pesanan';
  }
  if (waktuHari === 'pagi' && aktor.userData.diHalamanSekolah) return 'hormat_upacara';
  if ((waktuHari === 'sore' || waktuHari === 'malam') && nama === 'Pendaki' && aktor.userData.dekatApiUnggun) {
    return 'hangatkan_tangan_api';
  }
  if (waktuHari === 'sore' && nama === 'Petani' && String(aktor.userData.lokasi || '').toLowerCase().includes('ternak')) {
    return 'beri_pakan_ternak';
  }

  if (aktor.userData.gerakTugas) return aktor.userData.gerakTugas;
  if (PETA_GERAK_TUGAS_TOKOH[nama]) return PETA_GERAK_TUGAS_TOKOH[nama];
  if (nama.includes('(Murid)')) return 'belajar_kelas';
  return 'diam';
}

// Pemetaan ekspresi wajah face_rig kontekstual per-role & per-animasi (hanya memakai mimik valid!)
const _STATE_WAJAH_CACHE = new Map();
function ambilStateFaceRigAktor(aktor) {
  const ud = (aktor && aktor.userData) || {};
  const nama = String(ud.namaTokoh || ud.nama || '');
  const gerak = String(ud._gerakAktif || ud.gerakTugas || '');
  let mimik = 'netral';
  let bicara = false;

  if (ud._mimikPaksa) mimik = ud._mimikPaksa;
  else if (gerak.startsWith('hantu_')) mimik = 'marah';
  else if (gerak === 'panik_kebakaran') mimik = 'panik';
  else if (gerak === 'menangis_duka') { mimik = 'menangis'; bicara = true; }
  else if (gerak === 'menenangkan_duka' || gerak === 'pegang_payung_hitam' || gerak === 'tabur_bunga' || gerak === 'gotong_keranda') mimik = 'murung';
  else if (gerak === 'istirahat_uks') mimik = 'ngantuk';
  else if (gerak === 'bermain_taman' || gerak === 'bermain_halaman') mimik = 'bahagia';
  else if (gerak === 'lindungi_hujan') mimik = 'murung';
  else if (gerak === 'terima_tamu' || gerak === 'melayani_dagang' || gerak === 'sajikan_pesanan' || gerak === 'siaga_barber' || gerak === 'kasir_pos' || gerak === 'layani_antrian_bengkel' || gerak === 'bayar_bensin') {
    mimik = 'senyum';
    bicara = gerak === 'melayani_dagang' || gerak === 'layani_antrian_bengkel' || (gerak === 'terima_tamu' && (ud._jarakPemain || 99) <= 5.5);
  } else if (gerak === 'ngobrol_santai' || gerak === 'belanja_tawar' || gerak === 'menelepon' || gerak === 'tausiah_imam' || gerak === 'mengajar') {
    mimik = gerak === 'tausiah_imam' ? 'senyum' : 'senang';
    bicara = true;
  } else if (gerak === 'lapor_radio_ht') {
    mimik = 'netral';
    bicara = true;
  } else if (nama === 'Bodyguard' || nama === 'Boss Raden' || nama === 'Security' || nama === 'Pilot') {
    mimik = nama === 'Security' && (ud._jarakPemain || 99) <= 4.8 ? 'senyum' : 'netral';
  } else if (nama === 'Ibu Warung' || nama === 'Nenek' || nama === 'Receptionist' || nama === 'Resepsionis Bengkel' || nama === 'Guru') {
    mimik = 'senyum';
  }

  const key = `${mimik}:${bicara ? 1 : 0}`;
  if (!_STATE_WAJAH_CACHE.has(key)) {
    _STATE_WAJAH_CACHE.set(key, { mimik, kedipAuto: true, berbicara: bicara });
  }
  return _STATE_WAJAH_CACHE.get(key);
}
