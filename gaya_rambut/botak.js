// ============================================================================
// MODEL GAYA RAMBUT: BOTAK KLASIK (gaya_rambut/botak.js)
// Mencukur habis rambut dan penutup kepala menjadi kepala botak mulus berkilau.
// ============================================================================

tambahGayaRambut('botak', {
  nama: 'Botak',
  label: 'Botak Klasik',
  ikon: 'Cukur',
  deskripsi: 'Potongan plontos bersih mulus menyeluruh.',
  durasiCukur: 4.4,
  perluCukur: true,
  terapkan(karakter) {
    const r = karakter && karakter.userData && karakter.userData.rambut;
    if (!r) return false;
    if (r.grup) r.grup.visible = false;
    if (r.topi) r.topi.visible = false;
    if (r.kilauBotak) r.kilauBotak.visible = true;
    r.gayaSaatIni = 'botak';
    return true;
  }
});

