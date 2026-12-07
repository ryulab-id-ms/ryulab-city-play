// Properti elektronik: Lampu Lalu Lintas 3 warna (Merah, Oranye/Kuning, Hijau) dengan lengan kantilever & lampu pejalan kaki
tambahProperti('lampuLaluLintas', (g, opsi, { THREE, kotak, tabung, bola }) => {
  const tiangMat = 0x334155;
  const rumahHitam = 0x1e293b;
  const aksenKuning = 0xeab308;

  // 1. Pondasi beton & tiang baja utama vertikal + lengan kantilever menjorok ke arah badan jalan
  kotak(g, 0.56, 0.24, 0.56, 0x94a3b8, 0, 0.12, 0);
  tabung(g, 0.11, 0.14, 4.9, 12, tiangMat, 0, 2.55, 0);
  tabung(g, 0.085, 0.10, 2.6, 10, tiangMat, 1.25, 4.78, 0).rotation.z = Math.PI / 2;
  kotak(g, 0.22, 0.22, 0.22, aksenKuning, 0, 4.78, 0);

  // Material per aspek warna lampu sehingga fase merah / oranye / hijau menyala tegas secara independen
  const matMerahNyala = new THREE.MeshLambertMaterial({ color: 0xef4444, emissive: 0xdc2626 });
  const matMerahMati = new THREE.MeshLambertMaterial({ color: 0x450a0a, emissive: 0x090202 });
  const matOranyeNyala = new THREE.MeshLambertMaterial({ color: 0xf97316, emissive: 0xea580c });
  const matOranyeMati = new THREE.MeshLambertMaterial({ color: 0x431407, emissive: 0x090301 });
  const matHijauNyala = new THREE.MeshLambertMaterial({ color: 0x22c55e, emissive: 0x16a34a });
  const matHijauMati = new THREE.MeshLambertMaterial({ color: 0x052e16, emissive: 0x010904 });

  // 2. Rumah lampu sinyal gantung utama di lengan kantilever (menghadap +Z dan -Z)
  kotak(g, 0.44, 1.18, 0.34, rumahHitam, 1.85, 4.35, 0);
  kotak(g, 0.48, 0.08, 0.38, aksenKuning, 1.85, 4.96, 0);

  const buatLensa = (lx, ly, lz, r, matAwal) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), matAwal);
    m.position.set(lx, ly, lz);
    m.scale.set(1, 1, 0.45);
    g.add(m);
    return m;
  };

  const lensa = { merah: [], oranye: [], hijau: [] };
  for (const sz of [-1, 1]) {
    // Tudung pelindung silau di atas setiap lensa
    for (const ly of [4.68, 4.35, 4.02]) {
      kotak(g, 0.26, 0.04, 0.14, rumahHitam, 1.85, ly + 0.12, sz * 0.20);
    }
    lensa.merah.push(buatLensa(1.85, 4.68, sz * 0.175, 0.115, matMerahNyala));
    lensa.oranye.push(buatLensa(1.85, 4.35, sz * 0.175, 0.115, matOranyeMati));
    lensa.hijau.push(buatLensa(1.85, 4.02, sz * 0.175, 0.115, matHijauMati));
  }

  // 3. Kotak sinyal kecil rendah di tiang utama untuk penyeberang jalan (Zebra Cross)
  kotak(g, 0.30, 0.62, 0.26, rumahHitam, 0, 2.35, 0.12);
  const pejalanMerah = buatLensa(0, 2.50, 0.255, 0.075, matMerahMati);
  const pejalanHijau = buatLensa(0, 2.20, 0.255, 0.075, matHijauNyala);

  const aturFase = (fase = 'hijau') => {
    const f = String(fase || 'hijau').toLowerCase();
    const isMerah = f === 'merah';
    const isOranye = f === 'oranye' || f === 'kuning';
    const isHijau = !isMerah && !isOranye;
    for (const m of lensa.merah) m.material = isMerah ? matMerahNyala : matMerahMati;
    for (const m of lensa.oranye) m.material = isOranye ? matOranyeNyala : matOranyeMati;
    for (const m of lensa.hijau) m.material = isHijau ? matHijauNyala : matHijauMati;
    // Pejalan kaki menyeberang aman saat lampu kendaraan merah
    pejalanMerah.material = isMerah ? matMerahMati : matMerahNyala;
    pejalanHijau.material = isMerah ? matHijauNyala : matHijauMati;
    g.userData.faseAktif = isMerah ? 'merah' : (isOranye ? 'oranye' : 'hijau');
  };

  g.userData.lampuLaluLintas = { aturFase };
  aturFase(opsi.fase || 'hijau');
}, { tipe: 'elektronik' });

