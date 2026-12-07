// ============================================================================
// FISIKA KOJA WADAH JARING IKAN DI AIR DANAU (sistem/phisics_koja.js)
// Mengatur gerak apung koja saat kosong vs gerak goyang/bergetar/memercikkan air
// ketika sudah terisi ikan hidup di dalam jaring koja yang tercelup di danau.
// ============================================================================

const ATURAN_PHISICS_KOJA = {
  redamanApung: 6.5,
  frekuensiGetarIkan: 7.5,
  intervalPercikanDasar: 0.42
};

function buatStateFisikaKoja(kojaMesh, opsi = {}) {
  return {
    id: opsi.id || 'koja_danau',
    mesh: kojaMesh || null,
    x: typeof opsi.x === 'number' ? opsi.x : (kojaMesh && kojaMesh.position ? kojaMesh.position.x : 0),
    yDasar: typeof opsi.yDasar === 'number' ? opsi.yDasar : -1.16,
    z: typeof opsi.z === 'number' ? opsi.z : (kojaMesh && kojaMesh.position ? kojaMesh.position.z : 0),
    fase: opsi.fase || 0,
    membukaMulut: 0,
    timerPercik: 0,
    amplitudoGerakSaatIni: 0
  };
}

function perbaruiFisikaKoja(stateKoja, dt, opsi = {}) {
  if (!stateKoja || !stateKoja.mesh) return stateKoja;
  const h = Math.min(0.08, Math.max(0.005, dt || 0.016));
  const waktu = typeof opsi.waktu === 'number' ? opsi.waktu : 0;
  const kd = stateKoja.mesh.userData && stateKoja.mesh.userData.koja;
  const jumlahIkan = kd ? (kd.jumlahIkan || 0) : 0;
  const wadah = kd && kd.wadahApung ? kd.wadahApung : stateKoja.mesh;

  // Hitung total bobot geliat ikan di dalam koja
  let totalBobot = 0;
  if (kd && Array.isArray(kd.ikanDalamKoja)) {
    for (let i = 0; i < kd.ikanDalamKoja.length; i++) {
      totalBobot += kd.ikanDalamKoja[i].beratSkala || 0.8;
    }
  }
  const energiIkan = jumlahIkan > 0 ? Math.min(2.6, 0.65 + totalBobot * 0.45) : 0;
  stateKoja.amplitudoGerakSaatIni = energiIkan;

  // 1. Gerak apung air tenang + getaran goyang aktif saat ada ikan di dalam koja
  const f = waktu * ATURAN_PHISICS_KOJA.frekuensiGetarIkan + stateKoja.fase;
  const ayunTenangY = Math.sin(waktu * 1.9 + stateKoja.fase) * 0.025;
  const goyangIkanY = energiIkan > 0 ? Math.abs(Math.sin(f * 1.35)) * 0.075 * energiIkan : 0;
  const geserIkanX = energiIkan > 0 ? Math.sin(f * 1.1) * 0.095 * energiIkan : 0;
  const geserIkanZ = energiIkan > 0 ? Math.cos(f * 0.92) * 0.085 * energiIkan : 0;

  if (wadah && wadah.position) {
    wadah.position.x = geserIkanX;
    wadah.position.y = ayunTenangY - goyangIkanY;
    wadah.position.z = geserIkanZ;
  }
  if (wadah && wadah.rotation) {
    wadah.rotation.x = Math.sin(waktu * 1.5 + stateKoja.fase) * 0.04 + (energiIkan > 0 ? Math.sin(f * 1.6) * 0.16 * energiIkan : 0);
    wadah.rotation.z = Math.cos(waktu * 1.3 + stateKoja.fase) * 0.04 + (energiIkan > 0 ? Math.cos(f * 1.45) * 0.19 * energiIkan : 0);
    wadah.rotation.y = energiIkan > 0 ? Math.sin(f * 0.7) * 0.24 * energiIkan : 0;
  }

  // 2. Tutup mulut atas koja terbuka sementara ketika pemancing sedang memasukkan ikan
  if (kd && kd.mulutGrup && kd.mulutGrup.rotation) {
    const targetBuka = opsi.sedangMasukKoja ? 1.15 : 0;
    stateKoja.membukaMulut += (targetBuka - stateKoja.membukaMulut) * Math.min(1, h * 8.0);
    kd.mulutGrup.rotation.z = stateKoja.membukaMulut;
  }

  // 3. Ikan di dalam jaring ikut berenang/menggelepar memutar
  if (kd && kd.isiIkanGrup && Array.isArray(kd.isiIkanGrup.children)) {
    for (let i = 0; i < kd.isiIkanGrup.children.length; i++) {
      const mIk = kd.isiIkanGrup.children[i];
      if (!mIk || !mIk.position) continue;
      const fs = (mIk.userData && mIk.userData._faseKoja) || (i * 1.3);
      const sud = waktu * (2.6 + (i % 2) * 0.6) + fs;
      mIk.position.x = Math.cos(sud) * 0.13;
      mIk.position.z = Math.sin(sud) * 0.13;
      if (mIk.rotation) mIk.rotation.y = Math.atan2(-Math.sin(sud), Math.cos(sud));
      if (typeof animasikanIkan === 'function') {
        animasikanIkan(mIk, 'terpancing', waktu + fs, { kecepatan: 1.5, fase: fs });
      }
    }
  }

  // 4. Ketika koja sudah berisi ikan, munculkan riak & percikan air di sekitar koja secara berkala!
  if (jumlahIkan > 0 && opsi.vfxIkan) {
    stateKoja.timerPercik += h * Math.max(1.0, energiIkan * 0.9);
    if (stateKoja.timerPercik >= ATURAN_PHISICS_KOJA.intervalPercikanDasar) {
      stateKoja.timerPercik = 0;
      if (typeof opsi.vfxIkan.munculkanRiak === 'function') {
        opsi.vfxIkan.munculkanRiak(stateKoja.x, stateKoja.z, Math.min(1.5, 0.75 + energiIkan * 0.28));
      }
      if (typeof opsi.vfxIkan.munculkanPercikan === 'function') {
        opsi.vfxIkan.munculkanPercikan(stateKoja.x, stateKoja.yDasar + 0.08, stateKoja.z, Math.min(6, 2 + jumlahIkan));
      }
    }
  }
  return stateKoja;
}

