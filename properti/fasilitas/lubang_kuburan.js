// Properti Lubang Kuburan / Liang Lahat Dinamis (gali -> isi -> tutup papan -> timbun gundukan)
tambahProperti('lubangKuburan', (g, opsi, { THREE, kotak, tabung }) => {
  const tanahDalam = 0x1f140d;
  const tanahTepi = 0x5c3a21;
  const tanahSegar = 0x6b4423;

  // Lubang gelap liang lahat (terlihat jelas di atas rumput makam)
  const lubang = kotak(g, 1.15, 0.06, 2.35, tanahDalam, 0, 0.04, 0);
  // Tepi bingkai dinding tanah galian
  const tepiGrup = new THREE.Group();
  kotak(tepiGrup, 0.18, 0.14, 2.65, tanahTepi, -0.66, 0.07, 0);
  kotak(tepiGrup, 0.18, 0.14, 2.65, tanahTepi, 0.66, 0.07, 0);
  kotak(tepiGrup, 1.50, 0.14, 0.18, tanahTepi, 0, 0.07, -1.25);
  kotak(tepiGrup, 1.50, 0.14, 0.18, tanahTepi, 0, 0.07, 1.25);
  g.add(tepiGrup);

  // Tumpukan tanah galian di sisi kanan (+X) saat lubang sedang digali
  const timbunanSamping = new THREE.Group();
  timbunanSamping.position.set(1.42, 0, 0);
  const t1 = tabung(timbunanSamping, 0.25, 0.68, 0.56, 8, tanahSegar, 0, 0.28, -0.42);
  const t2 = tabung(timbunanSamping, 0.30, 0.72, 0.64, 8, tanahTepi, 0.06, 0.32, 0.28);
  if (t1.scale) t1.scale.set(0.9, 1, 1.25);
  if (t2.scale) t2.scale.set(0.95, 1, 1.2);
  g.add(timbunanSamping);

  // Gundukan tanah makam rapi setelah ditimbun penuh!
  const gundukanTutup = new THREE.Group();
  kotak(gundukanTutup, 1.22, 0.22, 2.38, tanahSegar, 0, 0.11, 0);
  kotak(gundukanTutup, 0.94, 0.18, 2.08, tanahTepi, 0, 0.26, 0);
  kotak(gundukanTutup, 0.62, 0.10, 1.72, tanahSegar, 0, 0.38, 0);
  gundukanTutup.visible = Boolean(opsi.tertimbun);
  g.add(gundukanTutup);

  // Helper progres gali (0..1) & timbun (0..1)
  const aturGali = (p) => {
    const u = Math.max(0.05, Math.min(1, p));
    lubang.visible = true;
    lubang.scale.set(0.45 + 0.55 * u, 1, 0.45 + 0.55 * u);
    tepiGrup.scale.set(1, u, 1);
    timbunanSamping.visible = u > 0.08;
    timbunanSamping.scale.set(0.5 + 0.5 * u, u, 0.5 + 0.5 * u);
    gundukanTutup.visible = false;
  };
  const aturTimbun = (p) => {
    const u = Math.max(0, Math.min(1, p));
    timbunanSamping.visible = u < 0.96;
    const sisa = Math.max(0.04, 1 - u);
    timbunanSamping.scale.set(0.4 + 0.6 * sisa, sisa, 0.4 + 0.6 * sisa);
    gundukanTutup.visible = u > 0.04;
    gundukanTutup.scale.set(1, Math.max(0.05, u), 1);
    lubang.visible = u < 0.85;
  };

  if (!opsi.tertimbun) aturGali(typeof opsi.progresGali === 'number' ? opsi.progresGali : 1);
  g.userData.kuburan = { lubang, tepiGrup, timbunanSamping, gundukanTutup, aturGali, aturTimbun };
}, { tipe: 'fasilitas' });

