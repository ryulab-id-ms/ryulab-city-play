// Dispatcher properti buah & roti: mengarahkan ke file masing-masing (apel.js, jeruk.js, pisang.js, melon.js, semangka.js, anggur.js, roti.js)
tambahProperti('buah', (g, opsi, alat) => {
  const jenis = opsi.jenis || 'apel';
  const pembuat = DAFTAR_PROPERTI[jenis] || DAFTAR_PROPERTI.apel;
  if (typeof pembuat === 'function') {
    pembuat(g, opsi, alat);
  }
});
