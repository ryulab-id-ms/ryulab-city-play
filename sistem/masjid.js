// ============================================================================
// SISTEM MASJID: ATURAN LEPAS ALAS KAKI, MARBOT BERKEMOCENG, & SHALAT BERJAMAAH
// Mengelola:
// 1. Aturan tanpa alas kaki otomatis bagi SELURUH karakter (pemain, NPC AI,
//    maupun aktor bangunan) saat berada di dalam ruang sholat Masjid Al-Ikhlas.
// 2. Aktivitas Marbot bersih-bersih di dalam Masjid menggunakan kemoceng.
// 3. Adegan shalat berjamaah (Imam Ustadz + Makmum Haji & Jamaah) serempak di atas sajadah.
// 4. Aktivitas Muadzin menabuh bedug / adzan di serambi Masjid.
// ============================================================================

const AREA_DALAM_MASJID = {
  xPusat: -112,
  zPusat: -94,
  xMin: -121.6,
  xMax: -102.4,
  zMin: -101.6,
  zMax: -86.4
};

const SISTEM_MASJID = {
  aktif: false,
  marbot: null,
  muadzin: null,
  jamaahShalat: [],
  setAktor: new Set(),
  waktuTerakhir: 0
};

function apakahDiDalamMasjid(x, z) {
  if (!Number.isFinite(x) || !Number.isFinite(z)) return false;
  return x >= AREA_DALAM_MASJID.xMin && x <= AREA_DALAM_MASJID.xMax &&
         z >= AREA_DALAM_MASJID.zMin && z <= AREA_DALAM_MASJID.zMax;
}

function aturAlasKakiKarakter(karakter, lepas) {
  if (!karakter || !karakter.userData || !karakter.userData.alasKaki) return false;
  const info = karakter.userData.alasKaki;
  const targetLepas = info.defaultTanpa ? true : !!lepas;
  if (info.sedangLepas === targetLepas) return targetLepas;
  info.sedangLepas = targetLepas;
  karakter.userData.tanpaAlasKaki = targetLepas;
  for (const m of (info.daftarSepatu || [])) { if (m) m.visible = !targetLepas; }
  for (const m of (info.daftarTelapak || [])) { if (m) m.visible = targetLepas; }
  return targetLepas;
}

function _posisiDuniaKarakterMasjid(kar) {
  if (!kar || !kar.position) return null;
  let x = typeof kar.position.x === 'number' ? kar.position.x : 0;
  let z = typeof kar.position.z === 'number' ? kar.position.z : 0;
  let cur = kar.parent;
  let langkah = 0;
  while (cur && typeof cur !== 'function' && langkah++ < 12) {
    if (cur.position && typeof cur.position.x === 'number' && typeof cur.position.z === 'number') {
      const ry = (cur.rotation && typeof cur.rotation.y === 'number') ? cur.rotation.y : 0;
      if (ry) {
        const c = Math.cos(ry), s = Math.sin(ry);
        const nx = x * c + z * s;
        const nz = -x * s + z * c;
        x = nx; z = nz;
      }
      x += cur.position.x;
      z += cur.position.z;
    }
    cur = cur.parent;
  }
  return { x, z };
}

function terapkanAturanAlasKakiMasjid(daftarKarakter) {
  if (!daftarKarakter) return;
  const arr = Array.isArray(daftarKarakter) ? daftarKarakter : [daftarKarakter];
  for (let i = 0; i < arr.length; i++) {
    const kar = arr[i];
    if (!kar || !kar.userData || !kar.userData.alasKaki) continue;
    if (kar.userData.diDalamMasjidPermanen) {
      aturAlasKakiKarakter(kar, true);
      continue;
    }
    const pos = _posisiDuniaKarakterMasjid(kar);
    if (!pos) continue;
    aturAlasKakiKarakter(kar, apakahDiDalamMasjid(pos.x, pos.z));
  }
}

function bersihkanSistemMasjid() {
  SISTEM_MASJID.aktif = false;
  SISTEM_MASJID.marbot = null;
  SISTEM_MASJID.muadzin = null;
  SISTEM_MASJID.jamaahShalat = [];
  SISTEM_MASJID.setAktor.clear();
  SISTEM_MASJID.waktuTerakhir = 0;
}

function daftarkanSistemMasjid(konfig = {}) {
  bersihkanSistemMasjid();
  SISTEM_MASJID.aktif = true;
  SISTEM_MASJID.marbot = konfig.marbot || null;
  SISTEM_MASJID.muadzin = konfig.muadzin || null;
  SISTEM_MASJID.jamaahShalat = Array.isArray(konfig.jamaahShalat) ? konfig.jamaahShalat : [];
  if (SISTEM_MASJID.marbot && SISTEM_MASJID.marbot.aktor) {
    SISTEM_MASJID.setAktor.add(SISTEM_MASJID.marbot.aktor);
    aturAlasKakiKarakter(SISTEM_MASJID.marbot.aktor, true);
  }
  if (SISTEM_MASJID.muadzin && SISTEM_MASJID.muadzin.aktor) {
    SISTEM_MASJID.setAktor.add(SISTEM_MASJID.muadzin.aktor);
  }
  for (const jm of SISTEM_MASJID.jamaahShalat) {
    if (jm && jm.aktor) {
      SISTEM_MASJID.setAktor.add(jm.aktor);
      aturAlasKakiKarakter(jm.aktor, true);
    }
  }
  return SISTEM_MASJID;
}

function apakahAktorMasjid(aktor) {
  return !!(aktor && SISTEM_MASJID.setAktor.has(aktor));
}

function perbaruiSistemMasjid(dt, waktu = 0, konteks = {}) {
  const h = typeof dt === 'number' && Number.isFinite(dt) ? Math.min(0.1, Math.max(0.004, dt)) : 0.016;
  const t = typeof waktu === 'number' && Number.isFinite(waktu) ? waktu : (SISTEM_MASJID.waktuTerakhir + h);
  SISTEM_MASJID.waktuTerakhir = t;
  const adaAnimasi = typeof animasikan === 'function';

  // 1. Jalankan adegan Masjid (Marbot berkemoceng, Shalat Berjamaah di atas sajadah, Muadzin bedug)
  if (SISTEM_MASJID.aktif) {
    // A. Marbot berkeliling pelan membersihkan debu karpet/dinding dalam Masjid dengan kemoceng
    const mb = SISTEM_MASJID.marbot;
    if (mb && mb.aktor && mb.aktor.position) {
      const a = mb.aktor;
      const fase = t * 0.42;
      const lx = (mb.pusatX ?? -5.6) + Math.sin(fase) * (mb.radiusX ?? 1.8);
      const lz = (mb.pusatZ ?? 2.6) + Math.cos(fase * 0.7) * (mb.radiusZ ?? 1.2);
      const dx = Math.cos(fase) * (mb.radiusX ?? 1.8) * 0.42;
      const dz = -Math.sin(fase * 0.7) * (mb.radiusZ ?? 1.2) * 0.42 * 0.7;
      a.position.x = lx;
      a.position.y = mb.yDasar ?? 0.17;
      a.position.z = lz;
      if (a.rotation && (Math.abs(dx) + Math.abs(dz)) > 1e-4) {
        a.rotation.y = Math.atan2(dx, dz);
      }
      if (a.userData && a.userData.alatKemoceng) a.userData.alatKemoceng.visible = true;
      aturAlasKakiKarakter(a, true);
      if (adaAnimasi) animasikan(a, 'bersih_kemoceng', t, h);
    }

    // B. Adegan Shalat Berjamaah serempak -> Dzikir Duduk & Tausiah Imam (menjaga t < 32 selalu 'shalat')
    const siklusMasjid = ((t % 48) + 48) % 48;
    const faseDzikir = siklusMasjid >= 32;
    const waktuMasjid = (konteks && konteks.waktuHari) || 'siang';
    for (let i = 0; i < SISTEM_MASJID.jamaahShalat.length; i++) {
      const jm = SISTEM_MASJID.jamaahShalat[i];
      if (!jm || !jm.aktor) continue;
      const a = jm.aktor;
      aturAlasKakiKarakter(a, true);
      if (faseDzikir) {
        const gerakPasca = (jm.imam && waktuMasjid === 'sore') ? 'tausiah_imam' : 'dzikir_duduk';
        if (a.rotation) a.rotation.y = (jm.imam && waktuMasjid === 'sore') ? 0 : Math.PI;
        if (a.userData) a.userData._gerakAktif = gerakPasca;
        if (adaAnimasi) animasikan(a, gerakPasca, t + i * 0.3, h);
      } else {
        if (a.rotation) a.rotation.y = Math.PI; // menghadap mihrab (-Z)
        const jedaMakmum = jm.imam ? 0 : 0.25;
        if (a.userData) a.userData._gerakAktif = 'shalat';
        if (adaAnimasi) animasikan(a, 'shalat', Math.max(0, t - jedaMakmum), h);
      }
    }

    // C. Muadzin di serambi dekat bedug masjid
    const mz = SISTEM_MASJID.muadzin;
    if (mz && mz.aktor) {
      if (adaAnimasi) animasikan(mz.aktor, 'tabuh_bedug', t, h);
    }
  }

  // 2. Berlakukan aturan tanpa alas kaki untuk SELURUH karakter (Pemain + AKTOR_BANGUNAN + NPC AI) yang berada di dalam Masjid
  if (konteks && konteks.pemain) terapkanAturanAlasKakiMasjid(konteks.pemain);
  if (typeof AKTOR_BANGUNAN !== 'undefined' && Array.isArray(AKTOR_BANGUNAN)) {
    terapkanAturanAlasKakiMasjid(AKTOR_BANGUNAN);
  }
  if (typeof DAFTAR_NPC_AI !== 'undefined' && Array.isArray(DAFTAR_NPC_AI)) {
    for (let i = 0; i < DAFTAR_NPC_AI.length; i++) {
      if (DAFTAR_NPC_AI[i] && DAFTAR_NPC_AI[i].karakter) {
        terapkanAturanAlasKakiMasjid(DAFTAR_NPC_AI[i].karakter);
      }
    }
  }
}

