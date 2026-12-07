// Properti Lampu Ruangan gantung industrial Barbershop dengan kap hitam matte, aksen kuningan, & bohlam hangat menyala

tambahProperti('lampuRuangan', (g, opsi, { THREE, kotak, tabung, kerucut, bola }) => {
  const hitam = 0x1b2028;
  const kuningan = 0xd9a036;
  const tinggiTangkai = opsi.tinggiTangkai || 0.95;

  // Dudukan plafon & batang gantung
  tabung(g, 0.10, 0.12, 0.05, 14, hitam, 0, tinggiTangkai + 0.02, 0);
  tabung(g, 0.018, 0.018, tinggiTangkai, 8, hitam, 0, tinggiTangkai * 0.5, 0);
  tabung(g, 0.048, 0.042, 0.10, 12, kuningan, 0, 0.18, 0);

  // Kap lampu gantung melebar & bagian dalam terang hangat
  kerucut(g, 0.34, 0.24, 18, hitam, 0, 0.07, 0);
  const matBohlam = new THREE.MeshLambertMaterial({ color: 0xfff8dc, emissive: 0xffe49c });
  const bohlam = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), matBohlam);
  bohlam.position.set(0, -0.02, 0);
  g.add(bohlam);

  kotak(g, 0.06, 0.02, 0.06, kuningan, 0, 0.19, 0);
  g.userData.lampuMaterial = matBohlam;
});

