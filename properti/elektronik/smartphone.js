// Properti elektronik: Smartphone realistis berbingkai metalik, modul kamera, & layar interaktif (scroll / panggil / mati)
tambahProperti('smartphone', (g, opsi, { THREE, kotak, tabung }) => {
  const bodi = opsi.warna || 0x1e293b;
  const bingkai = 0x475569;
  const layarMatScroll = new THREE.MeshLambertMaterial({ color: 0xe0f2fe, emissive: 0x38bdf8 });
  const layarMatPanggil = new THREE.MeshLambertMaterial({ color: 0xdcfce7, emissive: 0x22c55e });
  const layarMatMati = new THREE.MeshLambertMaterial({ color: 0x0f172a, emissive: 0x090d16 });

  const w = 0.088;
  const h = 0.168;
  const t = 0.014;

  // 1. Bingkai metalik samping & bodi belakang tipis
  kotak(g, w + 0.006, h + 0.006, t * 0.72, bingkai, 0, h * 0.5, 0);
  kotak(g, w, h, t, bodi, 0, h * 0.5, -0.001);

  // Tombol power & volume di tepi kanan
  kotak(g, 0.005, 0.020, 0.005, 0x94a3b8, w * 0.5 + 0.004, h * 0.68, 0);
  kotak(g, 0.005, 0.028, 0.005, 0x94a3b8, w * 0.5 + 0.004, h * 0.50, 0);

  // 2. Modul kamera belakang (pulau kamera & 2 lensa)
  kotak(g, 0.032, 0.042, 0.005, 0x0f172a, -0.020, h * 0.80, -t * 0.5 - 0.002);
  for (const ly of [h * 0.86, h * 0.75]) {
    const lensa = tabung(g, 0.007, 0.007, 0.004, 10, 0x020617, -0.022, ly, -t * 0.5 - 0.004);
    lensa.rotation.x = Math.PI / 2;
  }

  // 3. Layar depan menyala & elemen UI layar mini
  const layar = new THREE.Mesh(new THREE.BoxGeometry(w * 0.88, h * 0.90, 0.004), layarMatScroll);
  layar.position.set(0, h * 0.50, t * 0.5 + 0.001);
  g.add(layar);

  // Bar status atas & konten garis scroll / tombol keypad mini
  const kontenScroll = new THREE.Group();
  kontenScroll.position.set(0, h * 0.50, t * 0.5 + 0.004);
  g.add(kontenScroll);
  kotak(kontenScroll, w * 0.72, 0.016, 0.002, 0x0284c7, 0, 0.052, 0);
  kotak(kontenScroll, w * 0.72, 0.030, 0.002, 0x7dd3fc, 0, 0.020, 0);
  kotak(kontenScroll, w * 0.72, 0.022, 0.002, 0xbae6fd, 0, -0.014, 0);
  kotak(kontenScroll, w * 0.72, 0.020, 0.002, 0x38bdf8, 0, -0.046, 0);

  const kontenPanggil = new THREE.Group();
  kontenPanggil.position.set(0, h * 0.50, t * 0.5 + 0.004);
  kontenPanggil.visible = false;
  g.add(kontenPanggil);
  // 3x3 tombol angka keypad mini + tombol panggil hijau
  for (let br = 0; br < 3; br++) {
    for (let kl = 0; kl < 3; kl++) {
      kotak(kontenPanggil, 0.014, 0.014, 0.002, 0xf8fafc, (kl - 1) * 0.020, 0.036 - br * 0.020, 0);
    }
  }
  kotak(kontenPanggil, 0.030, 0.016, 0.002, 0x16a34a, 0, -0.036, 0);

  g.userData.smartphone = {
    layar,
    kontenScroll,
    kontenPanggil,
    aturLayar(mode = 'scroll') {
      const m = String(mode || 'scroll');
      if (m === 'mati') {
        layar.material = layarMatMati;
        kontenScroll.visible = false;
        kontenPanggil.visible = false;
      } else if (m === 'panggil') {
        layar.material = layarMatPanggil;
        kontenScroll.visible = false;
        kontenPanggil.visible = true;
      } else {
        layar.material = layarMatScroll;
        kontenScroll.visible = true;
        kontenPanggil.visible = false;
      }
    }
  };
}, { tipe: 'elektronik' });

