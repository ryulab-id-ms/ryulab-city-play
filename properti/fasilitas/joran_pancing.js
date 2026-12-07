// Properti Fasilitas Joran Pancing Lengkap & Lentur ('joranPancing')
// Gagang gabus, reel berengkol putar (engkolGrup), batang joran 3 ruas berengsel lentur (seg2Grup, seg3Grup)
// agar dapat melengkung saat strike ikan, pivot senar (taliGrup), tali pancing tarik-ulur, & pelampung merah-putih.
tambahProperti('joranPancing', (g, opsi, { THREE, kotak, tabung, bola }) => {
  const panjang = opsi.panjang || 2.85;
  const gabus = 0xb58958;
  const logam = 0x94a3b8;
  const warnaBatang = opsi.warna || 0x1e293b;
  const aksen = opsi.warnaAksen || 0xf59e0b;
  const senar = 0xe2e8f0;

  // Gagang pegangan gabus & dudukan reel
  tabung(g, 0.028, 0.032, 0.42, 8, gabus, 0, 0.14, 0);
  tabung(g, 0.034, 0.034, 0.07, 8, logam, 0, 0.34, 0);

  // Reel & engkol pemutar senar (dapat diputar saat strike)
  kotak(g, 0.04, 0.07, 0.09, 0x334155, 0, 0.34, 0.06);
  tabung(g, 0.048, 0.048, 0.06, 10, logam, 0, 0.34, 0.11).rotation.z = Math.PI / 2;
  const engkolGrup = new THREE.Group();
  engkolGrup.position.set(0.055, 0.34, 0.11);
  kotak(engkolGrup, 0.02, 0.08, 0.02, 0x0f172a, 0, 0.035, 0);
  kotak(engkolGrup, 0.035, 0.022, 0.022, aksen, 0.02, 0.07, 0);
  g.add(engkolGrup);

  // Ruas 1 pangkal joran (+Y lokal)
  const seg1 = panjang * 0.40;
  const seg2 = panjang * 0.34;
  const seg3 = panjang * 0.26;
  const yBatas1 = 0.36 + seg1;
  tabung(g, 0.018, 0.026, seg1, 7, warnaBatang, 0, 0.36 + seg1 * 0.5, 0);
  tabung(g, 0.022, 0.022, 0.04, 7, aksen, 0, yBatas1, 0);

  // Ruas 2 tengah joran berengsel (melengkung ke depan +Z lokal saat beban strike)
  const seg2Grup = new THREE.Group();
  seg2Grup.position.set(0, yBatas1, 0);
  seg2Grup.rotation.x = 0.06;
  tabung(seg2Grup, 0.011, 0.018, seg2, 7, warnaBatang, 0, seg2 * 0.5, 0);
  g.add(seg2Grup);

  // Ruas 3 ujung lentur joran berengsel
  const seg3Grup = new THREE.Group();
  seg3Grup.position.set(0, seg2, 0);
  seg3Grup.rotation.x = 0.10;
  tabung(seg3Grup, 0.005, 0.011, seg3, 6, aksen, 0, seg3 * 0.5, 0);
  seg2Grup.add(seg3Grup);

  // Pivot senar di ujung seg3Grup agar tali & pelampung tertarik ke dalam air Danau
  const panjangSenar = opsi.panjangSenar || 1.65;
  const taliGrup = new THREE.Group();
  taliGrup.position.set(0, seg3, 0);
  taliGrup.rotation.x = opsi.sudutSenar !== undefined ? opsi.sudutSenar : -0.22;
  seg3Grup.add(taliGrup);

  const taliMesh = tabung(taliGrup, 0.004, 0.004, panjangSenar, 5, senar, 0, -panjangSenar * 0.5, 0);
  const yPel = -panjangSenar * 0.88;
  const pelampung = new THREE.Group();
  pelampung.position.set(0, yPel, 0);
  bola(pelampung, 0.045, 8, 6, 0xef4444, 0, 0.022, 0);
  bola(pelampung, 0.043, 8, 6, 0xf8fafc, 0, -0.022, 0);
  taliGrup.add(pelampung);

  g.userData.joranPancing = {
    engkolGrup,
    seg2Grup,
    seg3Grup,
    taliGrup,
    taliMesh,
    pelampung,
    sudutDasar: taliGrup.rotation.x,
    panjangSenar,
    aturKelenturan(lengkung = 0, panjangTaliFaktor = 1.0, putarReel = 0) {
      const k = Math.max(0, Math.min(1.15, lengkung));
      if (seg2Grup && seg2Grup.rotation) seg2Grup.rotation.x = 0.06 + k * 0.44;
      if (seg3Grup && seg3Grup.rotation) seg3Grup.rotation.x = 0.10 + k * 0.68;
      if (taliMesh && taliMesh.scale) {
        const fT = Math.max(0.45, Math.min(2.6, panjangTaliFaktor));
        taliMesh.scale.y = fT;
        if (taliMesh.position) taliMesh.position.y = -panjangSenar * 0.5 * fT;
        if (pelampung && pelampung.position) pelampung.position.y = -panjangSenar * 0.88 * fT;
      }
      if (engkolGrup && engkolGrup.rotation && putarReel) {
        engkolGrup.rotation.x = putarReel;
      }
    }
  };
}, { tipe: 'fasilitas' });
