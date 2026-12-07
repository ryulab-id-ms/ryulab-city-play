// ============================================================================
// SISTEM GAYA & MODEL RAMBUT KARAKTER (gaya_rambut/gaya_rambut.js)
// Registri pusat katalog gaya rambut (masing-masing model di file terpisah
// dalam folder gaya_rambut/) agar mudah dikembangkan & dipilih di menu UI.
// ============================================================================

const DAFTAR_GAYA_RAMBUT = {};
const URUTAN_GAYA_RAMBUT = [];

function tambahGayaRambut(id, data) {
  if (!DAFTAR_GAYA_RAMBUT[id]) URUTAN_GAYA_RAMBUT.push(id);
  DAFTAR_GAYA_RAMBUT[id] = { id, ...data };
}

function ambilDaftarGayaRambut() {
  return URUTAN_GAYA_RAMBUT.map(id => DAFTAR_GAYA_RAMBUT[id]).filter(Boolean);
}

function pulihkanRambutAsli(karakter) {
  const r = karakter && karakter.userData && karakter.userData.rambut;
  if (!r) return false;
  if (r.grup) r.grup.visible = r.gayaAwal !== 'botak';
  if (r.topi) r.topi.visible = r.gayaAwal === 'topi';
  if (r.kilauBotak) r.kilauBotak.visible = r.gayaAwal === 'botak';
  r.gayaSaatIni = r.gayaAwal;
  return true;
}

function terapkanGayaRambut(karakter, idGaya = 'botak') {
  const def = DAFTAR_GAYA_RAMBUT[idGaya];
  if (!karakter || !def || typeof def.terapkan !== 'function') return false;
  return !!def.terapkan(karakter);
}

