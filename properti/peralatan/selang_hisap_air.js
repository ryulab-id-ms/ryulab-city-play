// Properti Selang Hisap Air Sungai/Danau Damkar (properti/peralatan/selang_hisap_air.js)
tambahProperti('selangHisapAir', (g, opsi, { tabung, cincin }) => {
  const panjang = opsi.panjang ?? 2.8;
  const pipa = tabung(g, 0.085, 0.085, panjang, 10, 0x1e293b, 0, 0.10, 0);
  pipa.rotation.x = Math.PI / 2;
  for (let z = -panjang / 2 + 0.2; z <= panjang / 2 - 0.2; z += 0.36) {
    cincin(g, 0.092, 0.014, 5, 10, 0xfacc15, 0, 0.10, z);
  }
  // Kepala saringan (strainer) logam di ujung sungai/danau
  const str = tabung(g, 0.14, 0.11, 0.34, 10, 0xcbd5e1, 0, 0.10, panjang / 2 + 0.16);
  str.rotation.x = Math.PI / 2;
  const kop = tabung(g, 0.11, 0.11, 0.16, 10, 0xdc2626, 0, 0.10, -panjang / 2 - 0.08);
  kop.rotation.x = Math.PI / 2;
}, { tipe: 'peralatan' });

