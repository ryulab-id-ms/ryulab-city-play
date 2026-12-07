// Properti Alam Petak Padi Sawah ('padiSawah')
// Satu petak sawah irigasi berbingkai pematang tanah, genangan air sawah, & rumpun padi hijau-menguning.
tambahProperti('padiSawah', (g, opsi, { kotak, kerucut }) => {
  const lebar = opsi.lebar || 7.2;
  const panjang = opsi.panjang || 5.4;
  const pematang = 0x7c5d3b;
  const airSawah = 0x6ea391;
  const padiHijau = 0x4d9a2a;
  const padiKuning = 0xcab235;

  // Pematang tanah keliling & genangan air irigasi di dalam petak
  kotak(g, lebar, 0.22, panjang, pematang, 0, 0.11, 0);
  kotak(g, lebar - 0.56, 0.08, panjang - 0.56, airSawah, 0, 0.20, 0);

  // Barisan rumpun batang padi & bulir menguning siap panen
  const stepX = 1.05;
  const stepZ = 0.95;
  let idx = 0;
  for (let rx = -lebar * 0.5 + 0.78; rx <= lebar * 0.5 - 0.72; rx += stepX) {
    for (let rz = -panjang * 0.5 + 0.72; rz <= panjang * 0.5 - 0.68; rz += stepZ) {
      idx += 1;
      const warnaDaun = idx % 3 === 0 ? 0x65a30d : padiHijau;
      kerucut(g, 0.28, 0.72, 6, warnaDaun, rx, 0.56, rz);
      kerucut(g, 0.14, 0.28, 5, padiKuning, rx + ((idx % 2) ? 0.06 : -0.06), 0.92, rz);
    }
  }
}, { tipe: 'alam' });

