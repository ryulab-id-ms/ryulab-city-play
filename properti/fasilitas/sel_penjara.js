// Properti Sel Penjara ('selPenjara') untuk Kantor Polisi lengkap dengan terali besi,
// pintu jeruji geser/buka-tutup, rangka baja, & dipan tempat duduk/tidur tahanan.

tambahProperti('selPenjara', (g, opsi, { THREE, kotak, tabung }) => {
  const baja = 0x334155;
  const besiGelap = 0x1e293b;
  const dipanKayu = 0x94a3b8;
  const W = 4.2, D = 3.8, T = 2.9;

  // 1. Pelat lantai sel & balok atas pengikat jeruji
  kotak(g, W, 0.08, D, 0x475569, 0, 0.04, 0);
  kotak(g, W, 0.14, 0.16, besiGelap, 0, T, D / 2 - 0.08);
  kotak(g, 0.16, T, D, 0xe2e8f0, -W / 2 + 0.08, T / 2, 0);

  // 2. Barisan terali besi depan kiri (sisakan celah pintu sel di sisi kanan +X)
  for (let i = 0; i < 6; i++) {
    tabung(g, 0.038, 0.038, T, 8, baja, -W / 2 + 0.22 + i * 0.36, T / 2, D / 2 - 0.08);
  }
  kotak(g, 2.2, 0.08, 0.12, besiGelap, -0.95, 1.45, D / 2 - 0.08);

  // 3. Pintu jeruji sel berengsel buka-tutup (di sisi kanan depan sel)
  const pintuSel = new THREE.Group();
  pintuSel.position.set(1.88, 0, D / 2 - 0.08);
  g.add(pintuSel);
  kotak(pintuSel, 1.56, 0.08, 0.10, besiGelap, -0.78, 0.18, 0);
  kotak(pintuSel, 1.56, 0.08, 0.10, besiGelap, -0.78, T - 0.15, 0);
  for (let b = 0; b < 5; b++) {
    tabung(pintuSel, 0.034, 0.034, T - 0.25, 8, baja, -0.16 - b * 0.32, T / 2, 0);
  }
  kotak(pintuSel, 0.14, 0.24, 0.14, 0xf59e0b, -1.46, 1.35, 0.02); // kunci gembok

  // 4. Dipan istirahat tahanan di sisi belakang dalam sel
  kotak(g, 2.1, 0.14, 0.85, dipanKayu, -0.5, 0.44, -D / 2 + 0.65);
  kotak(g, 0.65, 0.12, 0.60, 0xf1f5f9, -1.15, 0.56, -D / 2 + 0.65);

  function aturPintuSel(prog = 0) {
    const p = Math.max(0, Math.min(1, prog));
    if (pintuSel.rotation) pintuSel.rotation.y = p * 1.55;
  }

  const slotTahanan = new THREE.Group();
  slotTahanan.position.set(-0.2, 0.08, 0.15);
  g.add(slotTahanan);

  g.userData.selPenjara = { pintuSel, aturPintuSel, slotTahanan };
});

