// Properti fasilitas: Zebra Cross penyeberangan pejalan kaki dengan marka putih kontras & garis stop
tambahProperti('zebraCross', (g, opsi, { THREE, kotak, tabung }) => {
  const lebarJalan = opsi.lebarJalan || opsi.lebar || 10.2;
  const panjangStrip = opsi.panjang || 2.8;
  const aspal = 0x3f444a;
  const matPutih = new THREE.MeshLambertMaterial({
    color: 0xf8fafc,
    polygonOffset: true,
    polygonOffsetFactor: -7,
    polygonOffsetUnits: -7
  });

  // Alas pelat penyeberangan tipis untuk pratinjau etalase (dilewati di atas aspal nyata agar tidak bertabrakan)
  if (!opsi.tanpaAlas) {
    kotak(g, panjangStrip + 0.6, 0.014, lebarJalan, aspal, 0, 0.007, 0);
  }

  // Deretan bilah zebra cross kontras di atas permukaan aspal
  const jumlahStrip = Math.max(5, Math.floor((lebarJalan - 0.8) / 1.12));
  const langkahZ = (lebarJalan - 1.2) / Math.max(1, jumlahStrip - 1);
  const zAwal = -(lebarJalan - 1.2) * 0.5;
  for (let i = 0; i < jumlahStrip; i++) {
    kotak(g, panjangStrip, 0.022, 0.54, matPutih, 0, 0.024, zAwal + i * langkahZ);
  }

  // Garis batas berhenti kendaraan (Stop Line) di depan zebra cross
  kotak(g, 0.28, 0.022, lebarJalan * 0.44, matPutih, -panjangStrip * 0.5 - 0.72, 0.024, -lebarJalan * 0.24);
  kotak(g, 0.28, 0.022, lebarJalan * 0.44, matPutih, panjangStrip * 0.5 + 0.72, 0.024, lebarJalan * 0.24);

  // Rambu tiang kecil penyeberangan di tepi luar trotoar (tidak memakan badan jalan)
  if (!opsi.tanpaRambu) {
    for (const sz of [-1, 1]) {
      const zr = sz * (lebarJalan * 0.5 + 1.05);
      tabung(g, 0.045, 0.045, 2.2, 8, 0x64748b, 0, 1.1, zr);
      kotak(g, 0.06, 0.46, 0.46, 0x2563eb, 0, 2.25, zr).rotation.x = Math.PI / 4;
      kotak(g, 0.07, 0.24, 0.16, 0xf8fafc, 0, 2.24, zr);
    }
  }
}, { tipe: 'fasilitas' });

