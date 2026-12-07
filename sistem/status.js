// ============================================================================
// SISTEM PEMANTAUAN STATUS REALTIME KARAKTER, OBJEK, & BANGUNAN (sistem/status.js)
// Mengumpulkan seluruh aktivitas realtime, koordinat, nilai/value internal, serta
// mendeteksi otomatis entitas yang STUCK atau ERROR dan menampilkannya langsung
// di atas karakter, objek, maupun bangunan pada UI 3D (toggle Show Status ON/OFF).
// ============================================================================

const STATUS_SISTEM = {
  aktif: false,
  filterKategori: 'semua', // 'semua' | 'karakter' | 'objek' | 'bangunan' | 'masalah'
  waktuTerakhir: 0,
  daftarTerakhir: [],
  ringkasan: { total: 0, karakter: 0, objek: 0, bangunan: 0, normal: 0, stuck: 0, error: 0 },
  masalah: []
};

const _pelacakGerakStatus = new Map();
const _poolBadgeStatus = new Map();

function resetPelacakStatus() {
  _pelacakGerakStatus.clear();
  STATUS_SISTEM.daftarTerakhir = [];
  STATUS_SISTEM.masalah = [];
  STATUS_SISTEM.ringkasan = { total: 0, karakter: 0, objek: 0, bangunan: 0, normal: 0, stuck: 0, error: 0 };
}

function resetPelacakStatusEntitas(id) {
  if (!id) return;
  if (Array.isArray(id)) {
    for (let i = 0; i < id.length; i++) _pelacakGerakStatus.delete(id[i]);
  } else {
    _pelacakGerakStatus.delete(id);
  }
}

function aturTampilStatus(aktif, filterKategori) {
  STATUS_SISTEM.aktif = !!aktif;
  if (typeof filterKategori === 'string' && ['semua', 'karakter', 'objek', 'bangunan', 'masalah'].includes(filterKategori)) {
    STATUS_SISTEM.filterKategori = filterKategori;
  }
  return STATUS_SISTEM.aktif;
}

function toggleTampilStatus() {
  return aturTampilStatus(!STATUS_SISTEM.aktif);
}

function _angkaRapi(v, digit = 1) {
  if (typeof v !== 'number' || !Number.isFinite(v)) return 'NaN';
  return v.toFixed(digit);
}

function _posObjekAman(obj) {
  if (!obj) return null;
  if (obj.position && typeof obj.position.x === 'number') {
    return { x: obj.position.x, y: obj.position.y || 0, z: obj.position.z };
  }
  if (typeof obj.x === 'number' && typeof obj.z === 'number') {
    return { x: obj.x, y: obj.y || 0, z: obj.z };
  }
  return null;
}

function _faseHarusBergerak(fase) {
  const f = String(fase || '').toLowerCase();
  if (!f) return false;
  if (
    f.includes('siaga') || f.includes('diam') || f.includes('duduk') ||
    f.includes('penjara') || f.includes('pingsan') || f.includes('tewas') ||
    f.includes('dirawat') || f.includes('sembunyi') || f.includes('cukur') ||
    f.includes('catat') || f.includes('ngopi') || f.includes('terkapar') ||
    f.includes('jatuh') || f.includes('diamankan') || f.includes('parkir') ||
    f.includes('kosong') || f.includes('tertutup') || f.includes('terbuka') ||
    f.includes('antri') || f.includes('isi_bbm') || f.includes('isi_air') ||
    f.includes('bayar') || f.includes('daftar') || f.includes('servis') ||
    f.includes('perbaikan') || f.includes('tambal') || f.includes('tebar_paku') ||
    f.includes('memadamkan') || f.includes('renovasi') || f.includes('hangus') ||
    f.includes('spbu_') || f.includes('bengkel_') || f.includes('tunggu') ||
    f.includes('pemakaman') || f.includes('melayat') || f.includes('jenazah') ||
    f.includes('kubur') || f.includes('evakuasi_api') || f.includes('menonton_panik') ||
    f.includes('sholat') || f.includes('tabur_bunga') || f.includes('bubar')
  ) return false;
  return (
    f.includes('jalan') || f.includes('lari') || f.includes('kejar') ||
    f.includes('menuju') || f.includes('pulang') || f.includes('bawa') ||
    f.includes('kawal') || f.includes('jemput') || f.includes('bonceng') ||
    f.includes('evakuasi') || f.includes('antar') || f.includes('kabur') ||
    f.includes('berkendara') || f.includes('patroli') || f.includes('cari') ||
    f.includes('dorong') || f.includes('kembali') || f.includes('ambil')
  );
}

function _evaluasiKesehatanEntitas(id, pos, fase, opsiEval = {}) {
  const waktu = typeof opsiEval.waktu === 'number' ? opsiEval.waktu : 0;
  const navTimerStuck = Number(opsiEval.timerStuck || 0);
  const catatanError = opsiEval.catatanError || '';

  // 1. Cek error fatal koordinat / keluar dunia
  if (!pos || !Number.isFinite(pos.x) || !Number.isFinite(pos.y) || !Number.isFinite(pos.z)) {
    return { tingkat: 'error', alasan: 'ERROR: Koordinat NaN/Invalid' };
  }
  if (pos.y < -25 || pos.y > 220 || Math.abs(pos.x) > 1500 || Math.abs(pos.z) > 1500) {
    return { tingkat: 'error', alasan: `ERROR: Keluar batas (${_angkaRapi(pos.x)},${_angkaRapi(pos.y)},${_angkaRapi(pos.z)})` };
  }
  if (catatanError) {
    return { tingkat: 'error', alasan: `ERROR: ${catatanError}` };
  }

  // 2. Deteksi STUCK berbasis timer navState atau tidak berpindah saat fase bergerak aktif
  const harusGerak = opsiEval.harusGerak !== undefined ? !!opsiEval.harusGerak : _faseHarusBergerak(fase);
  const lamaDiam = opsiEval.ambangStuckDetik || 4.5;
  if (navTimerStuck >= 6.0 && harusGerak) {
    return { tingkat: 'error', alasan: `STUCK BERAT (${_angkaRapi(navTimerStuck, 1)}d)` };
  }
  if (navTimerStuck >= 2.2 && harusGerak) {
    return { tingkat: 'stuck', alasan: `STUCK NAV (${_angkaRapi(navTimerStuck, 1)}d)` };
  }

  if (harusGerak && !opsiEval.sedangBerhentiLampu) {
    const prev = _pelacakGerakStatus.get(id);
    if (!prev || prev.fase !== fase) {
      _pelacakGerakStatus.set(id, { x: pos.x, z: pos.z, waktuMulai: waktu, fase });
    } else {
      const pindah = Math.hypot(pos.x - prev.x, pos.z - prev.z);
      if (pindah >= 0.22) {
        prev.x = pos.x;
        prev.z = pos.z;
        prev.waktuMulai = waktu;
      } else {
        const durasiDiam = Math.max(0, waktu - prev.waktuMulai);
        if (durasiDiam >= lamaDiam * 2.0) {
          return { tingkat: 'error', alasan: `STUCK ${Math.round(durasiDiam)}d di fase ${fase}` };
        }
        if (durasiDiam >= lamaDiam) {
          return { tingkat: 'stuck', alasan: `STUCK ${_angkaRapi(durasiDiam, 1)}d (${fase})` };
        }
      }
    }
  } else {
    _pelacakGerakStatus.delete(id);
  }

  return { tingkat: 'normal', alasan: '' };
}

function _cariTargetPertarungan(mesh) {
  if (!mesh || typeof DAFTAR_TARGET_PERTARUNGAN === 'undefined') return null;
  return DAFTAR_TARGET_PERTARUNGAN.find(t => t && t.karakter === mesh) || null;
}

function kumpulkanStatusRealtime(opsi = {}) {
  const waktu = typeof opsi.waktu === 'number' ? opsi.waktu : (STATUS_SISTEM.waktuTerakhir || 0);
  STATUS_SISTEM.waktuTerakhir = waktu;

  const daftar = [];
  const meshTercatat = new Set();

  const tambahEntri = (entri) => {
    if (!entri || !entri.pos) return;
    daftar.push(entri);
  };

  // ==========================================================================
  // 1. KATEGORI KARAKTER
  // ==========================================================================

  // 1a. Pemain / Karakter Utama
  if (opsi.pemain && opsi.pemain.position) {
    const p = opsi.pemain;
    meshTercatat.add(p);
    const pos = _posObjekAman(p);
    const nama = opsi.namaPemain || (p.userData && p.userData.namaTokoh) || 'Pemain Utama';
    const gerak = opsi.gerakPemain || 'diam';
    const kend = opsi.kendaraanPemain ? ((opsi.kendaraanPemain.userData && opsi.kendaraanPemain.userData.kendaraan && opsi.kendaraanPemain.userData.kendaraan.nama) || 'Kendaraan') : '';
    const nilai = {
      gerak,
      pos: `${_angkaRapi(pos.x)},${_angkaRapi(pos.z)}`,
      y: _angkaRapi(pos.y, 2)
    };
    if (kend) nilai.naik = kend;
    const kes = _evaluasiKesehatanEntitas('kar_pemain', pos, 'pemain', { waktu, harusGerak: false });
    tambahEntri({
      id: 'kar_pemain',
      kategori: 'karakter',
      subJenis: 'pemain',
      nama,
      status: kend ? `Mengemudi ${kend}` : `Aktif (${gerak})`,
      tinggiLabel: 2.2,
      pos,
      nilai,
      tingkat: kes.tingkat,
      alasan: kes.alasan
    });
  }

  // 1b. Polisi Lalu Lintas (sistem/polisi_lalulintas.js)
  if (typeof DAFTAR_POLISI_LALULINTAS !== 'undefined' && Array.isArray(DAFTAR_POLISI_LALULINTAS)) {
    DAFTAR_POLISI_LALULINTAS.forEach((u, idx) => {
      if (!u || !u.polisi) return;
      meshTercatat.add(u.polisi);
      const pos = _posObjekAman(u.polisi);
      const faseAktif = u.polPulangMeja ? `${u.fase}:pulang_meja` : u.fase;
      const anim = (u.polisi.userData && u.polisi.userData.animasiAktifPolantas) || '-';
      const nilai = {
        fase: faseAktif,
        anim,
        laka: u.totalLakaDitangani || 0,
        angkut: u.totalKendaraanDiangkut || 0
      };
      if (u.tahapMuat) nilai.tahap = u.tahapMuat;
      if (u.misiLaka) nilai.misi = u.misiLaka.id || 'laka';
      if (u.rute && u.rute.length && u.fase === 'lari_ke_mobil') nilai.wp = `${u.idxRute}/${u.rute.length}`;
      if (u.polPulangMeja && u.rutePulangMeja && u.rutePulangMeja.length) nilai.wp = `${u.idxPulangMeja}/${u.rutePulangMeja.length}`;
      if (u.dijedaMedis) nilai.jeda = 'medis';
      if (u.catatanStatus) nilai.info = u.catatanStatus;
      const kes = _evaluasiKesehatanEntitas(`polantas_${u.id || idx}`, pos, faseAktif, {
        waktu,
        timerStuck: u.navState ? u.navState.timerStuck : 0,
        harusGerak: !u.dijedaMedis && (u.polPulangMeja || ['lari_ke_mobil', 'menuju_tkp', 'bawa_kendaraan_ke_kantor'].includes(u.fase))
      });
      tambahEntri({
        id: `polantas_${u.id || idx}`,
        kategori: 'karakter',
        subJenis: 'polisi_lalulintas',
        nama: 'Polisi Lalu Lintas',
        status: u.dijedaMedis ? 'Dijeda (Dirawat Medis)' : `${faseAktif}${u.tahapMuat ? ' • ' + u.tahapMuat : ''}`,
        tinggiLabel: 2.25,
        pos,
        nilai,
        tingkat: kes.tingkat,
        alasan: kes.alasan
      });
    });
  }

  // 1c. Polisi Patroli & Penjahat (sistem/ai.js)
  if (typeof DAFTAR_UNIT_POLISI_AI !== 'undefined' && Array.isArray(DAFTAR_UNIT_POLISI_AI)) {
    DAFTAR_UNIT_POLISI_AI.forEach((u, idx) => {
      if (!u) return;
      if (u.polisi) {
        meshTercatat.add(u.polisi);
        const pos = _posObjekAman(u.polisi);
        const fasePol = u.polPulangMeja ? `${u.fasePol}:pulang_meja` : (u.fasePol || 'siaga');
        const nilai = {
          fase: fasePol,
          pos: pos ? `${_angkaRapi(pos.x)},${_angkaRapi(pos.z)}` : '-'
        };
        if (u.misiLaka) nilai.laka = u.misiLaka.id || 'aktif';
        if (u.motorLakaDiamankan) nilai.kawal = 'motor_laka';
        if (u.polDijedaMedis) nilai.jeda = 'medis';
        const kes = _evaluasiKesehatanEntitas(`polisi_${u.id || idx}`, pos, fasePol, {
          waktu,
          timerStuck: u.navPol ? u.navPol.timerStuck : 0,
          harusGerak: !u.polDijedaMedis && (u.polPulangMeja || _faseHarusBergerak(u.fasePol))
        });
        tambahEntri({
          id: `polisi_${u.id || idx}`,
          kategori: 'karakter',
          subJenis: 'polisi',
          nama: 'Polisi Patroli',
          status: u.polDijedaMedis ? 'Dijeda (Medis)' : fasePol,
          tinggiLabel: 2.2,
          pos,
          nilai,
          tingkat: kes.tingkat,
          alasan: kes.alasan
        });
      }
      if (u.penjahat) {
        meshTercatat.add(u.penjahat);
        const pos = _posObjekAman(u.penjahat);
        const faseJah = u.faseJah || 'patroli';
        const nilai = { fase: faseJah };
        if (u.tingkatKejahatan) nilai.kasus = u.tingkatKejahatan;
        if (u.faseJah === 'penjara') nilai.sisa = `${Math.ceil(u.sisaPenjara || 0)}d`;
        if (u.kendaraanCurian) nilai.curian = 'ya';
        const kes = _evaluasiKesehatanEntitas(`penjahat_${u.id || idx}`, pos, faseJah, {
          waktu,
          timerStuck: u.navJah ? u.navJah.timerStuck : 0,
          harusGerak: _faseHarusBergerak(faseJah)
        });
        tambahEntri({
          id: `penjahat_${u.id || idx}`,
          kategori: 'karakter',
          subJenis: 'penjahat',
          nama: 'Penjahat',
          status: faseJah === 'penjara' ? `Penjara (${Math.ceil(u.sisaPenjara || 0)}d)` : faseJah,
          tinggiLabel: 2.2,
          pos,
          nilai,
          tingkat: kes.tingkat,
          alasan: kes.alasan
        });
      }
    });
  }

  // 1d. 2 Unit Hansip Pos Ronda (sistem/ai.js)
  if (typeof DAFTAR_HANSIP_AI !== 'undefined' && Array.isArray(DAFTAR_HANSIP_AI)) {
    DAFTAR_HANSIP_AI.forEach((u, idx) => {
      if (!u || !u.hansip) return;
      meshTercatat.add(u.hansip);
      const pos = _posObjekAman(u.hansip);
      const labelPeran = u.peran === 'pendamping' ? 'Hansip 2 (Motor)' : 'Hansip 1 (Patroli)';
      const fase = u.fase || 'siaga_pos';
      const nilai = {
        fase,
        peran: u.peran || 'utama'
      };
      if (u.statusMotorLaka) nilai.motorLaka = u.statusMotorLaka;
      if (u.hanDijedaMedis) nilai.jeda = 'medis';
      if (u.sedangNgopi) nilai.aksi = 'ngopi';
      const kes = _evaluasiKesehatanEntitas(`hansip_${u.id || idx}`, pos, fase, {
        waktu,
        timerStuck: u.navState ? u.navState.timerStuck : 0,
        harusGerak: !u.hanDijedaMedis && _faseHarusBergerak(fase)
      });
      tambahEntri({
        id: `hansip_${u.id || idx}`,
        kategori: 'karakter',
        subJenis: 'hansip',
        nama: labelPeran,
        status: u.hanDijedaMedis ? 'Dirawat RS' : fase,
        tinggiLabel: 2.2,
        pos,
        nilai,
        tingkat: kes.tingkat,
        alasan: kes.alasan
      });
    });
  }

  // 1e. Unit Medis RS (Dokter, Perawat, Supir Ambulan, Resepsionis, 3 Tim Medis)
  if (typeof DAFTAR_UNIT_MEDIS !== 'undefined' && Array.isArray(DAFTAR_UNIT_MEDIS)) {
    DAFTAR_UNIT_MEDIS.forEach((u, idx) => {
      if (!u) return;
      const faseMed = u.fase || 'siaga';
      const peranList = [
        [u.dokter, 'Dokter RS', 'dokter'],
        [u.perawat, 'Perawat RS', 'perawat'],
        [u.supir, 'Supir Ambulan', 'supir'],
        [u.resepsionis, 'Resepsionis RS', 'resepsionis']
      ];
      (u.timMedis || []).forEach((tm, ti) => peranList.push([tm, `Tim Medis ${ti + 1}`, `tim_medis_${ti + 1}`]));
      peranList.forEach(([mesh, nama, sub]) => {
        if (!mesh || meshTercatat.has(mesh)) return;
        meshTercatat.add(mesh);
        const pos = _posObjekAman(mesh);
        const nilai = {
          fase: faseMed,
          antre: (u.antrean || []).length
        };
        if (u.misi && u.misi.nama) nilai.pasien = u.misi.nama;
        const harusG = sub !== 'resepsionis' && faseMed !== 'siaga' && _faseHarusBergerak(faseMed);
        const kes = _evaluasiKesehatanEntitas(`medis_${idx}_${sub}`, pos, faseMed, { waktu, harusGerak: harusG });
        tambahEntri({
          id: `medis_${idx}_${sub}`,
          kategori: 'karakter',
          subJenis: 'medis',
          nama,
          status: u.misi ? `${faseMed} (${u.misi.nama || 'Korban'})` : 'Siaga RS',
          tinggiLabel: 2.15,
          pos,
          nilai,
          tingkat: kes.tingkat,
          alasan: kes.alasan
        });
      });
    });
  }

  // 1f. NPC AI Warga
  if (typeof DAFTAR_NPC_AI !== 'undefined' && Array.isArray(DAFTAR_NPC_AI)) {
    DAFTAR_NPC_AI.forEach((n, idx) => {
      if (!n || !n.karakter || meshTercatat.has(n.karakter)) return;
      meshTercatat.add(n.karakter);
      const pos = _posObjekAman(n.karakter);
      const tg = _cariTargetPertarungan(n.karakter);
      const faseNpc = tg && tg.status && tg.status !== 'normal' && tg.status !== 'sehat'
        ? `medis:${tg.status}`
        : (n.sedangIstirahatMalam
          ? 'istirahat_malam'
          : (n.sedangBeraktivitas
            ? `aktivitas:${n.animasiTujuan || 'kegiatan'}`
            : (n.fase || n.status || (n.sedangDuduk ? 'duduk' : (n.sedangBerjalan ? 'jalan' : 'diam')))));
      const namaWarga = n.nama || (n.karakter.userData && n.karakter.userData.namaTokoh) || `Warga ${idx + 1}`;
      const tugasCtx = typeof ambilTugasKontekstualAktor === 'function' ? ambilTugasKontekstualAktor(namaWarga) : null;
      const nilai = {
        fase: faseNpc,
        hp: tg ? Math.round(tg.hp ?? 100) : 100
      };
      if (tugasCtx && tugasCtx.idRole) nilai.role = tugasCtx.idRole;
      if (n.tujuanAktif || n.tujuanNama) nilai.tujuan = n.tujuanAktif || n.tujuanNama;
      if (n.kegiatanSaatIni && n.sedangBeraktivitas) nilai.aksi = n.animasiTujuan || 'aktivitas';
      if (n.rute && n.rute.length) nilai.wp = `${n.indeksRute || n.idxRute || 0}/${n.rute.length}`;
      const kes = _evaluasiKesehatanEntitas(`npc_${n.id || idx}`, pos, faseNpc, {
        waktu,
        timerStuck: n.sedangBeraktivitas ? 0 : (n.navState ? n.navState.timerStuck : 0),
        harusGerak: !n.sedangIstirahatMalam && !n.sedangBeraktivitas && !!n.sedangBerjalan && (!tg || tg.status === 'normal' || tg.status === 'sehat' || tg.status === 'sembuh_pulang') && _faseHarusBergerak(faseNpc)
      });
      tambahEntri({
        id: `npc_${n.id || idx}`,
        kategori: 'karakter',
        subJenis: 'npc',
        nama: namaWarga,
        status: faseNpc,
        tinggiLabel: 2.1,
        pos,
        nilai,
        tingkat: kes.tingkat,
        alasan: kes.alasan
      });
    });
  }

  // 1f-b. Pengemudi Traffic AI yang sedang berjalan / menunggu / melapor di Kantor Polisi
  if (typeof DAFTAR_KENDARAAN_TRAFFIC_AI !== 'undefined' && Array.isArray(DAFTAR_KENDARAAN_TRAFFIC_AI)) {
    DAFTAR_KENDARAAN_TRAFFIC_AI.forEach((et, idx) => {
      if (!et || !et.pengemudi || meshTercatat.has(et.pengemudi) || et.status === 'berkendara') return;
      meshTercatat.add(et.pengemudi);
      const pos = _posObjekAman(et.pengemudi);
      const labelSt = et.status === 'menunggu_di_kantor_polisi'
        ? 'Menunggu Motor di Kantor Polisi'
        : (et.status === 'lapor_polisi_lalulintas' ? 'Melapor ke Polisi Lalu Lintas' : et.status);
      const nilai = { st: et.status };
      if (et.dicuriSaatLaka) nilai.kasus = 'curian_laka';
      if (et.sudahLaporPolantas) nilai.lapor = 'OK';
      if (et.motorSudahDiKantorPolisi) nilai.motor = 'di_polisi';
      const kes = _evaluasiKesehatanEntitas(`pengemudi_tr_${et.id || idx}`, pos, et.status, {
        waktu,
        harusGerak: et.status === 'menuju_kantor_polisi'
      });
      tambahEntri({
        id: `pengemudi_tr_${et.id || idx}`,
        kategori: 'karakter',
        subJenis: 'pengemudi_traffic',
        nama: `Pemilik ${et.nama || ('Motor ' + (idx + 1))}`,
        status: labelSt,
        tinggiLabel: 2.15,
        pos,
        nilai,
        tingkat: kes.tingkat,
        alasan: kes.alasan
      });
    });
  }

  // 1g. Aktor Bangunan Lainnya (Tukang Cukur, Kasir Supermarket, Pedagang, Guru, dll.)
  if (typeof AKTOR_BANGUNAN !== 'undefined' && Array.isArray(AKTOR_BANGUNAN)) {
    AKTOR_BANGUNAN.forEach((a, idx) => {
      if (!a || meshTercatat.has(a)) return;
      meshTercatat.add(a);
      const pos = _posObjekAman(a);
      const tg = _cariTargetPertarungan(a);
      const nama = (a.userData && (a.userData.namaTokoh || a.userData.nama)) || `Aktor ${idx + 1}`;
      const roleInfo = typeof ambilRoleKarakter === 'function' ? ambilRoleKarakter(nama) : null;
      const daftarBarber = typeof DAFTAR_BARBERSHOP !== 'undefined'
        ? DAFTAR_BARBERSHOP
        : (typeof DAFTAR_STASIUN_CUKUR !== 'undefined' ? DAFTAR_STASIUN_CUKUR : []);
      const stCukur = daftarBarber.find(s => s && s.tukangCukur === a) || null;
      const aktivitasPantai = a.userData && a.userData.aktivitasPantai ? a.userData.aktivitasPantai : null;
      const aktivitasDanau = a.userData && a.userData.aktivitasDanau ? a.userData.aktivitasDanau : null;
      const zonaHantu = a.userData && a.userData.kategori === 'hantu' ? (a.userData.zonaHantu || 'Hutan Keramat') : null;
      const usiaPantai = a.userData && a.userData.kategoriUsia ? a.userData.kategoriUsia : null;
      const strikeMancing = a.userData && a.userData._strikeInfo ? a.userData._strikeInfo : null;
      const entriParkir = typeof DAFTAR_TUKANG_PARKIR !== 'undefined' && Array.isArray(DAFTAR_TUKANG_PARKIR)
        ? DAFTAR_TUKANG_PARKIR.find(tp => tp && tp.aktor === a)
        : null;
      const statusParkir = entriParkir
        ? (entriParkir.sedangMelawan
          ? 'Melawan Penjahat'
          : (entriParkir.aba === 'kembali_pos'
            ? 'Kembali ke Pos Parkir'
            : (entriParkir.aba === 'duka'
              ? 'Berduka (Jeda)'
              : `Atur Parkir (${entriParkir.aba || 'maju'})`)))
        : null;
      const statusA = tg && tg.status && tg.status !== 'normal' && tg.status !== 'sehat'
        ? tg.status
        : (statusParkir
          || (zonaHantu
            ? `${(a.userData.gerakHantu || 'hantu').replace(/_/g, ' ')} • ${zonaHantu}`
            : (aktivitasPantai
              ? `${aktivitasPantai}${usiaPantai ? ` (${usiaPantai})` : ''}`
              : (aktivitasDanau
                ? (strikeMancing ? `STRIKE! (${strikeMancing.tahap.replace(/_/g, ' ')})` : `${aktivitasDanau} di Danau`)
                : (stCukur && stCukur.sedangCukur ? `Mencukur (${Math.round((stCukur.progres || 0) * 100)}%)` : (tg && tg.status === 'sehat' ? 'Siaga Tugas' : 'Siaga Tugas'))))));
      const nilai = {
        role: zonaHantu ? 'hantu' : (aktivitasPantai ? (a.userData.peranPantai || 'pantai') : (aktivitasDanau ? 'pemancing_danau' : (roleInfo ? roleInfo.idRole : 'staf'))),
        hp: tg ? Math.round(tg.hp ?? 100) : 100
      };
      if (usiaPantai) nilai.usia = usiaPantai;
      const kes = _evaluasiKesehatanEntitas(`aktor_${idx}_${nama}`, pos, statusA, {
        waktu,
        harusGerak: !!(tg && tg.status === 'sembuh_pulang')
      });
      tambahEntri({
        id: `aktor_${idx}_${nama}`,
        kategori: 'karakter',
        subJenis: 'aktor_bangunan',
        nama,
        status: statusA,
        tinggiLabel: 2.1,
        pos,
        nilai,
        tingkat: kes.tingkat,
        alasan: kes.alasan
      });
    });
  }

  // ==========================================================================
  // 2. KATEGORI OBJEK (Kendaraan khusus, Traffic AI, Lampu Lalu Lintas, Stasiun)
  // ==========================================================================
  const objekTercatat = new Set();

  // 2a. Mobil Polisi Lalu Lintas (Carrier/Derek)
  if (typeof DAFTAR_POLISI_LALULINTAS !== 'undefined' && Array.isArray(DAFTAR_POLISI_LALULINTAS)) {
    DAFTAR_POLISI_LALULINTAS.forEach((u, idx) => {
      if (!u || !u.mobilCarrier || objekTercatat.has(u.mobilCarrier)) return;
      objekTercatat.add(u.mobilCarrier);
      const mob = u.mobilCarrier;
      const pos = _posObjekAman(mob);
      const md = mob.userData && mob.userData.mobilPolisiLaluLintas;
      const kd = mob.userData && mob.userData.kendaraan;
      const sirineOn = md && (md.sirineAktif || (typeof md.isSirineAktif === 'function' && md.isSirineAktif()));
      const rampPct = md && md.rampEngsel && md.rampEngsel.rotation ? Math.round(Math.min(1, Math.abs(md.rampEngsel.rotation.x) / 2.02) * 100) : 0;
      const nilai = {
        sirine: sirineOn ? 'ON' : 'OFF',
        ramp: `${rampPct}%`,
        muatan: u.kendaraanDiangkut ? 'Terisi' : 'Kosong',
        kec: `${Math.round(Math.abs((kd && kd.kecepatan) || 0) * 3.6)}km/j`
      };
      const kes = _evaluasiKesehatanEntitas(`obj_carrier_${idx}`, pos, u.fase, {
        waktu,
        harusGerak: !u.dijedaMedis && (u.fase === 'menuju_tkp' || u.fase === 'bawa_kendaraan_ke_kantor')
      });
      tambahEntri({
        id: `obj_carrier_${idx}`,
        kategori: 'objek',
        subJenis: 'mobil_polantas',
        nama: 'Mobil Derek Polantas',
        status: u.kendaraanDiangkut ? `Angkut Kendaraan (${u.fase})` : (sirineOn ? `Patroli Sirine (${u.fase})` : 'Siaga Parkir'),
        tinggiLabel: 2.9,
        pos,
        nilai,
        tingkat: kes.tingkat,
        alasan: kes.alasan
      });
    });
  }

  // 2b. Mobil Polisi Patroli
  if (typeof DAFTAR_UNIT_POLISI_AI !== 'undefined' && Array.isArray(DAFTAR_UNIT_POLISI_AI)) {
    DAFTAR_UNIT_POLISI_AI.forEach((u, idx) => {
      if (!u || !u.mobilPolisi || objekTercatat.has(u.mobilPolisi)) return;
      objekTercatat.add(u.mobilPolisi);
      const mob = u.mobilPolisi;
      const pos = _posObjekAman(mob);
      const mp = mob.userData && mob.userData.mobilPolisi;
      const kd = mob.userData && mob.userData.kendaraan;
      const sirineOn = mp && typeof mp.isSirineAktif === 'function' && mp.isSirineAktif();
      const nilai = {
        sirine: sirineOn ? 'ON' : 'OFF',
        kec: `${Math.round(Math.abs((kd && kd.kecepatan) || 0) * 3.6)}km/j`,
        tahanan: u.fasePol === 'bawa_ke_kantor' ? 'Ada' : 'Kosong'
      };
      const kes = _evaluasiKesehatanEntitas(`obj_mobpol_${idx}`, pos, u.fasePol, {
        waktu,
        harusGerak: ['naik_ke_tkp', 'bawa_ke_kantor', 'pulang_kantor', 'menuju_tkp_laka'].includes(u.fasePol)
      });
      tambahEntri({
        id: `obj_mobpol_${idx}`,
        kategori: 'objek',
        subJenis: 'mobil_polisi',
        nama: 'Mobil Polisi Patroli',
        status: sirineOn ? `Tugas (${u.fasePol})` : 'Siaga Parkir',
        tinggiLabel: 2.8,
        pos,
        nilai,
        tingkat: kes.tingkat,
        alasan: kes.alasan
      });
    });
  }

  // 2c. Motor Patroli Hansip
  if (typeof DAFTAR_HANSIP_AI !== 'undefined' && Array.isArray(DAFTAR_HANSIP_AI)) {
    DAFTAR_HANSIP_AI.forEach((u, idx) => {
      if (!u || !u.motorHansip || objekTercatat.has(u.motorHansip)) return;
      objekTercatat.add(u.motorHansip);
      const mot = u.motorHansip;
      const pos = _posObjekAman(mot);
      const laka = !!(mot.userData && mot.userData.sedangKecelakaan);
      const impound = !!(mot.userData && mot.userData.kendaraanKecelakaan);
      const diangkut = !!(mot.userData && mot.userData.sedangDiangkutPolantas);
      const statusM = diangkut ? 'Diangkut Polantas' : (laka ? 'Kecelakaan (TKP)' : (impound ? 'Impound Polisi' : (u.fase && u.fase !== 'siaga_pos' ? `Patroli (${u.fase})` : 'Siaga Pos Ronda')));
      const nilai = {
        laka: laka ? 'Ya' : 'Tidak',
        impound: impound ? 'Ya' : 'Tidak'
      };
      const kes = _evaluasiKesehatanEntitas(`obj_mothsp_${idx}`, pos, statusM, { waktu, harusGerak: false });
      tambahEntri({
        id: `obj_mothsp_${idx}`,
        kategori: 'objek',
        subJenis: 'motor_hansip',
        nama: 'Motor Patroli Hansip',
        status: statusM,
        tinggiLabel: 1.9,
        pos,
        nilai,
        tingkat: kes.tingkat,
        alasan: kes.alasan
      });
    });
  }

  // 2d. Mobil Ambulan & Blankar/Tandu
  if (typeof DAFTAR_UNIT_MEDIS !== 'undefined' && Array.isArray(DAFTAR_UNIT_MEDIS)) {
    DAFTAR_UNIT_MEDIS.forEach((u, idx) => {
      if (!u || !u.ambulan || objekTercatat.has(u.ambulan)) return;
      objekTercatat.add(u.ambulan);
      const pos = _posObjekAman(u.ambulan);
      const nilai = { fase: u.fase || 'siaga', antre: (u.antrean || []).length };
      const kes = _evaluasiKesehatanEntitas(`obj_ambulan_${idx}`, pos, u.fase || 'siaga', {
        waktu,
        harusGerak: ['ke_lokasi', 'bawa_ke_rs', 'supir_kembali_rs'].includes(u.fase)
      });
      tambahEntri({
        id: `obj_ambulan_${idx}`,
        kategori: 'objek',
        subJenis: 'ambulan',
        nama: 'Mobil Ambulan RS',
        status: u.misi ? `Evakuasi (${u.fase})` : 'Siaga RS',
        tinggiLabel: 2.9,
        pos,
        nilai,
        tingkat: kes.tingkat,
        alasan: kes.alasan
      });
    });
  }

  // 2e. Kendaraan Traffic AI
  if (typeof DAFTAR_KENDARAAN_TRAFFIC_AI !== 'undefined' && Array.isArray(DAFTAR_KENDARAAN_TRAFFIC_AI)) {
    DAFTAR_KENDARAAN_TRAFFIC_AI.forEach((e, idx) => {
      if (!e || !e.kendaraan || objekTercatat.has(e.kendaraan)) return;
      objekTercatat.add(e.kendaraan);
      const m = e.kendaraan;
      const pos = _posObjekAman(m);
      const kmj = Math.round(Math.abs(e.kecepatanKini || 0) * 3.6);
      const st = e.status || 'berkendara';
      const nilai = {
        jenis: e.jenis || 'mobil',
        kec: `${kmj}km/j`,
        bbm: `${Math.round(e.bbm ?? 100)}%`,
        kondisi: `${Math.round(e.kondisi ?? 100)}%`,
        st
      };
      if (e.banBocor) nilai.bocor = `${e.jumlahLubangBocor || 1} lubang`;
      if (e._tiketBengkelMobil) nilai.antrian = e._tiketBengkelMobil.kodeAntrian;
      if (e._tiketBengkelMotor) nilai.antrian = e._tiketBengkelMotor.kodeAntrian;
      if (m.userData && m.userData.sedangDiangkutPolantas) nilai.angkut = 'Polantas';
      if (m.userData && m.userData.kendaraanKecelakaan) nilai.bb = 'Impound';
      const sedangLayanan = st.startsWith('spbu_') || st.startsWith('bengkel_') || st.startsWith('tambal_ban_');
      const berhentiLampu = st === 'berkendara' && kmj < 2;
      const kes = _evaluasiKesehatanEntitas(`obj_tr_${e.id || idx}`, pos, st, {
        waktu,
        harusGerak: st === 'berkendara' && !sedangLayanan,
        sedangBerhentiLampu: berhentiLampu,
        ambangStuckDetik: 10.0
      });
      tambahEntri({
        id: `obj_tr_${e.id || idx}`,
        kategori: 'objek',
        subJenis: 'traffic_ai',
        nama: e.nama || `Kendaraan ${idx + 1}`,
        status: `${st} • ${kmj} km/j`,
        tinggiLabel: e.jenis === 'motor' || e.jenis === 'skuter' ? 1.8 : 2.35,
        pos,
        nilai,
        tingkat: kes.tingkat,
        alasan: kes.alasan
      });
    });
  }

  // 2f. Kendaraan Peta Lainnya (termasuk mobil curian / kendaraan parkir pemain)
  if (Array.isArray(opsi.kendaraanPeta)) {
    opsi.kendaraanPeta.forEach((k, idx) => {
      if (!k || objekTercatat.has(k)) return;
      objekTercatat.add(k);
      const pos = _posObjekAman(k);
      const kd = (k.userData && k.userData.kendaraan) || {};
      const kmj = Math.round(Math.abs(kd.kecepatan || 0) * 3.6);
      const statusK = (k.userData && k.userData.sedangDiangkutPolantas)
        ? 'Diangkut Polantas'
        : ((k.userData && k.userData.sedangKecelakaan) ? 'Kecelakaan' : (kmj > 1 ? `Melaju ${kmj} km/j` : 'Parkir'));
      const nilai = { jenis: kd.jenis || 'mobil', kec: `${kmj}km/j` };
      const kes = _evaluasiKesehatanEntitas(`obj_kp_${idx}`, pos, statusK, { waktu, harusGerak: false });
      tambahEntri({
        id: `obj_kp_${idx}`,
        kategori: 'objek',
        subJenis: 'kendaraan_peta',
        nama: kd.nama || `Kendaraan Peta ${idx + 1}`,
        status: statusK,
        tinggiLabel: kd.jenis === 'motor' || kd.jenis === 'skuter' ? 1.8 : 2.35,
        pos,
        nilai,
        tingkat: kes.tingkat,
        alasan: kes.alasan
      });
    });
  }

  // 2g. Lampu Lalu Lintas Simpang
  if (typeof DAFTAR_SIMPANG_LAMPU !== 'undefined' && Array.isArray(DAFTAR_SIMPANG_LAMPU)) {
    DAFTAR_SIMPANG_LAMPU.forEach((sp, idx) => {
      if (!sp) return;
      const pos = { x: sp.x || 0, y: 0.1, z: sp.z || 0 };
      const bt = String(sp.statusBT || 'hijau').toUpperCase();
      const us = String(sp.statusUS || 'merah').toUpperCase();
      tambahEntri({
        id: `obj_lampu_${sp.id || idx}`,
        kategori: 'objek',
        subJenis: 'lampu_lalulintas',
        nama: sp.nama || `Simpang ${idx + 1}`,
        status: `B-T:${bt} | U-S:${us}`,
        tinggiLabel: 5.4,
        pos,
        nilai: { bt, us, mode: sp.modeManual || 'auto' },
        tingkat: 'normal',
        alasan: ''
      });
    });
  }

  // 2h. Stasiun Cukur Barbershop
  const daftarStBarber = typeof DAFTAR_BARBERSHOP !== 'undefined' && Array.isArray(DAFTAR_BARBERSHOP)
    ? DAFTAR_BARBERSHOP
    : (typeof DAFTAR_STASIUN_CUKUR !== 'undefined' && Array.isArray(DAFTAR_STASIUN_CUKUR) ? DAFTAR_STASIUN_CUKUR : []);
  daftarStBarber.forEach((sc, idx) => {
    const pKursi = sc && (sc.posisiKursi || sc.posisi);
    if (!pKursi) return;
    const pos = _posObjekAman(pKursi);
    const pct = Math.round((sc.progres || 0) * 100);
    tambahEntri({
      id: `obj_cukur_${idx}`,
      kategori: 'objek',
      subJenis: 'stasiun_cukur',
      nama: `Kursi Cukur ${idx + 1}`,
      status: sc.sedangCukur ? `Cukur ${pct}%` : 'Tersedia',
      tinggiLabel: 2.0,
      pos,
      nilai: { aktif: sc.sedangCukur ? 'Ya' : 'Tidak', prog: `${pct}%` },
      tingkat: 'normal',
      alasan: ''
    });
  });

  // 2i. Koja Wadah Jaring & Ikan Hidup Danau
  if (typeof SISTEM_DANAU !== 'undefined' && SISTEM_DANAU && SISTEM_DANAU.aktif) {
    (SISTEM_DANAU.daftarKoja || []).forEach((kj, idx) => {
      if (!kj || !kj.mesh) return;
      const kdK = kj.mesh.userData && kj.mesh.userData.koja;
      const jml = kdK ? (kdK.jumlahIkan || 0) : 0;
      tambahEntri({
        id: `obj_koja_${idx}`,
        kategori: 'objek',
        subJenis: 'koja_ikan',
        nama: `Koja #${idx + 1}`,
        status: jml > 0 ? `Berisi ${jml} Ikan (Goyang & Percik)` : 'Kosong Tercelup Air',
        tinggiLabel: 1.2,
        pos: { x: kj.x || 0, y: (kj.yDasar || -1.16) + 0.3, z: kj.z || 0 },
        nilai: { ikan: jml, gerak: _angkaRapi(kj.amplitudoGerakSaatIni || 0, 2) },
        tingkat: 'normal',
        alasan: ''
      });
    });
    (SISTEM_DANAU.daftarIkan || []).forEach((ik, idx) => {
      if (!ik) return;
      tambahEntri({
        id: `obj_ikan_${ik.id || idx}`,
        kategori: 'objek',
        subJenis: 'ikan_danau',
        nama: `${ik.nama || 'Ikan'} (${ik.ukuran || 'sedang'})`,
        status: ik.fasePerilaku || 'renang',
        tinggiLabel: 0.9,
        pos: { x: ik.x || 0, y: ik.y || -1.5, z: ik.z || 0 },
        nilai: { size: ik.ukuran || 'sedang', kec: _angkaRapi(ik.kecepatanKini || 0, 1) },
        tingkat: 'normal',
        alasan: ''
      });
    });
  }

  // ==========================================================================
  // 3. KATEGORI BANGUNAN & PINTU OTOMATIS
  // ==========================================================================
  if (typeof DAFTAR_BANGUNAN !== 'undefined' && Array.isArray(DAFTAR_BANGUNAN)) {
    const pintuList = typeof DAFTAR_PINTU !== 'undefined' && Array.isArray(DAFTAR_PINTU) ? DAFTAR_PINTU : [];
    DAFTAR_BANGUNAN.forEach((b, idx) => {
      if (!b || !b.unit || !b.unit.length) return;
      let sx = 0, sz = 0;
      for (const u of b.unit) { sx += u.x || 0; sz += u.z || 0; }
      const cx = sx / b.unit.length;
      const cz = sz / b.unit.length;
      const pos = { x: cx, y: 0.1, z: cz };

      // Cari pintu terdekat milik bangunan ini (radius <= 24m)
      let pintuTerkait = null;
      let jMin = 24;
      for (const p of pintuList) {
        if (!p) continue;
        const j = Math.hypot((p.xDunia || 0) - cx, (p.zDunia || 0) - cz);
        if (j < jMin) { jMin = j; pintuTerkait = p; }
      }
      // Hitung jumlah karakter di area bangunan (radius 18m)
      let jmlKarakter = 0;
      for (const ent of daftar) {
        if (ent.kategori === 'karakter' && Math.hypot(ent.pos.x - cx, ent.pos.z - cz) <= 18) {
          jmlKarakter += 1;
        }
      }
      const nilai = {
        unit: b.unit.length,
        orang: jmlKarakter
      };
      let statusB = `Aktif (${b.unit.length} unit • ${jmlKarakter} orang)`;
      let tingkatB = 'normal';
      let alasanB = '';
      if (pintuTerkait) {
        const pctPintu = Math.round((pintuTerkait.progres || 0) * 100);
        nilai.pintu = pintuTerkait.terbuka ? `Buka ${pctPintu}%` : `Tutup ${pctPintu}%`;
        nilai.kolisiPintu = pintuTerkait.blok && pintuTerkait.blok.aktif ? 'BLOK' : 'BEBAS';
        statusB = `Pintu ${nilai.pintu} • ${jmlKarakter} org`;
        // Deteksi anomali jika pintu diperintahkan buka namun progres macet
        if (pintuTerkait.terbuka && pctPintu < 5 && pintuTerkait.mode === 'buka') {
          tingkatB = 'stuck';
          alasanB = 'Pintu tidak merespon buka';
        }
      }
      tambahEntri({
        id: `bgn_${b.id || idx}`,
        kategori: 'bangunan',
        subJenis: b.jenis || 'bangunan',
        nama: b.nama || `Bangunan ${idx + 1}`,
        status: statusB,
        tinggiLabel: Math.min(14, (b.tinggiPapan || 9) * 0.72),
        pos,
        nilai,
        tingkat: tingkatB,
        alasan: alasanB
      });
    });
  }

  // 3b. Pintu Otomatis Spesifik (ditampilkan tepat di atas ambang pintu untuk diagnostik keluar-masuk!)
  if (typeof DAFTAR_PINTU !== 'undefined' && Array.isArray(DAFTAR_PINTU)) {
    DAFTAR_PINTU.forEach((p, idx) => {
      if (!p) return;
      const pos = { x: p.xDunia || 0, y: 0.1, z: p.zDunia || 0 };
      const pct = Math.round((p.progres || 0) * 100);
      const blok = !!(p.blok && p.blok.aktif);
      tambahEntri({
        id: `pintu_${idx}`,
        kategori: 'bangunan',
        subJenis: 'pintu',
        nama: p.nama ? `Pintu ${p.nama}` : `Pintu #${idx + 1}`,
        status: p.terbuka ? `TERBUKA (${pct}%)` : `TERTUTUP (${pct}%)`,
        tinggiLabel: 3.6,
        pos,
        nilai: {
          mode: p.mode || 'otomatis',
          blok: blok ? 'Terkunci' : 'Bebas'
        },
        tingkat: 'normal',
        alasan: ''
      });
    });
  }

  // Hitung ringkasan & daftar masalah (stuck / error)
  const ring = { total: daftar.length, karakter: 0, objek: 0, bangunan: 0, normal: 0, stuck: 0, error: 0 };
  const masalah = [];
  for (const e of daftar) {
    if (e.kategori === 'karakter') ring.karakter += 1;
    else if (e.kategori === 'objek') ring.objek += 1;
    else if (e.kategori === 'bangunan') ring.bangunan += 1;
    if (e.tingkat === 'error') { ring.error += 1; masalah.push(e); }
    else if (e.tingkat === 'stuck') { ring.stuck += 1; masalah.push(e); }
    else ring.normal += 1;
  }
  STATUS_SISTEM.daftarTerakhir = daftar;
  STATUS_SISTEM.ringkasan = ring;
  STATUS_SISTEM.masalah = masalah;
  return { daftar, ringkasan: ring, masalah };
}

function _formatNilaiRingkas(nilai) {
  if (!nilai || typeof nilai !== 'object') return '';
  return Object.entries(nilai)
    .slice(0, 4)
    .map(([k, v]) => `${k}:${v}`)
    .join(' • ');
}

function perbaruiOverlayStatus3D(wadahEl, kamera, lebar, tinggi, opsi = {}) {
  if (!wadahEl) return null;
  if (!STATUS_SISTEM.aktif) {
    if (!wadahEl.hidden) wadahEl.hidden = true;
    return null;
  }
  if (wadahEl.hidden) wadahEl.hidden = false;

  const hasil = kumpulkanStatusRealtime(opsi);
  const filter = STATUS_SISTEM.filterKategori || 'semua';
  const idTerlihat = new Set();

  if (!kamera || typeof kamera.matrixWorldInverse === 'undefined' || typeof THREE === 'undefined') {
    return hasil;
  }

  const vec = new THREE.Vector3();
  const camPos = kamera.position || { x: 0, y: 10, z: 0 };

  for (const ent of hasil.daftar) {
    if (filter === 'masalah' && ent.tingkat === 'normal') continue;
    if (filter !== 'semua' && filter !== 'masalah' && ent.kategori !== filter) continue;

    if (!Number.isFinite(ent.pos.x) || !Number.isFinite(ent.pos.z)) continue;
    const dx = ent.pos.x - camPos.x;
    const dz = ent.pos.z - camPos.z;
    const jarak = Math.hypot(dx, dz);
    const batasJarak = ent.tingkat !== 'normal' ? 240 : (ent.kategori === 'bangunan' ? 165 : 95);
    if (jarak > batasJarak) continue;

    vec.set(ent.pos.x, (Number.isFinite(ent.pos.y) ? ent.pos.y : 0) + (ent.tinggiLabel || 2.2), ent.pos.z);
    if (typeof vec.project === 'function') vec.project(kamera);
    if (!Number.isFinite(vec.x) || !Number.isFinite(vec.y) || !Number.isFinite(vec.z) || vec.z < -1 || vec.z > 1) continue;

    const sx = (vec.x * 0.5 + 0.5) * lebar;
    const sy = (-vec.y * 0.5 + 0.5) * tinggi;
    if (!Number.isFinite(sx) || !Number.isFinite(sy) || sx < -60 || sx > lebar + 60 || sy < -40 || sy > tinggi + 40) continue;

    idTerlihat.add(ent.id);
    let el = _poolBadgeStatus.get(ent.id);
    if (!el && typeof document !== 'undefined') {
      el = document.createElement('div');
      el.className = 'badgeStatus3D';
      wadahEl.appendChild(el);
      _poolBadgeStatus.set(ent.id, el);
    }
    if (!el) continue;

    const tagTingkat = ent.tingkat === 'error' ? 'ERROR' : (ent.tingkat === 'stuck' ? 'STUCK' : ent.kategori.toUpperCase());
    const subTeks = ent.alasan || _formatNilaiRingkas(ent.nilai);
    el.dataset.tingkat = ent.tingkat;
    el.dataset.kategori = ent.kategori;
    el.style.display = 'flex';
    el.style.transform = `translate(-50%, -100%) translate(${Math.round(sx)}px, ${Math.round(sy)}px)`;
    el.style.zIndex = ent.tingkat === 'error' ? '15' : (ent.tingkat === 'stuck' ? '14' : (ent.kategori === 'karakter' ? '12' : '11'));

    const teksKunci = `${tagTingkat}|${ent.nama}|${ent.status}|${subTeks}`;
    if (el.dataset.kunci !== teksKunci) {
      el.dataset.kunci = teksKunci;
      el.innerHTML = `<span class="barisJudulStatus"><i class="titikStatus"></i><b>${ent.nama}</b><em class="tagKatStatus">${tagTingkat}</em></span><span class="barisAktifStatus">${ent.status}</span>${subTeks ? `<span class="barisValStatus">${subTeks}</span>` : ''}`;
    }
  }

  for (const [id, el] of _poolBadgeStatus.entries()) {
    if (!idTerlihat.has(id)) {
      el.style.display = 'none';
    }
  }
  return hasil;
}

