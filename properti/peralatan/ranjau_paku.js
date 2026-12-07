// Properti Ranjau Paku Jalan (ditebar Penjahat, penyebab ban bocor!)
tambahProperti('ranjauPaku', (g, opsi, { kerucut, tabung, cincin }) => {
  const baja = 0xd4d8de;
  const gelap = 0x334155;
  // Alas indikator tipis kontras agar pemain dapat melihat & menghindari ranjau paku di aspal
  const ring = cincin(g, 0.62, 0.022, 5, 16, 0xef4444, 0, 0.015, 0);
  ring.rotation.x = Math.PI / 2;
  const titik = [
    [-0.36, -0.22], [0.05, -0.34], [0.38, -0.14],
    [-0.18, 0.14], [0.22, 0.28], [-0.42, 0.26],
    [0.0, 0.0], [0.40, 0.20], [-0.08, -0.10]
  ];
  for (let i = 0; i < titik.length; i++) {
    const [px, pz] = titik[i];
    tabung(g, 0.042, 0.048, 0.016, 6, gelap, px, 0.012, pz);
    const paku = kerucut(g, 0.018, 0.14, 5, baja, px, 0.082, pz);
    paku.rotation.x = ((i % 3) - 1) * 0.16;
    paku.rotation.z = (((i + 1) % 3) - 1) * 0.16;
  }
}, { tipe: 'peralatan' });

