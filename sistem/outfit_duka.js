// ============================================================================
// SISTEM OUTFIT DUKA SERBA HITAM TERISOLASI (sistem/outfit_duka.js)
// - Mengubah pakaian NPC pelayat menjadi SERBA HITAM (#14161a / #0d0f13)
//   dengan meng-CLONE material hanya pada meshPakaian (TIDAK pernah mengubah
//   shared cache _cacheAsetKarakter, kulit, wajah, mata, mulut, atau rambut!).
// - Memasang sementara kacamata hitam (kacamataHitamDuka) pada kepala karakter
//   dan payung hitam (payungHitam) terbuka di tangan kiri untuk sebagian pelayat.
// - pulihkanOutfitDuka(): mengembalikan tepat _matAsliOutfit + dispose() clone
//   saat NPC pulang ke Perumahan setelah prosesi pemakaman selesai.
// ============================================================================

const _aktorBeroutfitDuka = new Set();

function _cloneMatDuka(mat, hexTarget) {
  if (!mat) return null;
  if (typeof mat.clone === 'function') {
    const klon = mat.clone();
    if (klon.color && typeof klon.color.setHex === 'function') {
      klon.color.setHex(hexTarget);
    } else {
      klon.color = hexTarget;
    }
    klon._isClonedDuka = true;
    return klon;
  }
  // Fallback aman untuk mock THREE di uji.js
  return Object.assign({}, mat, {
    color: {
      r: ((hexTarget >> 16) & 255) / 255,
      g: ((hexTarget >> 8) & 255) / 255,
      b: (hexTarget & 255) / 255,
      getHex() { return hexTarget; },
      setHex() {}
    },
    _hexDuka: hexTarget,
    _isClonedDuka: true,
    dispose() { this._disposed = true; }
  });
}

function terapkanOutfitDuka(aktor, THREE, opsi = {}) {
  if (!aktor || !aktor.userData) return false;
  const pakaiPayung = Boolean(opsi.payung);
  const pakaiKacamata = opsi.kacamata !== false;

  // 1. Ganti material HANYA pada daftar meshPakaian (terisolasi per aktor!)
  const daftarPakaian = Array.isArray(aktor.userData.meshPakaian) ? aktor.userData.meshPakaian : [];
  for (let i = 0; i < daftarPakaian.length; i++) {
    const item = daftarPakaian[i];
    const m = item && item.mesh;
    if (!m || !m.material) continue;
    m.userData = m.userData || {};
    if (!m.userData._matAsliOutfit) {
      m.userData._matAsliOutfit = m.material;
      const hex = item.tipe === 'gelap' ? 0x0d0f13 : (item.tipe === 'aksen' ? 0x262b34 : 0x14161a);
      const klon = _cloneMatDuka(m.material, hex);
      m.userData._matDukaClone = klon;
      m.material = klon;
    }
  }

  // 2. Pasang kacamata hitam sementara di wajah karakter
  const s = aktor.userData.sendi;
  if (pakaiKacamata && THREE && s && s.kepala && !aktor.userData._kacamataDuka &&
      typeof buatProperti === 'function' && typeof DAFTAR_PROPERTI !== 'undefined' && DAFTAR_PROPERTI.kacamataHitamDuka) {
    const km = buatProperti('kacamataHitamDuka', THREE, s.kepala, {
      x: 0, y: 0.03, z: 0.34, skala: 1.0, tanpaLOD: true
    });
    if (km) km.userData._adalahAksesoriDuka = true;
    aktor.userData._kacamataDuka = km;
  }

  // 3. Pasang payung hitam terbuka di tangan kiri jika diminta
  if (pakaiPayung && THREE && s && s.lenganKiri && s.lenganKiri.siku && !aktor.userData._payungDuka &&
      typeof buatProperti === 'function' && typeof DAFTAR_PROPERTI !== 'undefined' && DAFTAR_PROPERTI.payungHitam) {
    const py = buatProperti('payungHitam', THREE, s.lenganKiri.siku, {
      x: 0.02, y: -0.26, z: 0.14, skala: 1.15, tanpaLOD: true
    });
    if (py && py.rotation) py.rotation.set(2.04, 0, -0.08); // tegak lurus melindungi kepala saat animasi pegang_payung_hitam!
    aktor.userData._payungDuka = py;
  }
  if (aktor.userData._payungDuka) {
    aktor.userData._payungDuka.visible = pakaiPayung;
  }

  // Sembunyikan sementara tas belanja / alat profesi harian saat melayat
  if (aktor.userData.alatTasBelanja) {
    aktor.userData._tasVisAsli = aktor.userData.alatTasBelanja.visible;
    aktor.userData.alatTasBelanja.visible = false;
  }

  aktor.userData._pakaiOutfitDuka = true;
  aktor.userData._bawaPayungDuka = pakaiPayung;
  _aktorBeroutfitDuka.add(aktor);
  return true;
}

function aturPayungDuka(aktor, tampil) {
  if (!aktor || !aktor.userData) return;
  if (aktor.userData._payungDuka) aktor.userData._payungDuka.visible = Boolean(tampil);
  aktor.userData._bawaPayungDuka = Boolean(tampil && aktor.userData._payungDuka);
}

function pulihkanOutfitDuka(aktor) {
  if (!aktor || !aktor.userData) return false;
  const daftarPakaian = Array.isArray(aktor.userData.meshPakaian) ? aktor.userData.meshPakaian : [];
  for (let i = 0; i < daftarPakaian.length; i++) {
    const item = daftarPakaian[i];
    const m = item && item.mesh;
    if (!m || !m.userData || !m.userData._matAsliOutfit) continue;
    const klon = m.userData._matDukaClone;
    m.material = m.userData._matAsliOutfit;
    if (klon && typeof klon.dispose === 'function') klon.dispose();
    delete m.userData._matAsliOutfit;
    delete m.userData._matDukaClone;
  }

  if (aktor.userData._kacamataDuka) {
    const km = aktor.userData._kacamataDuka;
    if (km.parent && typeof km.parent.remove === 'function') km.parent.remove(km);
    km.visible = false;
    delete aktor.userData._kacamataDuka;
  }
  if (aktor.userData._payungDuka) {
    const py = aktor.userData._payungDuka;
    if (py.parent && typeof py.parent.remove === 'function') py.parent.remove(py);
    py.visible = false;
    delete aktor.userData._payungDuka;
  }
  if (aktor.userData.alatTasBelanja && aktor.userData._tasVisAsli !== undefined) {
    aktor.userData.alatTasBelanja.visible = aktor.userData._tasVisAsli;
    delete aktor.userData._tasVisAsli;
  }

  delete aktor.userData._pakaiOutfitDuka;
  delete aktor.userData._bawaPayungDuka;
  _aktorBeroutfitDuka.delete(aktor);
  return true;
}

function pulihkanSemuaOutfitDuka() {
  const daftar = Array.from(_aktorBeroutfitDuka);
  for (const ak of daftar) pulihkanOutfitDuka(ak);
  _aktorBeroutfitDuka.clear();
  return daftar.length;
}

function jumlahAktorBeroutfitDuka() {
  return _aktorBeroutfitDuka.size;
}

