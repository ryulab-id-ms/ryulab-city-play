// ============================================================================
// MODEL GAYA RAMBUT: KEMBALIKAN KE SEMULA (gaya_rambut/semula.js)
// Mengembalikan gaya rambut dan aksesori kepala asli tokoh sebelum dicukur.
// ============================================================================

tambahGayaRambut('semula', {
  nama: 'Semula',
  label: 'Kembalikan ke Semula',
  ikon: 'Pulih',
  deskripsi: 'Pulihkan rambut dan aksesori kepala asli tokoh.',
  durasiCukur: 0,
  perluCukur: false,
  terapkan(karakter) {
    return typeof pulihkanRambutAsli === 'function' ? pulihkanRambutAsli(karakter) : false;
  }
});

