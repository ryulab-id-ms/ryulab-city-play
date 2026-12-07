// ============================================================================
// ATURAN UKURAN PROPORSIONAL DUNIA & OBJEK 3D (proporsi.js)
// Menjaga perbandingan skala yang realistis antara manusia/karakter, kendaraan,
// properti jalanan, rambu, pintu, dan bangunan di Peta Besar & Kebun Teh.
// ============================================================================

const ATURAN_PROPORSI = {
  // Mesh karakter standar pada skala 1 berujung kepala sekitar ~2.64m (rambut/topi);
  // skala 0.72 menghasilkan tinggi manusia realistis ~1.90m (kepala+rambut) terhadap mobil & pintu
  tinggiMeshDasar: 2.64,
  radiusMeshDasar: 0.56,
  skalaKarakterPeta: 0.72,
  skalaKarakterDunia: 0.75,
  tinggiManusiaStandar: 1.90,

  // Definisi ukuran lokal tiap segmen anatomi humanoid (skala = 1, menghadap +Z)
  bagianHumanoid: {
    pinggul: { w: 0.50, h: 0.24, d: 0.32 },
    badan: { w: 0.62, h: 0.68, d: 0.44 },
    ransel: { w: 0.48, h: 0.56, d: 0.34 },
    kepala: { w: 0.94, h: 0.86, d: 0.90 },
    lenganAtas: { w: 0.22, h: 0.38, d: 0.22 },
    lenganBawah: { w: 0.20, h: 0.46, d: 0.20 },
    paha: { w: 0.25, h: 0.46, d: 0.25 },
    betis: { w: 0.21, h: 0.42, d: 0.21 },
    sepatu: { w: 0.22, h: 0.16, d: 0.35 }
  },

  kendaraan: {
    mobilLebar: 1.96,
    mobilTinggi: 1.56,
    mobilPanjang: 4.30,
    motorLebar: 0.82,
    motorTinggi: 1.24,
    motorPanjang: 2.16,
    skuterLebar: 0.78,
    skuterTinggi: 1.22,
    skuterPanjang: 2.04
  },

  fasilitas: {
    kanopiMotorTinggi: 2.85,
    rambuParkirTinggi: 2.65,
    tiangLampuTinggi: 5.2,
    troliTinggiGagang: 0.96,
    pintuTinggi: 4.9,
    lantaiPetaMin: 0.08
  }
};

function skalaProporsionalPeta(tinggiTokoh = 1) {
  return ATURAN_PROPORSI.skalaKarakterPeta * (tinggiTokoh || 1);
}

function tinggiFisikKarakter(skalaTotal = 1) {
  return ATURAN_PROPORSI.tinggiMeshDasar * (skalaTotal || 1);
}

function radiusFisikKarakter(skalaTotal = 1) {
  return ATURAN_PROPORSI.radiusMeshDasar * (skalaTotal || 1);
}

