// Properti Alam Rumput Pinggir Danau & Alang-alang Cattail ('rumputPinggirDanau')
// Rumpun rumput tinggi, gelagah tepi air, dan batang bunga ekor kucing (cattail) cokelat di sepanjang bibir Danau.
tambahProperti('rumputPinggirDanau', (g, opsi, { kotak, tabung }) => {
  const skala = opsi.skala || 1.0;
  const hijauTua = 0x2d6a32;
  const hijauSedang = 0x46893c;
  const hijauMuda = 0x65a30d;
  const bulirCokelat = 0x5c3a21;
  const jumlahHelai = opsi.jumlah || 14;

  // Rumpun helai daun panjang melengkung menyebar ke luar
  for (let i = 0; i < jumlahHelai; i++) {
    const a = (i / jumlahHelai) * Math.PI * 2 + (i % 3) * 0.18;
    const rad = (0.08 + (i % 4) * 0.11) * skala;
    const tinggi = (0.72 + (i % 5) * 0.22) * skala;
    const warna = i % 3 === 0 ? hijauTua : (i % 3 === 1 ? hijauSedang : hijauMuda);
    const helai = kotak(g, 0.06 * skala, tinggi, 0.025 * skala, warna,
      Math.cos(a) * rad, tinggi * 0.45, Math.sin(a) * rad);
    helai.rotation.y = -a;
    helai.rotation.z = -0.22 - (i % 4) * 0.09;
  }

  // 4 batang alang-alang tinggi berbunga ekor kucing (cattail) khas tepi danau
  const posCattail = [
    [-0.14, 0.06, 1.48, 0.08],
    [0.16, -0.08, 1.62, -0.10],
    [0.04, 0.18, 1.36, 0.12],
    [-0.18, -0.14, 1.42, -0.06]
  ];
  for (const [cx, cz, ct, mir] of posCattail) {
    const h = ct * skala;
    const btg = tabung(g, 0.016 * skala, 0.022 * skala, h, 6, hijauTua, cx * skala, h * 0.5, cz * skala);
    btg.rotation.z = mir;
    const bulir = tabung(g, 0.044 * skala, 0.044 * skala, 0.26 * skala, 7, bulirCokelat,
      cx * skala - Math.sin(mir) * h * 0.36, h * 0.84, cz * skala);
    bulir.rotation.z = mir;
  }
}, { tipe: 'alam' });

