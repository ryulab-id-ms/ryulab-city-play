// ============================================================================
// SISTEM EVAKUASI PENGHUNI BANGUNAN SAAT KEBAKARAN (sistem/evakuasi_kebakaran.js)
// - Berlaku universal untuk SEMUA bangunan berpenghuni (Warung, Supermarket,
//   Pasar, Barbershop, RS, Sekolah, Kantor Polisi, RYULAB Tower, Pabrik, dll).
// - Penghuni TIDAK pernah ikut terbakar/hangus: langsung lari keluar lewat
//   pintu fungsional terdekat menuju zona aman di luar, menoleh ke arah api,
//   dan menonton pemadaman sambil panik (`panik_kebakaran`) atau menangis
//   (`menangis_duka` untuk pemilik utama seperti Ibu Warung!).
// - Setelah Damkar padam & Tukang Bangunan selesai renovasi, penghuni berjalan
//   kembali masuk lewat pintu menuju posisi kerja asalnya.
// ============================================================================

const DAFTAR_EVAKUASI_API = [];
const _setAktorEvakuasiApi = new Set();

const _TOKOH_PEMILIK_MENANGIS = new Set([
  'Ibu Warung', 'Kasir', 'Pedagang Ikan', 'Pedagang Ayam Potong',
  'Pedagang Sayur & Buah', 'Pedagang Tahu & Tempe', 'Pedagang Kelapa',
  'Pedagang Beras & Telur', 'Tukang Cukur', 'Tukang Tambal Ban',
  'Receptionist', 'Resepsionis Bengkel', 'Resepsionis', 'Kepala Sekolah'
]);

function _sudutEvak(dari, ke) {
  let d = ke - dari;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function _posDuniaAktorEvak(aktor) {
  if (!aktor || !aktor.position) return { x: 0, y: 0, z: 0 };
  const p = aktor.parent && aktor.parent.position ? aktor.parent.position : { x: 0, y: 0, z: 0 };
  return {
    x: p.x + (aktor.position.x || 0),
    y: p.y + (aktor.position.y || 0),
    z: p.z + (aktor.position.z || 0)
  };
}

function _setPosDuniaAktorEvak(aktor, wx, wy, wz) {
  if (!aktor || !aktor.position) return;
  const p = aktor.parent && aktor.parent.position ? aktor.parent.position : { x: 0, y: 0, z: 0 };
  aktor.position.set(wx - p.x, wy - p.y, wz - p.z);
}

function _cariPintuKeluarTerdekat(wx, wz, cx, cz, radius) {
  if (typeof DAFTAR_PINTU === 'undefined' || !Array.isArray(DAFTAR_PINTU)) return null;
  let terbaik = null;
  let dMin = Math.max(16, radius + 12);
  for (const pt of DAFTAR_PINTU) {
    if (!pt || typeof pt.xDunia !== 'number' || typeof pt.zDunia !== 'number') continue;
    const dPusat = Math.hypot(pt.xDunia - cx, pt.zDunia - cz);
    if (dPusat > Math.max(18, radius + 12)) continue;
    const d = Math.hypot(pt.xDunia - wx, pt.zDunia - wz);
    if (d < dMin) {
      dMin = d;
      terbaik = pt;
    }
  }
  return terbaik;
}

function _terkandungDalamGrup(node, daftarGrup) {
  if (!node || !Array.isArray(daftarGrup) || !daftarGrup.length) return false;
  let cur = node.parent;
  let guard = 0;
  while (cur && guard++ < 12) {
    if (daftarGrup.includes(cur)) return true;
    cur = cur.parent;
  }
  return false;
}

function bersihkanEvakuasiKebakaran() {
  for (const ev of DAFTAR_EVAKUASI_API) {
    if (ev.aktor && ev.aktor.position) {
      ev.aktor.position.set(ev.asalLokal.x, ev.asalLokal.y, ev.asalLokal.z);
      if (ev.aktor.rotation) ev.aktor.rotation.y = ev.asalRotY;
      if (ev.aktor.userData) {
        delete ev.aktor.userData._evakuasiApi;
        delete ev.aktor.userData._mimikPaksa;
      }
    }
  }
  DAFTAR_EVAKUASI_API.length = 0;
  _setAktorEvakuasiApi.clear();
}

function apakahAktorEvakuasiApi(aktor) {
  return Boolean(aktor && _setAktorEvakuasiApi.has(aktor));
}

function mulaiEvakuasiKebakaran(kasus) {
  if (!kasus) return [];
  const cx = Number(kasus.x) || 0;
  const cz = Number(kasus.z) || 0;
  const radius = Math.max(4.5, Number(kasus.radius) || 6.0);
  const grupBangunan = Array.isArray(kasus.grupBangunan) ? kasus.grupBangunan : [];
  const kandidat = [];

  if (typeof AKTOR_BANGUNAN !== 'undefined' && Array.isArray(AKTOR_BANGUNAN)) {
    for (const ak of AKTOR_BANGUNAN) {
      if (!ak || !ak.position || _setAktorEvakuasiApi.has(ak)) continue;
      // Jangan evakuasi Damkar atau Tukang Bangunan yang memang bertugas memadamkan/renovasi
      if (typeof apakahAktorDamkar === 'function' && apakahAktorDamkar(ak)) continue;
      if (typeof apakahAktorTukangBangunan === 'function' && apakahAktorTukangBangunan(ak)) continue;
      const nm = (ak.userData && (ak.userData.namaTokoh || ak.userData.nama)) || '';
      if (nm === 'Pemadam' || nm === 'Supir Damkar' || nm === 'Tukang Bangunan') continue;

      const dalamGrup = _terkandungDalamGrup(ak, grupBangunan);
      const pw = _posDuniaAktorEvak(ak);
      const d = Math.hypot(pw.x - cx, pw.z - cz);
      if (dalamGrup || d <= radius + 4.5) {
        // Pastikan material aktor selalu bersih dari efek hangus
        if (typeof pulihkanMaterialBangunan === 'function') pulihkanMaterialBangunan([ak]);
        kandidat.push({ aktor: ak, pw, nm });
      }
    }
  }

  const hasilBaru = [];
  const total = Math.max(1, kandidat.length);
  for (let i = 0; i < kandidat.length; i++) {
    const { aktor, pw, nm } = kandidat[i];
    const pintu = _cariPintuKeluarTerdekat(pw.x, pw.z, cx, cz, radius);

    // Sebar titik aman di sisi kanan/kiri depan bangunan (hindari tengah z+radius+7.2 tempat truk Damkar!)
    const sisi = i % 2 === 0 ? 1 : -1;
    const baris = Math.floor(i / 2);
    const jarakSamping = Math.min(11.5, Math.max(5.8, radius * 0.85)) + baris * 1.45;
    const jarakDepan = radius + 6.8 + (baris % 2) * 1.6;
    const amanX = cx + sisi * jarakSamping;
    const amanZ = cz + jarakDepan;

    const ruteKeluar = [];
    if (pintu) {
      // Keluar tegak lurus melewati pintu fungsional (mis. Pintu Dapur Warung Kopi di sisi +X!)
      const dxP = pintu.xDunia - cx;
      const dzP = pintu.zDunia - cz;
      const lP = Math.hypot(dxP, dzP) || 1;
      const nx = dxP / lP, nz = dzP / lP;
      ruteKeluar.push({ x: pintu.xDunia - nx * 0.9, z: pintu.zDunia - nz * 0.9 });
      ruteKeluar.push({ x: pintu.xDunia + nx * 1.8, z: pintu.zDunia + nz * 1.8 });
    }
    ruteKeluar.push({ x: amanX, z: amanZ });

    const menangis = _TOKOH_PEMILIK_MENANGIS.has(nm) || i === 0;
    const animAman = menangis ? 'menangis_duka' : 'panik_kebakaran';
    const mimikAman = menangis ? 'menangis' : 'panik';

    const ent = {
      lokasi: kasus.nama,
      cx, cz,
      aktor,
      nama: (aktor.userData && aktor.userData.nama) || nm || 'Penghuni',
      asalLokal: { x: aktor.position.x, y: aktor.position.y, z: aktor.position.z },
      asalDunia: { x: pw.x, y: pw.y, z: pw.z },
      asalRotY: aktor.rotation ? aktor.rotation.y : 0,
      ruteKeluar,
      ruteMasuk: ruteKeluar.slice(0, -1).reverse().concat([{ x: pw.x, z: pw.z }]),
      idxRute: 0,
      amanX,
      amanZ,
      fase: 'lari_keluar', // 'lari_keluar' | 'menonton_panik' | 'kembali_masuk'
      animAman,
      mimikAman
    };
    aktor.userData = aktor.userData || {};
    aktor.userData._evakuasiApi = ent;
    aktor.userData._gerakAktif = 'lari';
    aktor.userData._mimikPaksa = 'panik';
    _setAktorEvakuasiApi.add(aktor);
    DAFTAR_EVAKUASI_API.push(ent);
    hasilBaru.push(ent);
  }
  return hasilBaru;
}

function akhiriEvakuasiKebakaran(namaLokasi = null) {
  for (const ev of DAFTAR_EVAKUASI_API) {
    if (namaLokasi && ev.lokasi !== namaLokasi) continue;
    if (ev.fase !== 'kembali_masuk') {
      ev.fase = 'kembali_masuk';
      ev.idxRute = 0;
      if (ev.aktor && ev.aktor.userData) ev.aktor.userData._mimikPaksa = 'senyum';
    }
  }
}

function perbaruiEvakuasiKebakaran(dt, waktu = 0) {
  if (!DAFTAR_EVAKUASI_API.length) return;
  const step = Math.min(Math.max(dt || 0, 0), 0.12);
  const yFn = typeof tinggiPermukaanPeta === 'function' ? tinggiPermukaanPeta : (() => 0.14);

  for (let i = DAFTAR_EVAKUASI_API.length - 1; i >= 0; i--) {
    const ev = DAFTAR_EVAKUASI_API[i];
    const ak = ev.aktor;
    if (!ak || !ak.position) {
      if (ak) _setAktorEvakuasiApi.delete(ak);
      DAFTAR_EVAKUASI_API.splice(i, 1);
      continue;
    }
    if (typeof apakahAktorTakBerdayaPertarungan === 'function' && apakahAktorTakBerdayaPertarungan(ak)) {
      continue;
    }

    const pw = _posDuniaAktorEvak(ak);

    if (ev.fase === 'lari_keluar') {
      const wp = ev.ruteKeluar[Math.min(ev.idxRute, ev.ruteKeluar.length - 1)];
      const dx = wp.x - pw.x;
      const dz = wp.z - pw.z;
      const dist = Math.hypot(dx, dz);
      const kec = 4.9;
      if (dist <= 0.30) {
        if (ev.idxRute + 1 < ev.ruteKeluar.length) {
          ev.idxRute += 1;
        } else {
          const wy = Math.max(0.12, yFn(ev.amanX, ev.amanZ) ?? 0.14);
          _setPosDuniaAktorEvak(ak, ev.amanX, wy, ev.amanZ);
          ev.fase = 'menonton_panik';
        }
      } else {
        const s = Math.min(dist, kec * step);
        const nx = pw.x + (dx / dist) * s;
        const nz = pw.z + (dz / dist) * s;
        const ny = Math.max(0.12, yFn(nx, nz) ?? 0.14);
        _setPosDuniaAktorEvak(ak, nx, ny, nz);
        if (ak.rotation) ak.rotation.y += _sudutEvak(ak.rotation.y, Math.atan2(dx, dz)) * Math.min(1, step * 12);
      }
      ak.userData._gerakAktif = 'lari';
      ak.userData._mimikPaksa = 'panik';
      if (typeof animasikan === 'function') animasikan(ak, 'lari', waktu * 1.25 + i * 0.4, step);
    } else if (ev.fase === 'menonton_panik') {
      const rotKeApi = Math.atan2(ev.cx - pw.x, ev.cz - pw.z);
      if (ak.rotation) ak.rotation.y += _sudutEvak(ak.rotation.y, rotKeApi) * Math.min(1, step * 8);
      const namaAnim = (typeof DAFTAR_ANIMASI !== 'undefined' && DAFTAR_ANIMASI[ev.animAman])
        ? ev.animAman
        : 'panik_kebakaran';
      ak.userData._gerakAktif = namaAnim;
      ak.userData._mimikPaksa = ev.mimikAman;
      if (typeof animasikan === 'function') animasikan(ak, namaAnim, waktu + i * 0.7, step);
    } else if (ev.fase === 'kembali_masuk') {
      const wp = ev.ruteMasuk[Math.min(ev.idxRute, ev.ruteMasuk.length - 1)];
      const dx = wp.x - pw.x;
      const dz = wp.z - pw.z;
      const dist = Math.hypot(dx, dz);
      const kec = 2.8;
      if (dist <= 0.28) {
        if (ev.idxRute + 1 < ev.ruteMasuk.length) {
          ev.idxRute += 1;
        } else {
          // Pulih tepat ke posisi kerja awal
          ak.position.set(ev.asalLokal.x, ev.asalLokal.y, ev.asalLokal.z);
          if (ak.rotation) ak.rotation.y = ev.asalRotY;
          delete ak.userData._evakuasiApi;
          delete ak.userData._mimikPaksa;
          _setAktorEvakuasiApi.delete(ak);
          DAFTAR_EVAKUASI_API.splice(i, 1);
          continue;
        }
      } else {
        const s = Math.min(dist, kec * step);
        const nx = pw.x + (dx / dist) * s;
        const nz = pw.z + (dz / dist) * s;
        const ny = Math.max(0.12, yFn(nx, nz) ?? 0.14);
        _setPosDuniaAktorEvak(ak, nx, ny, nz);
        if (ak.rotation) ak.rotation.y += _sudutEvak(ak.rotation.y, Math.atan2(dx, dz)) * Math.min(1, step * 10);
        ak.userData._gerakAktif = 'jalan';
        if (typeof animasikan === 'function') animasikan(ak, 'jalan', waktu + i * 0.3, step);
      }
    }

    // Terapkan ekspresi wajah panik / menangis (dengan air mata!)
    if (typeof perbaruiFaceRig === 'function' && ak.userData && ak.userData.faceRig) {
      perbaruiFaceRig(ak, {
        mimik: ak.userData._mimikPaksa || 'panik',
        kedipAuto: true,
        berbicara: ev.fase === 'menonton_panik'
      }, step, waktu);
    }
  }
}

function ambilRingkasanEvakuasiApi() {
  return {
    jumlah: DAFTAR_EVAKUASI_API.length,
    daftar: DAFTAR_EVAKUASI_API.map(e => ({
      nama: e.nama,
      lokasi: e.lokasi,
      fase: e.fase,
      anim: e.animAman,
      mimik: e.mimikAman
    }))
  };
}

