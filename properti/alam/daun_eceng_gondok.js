// Properti Alam Daun Eceng Gondok ('daunEcengGondok')
// Rumpun tanaman air eceng gondok mengapung di tepi Danau dengan tangkai menggembung, daun hijau mengilap, & bunga ungu lembut.
tambahProperti('daunEcengGondok', (g, opsi, { kotak, tabung, bola }) => {
  const skala = opsi.skala || 1.0;
  const hijauDaun = 0x2e8b3c;
  const hijauMuda = 0x4ca644;
  const hijauTangkai = 0x65a30d;
  const bungaUngu = 0xa855f7;
  const intiKuning = 0xfacc15;
  const jumlahRumpun = opsi.jumlah || 5;

  for (let i = 0; i < jumlahRumpun; i++) {
    const ang = (i / jumlahRumpun) * Math.PI * 2 + 0.3;
    const rad = i === 0 ? 0 : (0.34 + (i % 2) * 0.16) * skala;
    const rx = Math.cos(ang) * rad;
    const rz = Math.sin(ang) * rad;

    // 4-5 tangkai menggembung & helaian daun bulat tegak per rumpun
    for (let d = 0; d < 5; d++) {
      const aDaun = (d / 5) * Math.PI * 2 + i * 0.7;
      // Gelembung pangkal tangkai khas eceng gondok
      const pangkal = bola(g, 0.068 * skala, 7, 6, hijauTangkai, rx + Math.cos(aDaun) * 0.09 * skala, 0.04 * skala, rz + Math.sin(aDaun) * 0.09 * skala);
      pangkal.scale.set(1.0, 1.35, 1.0);
      // Helai daun bulat melengkung ke luar
      const helai = tabung(g, 0.14 * skala, 0.14 * skala, 0.022 * skala, 9, d % 2 === 0 ? hijauDaun : hijauMuda,
        rx + Math.cos(aDaun) * 0.21 * skala, 0.17 * skala, rz + Math.sin(aDaun) * 0.21 * skala);
      helai.rotation.z = -Math.cos(aDaun) * 0.58;
      helai.rotation.x = Math.sin(aDaun) * 0.58;
    }

    // Tangkai bunga ungu khas eceng gondok di rumpun utama / ganjil
    if (i % 2 === 0) {
      tabung(g, 0.015 * skala, 0.02 * skala, 0.36 * skala, 6, hijauTangkai, rx, 0.20 * skala, rz);
      for (let b = 0; b < 4; b++) {
        const ba = (b / 4) * Math.PI * 2;
        bola(g, 0.055 * skala, 6, 5, bungaUngu, rx + Math.cos(ba) * 0.055 * skala, (0.34 + b * 0.03) * skala, rz + Math.sin(ba) * 0.055 * skala);
      }
      bola(g, 0.032 * skala, 6, 5, intiKuning, rx, 0.44 * skala, rz);
    }

    // Akar serabut gelap menjuntai tipis di bawah air
    kotak(g, 0.14 * skala, 0.22 * skala, 0.14 * skala, 0x3f2e21, rx, -0.11 * skala, rz);
  }
}, { tipe: 'alam' });

