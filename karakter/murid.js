// Pengelola & daftar 20 karakter Murid Sekolah (file masing-masing berada di folder karakter/murid/)
const DAFTAR_MURID_SEKOLAH = [];

function tambahMuridSekolah(opsi = {}) {
  const indeks = DAFTAR_MURID_SEKOLAH.length;
  const jenjangSMP = opsi.jenjang === 'SMP' || (opsi.jenjang === undefined && indeks >= 10);
  const bawahan = opsi.warna && opsi.warna.celana
    ? opsi.warna.celana
    : (jenjangSMP ? 0x1e3a8a : 0xb91c1c);
  const dasi = opsi.warna && opsi.warna.garis
    ? opsi.warna.garis
    : (jenjangSMP ? 0x1d4ed8 : 0xdc2626);
  const warnaTas = [0x2563eb, 0xd97706, 0x059669, 0xdb2777, 0x7c3aed][indeks % 5];

  const data = {
    nama: `${opsi.namaPanggilan || `Murid ${indeks + 1}`} (Murid)`,
    namaPanggilan: opsi.namaPanggilan || `Murid ${indeks + 1}`,
    berkas: opsi.berkas || `karakter/murid/murid_${String(opsi.namaPanggilan || (indeks + 1)).toLowerCase()}.js`,
    kategori: 'sekolah',
    lokasi: 'Sekolah',
    kelas: opsi.kelas || (indeks < 10 ? 'Kelas A' : (indeks < 17 ? 'Kelas B' : 'Kelas C')),
    jenjang: jenjangSMP ? 'SMP' : 'SD',
    jenisKelamin: opsi.jenisKelamin || (indeks % 2 === 0 ? 'laki_laki' : 'perempuan'),
    mulut: opsi.mulut || 'senyum',
    rambut: opsi.rambut || (opsi.jenisKelamin === 'perempuan' ? 'panjang' : 'pendek'),
    ransel: opsi.ransel !== false,
    lambai: false,
    tinggi: opsi.tinggi || (jenjangSMP ? 0.78 : 0.70),
    kepalaBesar: 1.12,
    aksesori: opsi.aksesori || [],
    warna: {
      kulit: 0xe2af84,
      rambut: 0x261a14,
      jaket: 0xf8fafc,
      garis: dasi,
      celana: bawahan,
      ransel: warnaTas,
      sepatu: 0x18181b,
      ...(opsi.warna || {})
    }
  };
  DAFTAR_MURID_SEKOLAH.push(data);
  if (typeof tambahTokoh === 'function') tambahTokoh(data);
  return data;
}

