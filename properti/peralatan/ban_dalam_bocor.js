// Properti Ban Dalam Bocor + Penanda Titik Lubang (properti/peralatan/ban_dalam_bocor.js)
tambahProperti('banDalamBocor', (g, opsi, { cincin, bola, tabung }) => {
  const jumlah = Math.max(1, Math.min(4, opsi.lubang || 2));
  const ban = cincin(g, 0.24, 0.055, 8, 18, 0x18181b, 0, 0.26, 0);
  ban.rotation.x = 0.25;
  tabung(g, 0.012, 0.012, 0.06, 6, 0xd4d8de, 0, 0.06, 0.04); // pentil angin
  for (let i = 0; i < jumlah; i++) {
    const a = (i / jumlah) * Math.PI * 1.4 - 0.5;
    bola(g, 0.026, 6, 6, 0xef4444, Math.cos(a) * 0.24, 0.26 + Math.sin(a) * 0.24, 0.055);
  }
}, { tipe: 'peralatan' });

