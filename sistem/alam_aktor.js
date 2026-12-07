// ============================================================================
// SISTEM AKTOR KAWASAN ALAM TERBUKA (sistem/alam_aktor.js)
// Mengelola karakter pekerja & penjelajah di kawasan alam terbuka Peta Besar:
// - 2 Pemetik teh (keranjangTeh punggung) di Kebun Teh (-40, 175)
// - 2 Pendaki (tongkatPendaki) di Camping Ground (235, 165) & jalur lereng
//   (menghangatkan tangan di apiUnggun saat sore/malam, berlindung saat hujan!)
// ============================================================================

const DAFTAR_AKTOR_ALAM = [];

function bersihkanAktorAlam() {
  DAFTAR_AKTOR_ALAM.length = 0;
}

function inisialisasiAktorAlam(THREE, grupDunia, opsi = {}) {
  bersihkanAktorAlam();
  if (!THREE || !grupDunia || typeof buatKarakter !== 'function' || typeof DAFTAR_TOKOH === 'undefined') {
    return DAFTAR_AKTOR_ALAM;
  }
  const tinggiFn = typeof opsi.tinggiTanah === 'function'
    ? opsi.tinggiTanah
    : (typeof tinggiTanahNyataPeta === 'function' ? tinggiTanahNyataPeta : (typeof tinggiPeta === 'function' ? tinggiPeta : () => 0));
  const daftarAktorFn = typeof opsi.daftarAktor === 'function' ? opsi.daftarAktor : null;

  const spawn = (spec) => {
    const dt = DAFTAR_TOKOH.find(tk => tk.nama === spec.tokoh);
    if (!dt) return null;
    const kar = buatKarakter(THREE, { ...dt, lambai: false });
    const sk = typeof skalaProporsionalPeta === 'function' ? skalaProporsionalPeta(dt.tinggi || 1.0) : 0.72;
    kar.scale.setScalar(sk);
    const y0 = Math.max(0.1, tinggiFn(spec.x, spec.z));
    kar.position.set(spec.x, y0, spec.z);
    kar.rotation.y = spec.rotY || 0;
    kar.userData.nama = spec.nama;
    kar.userData.namaTokoh = spec.tokoh;
    kar.userData.lokasi = spec.lokasi;
    kar.userData.gerakTugas = spec.gerakDefault;
    kar.userData.dikelolaAlam = true;
    kar.userData.dekatApiUnggun = !!spec.dekatApiUnggun;
    if (typeof pasangAlatTanganAktor === 'function') pasangAlatTanganAktor(kar, THREE);
    grupDunia.add(kar);
    if (daftarAktorFn) daftarAktorFn(kar);
    else if (typeof AKTOR_BANGUNAN !== 'undefined' && Array.isArray(AKTOR_BANGUNAN)) AKTOR_BANGUNAN.push(kar);
    const ent = { ...spec, aktor: kar, tinggiFn, fase: spec.fase || 0 };
    DAFTAR_AKTOR_ALAM.push(ent);
    return ent;
  };

  // 2 Pemetik Teh di perbukitan Kebun Teh (-40, 175)
  spawn({
    tokoh: 'Pemetik teh',
    nama: 'Pemetik Teh 1 (Kebun Teh)',
    lokasi: 'Kebun teh',
    x: -44, z: 173,
    mode: 'petik_baris',
    rentangX: 5.5,
    kecepatan: 0.42,
    gerakDefault: 'metik_teh',
    fase: 0
  });
  spawn({
    tokoh: 'Pemetik teh',
    nama: 'Pemetik Teh 2 (Kebun Teh)',
    lokasi: 'Kebun teh',
    x: -34, z: 181,
    mode: 'petik_baris',
    rentangX: 5.0,
    kecepatan: 0.38,
    gerakDefault: 'metik_teh',
    fase: 2.1
  });

  // 2 Pendaki di Camping Ground (235, 165) — 1 dekat api unggun, 1 trekking keliling
  spawn({
    tokoh: 'Pendaki',
    nama: 'Pendaki 1 (Api Unggun)',
    lokasi: 'Camping ground',
    x: 235.0, z: 166.2,
    rotY: 0, // menghadap apiUnggun di (235, 169)
    mode: 'api_unggun',
    dekatApiUnggun: true,
    gerakDefault: 'hangatkan_tangan_api',
    fase: 0.5
  });
  spawn({
    tokoh: 'Pendaki',
    nama: 'Pendaki 2 (Jalur Gunung)',
    lokasi: 'Camping ground',
    x: 224.0, z: 158.0,
    mode: 'patroli_trek',
    radiusX: 7.5,
    radiusZ: 5.5,
    kecepatan: 0.24,
    gerakDefault: 'mendaki',
    fase: 1.4
  });

  return DAFTAR_AKTOR_ALAM;
}

function perbaruiAktorAlam(dt, waktu = 0, opsi = {}) {
  if (!DAFTAR_AKTOR_ALAM.length || typeof animasikan !== 'function') return;
  const h = Math.max(0.001, Math.min(0.1, dt || 0.016));
  const waktuHari = opsi.waktuHari || 'siang';
  const cuaca = opsi.cuaca || 'cerah';
  const posKam = opsi.posisiKamera || (opsi.pemain && opsi.pemain.position) || null;
  const fokus = opsi.karakterFokus || null;

  for (let i = 0; i < DAFTAR_AKTOR_ALAM.length; i++) {
    const e = DAFTAR_AKTOR_ALAM[i];
    const ak = e.aktor;
    if (!ak || !ak.position) continue;
    if (typeof apakahAktorDalamPertarungan === 'function' && apakahAktorDalamPertarungan(ak)) continue;

    const t = waktu + e.fase;
    let gerak = e.gerakDefault;

    if (e.mode === 'petik_baris') {
      if (cuaca === 'hujan') {
        gerak = 'lindungi_hujan';
      } else {
        const s = Math.sin(t * e.kecepatan);
        const ds = Math.cos(t * e.kecepatan);
        const nx = e.x + s * e.rentangX;
        const nz = e.z;
        ak.position.set(nx, Math.max(0.1, e.tinggiFn(nx, nz)), nz);
        ak.rotation.y = ds >= 0 ? Math.PI * 0.15 : -Math.PI * 0.15;
        gerak = Math.abs(ds) > 0.72 ? 'jalan' : 'metik_teh';
      }
    } else if (e.mode === 'api_unggun') {
      if (cuaca === 'hujan') gerak = 'lindungi_hujan';
      else gerak = (waktuHari === 'sore' || waktuHari === 'malam') ? 'hangatkan_tangan_api' : 'ngobrol_santai';
      ak.position.y = Math.max(0.1, e.tinggiFn(ak.position.x, ak.position.z));
      ak.rotation.y = 0;
    } else if (e.mode === 'patroli_trek') {
      if (cuaca === 'hujan') {
        gerak = 'lindungi_hujan';
      } else {
        const sud = t * e.kecepatan;
        const nx = e.x + Math.cos(sud) * e.radiusX;
        const nz = e.z + Math.sin(sud) * e.radiusZ;
        const dx = -Math.sin(sud) * e.radiusX;
        const dz = Math.cos(sud) * e.radiusZ;
        ak.position.set(nx, Math.max(0.1, e.tinggiFn(nx, nz)), nz);
        ak.rotation.y = Math.atan2(dx, dz);
        gerak = 'mendaki';
      }
    }

    ak.userData._gerakAktif = gerak;
    let boleh = true;
    let dtAnim = h;
    if (typeof evaluasiLODAnimasiAktor === 'function') {
      const st = evaluasiLODAnimasiAktor(ak, h, { posisiKamera: posKam, wajibTampil: ak === fokus });
      boleh = st.update;
      dtAnim = st.dt;
    }
    if (boleh) animasikan(ak, gerak, t, dtAnim);
  }
}

