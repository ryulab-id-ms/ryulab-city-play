// ============================================================================
// SISTEM PANTAI, MEKANISME OMBAK KECIL, & AKTIVITAS 25 NPC PANTAI (sistem/pantai.js)
// Mengatur animasi gelombang ombak kecil permukaan air laut, buih ombak yang
// menyapu bibir pasir putih, serta aktivitas realtime pengunjung berjemur,
// perenang, peselancar di atas papan selancar, dan penjaga pantai.
// ============================================================================

const SISTEM_PANTAI = {
  aktif: false,
  pusat: { x: -255, z: 295 },
  mukaAir: -1.2,
  zBibirPantai: 303,
  ombakMesh: null,
  ombakDasar: null,
  buihList: [],
  daftarNpc: [],
  setAktor: new Set(),
  waktuTerakhir: 0
};

function bersihkanSistemPantai() {
  SISTEM_PANTAI.aktif = false;
  SISTEM_PANTAI.ombakMesh = null;
  SISTEM_PANTAI.ombakDasar = null;
  SISTEM_PANTAI.buihList = [];
  SISTEM_PANTAI.daftarNpc = [];
  SISTEM_PANTAI.setAktor.clear();
  SISTEM_PANTAI.waktuTerakhir = 0;
}

// Hitung elevasi vertikal ombak kecil pantai pada koordinat dunia (x, z) di detik `waktu`
function hitungTinggiOmbakPantai(x, z, waktu = 0) {
  const zBibir = SISTEM_PANTAI.zBibirPantai;
  // Ombak semakin tenang saat mendekati bibir pasir putih (z mendekati zBibir)
  const faktorDalam = Math.max(0.15, Math.min(1.0, (z - (zBibir - 3)) / 18));
  const ombakUtama = Math.sin(z * 0.24 + waktu * 2.15 + Math.sin(x * 0.045) * 0.85) * 0.16;
  const riakSamping = Math.cos(x * 0.14 - waktu * 1.55 + z * 0.09) * 0.07;
  const riakKecil = Math.sin((x + z) * 0.28 + waktu * 2.95) * 0.04;
  return (ombakUtama + riakSamping + riakKecil) * faktorDalam;
}

function daftarkanSistemPantai(konfig = {}) {
  bersihkanSistemPantai();
  SISTEM_PANTAI.aktif = true;
  if (konfig.pusat) SISTEM_PANTAI.pusat = { x: konfig.pusat.x, z: konfig.pusat.z };
  if (typeof konfig.mukaAir === 'number') SISTEM_PANTAI.mukaAir = konfig.mukaAir;
  if (typeof konfig.zBibirPantai === 'number') SISTEM_PANTAI.zBibirPantai = konfig.zBibirPantai;
  SISTEM_PANTAI.ombakMesh = konfig.ombakMesh || null;
  SISTEM_PANTAI.buihList = Array.isArray(konfig.buihList) ? konfig.buihList : [];
  SISTEM_PANTAI.daftarNpc = Array.isArray(konfig.daftarNpc) ? konfig.daftarNpc : [];
  for (const ent of SISTEM_PANTAI.daftarNpc) {
    if (ent && ent.aktor) SISTEM_PANTAI.setAktor.add(ent.aktor);
  }

  // Simpan koordinat dasar vertex permukaan air laut untuk animasi ombak kecil realtime
  const mesh = SISTEM_PANTAI.ombakMesh;
  if (mesh && mesh.geometry && mesh.geometry.attributes && mesh.geometry.attributes.position) {
    const attr = mesh.geometry.attributes.position;
    const count = attr.count || 0;
    const dasar = [];
    for (let i = 0; i < count; i++) {
      const vx = typeof attr.getX === 'function' ? attr.getX(i) : 0;
      const vy = typeof attr.getY === 'function' ? attr.getY(i) : 0;
      const vz = typeof attr.getZ === 'function' ? attr.getZ(i) : 0;
      dasar.push([vx, vy, vz]);
    }
    SISTEM_PANTAI.ombakDasar = dasar;
  }
  return SISTEM_PANTAI;
}

function apakahAktorPantai(aktor) {
  return !!(aktor && SISTEM_PANTAI.setAktor.has(aktor));
}

function perbaruiSistemPantai(dt, waktu = 0) {
  if (!SISTEM_PANTAI.aktif) return;
  const t = typeof waktu === 'number' && Number.isFinite(waktu) ? waktu : (SISTEM_PANTAI.waktuTerakhir + (dt || 0.016));
  SISTEM_PANTAI.waktuTerakhir = t;

  const pxPusat = SISTEM_PANTAI.pusat.x;
  const pzPusat = SISTEM_PANTAI.pusat.z;

  // 1. Animasi vertex permukaan laut dengan ombak kecil bergulung ke bibir pasir putih
  const mesh = SISTEM_PANTAI.ombakMesh;
  if (mesh && mesh.geometry && mesh.geometry.attributes && mesh.geometry.attributes.position) {
    const attr = mesh.geometry.attributes.position;
    const dasar = SISTEM_PANTAI.ombakDasar;
    const offX = pxPusat + (mesh.position ? mesh.position.x : 0);
    const offZ = pzPusat + (mesh.position ? mesh.position.z : 0);
    if (dasar && dasar.length === (attr.count || 0)) {
      for (let i = 0; i < dasar.length; i++) {
        const [bx, by, bz] = dasar[i];
        const dy = hitungTinggiOmbakPantai(offX + bx, offZ + bz, t);
        if (typeof attr.setY === 'function') attr.setY(i, by + dy);
        else if (typeof attr.setXYZ === 'function') attr.setXYZ(i, bx, by + dy, bz);
      }
      attr.needsUpdate = true;
      if (typeof mesh.geometry.computeVertexNormals === 'function') {
        mesh.geometry.computeVertexNormals();
      }
    }
  }

  // 2. Animasi garis buih putih ombak kecil menyapu tepi pasir & surut kembali
  for (let i = 0; i < SISTEM_PANTAI.buihList.length; i++) {
    const b = SISTEM_PANTAI.buihList[i];
    if (!b || !b.mesh || !b.mesh.position) continue;
    const siklus = (t * 0.28 + b.fase) % 1; // 0 = datang dari laut, 1 = pecah & surut di pasir
    const maju = Math.sin(siklus * Math.PI); // melengkung halus maju lalu surut
    b.mesh.position.z = b.zAwal - maju * b.jarakSapu;
    b.mesh.position.y = b.yDasar + Math.sin(siklus * Math.PI) * 0.14;
    if (b.mesh.scale) {
      b.mesh.scale.z = 0.7 + maju * 0.85;
    }
    if (b.mesh.material && typeof b.mesh.material.opacity === 'number') {
      b.mesh.material.opacity = Math.max(0.08, Math.min(0.82, Math.sin(siklus * Math.PI) * 0.78));
    }
  }

  // 3. Animasi seluruh 25 NPC Pantai sesuai aktivitas masing-masing
  const adaAnimasi = typeof animasikan === 'function';
  for (let i = 0; i < SISTEM_PANTAI.daftarNpc.length; i++) {
    const ent = SISTEM_PANTAI.daftarNpc[i];
    if (!ent || !ent.aktor || !ent.aktor.position) continue;
    const aktor = ent.aktor;
    const fase = ent.fase || 0;

    if (ent.peranPantai === 'berjemur') {
      if (adaAnimasi) animasikan(aktor, 'berjemur', t + fase);
    } else if (ent.peranPantai === 'berenang') {
      const sud = t * (ent.kecepatan || 0.42) + fase;
      const rx = ent.radiusX || 4.8;
      const rz = ent.radiusZ || 2.8;
      const nx = ent.pusatX + Math.cos(sud) * rx;
      const nz = ent.pusatZ + Math.sin(sud) * rz;
      const dx = -Math.sin(sud) * rx;
      const dz = Math.cos(sud) * rz;
      const hOmbak = hitungTinggiOmbakPantai(nx, nz, t);
      const yAir = SISTEM_PANTAI.mukaAir + hOmbak - (ent.benamY || 0.56);
      aktor.position.x = nx;
      aktor.position.y = yAir;
      aktor.position.z = nz;
      if (aktor.rotation) aktor.rotation.y = Math.atan2(dx, dz);
      // Bergantian alami antara berenang gaya bebas & mengambang santai menikmati ombak
      const modeAir = Math.sin(t * 0.35 + fase * 1.7) > -0.35 ? 'berenang' : 'mengambang';
      if (adaAnimasi) animasikan(aktor, modeAir, t + fase);
    } else if (ent.peranPantai === 'peselancar') {
      // Peselancar meluncur membelah ombak kecil secara diagonal lalu berputar halus
      const sud = t * (ent.kecepatan || 0.55) + fase;
      const rx = ent.radiusX || 11.5;
      const rz = ent.radiusZ || 4.2;
      const nx = ent.pusatX + Math.sin(sud) * rx;
      const nz = ent.pusatZ + Math.sin(sud * 2) * rz * 0.5;
      const dx = Math.cos(sud) * rx;
      const dz = Math.cos(sud * 2) * rz;
      const arahY = Math.atan2(dx, dz);
      const hOmbak = hitungTinggiOmbakPantai(nx, nz, t);
      const hDepan = hitungTinggiOmbakPantai(nx + Math.sin(arahY) * 0.8, nz + Math.cos(arahY) * 0.8, t);
      const yOmbak = SISTEM_PANTAI.mukaAir + hOmbak + 0.04;
      const pitchOmbak = Math.max(-0.22, Math.min(0.22, (hOmbak - hDepan) * 0.85));
      const rollOmbak = Math.cos(sud) * 0.14;

      if (ent.papan && ent.papan.position) {
        ent.papan.position.x = nx;
        ent.papan.position.y = yOmbak;
        ent.papan.position.z = nz;
        if (ent.papan.rotation) {
          ent.papan.rotation.x = pitchOmbak;
          ent.papan.rotation.y = arahY;
          ent.papan.rotation.z = rollOmbak;
        }
      }
      aktor.position.x = nx;
      aktor.position.y = yOmbak + 0.08;
      aktor.position.z = nz;
      if (aktor.rotation) {
        aktor.rotation.y = arahY;
      }
      if (adaAnimasi) animasikan(aktor, 'berselancar', t + fase);
    } else if (ent.peranPantai === 'penjaga_menara') {
      if (adaAnimasi) animasikan(aktor, 'jaga_pantai', t + fase);
    } else if (ent.peranPantai === 'penjaga_patroli') {
      // Penjaga Pantai berpatroli sepanjang bibir pasir putih & berhenti berkala memantau laut
      const periode = 22.0;
      const u = ((t + fase) % periode) / periode; // 0..1
      const xMin = ent.xMin !== undefined ? ent.xMin : (pxPusat - 30);
      const xMax = ent.xMax !== undefined ? ent.xMax : (pxPusat + 30);
      let px = aktor.position.x;
      let sedangJalan = false;
      let arah = 0; // menghadap +Z (ke laut) saat berhenti memantau
      if (u < 0.35) {
        const k = u / 0.35;
        px = xMin + (xMax - xMin) * k;
        sedangJalan = true;
        arah = Math.PI * 0.5;
      } else if (u < 0.50) {
        px = xMax;
        sedangJalan = false;
        arah = 0;
      } else if (u < 0.85) {
        const k = (u - 0.50) / 0.35;
        px = xMax - (xMax - xMin) * k;
        sedangJalan = true;
        arah = -Math.PI * 0.5;
      } else {
        px = xMin;
        sedangJalan = false;
        arah = 0;
      }
      aktor.position.x = px;
      if (aktor.rotation) aktor.rotation.y = arah;
      if (adaAnimasi) animasikan(aktor, sedangJalan ? 'jalan' : 'jaga_pantai', t + fase);
    }
  }
}

