// ============================================================================
// SISTEM PENCAHAYAAN REALISTIS & BERKAS CAHAYA VOLUMETRIK (sistem/lighting.js)
// Menggabungkan palet waktu (sistem/waktu.js) & cuaca (sistem/cuaca.js) agar
// warna dunia tetap cerah, bersih, dan tidak pucat, dengan bayangan halus
// 2048px, serta sorot lampu depan volumetrik & pendar rem yang seimbang.
// ============================================================================

const ATURAN_CAHAYA = typeof ATURAN_WAKTU !== 'undefined' ? ATURAN_WAKTU : {
  pagi: { id: 'pagi', nama: 'Pagi', langitBg: 0xbfe7ff, kabutWarna: 0xd2eeff, kabutKepadatan: 0.00095, hemiLangit: 0xf0f9ff, hemiTanah: 0x46783d, hemiKuat: 0.62, matahariWarna: 0xffe5b8, matahariKuat: 0.86, arahMatahari: [40, 22, 26], isiWarna: 0x93caf2, isiKuat: 0.18, kuatSpotKendaraan: 1.1, faktorBerkasKendaraan: 0.26 },
  siang: { id: 'siang', nama: 'Siang', langitBg: 0x8ecdf5, kabutWarna: 0xb2e0fa, kabutKepadatan: 0.00065, hemiLangit: 0xf4fbff, hemiTanah: 0x44753c, hemiKuat: 0.64, matahariWarna: 0xfff9ee, matahariKuat: 0.84, arahMatahari: [22, 46, 28], isiWarna: 0x9bcff5, isiKuat: 0.16, kuatSpotKendaraan: 0.65, faktorBerkasKendaraan: 0.10 },
  sore: { id: 'sore', nama: 'Sore', langitBg: 0xf0ab70, kabutWarna: 0xf3bc88, kabutKepadatan: 0.00105, hemiLangit: 0xffe2be, hemiTanah: 0x3a5c36, hemiKuat: 0.56, matahariWarna: 0xffc278, matahariKuat: 0.92, arahMatahari: [-44, 14, 24], isiWarna: 0x7ca7e0, isiKuat: 0.24, kuatSpotKendaraan: 2.6, faktorBerkasKendaraan: 0.52 },
  malam: { id: 'malam', nama: 'Malam', langitBg: 0x162b4d, kabutWarna: 0x1b3359, kabutKepadatan: 0.0016, hemiLangit: 0x4d76b3, hemiTanah: 0x13242b, hemiKuat: 0.36, matahariWarna: 0xa5c8ff, matahariKuat: 0.42, arahMatahari: [-26, 38, -24], isiWarna: 0x2d4b7a, isiKuat: 0.14, kuatSpotKendaraan: 4.8, faktorBerkasKendaraan: 0.88 }
};

const _cacheTeksturCahaya = new WeakMap();
const DAFTAR_LAMPU_OTONOM = [];

function bersihkanLampuOtonom() {
  DAFTAR_LAMPU_OTONOM.length = 0;
}

function daftarkanLampuOtonom(entri) {
  if (!entri || !entri.grup) return null;
  DAFTAR_LAMPU_OTONOM.push(entri);
  return entri;
}

function _posisiDuniaObjek(obj, lx = 0, ly = 0, lz = 0) {
  let x = lx, y = ly, z = lz;
  let cur = obj;
  while (cur) {
    const ry = (cur.rotation && cur.rotation.y) || 0;
    if (ry) {
      const c = Math.cos(ry), s = Math.sin(ry);
      const nx = x * c + z * s;
      const nz = -x * s + z * c;
      x = nx; z = nz;
    }
    if (cur.position) {
      x += cur.position.x || 0;
      y += cur.position.y || 0;
      z += cur.position.z || 0;
    }
    cur = cur.parent;
  }
  return { x, y, z };
}

function _objekTerlihat(obj, akarScene) {
  let cur = obj;
  let diAkar = !akarScene;
  while (cur) {
    if (cur.visible === false) return false;
    if (cur === akarScene) diAkar = true;
    cur = cur.parent;
  }
  return diAkar;
}

function _ambilCacheTekstur(THREE) {
  if (_cacheTeksturCahaya.has(THREE)) return _cacheTeksturCahaya.get(THREE);
  const res = { berkas: null, halo: null };
  if (typeof document !== 'undefined' && typeof THREE.CanvasTexture === 'function') {
    // 1. Tekstur gradasi berkas cahaya: terang lembut di dekat lensa lalu memudar mulus ke 0 di ujung
    const cB = document.createElement('canvas');
    cB.width = 64;
    cB.height = 128;
    const gB = cB.getContext('2d');
    if (gB && typeof gB.createImageData === 'function') {
      const img = gB.createImageData(cB.width, cB.height);
      const data = img.data;
      for (let y = 0; y < cB.height; y++) {
        // CanvasTexture flipY=true: y=0 -> v=1 (ujung rDekat di lensa), y=height-1 -> v=0 (ujung rJauh di udara)
        const dariLensa = y / (cB.height - 1);
        const awalLembut = Math.min(1, dariLensa / 0.07);
        const pudarUjung = Math.pow(Math.max(0, 1 - dariLensa), 2.95);
        const alphaY = awalLembut * pudarUjung;
        for (let x = 0; x < cB.width; x++) {
          const idx = (y * cB.width + x) * 4;
          data[idx] = 255;
          data[idx + 1] = 255;
          data[idx + 2] = 255;
          data[idx + 3] = Math.round(Math.max(0, Math.min(1, alphaY)) * 255);
        }
      }
      gB.putImageData(img, 0, 0);
    }
    const texBerkas = new THREE.CanvasTexture(cB);
    texBerkas.needsUpdate = true;
    res.berkas = texBerkas;

    // 2. Tekstur halo radial halus tanpa batas lingkaran tajam (Gaussian falloff ke 0)
    const cH = document.createElement('canvas');
    cH.width = 128;
    cH.height = 128;
    const gH = cH.getContext('2d');
    if (gH && typeof gH.createImageData === 'function') {
      const imgH = gH.createImageData(cH.width, cH.height);
      const dH = imgH.data;
      const mid = (cH.width - 1) * 0.5;
      for (let y = 0; y < cH.height; y++) {
        for (let x = 0; x < cH.width; x++) {
          const r = Math.hypot(x - mid, y - mid) / mid;
          const a = r >= 1 ? 0 : Math.exp(-r * r * 5.6) * Math.pow(1 - r, 1.35);
          const idx = (y * cH.width + x) * 4;
          dH[idx] = 255;
          dH[idx + 1] = 255;
          dH[idx + 2] = 255;
          dH[idx + 3] = Math.round(Math.max(0, Math.min(1, a)) * 255);
        }
      }
      gH.putImageData(imgH, 0, 0);
    }
    const texHalo = new THREE.CanvasTexture(cH);
    texHalo.needsUpdate = true;
    res.halo = texHalo;
  }
  _cacheTeksturCahaya.set(THREE, res);
  return res;
}

function buatBerkasVolumetrik(THREE, induk, opsi = {}) {
  const tex = _ambilCacheTekstur(THREE);
  const rDekat = opsi.radiusDekat ?? 0.09;
  const rJauh = opsi.radiusJauh ?? 0.92;
  const panjang = opsi.panjang ?? 5.2;
  const warna = opsi.warna ?? 0xfff5d6;
  const opasitas = opsi.opacity ?? 0.22;
  const x = opsi.x || 0, y = opsi.y || 0, z = opsi.z || 0;
  const kemiringan = opsi.kemiringan !== undefined ? opsi.kemiringan : 0.11;

  const wadah = new THREE.Group();
  wadah.position.set(x, y, z);
  wadah.rotation.x = kemiringan;
  wadah.visible = false;
  if (induk) induk.add(wadah);

  const buatMat = (op, pakaiTek) => new THREE.MeshBasicMaterial({
    color: warna,
    map: pakaiTek || null,
    transparent: true,
    opacity: op,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending !== undefined ? THREE.AdditiveBlending : undefined
  });

  // Lapis luar menyebar lembut + lapis inti lebih fokus, keduanya silinder terbuka (tanpa tutup lingkaran!)
  const geoLuar = new THREE.CylinderGeometry(rDekat, rJauh, panjang, 20, 1, true);
  const matLuar = buatMat(opasitas, tex.berkas);
  const meshLuar = new THREE.Mesh(geoLuar, matLuar);
  meshLuar.rotation.x = -Math.PI / 2;
  meshLuar.position.set(0, 0, panjang * 0.5);
  wadah.add(meshLuar);

  const geoInti = new THREE.CylinderGeometry(rDekat * 0.72, rJauh * 0.52, panjang * 0.85, 16, 1, true);
  const matInti = buatMat(opasitas * 0.78, tex.berkas);
  const meshInti = new THREE.Mesh(geoInti, matInti);
  meshInti.rotation.x = -Math.PI / 2;
  meshInti.position.set(0, 0, panjang * 0.425);
  wadah.add(meshInti);

  // Pendar halus langsung di muka lensa lampu (Sprite selalu menghadap kamera jika tersedia)
  const opLensa = Math.min(0.65, opasitas * 2.1);
  let pendarLensa, matLensa;
  if (tex.halo && typeof THREE.Sprite === 'function' && typeof THREE.SpriteMaterial === 'function') {
    matLensa = new THREE.SpriteMaterial({
      color: warna, map: tex.halo, transparent: true, opacity: opLensa, depthWrite: false,
      blending: THREE.AdditiveBlending !== undefined ? THREE.AdditiveBlending : undefined
    });
    pendarLensa = new THREE.Sprite(matLensa);
    pendarLensa.scale.set(rDekat * 4.4, rDekat * 4.4, 1);
  } else {
    matLensa = buatMat(opLensa, tex.halo);
    pendarLensa = new THREE.Mesh(new THREE.PlaneGeometry(rDekat * 4.2, rDekat * 4.2), matLensa);
  }
  pendarLensa.position.set(0, 0, 0.04);
  wadah.add(pendarLensa);

  wadah.userData.opasitasDasar = { luar: opasitas, inti: opasitas * 0.78, lensa: Math.min(0.65, opasitas * 2.1) };
  wadah.userData.bahanBerkas = [
    { mat: matLuar, rasio: 1.0 },
    { mat: matInti, rasio: 0.78 },
    { mat: matLensa, rasio: 2.0 }
  ];
  return wadah;
}

function buatHaloRem(THREE, induk, opsi = {}) {
  const tex = _ambilCacheTekstur(THREE);
  const ukuran = opsi.ukuran ?? 0.56;
  const warna = opsi.warna ?? 0xff223d;
  const opasitas = opsi.opacity ?? 0.72;
  const x = opsi.x || 0, y = opsi.y || 0, z = opsi.z || 0;

  const wadah = new THREE.Group();
  wadah.position.set(x, y, z);
  wadah.visible = false;
  if (induk) induk.add(wadah);

  const buatHalo = (sk, op) => {
    const opsiMat = {
      color: warna,
      map: tex.halo || null,
      transparent: true,
      opacity: op,
      depthWrite: false,
      blending: THREE.AdditiveBlending !== undefined ? THREE.AdditiveBlending : undefined
    };
    if (tex.halo && typeof THREE.Sprite === 'function' && typeof THREE.SpriteMaterial === 'function') {
      const m = new THREE.Sprite(new THREE.SpriteMaterial(opsiMat));
      m.scale.set(ukuran * sk, ukuran * sk * 0.78, 1);
      wadah.add(m);
      return m;
    }
    const mat = new THREE.MeshBasicMaterial({ ...opsiMat, side: THREE.DoubleSide });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(ukuran * sk, ukuran * sk * 0.72), mat);
    wadah.add(m);
    return m;
  };

  // Dua lapis halo lembut menghadap kamera (inti terang + pendar luar) tanpa ujung kerucut tajam
  const hBelakang = buatHalo(1.05, opasitas);
  hBelakang.position.set(0, 0, -0.02);
  const hDalam = buatHalo(0.55, Math.min(0.95, opasitas * 1.25));
  hDalam.position.set(0, 0, -0.03);

  wadah.userData.opasitasDasar = opasitas;
  return wadah;
}

function aturIntensitasBerkasVolumetrik(berkas, faktor = 1) {
  if (!berkas || !berkas.userData || !Array.isArray(berkas.userData.bahanBerkas)) return;
  const f = Math.max(0, Math.min(1.5, faktor));
  const base = berkas.userData.opasitasDasar ? berkas.userData.opasitasDasar.luar : 0.22;
  for (let i = 0; i < berkas.userData.bahanBerkas.length; i++) {
    const item = berkas.userData.bahanBerkas[i];
    if (item && item.mat) item.mat.opacity = Math.min(0.85, base * item.rasio * f);
  }
}

function buatPendarTanahOtonom(THREE, induk, opsi = {}) {
  const tex = _ambilCacheTekstur(THREE);
  const lebar = opsi.lebar ?? 5.6;
  const panjang = opsi.panjang ?? lebar;
  const warna = opsi.warna ?? 0xffe49e;
  const opasitas = opsi.opacity ?? 0.34;
  const mat = new THREE.MeshBasicMaterial({
    color: warna,
    map: tex.halo || null,
    transparent: true,
    opacity: opasitas,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending !== undefined ? THREE.AdditiveBlending : undefined
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(lebar, panjang), mat);
  m.position.set(opsi.x || 0, opsi.y || 0.045, opsi.z || 0);
  m.rotation.x = -Math.PI / 2;
  m.visible = false;
  m.userData.opasitasDasar = opasitas;
  if (induk) induk.add(m);
  return m;
}

function buatSistemLighting(THREE, scene, renderer) {
  const waktu = typeof buatSistemWaktu === 'function' ? buatSistemWaktu('siang') : null;
  const cuaca = typeof buatSistemCuaca === 'function' ? buatSistemCuaca('cerah') : null;
  let namaWaktu = 'siang';
  let namaCuaca = 'cerah';

  function _gabungPalet() {
    const pw = waktu ? waktu.ambil() : (ATURAN_CAHAYA[namaWaktu] || ATURAN_CAHAYA.siang);
    if (cuaca && typeof cuaca.gabungDenganWaktu === 'function') return cuaca.gabungDenganWaktu(pw);
    return pw;
  }

  const presetAwal = _gabungPalet();

  // Pertahankan pipeline gamma asli MeshLambertMaterial agar warna hijau, jalan, dan kulit tetap cerah & tidak memutih pucat
  if (renderer) {
    if (renderer.shadowMap) {
      renderer.shadowMap.enabled = true;
      if (THREE.PCFSoftShadowMap !== undefined) renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }
    if (THREE.NoToneMapping !== undefined && 'toneMapping' in renderer) {
      renderer.toneMapping = THREE.NoToneMapping;
    }
  }

  const langit = new THREE.HemisphereLight(presetAwal.hemiLangit, presetAwal.hemiTanah, presetAwal.hemiKuat);
  if (scene && typeof scene.add === 'function') scene.add(langit);

  const matahari = new THREE.DirectionalLight(presetAwal.matahariWarna, presetAwal.matahariKuat);
  matahari.position.set(...presetAwal.arahMatahari);
  matahari.castShadow = true;
  if (matahari.shadow) {
    if (matahari.shadow.mapSize && typeof matahari.shadow.mapSize.set === 'function') {
      matahari.shadow.mapSize.set(2048, 2048);
    }
    if ('bias' in matahari.shadow) matahari.shadow.bias = -0.00045;
    if ('normalBias' in matahari.shadow) matahari.shadow.normalBias = 0.025;
    if ('radius' in matahari.shadow) matahari.shadow.radius = 2.6;
    if (matahari.shadow.camera) {
      matahari.shadow.camera.near = 1;
      matahari.shadow.camera.far = 140;
    }
  }
  if (scene && typeof scene.add === 'function') {
    scene.add(matahari);
    if (matahari.target) scene.add(matahari.target);
  }

  // Cahaya pantulan langit dari arah berlawanan agar bayangan tidak flat hitam pekat
  const cahayaIsi = new THREE.DirectionalLight(presetAwal.isiWarna, presetAwal.isiKuat);
  cahayaIsi.position.set(-22, 18, -24);
  if (scene && typeof scene.add === 'function') scene.add(cahayaIsi);

  const lampuDepanSpot = new THREE.SpotLight(0xfff5d8, 0, 34, 0.44, 0.72, 1.45);
  const lampuRemPoint = new THREE.PointLight(0xff203b, 0, 5.2, 1.9);
  const poolLampuJalan = [];
  const poolLampuInterior = [];
  for (let i = 0; i < 4; i++) {
    const pl = new THREE.PointLight(0xffdca3, 0, 18, 2.0);
    poolLampuJalan.push(pl);
    if (scene && typeof scene.add === 'function') scene.add(pl);
  }
  for (let i = 0; i < 2; i++) {
    const pi = new THREE.PointLight(0xfff3db, 0, 22, 1.8);
    poolLampuInterior.push(pi);
    if (scene && typeof scene.add === 'function') scene.add(pi);
  }
  if (scene && typeof scene.add === 'function') {
    scene.add(lampuDepanSpot);
    if (lampuDepanSpot.target) scene.add(lampuDepanSpot.target);
    scene.add(lampuRemPoint);
  }

  const kabut = typeof THREE.FogExp2 === 'function'
    ? new THREE.FogExp2(presetAwal.kabutWarna, presetAwal.kabutKepadatan)
    : null;

  // Benda langit & awan 3D dinamis (dunia/matahari.js, dunia/bulan.js, dunia/awan.js)
  const sistemMatahari = typeof buatSistemMatahari === 'function' ? buatSistemMatahari(THREE, scene) : null;
  const sistemBulan = typeof buatSistemBulan === 'function' ? buatSistemBulan(THREE, scene) : null;
  const sistemAwanPeta = typeof buatSistemAwan === 'function' ? buatSistemAwan(THREE, scene, { modeDunia: false }) : null;
  if (sistemAwanPeta && sistemAwanPeta.grup) sistemAwanPeta.grup.visible = false;
  let jamSimulasi = waktu ? waktu.ambilJam() : 12.25;
  let akWaktuLangit = 0;
  let akCekLampu = 99;
  let lastLampuFx = NaN;
  let lastLampuFz = NaN;
  let lastLampuKunci = '';
  let lastJalanMenyala = 0;
  let lastInteriorMenyala = 0;
  let infoLangitTerakhir = { jam: jamSimulasi, fase: namaWaktu, matahari: null, bulan: null, awan: null };

  function _aturWarna(obj, hex) {
    if (obj && obj.color && typeof obj.color.setHex === 'function') obj.color.setHex(hex);
  }

  function _aturFrustumBayangan(rentang) {
    if (!matahari.shadow || !matahari.shadow.camera) return;
    const c = matahari.shadow.camera;
    if (c.left !== -rentang) {
      c.left = -rentang;
      c.right = rentang;
      c.top = rentang;
      c.bottom = -rentang;
      if (typeof c.updateProjectionMatrix === 'function') c.updateProjectionMatrix();
    }
  }

  function _terapkanPalet(p) {
    _aturWarna(langit, p.hemiLangit);
    if (langit.groundColor && typeof langit.groundColor.setHex === 'function') langit.groundColor.setHex(p.hemiTanah);
    langit.intensity = p.hemiKuat;

    _aturWarna(matahari, p.matahariWarna);
    matahari.intensity = p.matahariKuat;
    _aturWarna(cahayaIsi, p.isiWarna);
    cahayaIsi.intensity = p.isiKuat;

    if (kabut) {
      _aturWarna(kabut, p.kabutWarna);
      kabut.density = p.kabutKepadatan;
    }
  }

  function aturWaktu(nama = 'siang') {
    if (ATURAN_CAHAYA[nama]) namaWaktu = nama;
    if (waktu) {
      waktu.atur(namaWaktu);
      jamSimulasi = waktu.ambilJam();
    } else if (ATURAN_CAHAYA[namaWaktu] && typeof ATURAN_CAHAYA[namaWaktu].jamDefault === 'number') {
      jamSimulasi = ATURAN_CAHAYA[namaWaktu].jamDefault;
    }
    const p = _gabungPalet();
    _terapkanPalet(p);
    return p;
  }

  function aturJam(jamBaru = 12.25) {
    if (waktu && typeof waktu.aturJam === 'function') {
      const res = waktu.aturJam(jamBaru);
      jamSimulasi = res.jam;
      namaWaktu = res.fase;
    } else {
      jamSimulasi = ((Number(jamBaru) || 0) % 24 + 24) % 24;
      if (typeof tentukanFaseDariJam === 'function') namaWaktu = tentukanFaseDariJam(jamSimulasi);
    }
    const p = _gabungPalet();
    _terapkanPalet(p);
    return { jam: jamSimulasi, fase: namaWaktu, preset: p };
  }

  function aturSiklusOtomatis(aktif, kecepatan = null) {
    if (waktu && typeof waktu.aturSiklusOtomatis === 'function') {
      return waktu.aturSiklusOtomatis(aktif, kecepatan);
    }
    return false;
  }

  function aturCuaca(nama = 'cerah') {
    namaCuaca = (nama === 'hujan') ? 'hujan' : 'cerah';
    if (cuaca) cuaca.atur(namaCuaca);
    const p = _gabungPalet();
    _terapkanPalet(p);
    return p;
  }

  function perbarui(opsi = {}) {
    const dtLangit = typeof opsi.dt === 'number' && Number.isFinite(opsi.dt) ? Math.min(Math.max(opsi.dt, 0), 0.12) : 0.016;
    akWaktuLangit += dtLangit;
    if (waktu && typeof waktu.apakahOtomatis === 'function' && waktu.apakahOtomatis() && opsi.diPeta) {
      const majuH = waktu.maju(dtLangit);
      jamSimulasi = majuH.jam;
      namaWaktu = majuH.fase;
    }
    if (opsi.hujan !== undefined) {
      const targetC = opsi.hujan ? 'hujan' : 'cerah';
      if (targetC !== namaCuaca) {
        namaCuaca = targetC;
        if (cuaca) cuaca.atur(namaCuaca);
      }
    }
    const p = _gabungPalet();
    const luar = !!(opsi.diPeta || opsi.diDunia);
    const malamGelap = namaWaktu === 'malam' || namaWaktu === 'dini_hari';
    const malamAtauSore = malamGelap || namaWaktu === 'sore' || namaWaktu === 'sunset' || namaWaktu === 'sunrise';

    if (scene) {
      if (luar) {
        if (scene.background && typeof scene.background.setHex === 'function') scene.background.setHex(p.langitBg);
        else scene.background = new THREE.Color(p.langitBg);
        if (kabut) {
          _aturWarna(kabut, p.kabutWarna);
          kabut.density = opsi.diPeta && opsi.overviewPeta ? 0.00028 : p.kabutKepadatan;
        }
        scene.fog = kabut;
      } else {
        if (scene.background && typeof scene.background.setHex === 'function') scene.background.setHex(0x172326);
        scene.fog = null;
      }
    }

    _aturWarna(langit, luar ? p.hemiLangit : 0xffffff);
    if (langit.groundColor && typeof langit.groundColor.setHex === 'function') {
      langit.groundColor.setHex(luar ? p.hemiTanah : 0x445544);
    }
    langit.intensity = luar ? p.hemiKuat : 0.85;
    _aturWarna(matahari, luar ? p.matahariWarna : 0xffffff);
    matahari.intensity = luar ? p.matahariKuat : 0.72;
    _aturWarna(cahayaIsi, p.isiWarna);
    cahayaIsi.intensity = luar ? p.isiKuat : 0.14;

    const fokus = opsi.fokus || { x: 0, y: 0, z: 0 };
    // Perbarui Matahari 3D, Bulan + Bintang 3D, dan Awan 3D realistis mengikuti jam & fase waktu!
    const jarakLangit = opsi.diPeta ? 310 : 88;
    const stMatahari = sistemMatahari
      ? sistemMatahari.perbarui(jamSimulasi, namaWaktu, { fokus, hujan: namaCuaca === 'hujan', jarak: jarakLangit, tampil: luar })
      : null;
    const stBulan = sistemBulan
      ? sistemBulan.perbarui(jamSimulasi, namaWaktu, { fokus, hujan: namaCuaca === 'hujan', jarak: jarakLangit * 0.96, waktuAnim: akWaktuLangit, tampil: luar })
      : null;
    const stAwan = sistemAwanPeta
      ? sistemAwanPeta.perbarui(dtLangit, akWaktuLangit, { fase: namaWaktu, hujan: namaCuaca === 'hujan', tampil: Boolean(opsi.diPeta) })
      : null;
    infoLangitTerakhir = {
      jam: jamSimulasi,
      teksJam: typeof formatJamWIB === 'function' ? formatJamWIB(jamSimulasi) : `${Math.floor(jamSimulasi)}:00`,
      fase: namaWaktu,
      matahari: stMatahari,
      bulan: stBulan,
      awan: stAwan
    };

    const arahLangitDinamis = luar
      ? (malamGelap && stBulan && stBulan.arahCahaya
        ? stBulan.arahCahaya
        : (stMatahari && stMatahari.terlihat && stMatahari.arahCahaya ? stMatahari.arahCahaya : p.arahMatahari))
      : [6, 10, 8];
    const [ax, ay, az] = arahLangitDinamis;
    const jarakBayangan = opsi.diPeta ? 28 : (opsi.diDunia ? 18 : 6);
    _aturFrustumBayangan(jarakBayangan);

    // Snap koordinat bayangan ke grid texel agar bayangan tanah tidak bergetar saat bergerak
    const langkahGrid = (jarakBayangan * 2) / 2048;
    const fx = Math.round((fokus.x || 0) / langkahGrid) * langkahGrid;
    const fz = Math.round((fokus.z || 0) / langkahGrid) * langkahGrid;
    const fy = fokus.y || 0;
    matahari.position.set(fx + ax, fy + ay, fz + az);
    if (matahari.target && matahari.target.position) matahari.target.position.set(fx, fy, fz);
    cahayaIsi.position.set(fx - ax * 0.6, fy + Math.max(12, ay * 0.7), fz - az * 0.6);

    const k = opsi.kendaraan;
    const nyalaDepan = !!(k && opsi.mengemudi && opsi.lampuAktif !== false);
    if (nyalaDepan && k.position) {
      const kd = (k.userData && k.userData.kendaraan) || {};
      const roda2 = kd.jenis === 'motor' || kd.jenis === 'skuter';
      const ry = ((k.rotation && k.rotation.y) || 0) + (opsi.sudutStir || 0) * 0.45;
      const dx = Math.sin(ry), dz = Math.cos(ry);
      const majuMuka = roda2 ? 0.72 : 2.15;
      lampuDepanSpot.position.set(k.position.x + dx * majuMuka, k.position.y + (roda2 ? 0.84 : 0.72), k.position.z + dz * majuMuka);
      if (lampuDepanSpot.target && lampuDepanSpot.target.position) {
        lampuDepanSpot.target.position.set(k.position.x + dx * 15, Math.max(-2, k.position.y - 0.35), k.position.z + dz * 15);
      }
      lampuDepanSpot.intensity = p.kuatSpotKendaraan;
      lampuDepanSpot.visible = lampuDepanSpot.intensity > 0.001;

      const remNyala = !!(opsi.lampuRem || opsi.rem);
      const mundurBel = roda2 ? -1.06 : -2.25;
      lampuRemPoint.position.set(k.position.x + Math.sin((k.rotation && k.rotation.y) || 0) * mundurBel, k.position.y + 0.82, k.position.z + Math.cos((k.rotation && k.rotation.y) || 0) * mundurBel);
      lampuRemPoint.intensity = remNyala ? (malamAtauSore || namaCuaca === 'hujan' ? 2.4 : 1.15) : 0.22;
      lampuRemPoint.visible = lampuRemPoint.intensity > 0.001;
    } else {
      lampuDepanSpot.intensity = 0;
      lampuDepanSpot.visible = false;
      lampuRemPoint.intensity = 0;
      lampuRemPoint.visible = false;
    }

    // Penerangan otonom lampu jalan & interior saat malam, dini_hari, sunset, sore, sunrise, atau hujan
    const malam = namaWaktu === 'malam' || namaWaktu === 'dini_hari';
    const sunset = namaWaktu === 'sunset';
    const sore = namaWaktu === 'sore';
    const sunrise = namaWaktu === 'sunrise';
    const hujan = namaCuaca === 'hujan';
    const otonomAktif = malam || sunset || sore || sunrise || hujan;
    const faktorOtonom = malam ? 1.0 : (sunset ? 0.80 : (sore ? 0.58 : (sunrise ? 0.42 : (hujan ? 0.45 : 0))));

    // Throttle pemindaian & pengurutan DAFTAR_LAMPU_OTONOM setiap 0.22 detik (atau segera saat fase/cuaca/posisi berubah)
    akCekLampu += dtLangit;
    const modeHematLampu = typeof ATURAN_LOD !== 'undefined' && ATURAN_LOD.presetAktif === 'performa';
    const kunciLampu = `${namaWaktu}|${namaCuaca}|${luar ? 1 : 0}|${DAFTAR_LAMPU_OTONOM.length}|${modeHematLampu ? 1 : 0}`;
    const geserLampuSq = Number.isFinite(lastLampuFx) ? ((fx - lastLampuFx) * (fx - lastLampuFx) + (fz - lastLampuFz) * (fz - lastLampuFz)) : Infinity;
    if (akCekLampu >= 0.22 || kunciLampu !== lastLampuKunci || geserLampuSq > 9.0) {
      akCekLampu = 0;
      lastLampuKunci = kunciLampu;
      lastLampuFx = fx;
      lastLampuFz = fz;
      const kandidatJalan = [];
      const kandidatInterior = [];
      for (let i = 0; i < DAFTAR_LAMPU_OTONOM.length; i++) {
        const ent = DAFTAR_LAMPU_OTONOM[i];
        if (!ent || !ent.grup) continue;
        const terlihat = _objekTerlihat(ent.grup, scene);
        const nyala = otonomAktif && terlihat;

        if (Array.isArray(ent.panelMaterial)) {
          const hexEmissive = nyala
            ? (malam ? (ent.warnaNyala ?? 0xffe8a3) : (ent.warnaSore ?? 0xffd27d))
            : (ent.warnaMati ?? 0x262d38);
          for (let m = 0; m < ent.panelMaterial.length; m++) {
            const mat = ent.panelMaterial[m];
            if (mat && mat.emissive && typeof mat.emissive.setHex === 'function') {
              mat.emissive.setHex(hexEmissive);
            }
          }
        }
        if (Array.isArray(ent.berkas)) {
          for (let b = 0; b < ent.berkas.length; b++) {
            const bk = ent.berkas[b];
            if (!bk) continue;
            bk.visible = nyala;
            if (nyala) aturIntensitasBerkasVolumetrik(bk, faktorOtonom);
          }
        }
        if (Array.isArray(ent.pendar)) {
          for (let d = 0; d < ent.pendar.length; d++) {
            const pd = ent.pendar[d];
            if (!pd) continue;
            pd.visible = nyala;
            if (nyala && pd.material) {
              pd.material.opacity = (pd.userData.opasitasDasar || 0.32) * faktorOtonom;
            }
          }
        }

        if (nyala && Array.isArray(ent.posisiLokal)) {
          const defaultIntenMalam = ent.tipe === 'interior' ? 0.95 : 1.25;
          const defaultIntenSore = ent.tipe === 'interior' ? 0.45 : 0.62;
          const inten = (malam ? (ent.intensitasMalam ?? defaultIntenMalam) : (ent.intensitasSore ?? defaultIntenSore)) * faktorOtonom;
          const jarakMaks = ent.jarak ?? (ent.tipe === 'interior' ? 22 : 18);
          const batasCari = ent.tipe === 'interior' ? 95 : 75;
          for (let pt = 0; pt < ent.posisiLokal.length; pt++) {
            const lp = ent.posisiLokal[pt];
            const wp = _posisiDuniaObjek(ent.grup, lp.x || 0, lp.y || 0, lp.z || 0);
            const dist = Math.hypot(wp.x - fx, wp.z - fz);
            if (dist <= batasCari) {
              const rek = { wp, dist, inten, jarak: jarakMaks, warna: ent.warnaCahaya };
              if (ent.tipe === 'interior') kandidatInterior.push(rek);
              else kandidatJalan.push(rek);
            }
          }
        }
      }

      kandidatJalan.sort((a, b) => a.dist - b.dist);
      kandidatInterior.sort((a, b) => a.dist - b.dist);
      const batasJalan = modeHematLampu ? 2 : poolLampuJalan.length;
      const batasInt = modeHematLampu ? 1 : poolLampuInterior.length;
      for (let i = 0; i < poolLampuJalan.length; i++) {
        const pl = poolLampuJalan[i];
        const kd = i < batasJalan ? kandidatJalan[i] : null;
        if (kd && kd.inten > 0.001) {
          pl.position.set(kd.wp.x, kd.wp.y, kd.wp.z);
          pl.intensity = kd.inten;
          pl.distance = kd.jarak;
          pl.visible = true;
          if (kd.warna !== undefined) _aturWarna(pl, kd.warna);
        } else {
          pl.intensity = 0;
          pl.visible = false;
        }
      }
      for (let i = 0; i < poolLampuInterior.length; i++) {
        const pi = poolLampuInterior[i];
        const kd = i < batasInt ? kandidatInterior[i] : null;
        if (kd && kd.inten > 0.001) {
          pi.position.set(kd.wp.x, kd.wp.y, kd.wp.z);
          pi.intensity = kd.inten;
          pi.distance = kd.jarak;
          pi.visible = true;
          if (kd.warna !== undefined) _aturWarna(pi, kd.warna);
        } else {
          pi.intensity = 0;
          pi.visible = false;
        }
      }
      lastJalanMenyala = Math.min(batasJalan, kandidatJalan.length);
      lastInteriorMenyala = Math.min(batasInt, kandidatInterior.length);
    }

    return {
      waktu: namaWaktu,
      jam: jamSimulasi,
      teksJam: infoLangitTerakhir.teksJam,
      cuaca: namaCuaca,
      preset: p,
      langit: infoLangitTerakhir,
      faktorBerkas: p.faktorBerkasKendaraan,
      lampuOtonomAktif: otonomAktif,
      jumlahJalanMenyala: lastJalanMenyala,
      jumlahInteriorMenyala: lastInteriorMenyala
    };
  }

  return {
    langit,
    matahari,
    cahayaIsi,
    lampuDepanSpot,
    lampuRemPoint,
    poolLampuJalan,
    poolLampuInterior,
    kabut,
    sistemMatahari,
    sistemBulan,
    sistemAwan: sistemAwanPeta,
    aturWaktu,
    aturJam,
    aturSiklusOtomatis,
    apakahOtomatis: () => (waktu && typeof waktu.apakahOtomatis === 'function' ? waktu.apakahOtomatis() : false),
    ambilJam: () => jamSimulasi,
    ambilFormatJam: () => (typeof formatJamWIB === 'function' ? formatJamWIB(jamSimulasi) : `${Math.floor(jamSimulasi)}:00`),
    ambilInfoLangit: () => infoLangitTerakhir,
    aturCuaca,
    ambilWaktu: () => namaWaktu,
    ambilCuaca: () => namaCuaca,
    faktorBerkasSaatIni: () => _gabungPalet().faktorBerkasKendaraan,
    perbarui
  };
}
