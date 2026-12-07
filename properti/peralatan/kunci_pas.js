// Properti Kunci Pas Mekanik (properti/peralatan/kunci_pas.js)
tambahProperti('kunciPas', (g, opsi, { kotak, cincin }) => {
  const baja = opsi.warna ?? 0xcbd5e1;
  const grip = 0x334155;
  kotak(g, 0.045, 0.34, 0.018, baja, 0, 0.17, 0);
  kotak(g, 0.052, 0.12, 0.024, grip, 0, 0.14, 0);
  // Rahang C atas
  const rahang = cincin(g, 0.052, 0.014, 6, 12, baja, 0, 0.36, 0, Math.PI * 1.45);
  rahang.rotation.z = Math.PI * 0.78;
  // Ring bawah
  cincin(g, 0.038, 0.012, 6, 12, baja, 0, 0.01, 0);
}, { tipe: 'peralatan' });

