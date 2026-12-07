// Properti Fasilitas Koja Wadah Jaring Ikan ('koja')
// Wadah ikan hasil memancing berbahan kain jaring hijau berbingkai rotan/bambu dengan
// cincin pelampung gabus di permukaan air dan badan jaring tercelup ke dalam air Danau agar ikan tetap hidup.
tambahProperti('koja', (g, opsi, { THREE, kotak, tabung }) => {
  const jariAtas = opsi.jariAtas || 0.30;
  const jariBawah = opsi.jariBawah || 0.38;
  const tinggiJaring = opsi.tinggiJaring || 1.05;
  const kainJaring = 0x166534;
  const rotan = 0xb45309;
  const gabus = 0xeab308;
  const tali = 0xe2e8f0;

  // Wadah utama tercelup mengapung (titik y=0 adalah garis permukaan air Danau)
  const wadahApung = new THREE.Group();
  g.add(wadahApung);

  // 1. Cincin pelampung atas di permukaan air agar mulut koja mengambang
  const geoPelampung = typeof THREE.TorusGeometry === 'function'
    ? new THREE.TorusGeometry(jariAtas, 0.042, 8, 18)
    : new THREE.CylinderGeometry(jariAtas, jariAtas, 0.07, 14);
  if (typeof THREE.TorusGeometry === 'function' && typeof geoPelampung.rotateX === 'function') {
    geoPelampung.rotateX(Math.PI / 2);
  }
  const matPelampung = new THREE.MeshLambertMaterial({ color: gabus });
  const cincinAtas = new THREE.Mesh(geoPelampung, matPelampung);
  cincinAtas.position.set(0, 0.04, 0);
  wadahApung.add(cincinAtas);

  // Tutup/mulut jaring berengsel (membuka ke samping saat pemancing memasukkan ikan)
  const mulutGrup = new THREE.Group();
  mulutGrup.position.set(-jariAtas * 0.9, 0.08, 0);
  const geoTutup = new THREE.CylinderGeometry(jariAtas * 0.92, jariAtas * 0.92, 0.02, 14);
  const matJaringTutup = new THREE.MeshLambertMaterial({
    color: kainJaring,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide
  });
  const meshTutup = new THREE.Mesh(geoTutup, matJaringTutup);
  meshTutup.position.set(jariAtas * 0.9, 0, 0);
  mulutGrup.add(meshTutup);
  wadahApung.add(mulutGrup);

  // 2. Dinding kain jaring hijau transparan tercelup dari y=0.02 hingga -tinggiJaring ke dalam air
  const matJaring = new THREE.MeshLambertMaterial({
    color: kainJaring,
    transparent: true,
    opacity: 0.62,
    side: THREE.DoubleSide
  });
  const meshJaring = new THREE.Mesh(
    new THREE.CylinderGeometry(jariAtas * 0.96, jariBawah, tinggiJaring, 14, 1, false),
    matJaring
  );
  meshJaring.position.set(0, -tinggiJaring * 0.48, 0);
  wadahApung.add(meshJaring);

  // Rangka rotan tengah & cincin pemberat bawah agar jaring selalu tenggelam tegak
  for (const fr of [0.35, 0.70, 0.98]) {
    const radF = jariAtas + (jariBawah - jariAtas) * fr;
    const matRing = new THREE.MeshLambertMaterial({ color: fr > 0.9 ? 0x334155 : rotan });
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(radF * 1.02, radF * 1.02, 0.028, 14, 1, true), matRing);
    ring.position.set(0, -tinggiJaring * fr, 0);
    wadahApung.add(ring);
  }
  // Rusuk jaring vertikal
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const rMid = (jariAtas + jariBawah) * 0.5;
    tabung(wadahApung, 0.008, 0.008, tinggiJaring, 5, 0x0f172a, Math.cos(a) * rMid, -tinggiJaring * 0.48, Math.sin(a) * rMid);
  }

  // 3. Tali tambat koja mengarah ke tikar/pancang tepi danau (-Z lokal)
  const taliTambat = kotak(g, 0.02, 0.02, 1.35, tali, 0, 0.14, -0.78);
  taliTambat.rotation.x = 0.22;

  // 4. Wadah ikan hasil tangkapan yang berenang di dalam jaring bawah air
  const isiIkanGrup = new THREE.Group();
  isiIkanGrup.position.set(0, -tinggiJaring * 0.55, 0);
  wadahApung.add(isiIkanGrup);

  g.userData.koja = {
    wadahApung,
    mulutGrup,
    isiIkanGrup,
    jariBawah,
    tinggiJaring,
    ikanDalamKoja: [],
    jumlahIkan: 0
  };
}, { tipe: 'fasilitas' });

function masukkanIkanKeKoja(kojaObj, infoIkan = {}, THREE) {
  const k = kojaObj && kojaObj.userData && kojaObj.userData.koja;
  if (!k) return 0;
  k.ikanDalamKoja.push({
    jenis: infoIkan.jenis || 'ikanNila',
    ukuran: infoIkan.ukuran || 'kecil',
    beratSkala: infoIkan.beratSkala || 0.8,
    fase: k.ikanDalamKoja.length * 1.35
  });
  k.jumlahIkan = k.ikanDalamKoja.length;

  // Tampilkan model ikan kecil bergerak di dalam jaring koja (maksimal 6 visual agar tetap ringan)
  if (THREE && k.isiIkanGrup && k.isiIkanGrup.children.length < 6) {
    let meshIkanKoja = null;
    if (typeof buatIkan === 'function') {
      meshIkanKoja = buatIkan(infoIkan.jenis || 'ikanNila', THREE, k.isiIkanGrup, {
        skala: Math.min(0.88, Math.max(0.45, (infoIkan.beratSkala || 0.8) * 0.55)),
        x: (k.ikanDalamKoja.length % 2 === 0 ? 1 : -1) * 0.10,
        y: ((k.ikanDalamKoja.length % 3) - 1) * 0.14,
        z: 0
      });
    } else {
      const matIk = new THREE.MeshLambertMaterial({ color: 0xf97316 });
      meshIkanKoja = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.10, 0.24), matIk);
      k.isiIkanGrup.add(meshIkanKoja);
    }
    if (meshIkanKoja && meshIkanKoja.userData) {
      meshIkanKoja.userData._faseKoja = k.ikanDalamKoja.length * 1.4;
    }
  }
  return k.jumlahIkan;
}

