// ============================================================================
// DASAR PONDASI & PELATARAN LAHAN BANGUNAN (dunia/dasar_pondasi.js)
// Membangun pelat pondasi bertepi lengkung halus dengan kanstin miring menyatu
// ke rumput serta mendaftarkan kotak kolisi 3D lantai agar sepatu & kendaraan
// menapak kokoh tepat di atas pondasi (y = 0.08m) tanpa pernah tembus.
// ============================================================================

const ATURAN_PONDASI = {
  kota: {
    warnaUtama: 0xd5cfc1,
    warnaKanstin: 0x8e959c,
    tebalKanstin: 0.22,
    radiusSudut: 2.2
  },
  alam: {
    warnaUtama: 0xcab892,
    warnaKanstin: 0x8a7e67,
    tebalKanstin: 0.22,
    radiusSudut: 2.6
  },
  industri: {
    warnaUtama: 0xaab1b9,
    warnaKanstin: 0x727982,
    tebalKanstin: 0.24,
    radiusSudut: 1.8
  }
};

function pilihGayaPondasi(namaLokasi) {
  if (namaLokasi === 'Pabrik' || namaLokasi === 'Bandara') return ATURAN_PONDASI.industri;
  if (namaLokasi === 'Pos ronda' || namaLokasi === 'Warung' || namaLokasi === 'Taman bermain' || namaLokasi === 'Camping ground' || namaLokasi === 'Lapangan' || namaLokasi === 'Peternakan') {
    return ATURAN_PONDASI.alam;
  }
  return ATURAN_PONDASI.kota;
}

function _buatGeometriPelatLengkung(THREE, w, d, rSudut, tinggi, bevel = 0.08, bevelLebar) {
  if (typeof THREE.Shape !== 'function' || typeof THREE.ExtrudeGeometry !== 'function') {
    const g = new THREE.BoxGeometry(w, tinggi, d);
    return { geo: g, memakaiEkstrusi: false };
  }
  const hw = w * 0.5, hd = d * 0.5;
  const r = Math.min(rSudut, hw * 0.35, hd * 0.35);
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hd);
  s.lineTo(hw - r, -hd);
  s.quadraticCurveTo(hw, -hd, hw, -hd + r);
  s.lineTo(hw, hd - r);
  s.quadraticCurveTo(hw, hd, hw - r, hd);
  s.lineTo(-hw + r, hd);
  s.quadraticCurveTo(-hw, hd, -hw, hd - r);
  s.lineTo(-hw, -hd + r);
  s.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
  s.closePath();

  const bLebar = bevelLebar !== undefined ? bevelLebar : bevel * 1.4;
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: Math.max(0.02, tinggi - bevel * 2),
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bLebar,
    bevelSegments: 3,
    curveSegments: 12
  });
  if (typeof geo.rotateX === 'function') geo.rotateX(Math.PI / 2);
  if (typeof geo.computeVertexNormals === 'function') geo.computeVertexNormals();
  return { geo, memakaiEkstrusi: true };
}

function buatDasarPondasi(THREE, grup, lokasi, opsi = {}) {
  if (!lokasi || !lokasi.r) return null;
  const wLahan = lokasi.w || lokasi.r * 2;
  const dLahan = lokasi.d || lokasi.r * 2;
  const gaya = pilihGayaPondasi(lokasi.nama);
  const bahan = opsi.bahan || (w => new THREE.MeshLambertMaterial({ color: w }));

  const wadah = new THREE.Group();
  wadah.position.set(lokasi.x, 0, lokasi.z);
  grup.add(wadah);

  // 1. Apron kanstin pembatas tepi luar ber-bevel lebar agar menyatu lembut ke medan rumput
  const { geo: geoKanstin, memakaiEkstrusi } = _buatGeometriPelatLengkung(
    THREE, wLahan + 0.15, dLahan + 0.15, gaya.radiusSudut + 0.25, gaya.tebalKanstin, 0.06, 0.32
  );
  const kanstin = new THREE.Mesh(geoKanstin, bahan(gaya.warnaKanstin));
  kanstin.position.set(0, memakaiEkstrusi ? 0.065 - 0.06 : -0.02, 0);
  wadah.add(kanstin);

  // 2. Pelat perkerasan utama pondasi bangunan (permukaan atas presisi di y = 0.08m)
  const { geo: geoPelat, memakaiEkstrusi: eksPelat } = _buatGeometriPelatLengkung(
    THREE, wLahan - 0.18, dLahan - 0.18, gaya.radiusSudut, 0.16, 0.025, 0.08
  );
  const pelat = new THREE.Mesh(geoPelat, bahan(gaya.warnaUtama));
  pelat.position.set(0, eksPelat ? 0.08 - 0.025 : 0.00, 0);
  wadah.add(pelat);

  // 3. Kolisi 3D lantai pondasi agar karakter/sepatu menapak kokoh & konsisten 1:1
  if (typeof tambahKolisi3D === 'function' && opsi.tanpaKolisi !== true) {
    tambahKolisi3D(lokasi.x, -0.10, lokasi.z, wLahan - 0.1, 0.18, dLahan - 0.1, { kategori: 'lantai' });
    tambahKolisi3D(lokasi.x, -0.14, lokasi.z, wLahan + 0.65, 0.19, dLahan + 0.65, { kategori: 'lantai' });
  }

  return wadah;
}
