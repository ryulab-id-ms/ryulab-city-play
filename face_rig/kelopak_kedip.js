// Pengolah kelopak mata & kedipan mata (berkedip otomatis/manual + kendali bukaan kelopak)

tambahPengolahWajah('kelopak_kedip', (wajah, hasil, state) => {
  if (hasil.mataMode === 'silang') return;
  let faktorKedip = 0;
  if (state && state.sisaKedip > 0) {
    const durasi = ATURAN_FACE_RIG.durasiKedip || 0.16;
    const f = 1 - state.sisaKedip / durasi; // 0 -> 1
    const s = Math.sin(Math.max(0, Math.min(1, f)) * Math.PI);
    faktorKedip = s * s * (3 - 2 * s); // kurva halus agar tidak menyentak
  }
  const manual = state && Number.isFinite(state.tutupKelopakManual) ? Math.max(0, Math.min(1, state.tutupKelopakManual)) : 0;
  const tutup = Math.max(hasil.kelopakTutup || 0, faktorKedip, manual);
  hasil.kelopakTutup = tutup;
  hasil.sipitBawah = Math.max(hasil.sipitBawah || 0, Math.max(0, faktorKedip - 0.35) * 0.45, Math.max(0, manual - 0.45) * 0.45);
});
