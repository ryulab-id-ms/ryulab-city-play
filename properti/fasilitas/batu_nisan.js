// Properti Fasilitas Batu Nisan Pemakaman ('batuNisan')
// Gundukan makam rapi berbingkai batu alam, rumput hijau, bunga tabur lembut, dan nisan kepala-kaki.
tambahProperti('batuNisan', (g, opsi, { kotak, tabung, bola }) => {
  const batu = opsi.warna || 0xd6d3d1;
  const batuTua = 0x78716c;
  const rumput = 0x4d7c0f;
  const tanah = 0x5c4033;

  // Bingkai kijing beton / batu alam (panjang 2.1m, lebar 1.05m)
  kotak(g, 1.08, 0.18, 2.12, batuTua, 0, 0.09, 0);
  kotak(g, 0.94, 0.12, 1.94, rumput, 0, 0.20, 0);
  kotak(g, 0.72, 0.08, 1.56, tanah, 0, 0.24, 0);

  // Nisan kepala utama melengkung di ujung utara (+Z) & nisan kaki kecil di selatan (-Z)
  kotak(g, 0.56, 0.14, 0.24, batuTua, 0, 0.30, 0.76);
  kotak(g, 0.44, 0.58, 0.12, batu, 0, 0.64, 0.76);
  tabung(g, 0.22, 0.22, 0.12, 12, batu, 0, 0.92, 0.76).rotation.x = Math.PI / 2;
  kotak(g, 0.32, 0.20, 0.02, 0x292524, 0, 0.68, 0.69); // prasasti nama kecil

  kotak(g, 0.28, 0.34, 0.10, batu, 0, 0.42, -0.74);
  tabung(g, 0.14, 0.14, 0.10, 10, batu, 0, 0.58, -0.74).rotation.x = Math.PI / 2;

  // Taburan bunga kamboja / melati putih-kuning di atas makam
  for (const [fx, fz, fw] of [[-0.14, 0.22, 0xfef08a], [0.16, 0.05, 0xf8fafc], [-0.08, -0.24, 0xfef08a], [0.12, -0.36, 0xf8fafc]]) {
    bola(g, 0.055, 6, 5, fw, fx, 0.30, fz);
  }
}, { tipe: 'fasilitas' });

