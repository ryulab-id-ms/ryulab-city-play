// ============================================================================
// SISTEM CUACA ATMOSFER (sistem/cuaca.js)
// Mengelola kondisi cuaca (Cerah & Hujan) agar warna langit, kabut, pencahayaan
// lingkungan, dan sorot lampu kendaraan tetap bersih, segar, dan enak dilihat.
// ============================================================================

const DAFTAR_CUACA = ['cerah', 'hujan'];

const ATURAN_CUACA = {
  cerah: {
    id: 'cerah',
    nama: 'Cerah',
    pengaliHemi: 1.0,
    pengaliMatahari: 1.0,
    pengaliIsi: 1.0,
    pengaliKabut: 1.0,
    pengaliLampuKendaraan: 1.0,
    pengaliBerkas: 1.0,
    campurLangit: 0,
    warnaLangitHujan: null,
    warnaLangitMalam: null,
    warnaHemiHujan: null
  },
  hujan: {
    id: 'hujan',
    nama: 'Hujan',
    pengaliHemi: 0.86,
    pengaliMatahari: 0.48,
    pengaliIsi: 1.15,
    pengaliKabut: 1.65,
    pengaliLampuKendaraan: 1.28,
    pengaliBerkas: 1.25,
    campurLangit: 0.58,
    warnaLangitHujan: 0x8fb4ce,
    warnaLangitMalam: 0x112038,
    warnaHemiHujan: 0xd4e8f7
  }
};

function _campurHex(hexA, hexB, t) {
  const f = Math.max(0, Math.min(1, t));
  const rA = (hexA >> 16) & 255, gA = (hexA >> 8) & 255, bA = hexA & 255;
  const rB = (hexB >> 16) & 255, gB = (hexB >> 8) & 255, bB = hexB & 255;
  const r = Math.round(rA + (rB - rA) * f);
  const g = Math.round(gA + (gB - gA) * f);
  const b = Math.round(bA + (bB - bA) * f);
  return (r << 16) | (g << 8) | b;
}

function hitungPaletCuacaWaktu(presetWaktu, presetCuaca) {
  const w = presetWaktu || {};
  const c = presetCuaca || ATURAN_CUACA.cerah;
  const malam = w.id === 'malam' || w.id === 'dini_hari' || Boolean(w.modeGelap);
  const campuran = c.campurLangit || 0;
  const targetLangit = malam && c.warnaLangitMalam ? c.warnaLangitMalam : (c.warnaLangitHujan || w.langitBg);
  const langitBg = campuran > 0 ? _campurHex(w.langitBg, targetLangit, campuran) : w.langitBg;
  const kabutWarna = campuran > 0 ? _campurHex(w.kabutWarna, targetLangit, campuran) : w.kabutWarna;
  const hemiLangit = !malam && campuran > 0 && c.warnaHemiHujan
    ? _campurHex(w.hemiLangit, c.warnaHemiHujan, campuran * 0.65)
    : w.hemiLangit;

  return {
    id: w.id || 'siang',
    nama: w.nama || 'Siang',
    langitBg,
    kabutWarna,
    kabutKepadatan: (w.kabutKepadatan || 0.0007) * (c.pengaliKabut || 1),
    hemiLangit,
    hemiTanah: w.hemiTanah,
    hemiKuat: (w.hemiKuat || 0.6) * (c.pengaliHemi || 1),
    matahariWarna: w.matahariWarna,
    matahariKuat: (w.matahariKuat || 0.85) * (c.pengaliMatahari || 1),
    isiWarna: w.isiWarna,
    isiKuat: (w.isiKuat || 0.16) * (c.pengaliIsi || 1),
    arahMatahari: w.arahMatahari || [22, 46, 28],
    kuatSpotKendaraan: (w.kuatSpotKendaraan || 1.0) * (c.pengaliLampuKendaraan || 1),
    faktorBerkasKendaraan: Math.min(1.15, (w.faktorBerkasKendaraan || 0.2) * (c.pengaliBerkas || 1)),
    lampuOtonomFaktor: w.lampuOtonomFaktor || 0,
    modeGelap: malam
  };
}

function buatSistemCuaca(awal = 'cerah') {
  let cuacaAktif = ATURAN_CUACA[awal] ? awal : 'cerah';

  function atur(nama = 'cerah') {
    if (ATURAN_CUACA[nama]) cuacaAktif = nama;
    return ATURAN_CUACA[cuacaAktif];
  }

  function ambil() {
    return ATURAN_CUACA[cuacaAktif];
  }

  return {
    daftar: DAFTAR_CUACA,
    aturan: ATURAN_CUACA,
    atur,
    ambil,
    id: () => cuacaAktif,
    gabungDenganWaktu: (presetWaktu) => hitungPaletCuacaWaktu(presetWaktu, ATURAN_CUACA[cuacaAktif])
  };
}

