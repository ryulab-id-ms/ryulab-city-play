// Properti Kacamata Hitam Duka (dipasang sementara ke NPC pelayat saat prosesi pemakaman)
tambahProperti('kacamataHitamDuka', (g, opsi, { kotak }) => {
  const frame = 0x09090b;
  const lensa = 0x111827;
  // Bingkai & lensa gelap kiri-kanan + bridge tengah + gagang samping
  kotak(g, 0.18, 0.11, 0.03, lensa, -0.115, 0, 0);
  kotak(g, 0.18, 0.11, 0.03, lensa, 0.115, 0, 0);
  kotak(g, 0.42, 0.025, 0.036, frame, 0, 0.052, 0);
  kotak(g, 0.06, 0.024, 0.034, frame, 0, 0.01, 0);
  kotak(g, 0.022, 0.024, 0.24, frame, -0.205, 0.02, -0.11);
  kotak(g, 0.022, 0.024, 0.24, frame, 0.205, 0.02, -0.11);
}, { tipe: 'peralatan' });

