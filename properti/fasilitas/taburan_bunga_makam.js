// Properti Taburan Bunga di Atas Gundukan Makam Baru (mawar, melati, kamboja, pandan)
tambahProperti('taburanBungaMakam', (g, opsi, { bola, kotak }) => {
  const palet = [0xdc2626, 0xfefce8, 0xfacc15, 0xffffff, 0xf43f5e, 0x16a34a];
  const kelopak = [];
  for (let i = 0; i < 28; i++) {
    const px = ((i * 73) % 100) / 100 * 0.86 - 0.43;
    const pz = ((i * 41) % 100) / 100 * 1.72 - 0.86;
    const py = 0.02 + (1 - Math.abs(px) / 0.55) * 0.06;
    const k = i % 5 === 0
      ? kotak(g, 0.07, 0.02, 0.03, 0x16a34a, px, py, pz) // irisan daun pandan
      : bola(g, 0.042 + (i % 3) * 0.008, 5, 4, palet[i % palet.length], px, py, pz);
    kelopak.push(k);
  }
  const aturRasio = (r) => {
    const jml = Math.max(0, Math.min(kelopak.length, Math.round(kelopak.length * r)));
    for (let i = 0; i < kelopak.length; i++) kelopak[i].visible = i < jml;
  };
  g.userData.taburan = { kelopak, aturRasio };
}, { tipe: 'fasilitas' });

