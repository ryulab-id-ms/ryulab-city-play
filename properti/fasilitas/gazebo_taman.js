// Properti Gazebo Taman / Pemakaman Beratap Limas Genteng (properti/fasilitas/gazebo_taman.js)
tambahProperti('gazeboTaman', (g, opsi, { kotak, tabung, kerucut }) => {
  const w = opsi.w ?? 4.2;
  const kayu = opsi.warnaKayu ?? 0x6b4226;
  const atap = opsi.warnaAtap ?? 0x9a3412;
  const lantai = opsi.warnaLantai ?? 0xa8a29e;
  // Umpak batu & geladak panggung
  kotak(g, w, 0.28, w, lantai, 0, 0.14, 0);
  kotak(g, w - 0.18, 0.08, w - 0.18, 0x8a5a37, 0, 0.31, 0);
  const off = w / 2 - 0.30;
  for (const sx of [-off, off]) {
    for (const sz of [-off, off]) {
      kotak(g, 0.34, 0.38, 0.34, 0x57534e, sx, 0.22, sz);
      tabung(g, 0.10, 0.11, 2.55, 8, kayu, sx, 1.62, sz);
    }
  }
  // Pagar langkan 3 sisi (depan +Z terbuka untuk masuk) + 2 bangku duduk
  kotak(g, w - 0.6, 0.10, 0.10, kayu, 0, 0.98, -off);
  kotak(g, 0.10, 0.10, w - 0.6, kayu, -off, 0.98, 0);
  kotak(g, 0.10, 0.10, w - 0.6, kayu, off, 0.98, 0);
  kotak(g, w - 1.1, 0.12, 0.48, 0x8a5a37, 0, 0.68, -off + 0.32);
  kotak(g, 0.48, 0.12, w - 1.5, 0x8a5a37, -off + 0.32, 0.68, 0);
  kotak(g, 0.48, 0.12, w - 1.5, 0x8a5a37, off - 0.32, 0.68, 0);
  // Balok ring & atap limas piramida genteng + kuncup mahkota
  kotak(g, w + 0.2, 0.18, w + 0.2, kayu, 0, 2.90, 0);
  const limas = kerucut(g, w * 0.84, 1.48, 4, atap, 0, 3.72, 0);
  limas.rotation.y = Math.PI / 4;
  kerucut(g, 0.16, 0.36, 8, 0xd9a62e, 0, 4.58, 0);
  // Lentera gantung hangat di tengah plafon
  kotak(g, 0.26, 0.30, 0.26, 0xfef3c7, 0, 2.68, 0, { emissive: 0xf59e0b });
}, { tipe: 'fasilitas' });

