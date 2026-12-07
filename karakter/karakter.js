// Cache tekstur prosedural lidah api & halo cahaya Banaspati agar hemat memori WebGL
const _cacheTeksturApiBanaspati = new WeakMap();

function _ambilTeksturApiBanaspati(THREE) {
  if (_cacheTeksturApiBanaspati.has(THREE)) return _cacheTeksturApiBanaspati.get(THREE);
  let texLidah = null;
  let texHalo = null;
  if (typeof document !== 'undefined' && typeof THREE.CanvasTexture === 'function') {
    const buatCanvasTex = (w, h, gambarFn) => {
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const g = c.getContext('2d');
      if (!g || typeof g.createImageData !== 'function') return null;
      const img = g.createImageData(w, h);
      gambarFn(img.data, w, h);
      g.putImageData(img, 0, 0);
      const t = new THREE.CanvasTexture(c);
      t.needsUpdate = true;
      return t;
    };

    // Tekstur lidah kobaran api organik (menggembung di bawah, meruncing berkelok ke atas)
    texLidah = buatCanvasTex(96, 128, (d, w, h) => {
      for (let y = 0; y < h; y++) {
        // v = 0 di puncak atas, 1 di pangkal bawah
        const v = y / (h - 1);
        const yBawah = 1 - v; // 0 = pangkal bawah, 1 = ujung atas
        const pusatX = 0.5
          + Math.sin(yBawah * 6.2) * 0.065 * Math.sin(yBawah * Math.PI)
          + Math.cos(yBawah * 11.4) * 0.025 * yBawah;
        // Lebar lidah membesar di ~25% bawah lalu meruncing halus ke atas
        const lebar = 0.44 * Math.pow(Math.sin(Math.pow(v, 0.72) * Math.PI), 0.78) + 0.02 * (1 - yBawah);
        for (let x = 0; x < w; x++) {
          const u = x / (w - 1);
          const dx = Math.abs(u - pusatX) / Math.max(0.03, lebar);
          // Modulasi jilatan tepi halus agar tidak geometris kaku
          const riak = 0.88 + 0.12 * Math.sin(yBawah * 14.0 + u * 9.0);
          const rNorm = Math.min(1, dx / riak);
          const selubungY = Math.sin(Math.min(1, v / 0.96) * Math.PI);
          const intensitas = Math.pow(Math.max(0, 1 - rNorm * rNorm), 1.65) * Math.pow(Math.max(0, selubungY), 0.55);
          const idx = (y * w + x) * 4;
          // Gradasi suhu api: inti putih-kuning -> oranye menyala -> merah membara
          const intiPanas = Math.pow(intensitas, 1.8);
          d[idx] = Math.round(255 * Math.min(1, 0.88 + intiPanas * 0.12));
          d[idx + 1] = Math.round(255 * Math.min(1, 0.24 + intiPanas * 0.76));
          d[idx + 2] = Math.round(255 * Math.min(1, 0.04 + Math.pow(intiPanas, 2.3) * 0.85));
          d[idx + 3] = Math.round(Math.min(1, intensitas * 1.18) * 255);
        }
      }
    });

    // Tekstur halo pijar radial lembut untuk aura bola api
    texHalo = buatCanvasTex(64, 64, (d, w, h) => {
      const midX = (w - 1) * 0.5, midY = (h - 1) * 0.5;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const r = Math.hypot((x - midX) / midX, (y - midY) / midY);
          const a = r >= 1 ? 0 : Math.pow(1 - r * r, 2.15);
          const idx = (y * w + x) * 4;
          d[idx] = 255; d[idx + 1] = 255; d[idx + 2] = 255;
          d[idx + 3] = Math.round(a * 255);
        }
      }
    });
  }
  const hasil = { texLidah, texHalo };
  _cacheTeksturApiBanaspati.set(THREE, hasil);
  return hasil;
}

// Cache bersama geometri, material toon, gradient texture, & outline material per THREE instance
// agar 100+ karakter berbagi buffer GPU (hemat VRAM, mempercepat loading, & menaikkan FPS).
const _cacheAsetKarakter = new WeakMap();
function _ambilCacheKarakter(THREE) {
  let c = _cacheAsetKarakter.get(THREE);
  if (c) return c;
  const tangga = new THREE.DataTexture(new Uint8Array([150, 215, 255]), 3, 1, THREE.LuminanceFormat);
  tangga.minFilter = tangga.magFilter = THREE.NearestFilter;
  tangga.needsUpdate = true;
  const tepi = new THREE.MeshBasicMaterial({ color: 0x1b1210, side: THREE.BackSide });
  c = { tangga, tepi, matMap: new Map(), geoMap: new Map() };
  _cacheAsetKarakter.set(THREE, c);
  return c;
}

// Karakter dasar orisinal: pemuda low-poly berjaket dengan ransel.
// Menghadap sumbu +Z, telapak kaki di y = 0.
function buatKarakter(THREE, opsi = {}) {
  const warna = { kulit: 0xc98e62, rambut: 0x2b1d16, jaket: 0x1f8a8a, garis: 0xf2e8cf,
    celana: 0x34405a, sepatu: 0x23232a, ransel: 0xd9a21b, mata: 0x1a1a1a, putih: 0xffffff, mulut: 0x7a2e2e, topi: 0x8a6a3f,
    aksen: 0xf2f2f2, emas: 0xe8b923, hitam: 0x1c1c22, merah: 0xc62f2f };
  Object.assign(warna, opsi.warna);
  const gaya = opsi.rambut || 'ikal';
  const cacheK = _ambilCacheKarakter(THREE);
  const mat = {};
  const tangga = cacheK.tangga;
  for (const k in warna) {
    const hex = warna[k];
    let m = cacheK.matMap.get(hex);
    if (!m) {
      m = new THREE.MeshToonMaterial({ color: hex, gradientMap: tangga });
      cacheK.matMap.set(hex, m);
    }
    mat[k] = m;
  }
  const tepi = cacheK.tepi;
  const daftarOutline = [];
  const meshPakaian = [];

  function ambilGeoCache(kunci, buatFn) {
    let g = cacheK.geoMap.get(kunci);
    if (!g) {
      g = buatFn();
      cacheK.geoMap.set(kunci, g);
    }
    return g;
  }

  function bagian(induk, geo, m, x, y, z) {
    const o = new THREE.Mesh(geo, m);
    o.position.set(x, y, z); o.castShadow = true; induk.add(o);
    if (
      m !== mat.kulit && m !== mat.mata && m !== mat.putih && m !== mat.mulut && m !== mat.rambut &&
      (m === mat.jaket || m === mat.celana || m === mat.garis || m === mat.sepatu || m === mat.aksen || m === mat.topi || m === mat.ransel || m === mat.merah)
    ) {
      meshPakaian.push({
        mesh: o,
        tipe: m === mat.celana || m === mat.sepatu ? 'gelap' : (m === mat.garis || m === mat.aksen ? 'aksen' : 'utama')
      });
    }
    // Garis tepi: salinan sedikit lebih besar, hanya sisi belakang yang digambar (terkelola Outline LOD!)
    if (m !== mat.putih && m !== mat.mata && !(geo.userData && geo.userData.polos)) {
      if (!geo.boundingBox) geo.computeBoundingBox();
      const b = geo.boundingBox, g = new THREE.Mesh(geo, tepi);
      const skala = a => 1 + 0.028 / Math.max(b.max[a] - b.min[a], 0.04);
      g.scale.set(skala('x'), geo.type === 'CylinderGeometry' ? 1 : skala('y'), skala('z'));
      g.castShadow = false;
      g.receiveShadow = false;
      o.add(g);
      daftarOutline.push(g);
    }
    return o;
  }
  function bulat(w, h, d, lengkung = 0.45) {
    const key = `bulat:${w.toFixed(4)}:${h.toFixed(4)}:${d.toFixed(4)}:${lengkung.toFixed(3)}`;
    return ambilGeoCache(key, () => {
      const r = Math.min(w, h, d) * lengkung, geo = new THREE.BoxGeometry(w, h, d, 4, 4, 4);
      const pos = geo.attributes.position, nor = geo.attributes.normal;
      const v = new THREE.Vector3(), inti = new THREE.Vector3();
      const maks = new THREE.Vector3(w / 2 - r, h / 2 - r, d / 2 - r), min = maks.clone().negate();
      for (let n = 0; n < pos.count; n++) {
        v.fromBufferAttribute(pos, n); inti.copy(v).clamp(min, maks); v.sub(inti).normalize();
        nor.setXYZ(n, v.x, v.y, v.z);
        v.multiplyScalar(r).add(inti); pos.setXYZ(n, v.x, v.y, v.z);
      }
      return geo;
    });
  }
  const kotak = (i, w, h, d, m, x, y, z) => bagian(i, bulat(w, h, d), m, x, y, z);
  const polos = geo => { if (!geo.userData) geo.userData = {}; geo.userData.polos = true; return geo; };
  const bola = (i, r, m, x, y, z) => bagian(i, ambilGeoCache(`bola:${r.toFixed(4)}`, () => new THREE.SphereGeometry(r, 18, 13)), m, x, y, z);
  const tabung = (i, a, b, t, m, x, y, z) => bagian(i, ambilGeoCache(`tab:${a.toFixed(4)}:${b.toFixed(4)}:${t.toFixed(4)}`, () => new THREE.CylinderGeometry(a, b, t, 14)), m, x, y, z);
  function sendi(induk, x, y, z) {
    const g = new THREE.Group(); g.position.set(x, y, z); induk.add(g); return g;
  }
  const punya = n => (opsi.aksesori || []).includes(n);

  const gendut = opsi.gayaBadan === 'gendut';
  const kekar = opsi.gayaBadan === 'kekar';
  const gayaPakaian = opsi.gayaPakaian || 'normal'; // 'normal' | 'celana_pendek' | 'bikini' | 'baju_renang'
  const pakaianPantai = gayaPakaian === 'celana_pendek' || gayaPakaian === 'bikini' || gayaPakaian === 'baju_renang';
  const tanpaAlasKaki = opsi.tanpaAlasKaki === true || pakaianPantai;
  const akar = new THREE.Group();
  akar.userData.adalahKarakter = true;
  akar.userData.abaikanHangus = true;
  akar.userData.meshPakaian = meshPakaian;
  akar.userData.daftarOutline = daftarOutline;
  akar.userData._outlineTampil = true;
  const pinggul = sendi(akar, 0, 1.0, 0);
  const matPinggul = gayaPakaian === 'baju_renang' ? mat.jaket : mat.celana;
  bagian(pinggul, bulat(gendut ? 0.62 : (kekar ? 0.53 : 0.48), gayaPakaian === 'bikini' ? 0.20 : 0.26, gendut ? 0.44 : (kekar ? 0.34 : 0.31), 0.2), matPinggul, 0, 0, 0);
  if (gayaPakaian === 'celana_pendek') {
    kotak(pinggul, 0.50, 0.045, 0.33, mat.garis, 0, 0.11, 0); // karet pinggang celana pendek pantai
  }

  // Badan, jaket / pakaian pantai, ransel
  const badan = sendi(pinggul, 0, 0.08, 0);
  if (gayaPakaian === 'celana_pendek') {
    // Bertelanjang dada (tanpa baju) hanya memakai celana pendek
    tabung(badan, 0.33, 0.28, 0.66, mat.kulit, 0, 0.35, 0).scale.z = 0.67;
  } else if (gayaPakaian === 'bikini') {
    // Kulit tubuh + atasan bikini dua potong & tali bahu tipis
    tabung(badan, 0.32, 0.26, 0.66, mat.kulit, 0, 0.35, 0).scale.z = 0.66;
    tabung(badan, 0.332, 0.305, 0.19, mat.jaket, 0, 0.44, 0).scale.z = 0.69;
    kotak(badan, 0.46, 0.04, 0.28, mat.garis, 0, 0.36, 0.03);
    for (const s of [-1, 1]) {
      kotak(badan, 0.042, 0.24, 0.035, mat.jaket, s * 0.15, 0.59, 0.15);
      kotak(badan, 0.042, 0.24, 0.035, mat.jaket, s * 0.15, 0.59, -0.15);
    }
  } else if (gayaPakaian === 'baju_renang') {
    // Baju renang satu potong (one-piece swimsuit) tanpa lengan untuk lansia/anak wanita
    tabung(badan, 0.33, 0.28, 0.66, mat.jaket, 0, 0.35, 0).scale.z = 0.67;
    tabung(badan, 0.336, 0.312, 0.08, mat.garis, 0, 0.44, 0).scale.z = 0.68;
    // Bagian leher atas & bahu terbuka khas baju renang
    tabung(badan, 0.16, 0.22, 0.12, mat.kulit, 0, 0.67, 0.03).scale.z = 0.72;
  } else if (gendut) {
    tabung(badan, 0.38, 0.42, 0.68, mat.jaket, 0, 0.34, 0).scale.z = 0.86;
    const perutGendut = bola(badan, 0.38, mat.jaket, 0, 0.27, 0.14);
    perutGendut.scale.set(1.06, 0.86, 0.92);
    kotak(badan, 0.56, 0.08, 0.46, mat.garis, 0, 0.36, 0.04); // garis sabuk/kaus tahanan/bandit
  } else if (kekar) {
    // Postur bidang & berotot khas bodyguard tinggi kekar (dada lebar, bahu tegap, pinggang kokoh)
    tabung(badan, 0.44, 0.32, 0.69, mat.jaket, 0, 0.36, 0).scale.z = 0.74;
    for (const s of [-1, 1]) {
      bola(badan, 0.16, mat.jaket, s * 0.24, 0.57, 0.06).scale.set(1.15, 0.82, 0.95);
    }
  } else {
    tabung(badan, 0.34, 0.29, 0.66, mat.jaket, 0, 0.35, 0).scale.z = 0.68;
  }
  if (!punya('kerudung') && !punya('celemek') && !punya('jasResmi') && !gendut && !pakaianPantai) {
    kotak(badan, 0.03, 0.6, 0.025, mat.garis, 0, 0.36, 0.225);        // ritsleting
  }
  if (!punya('kerudung') && !pakaianPantai) {
    tabung(badan, 0.15, 0.17, 0.09, punya('jasResmi') ? mat.aksen : mat.garis, 0, 0.71, 0);          // kerah
  }
  if (opsi.ransel !== false) {
    kotak(badan, 0.48, 0.54, 0.26, mat.ransel, 0, 0.38, -0.32);
    kotak(badan, 0.34, 0.22, 0.12, mat.ransel, 0, 0.26, -0.46);
    for (const s of [-1, 1]) {
      kotak(badan, 0.065, 0.56, 0.04, mat.ransel, s * 0.18, 0.42, 0.22); // tali depan
      kotak(badan, 0.065, 0.045, 0.45, mat.ransel, s * 0.18, 0.69, 0);   // tali bahu
    }
  }

  // Kepala, wajah, kelopak mata, alis, & mulut ber-rig (Face Rig)
  const leher = sendi(badan, 0, 0.72, 0);
  tabung(leher, 0.09, 0.09, 0.1, mat.kulit, 0, 0.04, 0);
  const kepala = sendi(leher, 0, 0.44, 0);
  kepala.scale.set(1.2, 1.2, 1.2);                                   // kepala besar ala kartun
  bola(kepala, 0.34, mat.kulit, 0, 0, 0);
  // Gradien kulit kelopak sedikit lebih lembut agar tidak membentuk bayangan gelap di bawah mata
  const tanggaKelopak = new THREE.DataTexture(new Uint8Array([212, 236, 255]), 3, 1, THREE.LuminanceFormat);
  tanggaKelopak.minFilter = tanggaKelopak.magFilter = THREE.NearestFilter;
  tanggaKelopak.needsUpdate = true;
  const matKelopak = new THREE.MeshToonMaterial({ color: warna.kulit, gradientMap: tanggaKelopak, side: THREE.FrontSide });
  const matLidah = new THREE.MeshToonMaterial({ color: 0xe87382, gradientMap: tangga });
  // Skala elipsoid ditaruh di wadahKelopak (DI LUAR rotasi) agar kelopak tidak menyusut saat berputar
  const geoKelopakAtas = polos(new THREE.SphereGeometry(0.103, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.54));
  const geoKelopakBawah = polos(new THREE.SphereGeometry(0.1015, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.54));
  const geoBuluMata = polos(new THREE.TorusGeometry(0.103, 0.0068, 6, 18, Math.PI * 0.84));
  const rigMata = [];
  const rigAlis = [];

  for (const s of [-1, 1]) {
    const wadahMata = new THREE.Group();
    wadahMata.position.set(s * 0.125, 0.01, 0.28);
    kepala.add(wadahMata);

    const sklera = bola(wadahMata, 0.1, mat.putih, 0, 0, 0);
    sklera.scale.set(1, 1.15, 0.55);
    const irisGrup = new THREE.Group();
    irisGrup.position.set(0, 0, 0);
    wadahMata.add(irisGrup);

    const iris = bola(irisGrup, 0.065, mat.mata, -s * 0.005, -0.005, 0.045);
    iris.scale.set(1, 1.15, 0.5);
    const kilauBesar = bola(irisGrup, 0.022, mat.putih, 0.025, 0.03, 0.072);
    kilauBesar.scale.set(1, 1, 0.42);
    const kilauKecil = bola(irisGrup, 0.01, mat.putih, -0.022, -0.035, 0.075);
    kilauKecil.scale.set(1, 1, 0.42);

    // Simbol mata silang (X_X) untuk ekspresi tewas, tersembunyi secara default
    const mataX = new THREE.Group();
    mataX.position.set(0, 0, 0.078);
    mataX.visible = false;
    const geoPalangX = polos(new THREE.BoxGeometry(0.115, 0.020, 0.016));
    const pX1 = bagian(mataX, geoPalangX, mat.hitam, 0, 0, 0);
    pX1.rotation.z = Math.PI * 0.25;
    const pX2 = bagian(mataX, geoPalangX, mat.hitam, 0, 0, 0);
    pX2.rotation.z = -Math.PI * 0.25;
    wadahMata.add(mataX);

    // Aliran & tetesan air mata untuk ekspresi menangis, tersembunyi secara default
    const matAirMata = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.84 });
    const airMata = new THREE.Group();
    airMata.position.set(s * 0.125, -0.078, 0.302);
    airMata.rotation.x = 0.22;
    airMata.visible = false;
    const aliranAirMata = bagian(airMata, polos(new THREE.SphereGeometry(0.026, 12, 10)), matAirMata, 0, -0.015, 0);
    aliranAirMata.scale.set(0.85, 2.25, 0.42);
    const tetesAirMata = bagian(airMata, polos(new THREE.SphereGeometry(0.018, 10, 8)), matAirMata, 0, -0.08, 0.008);
    tetesAirMata.scale.set(0.75, 1.35, 0.55);
    kepala.add(airMata);

    // Wadah skala luar memastikan kelopak selalu membungkus penuh di luar sklera + iris + kilau
    const wadahKelopak = new THREE.Group();
    wadahKelopak.scale.set(1.06, 1.19, 0.92);
    wadahMata.add(wadahKelopak);

    const kelopakAtas = new THREE.Group();
    bagian(kelopakAtas, geoKelopakAtas, matKelopak, 0, 0, 0);
    const buluAtas = bagian(kelopakAtas, geoBuluMata, mat.rambut, 0, -0.011, 0);
    buluAtas.rotation.x = Math.PI / 2;
    buluAtas.rotation.z = Math.PI * 0.08;
    kelopakAtas.rotation.x = -1.52;
    kelopakAtas.visible = false;
    wadahKelopak.add(kelopakAtas);

    const kelopakBawah = new THREE.Group();
    const kBawahMesh = bagian(kelopakBawah, geoKelopakBawah, matKelopak, 0, 0, 0);
    kBawahMesh.rotation.z = Math.PI;
    kelopakBawah.rotation.x = 1.52;
    kelopakBawah.visible = false;
    wadahKelopak.add(kelopakBawah);

    rigMata.push({
      sisi: s,
      wadah: wadahMata,
      sklera,
      iris,
      irisGrup,
      kilauBesar,
      kilauKecil,
      mataX,
      airMata,
      tetesAirMata,
      kelopakAtas,
      kelopakBawah
    });

    const busur = Math.PI * 0.55;
    const alis = bagian(kepala, polos(new THREE.TorusGeometry(0.08, opsi.alis || 0.013, 8, 16, busur)), mat.rambut, s * 0.125, 0.095, 0.32);
    const rzDasar = (Math.PI - busur) / 2;
    alis.rotation.z = rzDasar;
    rigAlis.push({ sisi: s, mesh: alis, dasarY: 0.095, dasarRz: rzDasar });

    if (!punya('kerudung')) bola(kepala, 0.07, mat.kulit, s * 0.335, -0.02, 0);               // telinga
  }
  bagian(kepala, polos(new THREE.SphereGeometry(0.028, 16, 12)), mat.kulit, 0, -0.075, 0.338);

  const tipeMulut = opsi.mulut || 'lebar';
  const mulutGrup = new THREE.Group();
  mulutGrup.position.set(0, -0.122, 0.320);
  mulutGrup.rotation.x = 0.25;
  kepala.add(mulutGrup);

  // Rongga bentuk-D (atap datar di y=0.024, melengkung di bawah) agar senyum/bahagia/tertawa rapi
  const ronggaMulut = bagian(mulutGrup, polos(new THREE.CircleGeometry(0.072, 24, Math.PI, Math.PI)), mat.mulut, 0, 0.024, 0.008);
  const ronggaBulat = bagian(mulutGrup, polos(new THREE.CircleGeometry(0.044, 24)), mat.mulut, 0, -0.004, 0.008);
  ronggaBulat.visible = false;
  const gigiMulut = bagian(mulutGrup, polos(bulat(0.114, 0.018, 0.010, 0.25)), mat.putih, 0, 0.015, 0.012);
  const lidahMulut = bagian(mulutGrup, polos(new THREE.CircleGeometry(0.036, 16, 0, Math.PI)), matLidah, 0, -0.034, 0.010);
  const bibirMulut = bagian(mulutGrup, polos(new THREE.TorusGeometry(0.064, 0.011, 8, 20, Math.PI * 0.72)), mat.mulut, 0, 0.032, 0.012);
  bibirMulut.rotation.z = Math.PI * 1.14;

  // Aksen wajah: plester & goresan luka (wajah_terluka) serta memar ungu/lebam (wajah_memar)
  const lukaGrup = new THREE.Group();
  lukaGrup.visible = false;
  const plesterGrup = new THREE.Group();
  plesterGrup.position.set(-0.155, -0.095, 0.292);
  plesterGrup.rotation.set(0.20, -0.44, 0.34);
  bagian(plesterGrup, polos(new THREE.BoxGeometry(0.115, 0.044, 0.012)), new THREE.MeshToonMaterial({ color: 0xf4dec0, gradientMap: tangga }), 0, 0, 0);
  bagian(plesterGrup, polos(new THREE.BoxGeometry(0.052, 0.032, 0.015)), mat.putih, 0, 0, 0.002);
  lukaGrup.add(plesterGrup);
  const matLukaMerah = new THREE.MeshBasicMaterial({ color: 0xb91c1c });
  const goresan1 = bagian(lukaGrup, polos(new THREE.BoxGeometry(0.072, 0.014, 0.012)), matLukaMerah, 0.145, 0.132, 0.285);
  goresan1.rotation.set(-0.22, 0.42, -0.36);
  const goresan2 = bagian(lukaGrup, polos(new THREE.BoxGeometry(0.052, 0.012, 0.012)), matLukaMerah, 0.140, -0.088, 0.298);
  goresan2.rotation.set(0.20, 0.40, 0.44);
  kepala.add(lukaGrup);

  const memarGrup = new THREE.Group();
  memarGrup.visible = false;
  const matMemarUtama = new THREE.MeshBasicMaterial({ color: 0x4c1d95, transparent: true, opacity: 0.72 });
  const matMemarSekunder = new THREE.MeshBasicMaterial({ color: 0x6d28d9, transparent: true, opacity: 0.56 });
  const lebamMata = bagian(memarGrup, polos(new THREE.CircleGeometry(0.118, 20)), matMemarUtama, 0.128, 0.002, 0.276);
  lebamMata.rotation.set(-0.04, 0.36, 0);
  lebamMata.scale.set(1.08, 1.15, 1);
  const lebamPipi = bagian(memarGrup, polos(new THREE.CircleGeometry(0.068, 18)), matMemarSekunder, -0.162, -0.105, 0.286);
  lebamPipi.rotation.set(0.22, -0.45, 0);
  lebamPipi.scale.set(1.18, 0.88, 1);
  kepala.add(memarGrup);

  // Rona pipi hangat (tersipu_malu / terharu) & keringat dingin di pelipis (takut / cemas / lelah)
  const ronaGrup = new THREE.Group();
  ronaGrup.visible = false;
  const matRona = new THREE.MeshBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0.48 });
  for (const s of [-1, 1]) {
    const pipi = bagian(ronaGrup, polos(new THREE.CircleGeometry(0.066, 16)), matRona, s * 0.175, -0.072, 0.284);
    pipi.rotation.set(0.14, s * 0.42, 0);
    pipi.scale.set(1.32, 0.68, 1);
  }
  kepala.add(ronaGrup);

  const keringatGrup = new THREE.Group();
  keringatGrup.visible = false;
  const matKeringat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.85 });
  const tetesKeringat = bagian(keringatGrup, polos(new THREE.SphereGeometry(0.026, 12, 10)), matKeringat, 0.235, 0.085, 0.255);
  tetesKeringat.scale.set(0.72, 1.45, 0.55);
  keringatGrup.rotation.y = 0.38;
  kepala.add(keringatGrup);
  // Tampilan awal sesuai karakter sebelum face rig mengambil alih
  if (tipeMulut === 'senyum') {
    ronggaMulut.visible = false;
    gigiMulut.visible = false;
    lidahMulut.visible = false;
  } else if (tipeMulut === 'datar' || tipeMulut === 'garis') {
    ronggaMulut.scale.set(0.75, 0.22, 1);
    gigiMulut.visible = false;
    lidahMulut.visible = false;
    bibirMulut.visible = false;
  } else {
    bibirMulut.visible = false;
  }

  // Kumis dan jenggot
  if (opsi.kumis) for (const x of [-1, 1]) {
    kotak(kepala, 0.09, 0.034, 0.03, mat.rambut, x * 0.042, -0.108, 0.335).rotation.z = -x * 0.25;
  }
  if (opsi.jenggot) bola(kepala, 0.085, mat.rambut, 0, -0.255, 0.215).scale.set(1.3, 0.8, 0.8);

  // Gaya rambut: ikal, pendek, bob, panjang, kuncir, cepol, topi, botak (ditempatkan ke rambutGrup agar bisa dicukur dinamis)
  mat.rambut.side = THREE.DoubleSide;
  const rambutGrup = new THREE.Group();
  kepala.add(rambutGrup);
  let topiGrup = null;
  const cangkang = (r, mulai, lebar, turun) => bagian(rambutGrup,
    polos(new THREE.SphereGeometry(r, 32, 20, mulai, lebar, 0, turun)), mat.rambut, 0, 0, -0.005);
  const gumpal = (r, x, y, z) => bola(rambutGrup, r, mat.rambut, x, y, z);
  if (gaya !== 'botak') {
    if (gaya === 'cepak') {
      // Rambut cepak militer/bodyguard: pendek rapat mengikuti kontur puncak & sisi atas kepala
      const cepakAtas = cangkang(0.355, 0, Math.PI * 2, Math.PI * 0.40);
      cepakAtas.rotation.x = -0.24;
      cangkang(0.352, Math.PI * 0.95, Math.PI * 1.10, Math.PI * 0.58);
      kotak(rambutGrup, 0.42, 0.075, 0.36, mat.rambut, 0, 0.31, -0.02);
    } else {
      const poni = cangkang(0.365, 0, Math.PI * 2, Math.PI * 0.45);
      poni.rotation.x = -0.35;
      const panjangBelakang = (gaya === 'bob' || gaya === 'panjang' || gaya === 'mullet') ? 0.8 : 0.72;
      cangkang(0.36, Math.PI * 0.93, Math.PI * 1.14, Math.PI * panjangBelakang);
    }
  }
  if (gaya === 'ikal') [[-0.16, 0.28, 0.2], [0, 0.31, 0.21], [0.16, 0.28, 0.19]].forEach(p => gumpal(0.11, ...p));
  if (gaya === 'mullet') {
    // Rambut mullet keren: bagian atas/poni depan bertekstur rapi, samping tipis, bagian belakang memanjang berlayer hingga tengkuk
    [[-0.14, 0.30, 0.16], [0.02, 0.33, 0.14], [0.16, 0.29, 0.15]].forEach(([gx, gy, gz]) => {
      gumpal(0.095, gx, gy, gz).scale.set(1.15, 0.78, 1.25);
    });
    // Layer belakang khas mullet menjuntai menutupi tengkuk & sedikit melebar ke bawah
    kotak(rambutGrup, 0.44, 0.42, 0.15, mat.rambut, 0, -0.17, -0.29);
    for (const [mx, my, mz, rz] of [[-0.16, -0.26, -0.28, 0.18], [0, -0.31, -0.31, 0], [0.16, -0.26, -0.28, -0.18]]) {
      const helai = gumpal(0.105, mx, my, mz);
      helai.scale.set(0.88, 1.55, 0.75);
      helai.rotation.z = rz;
    }
  }
  if (gaya === 'bob') for (const s of [-1, 1]) gumpal(0.15, s * 0.28, -0.13, -0.07).scale.set(0.7, 1.4, 1);
  if (gaya === 'panjang') {
    kotak(rambutGrup, 0.56, 0.62, 0.17, mat.rambut, 0, -0.27, -0.27);
    for (const s of [-1, 1]) gumpal(0.13, s * 0.3, -0.18, -0.08).scale.set(0.65, 2, 0.9);
  }
  if (gaya === 'kuncir') {
    gumpal(0.11, 0, 0.12, -0.38);
    gumpal(0.13, 0, -0.1, -0.46).scale.set(0.85, 1.8, 0.85);
  }
  if (gaya === 'cepol') gumpal(0.16, 0, 0.38, -0.1);
  if (gaya === 'topi') {
    topiGrup = new THREE.Group();
    kepala.add(topiGrup);
    tabung(topiGrup, 0.27, 0.33, 0.2, mat.topi, 0, 0.3, -0.02);
    tabung(topiGrup, 0.47, 0.47, 0.035, mat.topi, 0, 0.21, -0.02);
  }
  // Kilau lembut di kulit kepala saat karakter dicukur botak
  const kilauBotak = bagian(kepala, polos(new THREE.SphereGeometry(0.11, 14, 10)),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.24 }), -0.11, 0.23, 0.16);
  kilauBotak.scale.set(1.2, 0.45, 0.9);
  kilauBotak.visible = gaya === 'botak';

  // Tangan: bahu -> siku. Kaki: paha -> lutut.
  function lengan(s) {
    const bahu = sendi(badan, s * (kekar ? 0.48 : 0.4), kekar ? 0.62 : 0.6, 0);
    bahu.rotation.z = s * (kekar ? 0.06 : 0.04);
    const matLengan = pakaianPantai ? mat.kulit : mat.jaket;
    bola(bahu, kekar ? 0.135 : 0.11, matLengan, 0, 0, 0);
    tabung(bahu, kekar ? 0.118 : 0.095, kekar ? 0.10 : 0.08, 0.34, matLengan, 0, -0.17, 0);
    const siku = sendi(bahu, 0, -0.34, 0);
    bola(siku, kekar ? 0.098 : 0.08, matLengan, 0, 0, 0);
    tabung(siku, kekar ? 0.096 : 0.08, kekar ? 0.082 : 0.07, 0.27, matLengan, 0, -0.135, 0);
    if (!pakaianPantai) {
      tabung(siku, kekar ? 0.088 : 0.077, kekar ? 0.088 : 0.077, 0.05, punya('jasResmi') ? mat.aksen : mat.garis, 0, -0.27, 0);
    }
    bola(siku, kekar ? 0.096 : 0.085, mat.kulit, 0, -0.365, 0).scale.set(0.95, 1.15, 0.7);
    bola(siku, kekar ? 0.040 : 0.036, mat.kulit, -s * 0.075, -0.335, 0.025);
    return { bahu, siku };
  }
  const daftarSepatu = [];
  const daftarTelapak = [];
  function kaki(s) {
    const paha = sendi(pinggul, s * 0.14, -0.05, 0);
    if (gayaPakaian === 'celana_pendek') {
      // Celana pendek menutupi separuh paha atas, sisanya paha & kaki telanjang
      tabung(paha, 0.132, 0.118, 0.24, mat.celana, 0, -0.11, 0);
      tabung(paha, 0.112, 0.10, 0.23, mat.kulit, 0, -0.33, 0);
    } else if (gayaPakaian === 'baju_renang') {
      // Potongan paha atas baju renang satu potong + tungkai telanjang
      tabung(paha, 0.13, 0.122, 0.14, mat.jaket, 0, -0.06, 0);
      tabung(paha, 0.115, 0.10, 0.33, mat.kulit, 0, -0.28, 0);
    } else if (gayaPakaian === 'bikini') {
      // Kaki telanjang penuh di bawah bikini
      tabung(paha, 0.122, 0.10, 0.45, mat.kulit, 0, -0.22, 0);
    } else {
      tabung(paha, 0.125, 0.1, 0.45, mat.celana, 0, -0.22, 0);
    }
    const lutut = sendi(paha, 0, -0.44, 0);
    const matTungkai = pakaianPantai ? mat.kulit : mat.celana;
    bola(lutut, 0.1, matTungkai, 0, 0, 0);
    tabung(lutut, 0.1, 0.085, 0.4, matTungkai, 0, -0.2, 0);
    // Bangun kedua mesh (telapak telanjang & sepatu) agar alas kaki bisa dilepas/dipakai otomatis (mis. di dalam Masjid)
    const meshTelapak = kotak(lutut, 0.18, 0.11, 0.30, mat.kulit, 0, -0.455, 0.05);
    const meshSepatu = kotak(lutut, 0.21, 0.15, 0.34, mat.sepatu, 0, -0.445, 0.06);
    meshTelapak.visible = !!tanpaAlasKaki;
    meshSepatu.visible = !tanpaAlasKaki;
    daftarTelapak.push(meshTelapak);
    daftarSepatu.push(meshSepatu);
    return { paha, lutut };
  }

  akar.userData.sendi = { pinggul, badan, leher, kepala,
    lenganKiri: lengan(1), lenganKanan: lengan(-1), kakiKiri: kaki(1), kakiKanan: kaki(-1) };

  // Slot Smartphone terpasang di genggaman tangan kanan (layar menghadap ke mata karakter & punggung menempel di telapak)
  const sikuKananHP = akar.userData.sendi.lenganKanan.siku;
  let alatSmartphone = null;
  if (typeof buatProperti === 'function') {
    alatSmartphone = buatProperti('smartphone', THREE, sikuKananHP, { x: 0.04, y: -0.33, z: 0.055, tanpaLOD: true });
    alatSmartphone.scale.setScalar(1.35);
    alatSmartphone.rotation.set(-0.92, 0.12, Math.PI);
  } else {
    alatSmartphone = new THREE.Group();
    alatSmartphone.position.set(0.04, -0.33, 0.055);
    alatSmartphone.rotation.set(-0.92, 0.12, Math.PI);
    kotak(alatSmartphone, 0.12, 0.22, 0.02, mat.hitam, 0, 0.10, 0);
    kotak(alatSmartphone, 0.10, 0.19, 0.024, mat.putih, 0, 0.10, 0.002);
    sikuKananHP.add(alatSmartphone);
  }
  alatSmartphone.visible = false;
  akar.userData.alatSmartphone = alatSmartphone;
  akar.userData.wajah = {
    mata: rigMata,
    alis: rigAlis,
    mulut: mulutGrup,
    rongga: ronggaMulut,
    ronggaBulat: ronggaBulat,
    gigi: gigiMulut,
    lidah: lidahMulut,
    bibir: bibirMulut,
    aksen: { luka: lukaGrup, memar: memarGrup, rona: ronaGrup, keringat: keringatGrup },
    tipeMulut
  };
  akar.userData.rambut = {
    grup: rambutGrup,
    topi: topiGrup,
    kilauBotak,
    gayaAwal: gaya,
    gayaSaatIni: gaya,
    warnaRambut: warna.rambut
  };
  if (opsi && opsi.nama) akar.userData.nama = opsi.nama;
  akar.userData.gayaPakaian = gayaPakaian;
  akar.userData.tanpaAlasKaki = tanpaAlasKaki;
  akar.userData.alasKaki = {
    defaultTanpa: !!tanpaAlasKaki,
    sedangLepas: !!tanpaAlasKaki,
    daftarSepatu,
    daftarTelapak
  };
  akar.userData.punyaRansel = opsi.ransel !== false || punya('tabungUdara');
  // Pose melambai (belum animasi)
  const lambai = akar.userData.sendi.lenganKanan;
  lambai.bahu.rotation.z = -1.9;
  lambai.siku.rotation.z = -0.95;
  // Atribut peran
  const lingkar = (r, y, tebal, m) => { tabung(badan, r, r, tebal, m, 0, y, 0).scale.z = 0.7; };
  const dudukan = sendi(kepala, 0, 0.02, -0.015);
  dudukan.rotation.x = -0.2;
  if (punya('topiDinas')) {
    tabung(dudukan, 0.38, 0.33, 0.17, mat.topi, 0, 0.31, -0.01);
    tabung(dudukan, 0.335, 0.335, 0.05, mat.hitam, 0, 0.23, -0.01);
    kotak(dudukan, 0.4, 0.035, 0.22, mat.hitam, 0, 0.225, 0.34);
    bola(dudukan, 0.045, mat.emas, 0, 0.31, 0.345);
  }
  if (punya('kuplukPenjahat')) {
    bagian(kepala, polos(new THREE.SphereGeometry(0.36, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.48)), mat.topi, 0, 0.06, -0.01);
    tabung(kepala, 0.365, 0.365, 0.08, mat.hitam, 0, 0.14, -0.01);
  }
  if (punya('topengPenjahat')) {
    // Topeng kain bandit hitam di sekitar kedua mata
    kotak(kepala, 0.44, 0.14, 0.05, mat.hitam, 0, 0.02, 0.295);
    kotak(kepala, 0.06, 0.06, 0.055, mat.hitam, 0, 0.02, 0.30);
  }
  if (punya('helm')) {
    mat.topi.side = THREE.DoubleSide;
    bagian(dudukan, polos(new THREE.SphereGeometry(0.4, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.45)), mat.topi, 0, 0.1, -0.01);
    tabung(dudukan, 0.44, 0.44, 0.035, mat.topi, 0, 0.17, -0.01);
    kotak(dudukan, 0.14, 0.14, 0.05, mat.emas, 0, 0.32, 0.37);
  }
  if (punya('caping')) tabung(dudukan, 0.02, 0.53, 0.25, mat.topi, 0, 0.42, -0.03);
  if (punya('peci')) {
    // Peci / songkok hitam khas Nusantara pas di puncak kepala
    const pc = tabung(dudukan, 0.30, 0.315, 0.20, mat.topi, 0, 0.30, -0.01);
    pc.scale.z = 1.08;
    kotak(dudukan, 0.52, 0.02, 0.04, mat.garis, 0, 0.21, 0.31);
  }
  if (punya('peciPutih')) {
    // Peci putih Haji dengan mahkota membulat halus
    tabung(dudukan, 0.31, 0.32, 0.16, mat.topi, 0, 0.27, -0.01);
    bagian(dudukan, polos(new THREE.SphereGeometry(0.31, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.48)), mat.topi, 0, 0.34, -0.01);
  }
  if (punya('sorban')) {
    // Sorban tersampir rapi di bahu kanan melintang dada-punggung
    kotak(badan, 0.14, 0.56, 0.06, mat.aksen, 0.17, 0.40, 0.22);
    kotak(badan, 0.14, 0.56, 0.06, mat.aksen, 0.17, 0.40, -0.22);
    kotak(badan, 0.15, 0.07, 0.48, mat.aksen, 0.17, 0.69, 0);
    kotak(badan, 0.15, 0.05, 0.07, mat.garis, 0.17, 0.14, 0.22);
    kotak(badan, 0.15, 0.05, 0.07, mat.garis, 0.17, 0.14, -0.22);
  }
  if (punya('sarung')) {
    // Kain sarung tenun rapi melingkar dari pinggul hingga bawah lutut dengan garis tenun
    tabung(pinggul, 0.295, 0.315, 0.62, mat.celana, 0, -0.24, 0).scale.z = 0.78;
    tabung(pinggul, 0.308, 0.312, 0.055, mat.garis, 0, -0.38, 0).scale.z = 0.79;
    tabung(pinggul, 0.304, 0.306, 0.035, mat.garis, 0, -0.22, 0).scale.z = 0.79;
  }
  if (punya('kerudung')) {
    mat.topi.side = THREE.DoubleSide;
    bagian(kepala, polos(new THREE.SphereGeometry(0.372, 40, 24, 0, Math.PI * 2, Math.PI * 0.32, Math.PI * 0.68)),
      mat.topi, 0, 0, -0.01).rotation.x = Math.PI / 2;
    bagian(kepala, polos(new THREE.TorusGeometry(0.314, 0.022, 12, 40)), mat.topi, 0, 0, 0.189).scale.set(1, 1.02, 0.72);
    tabung(badan, 0.19, 0.25, 0.26, mat.topi, 0, 0.79, -0.01).scale.z = 0.84; // bungkus leher
    bagian(badan, polos(new THREE.SphereGeometry(0.358, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.5)),
      mat.topi, 0, 0.66, 0).scale.set(1, 0.35, 0.70);                      // tutup atas bahu mulus
    tabung(badan, 0.358, 0.345, 0.21, mat.topi, 0, 0.565, 0).scale.z = 0.70; // selempang dada & punggung
  }
  if (punya('kacamata')) {
    for (const s of [-1, 1]) bagian(kepala, polos(new THREE.TorusGeometry(0.105, 0.012, 8, 24)), mat.hitam, s * 0.125, 0.01, 0.37);
    kotak(kepala, 0.06, 0.018, 0.018, mat.hitam, 0, 0.03, 0.37);
  }
  if (punya('kacamataHitam')) {
    // Kacamata hitam elegan (lensa gelap glossy + bingkai + tangkai samping)
    const matLensaHitam = new THREE.MeshBasicMaterial({ color: 0x090b10 });
    const matKilauLensa = new THREE.MeshBasicMaterial({ color: 0x334155 });
    for (const s of [-1, 1]) {
      kotak(kepala, 0.20, 0.135, 0.030, mat.hitam, s * 0.132, 0.012, 0.345);
      bagian(kepala, polos(new THREE.BoxGeometry(0.168, 0.105, 0.016)), matLensaHitam, s * 0.132, 0.010, 0.357);
      bagian(kepala, polos(new THREE.BoxGeometry(0.055, 0.018, 0.018)), matKilauLensa, s * 0.132 - 0.035, 0.038, 0.361).rotation.z = 0.45;
      // Tangkai kacamata ke telinga
      kotak(kepala, 0.024, 0.024, 0.28, mat.hitam, s * 0.285, 0.022, 0.195);
    }
    kotak(kepala, 0.085, 0.026, 0.028, mat.hitam, 0, 0.038, 0.352);
  }
  if (punya('earpiece')) {
    // Earpiece komunikasi & kabel spiral pengawal/security di telinga kanan
    bola(kepala, 0.026, mat.hitam, -0.345, -0.025, 0.025);
    kotak(kepala, 0.016, 0.18, 0.016, mat.hitam, -0.315, -0.14, -0.03);
  }
  if (punya('jasResmi')) {
    // Setelan jas korporat formal: kemeja putih di dada V-neck, kerah lapel jas, kancing, & saku dada
    const zDada = kekar ? 0.295 : 0.228;
    // Bidang kemeja putih di bagian tengah dada
    bagian(badan, polos(bulat(0.19, 0.38, 0.034, 0.2)), mat.aksen, 0, 0.49, zDada - 0.008);
    // Kerah kemeja putih
    for (const s of [-1, 1]) {
      const kerah = bagian(badan, polos(new THREE.BoxGeometry(0.085, 0.06, 0.035)), mat.aksen, s * 0.055, 0.67, zDada + 0.002);
      kerah.rotation.z = -s * 0.35;
      // Lapel jas kiri & kanan mengapit kemeja
      const lapel = kotak(badan, 0.082, 0.38, 0.036, mat.jaket, s * 0.115, 0.49, zDada + 0.004);
      lapel.rotation.z = s * 0.24;
    }
    // 2 Kancing jas formal di bagian perut & lipatan sapu tangan saku dada
    for (const ky of [0.27, 0.15]) {
      bola(badan, 0.022, mat.hitam, 0, ky, zDada + 0.005);
    }
    kotak(badan, 0.085, 0.024, 0.022, mat.aksen, 0.16, 0.50, zDada + 0.002);
    // Dasi (merah untuk Boss Raden, hitam untuk Bodyguard)
    if (punya('dasiMerah') || punya('dasiHitam') || punya('dasi')) {
      const matDasi = punya('dasiHitam') ? mat.hitam : mat.merah;
      kotak(badan, 0.056, 0.056, 0.034, matDasi, 0, 0.645, zDada + 0.012); // simpul dasi
      kotak(badan, 0.068, 0.28, 0.026, matDasi, 0, 0.48, zDada + 0.011);  // batang dasi
      const ujungDasi = bagian(badan, polos(new THREE.ConeGeometry(0.044, 0.085, 4)), matDasi, 0, 0.315, zDada + 0.012);
      ujungDasi.rotation.set(Math.PI, Math.PI * 0.25, 0);
    }
  }
  if (punya('sabuk')) { lingkar(0.31, 0.05, 0.08, mat.hitam); kotak(badan, 0.09, 0.07, 0.03, mat.emas, 0, 0.05, 0.23); }
  if (punya('lencana')) bola(badan, 0.05, mat.emas, 0.15, 0.5, 0.225).scale.z = 0.35;
  if (punya('garisPantul')) { lingkar(0.315, 0.16, 0.06, mat.emas); lingkar(0.345, 0.5, 0.06, mat.emas); }
  if (punya('jasPanjang')) tabung(pinggul, 0.3, 0.34, 0.42, mat.jaket, 0, -0.1, 0).scale.z = 0.7;
  if (punya('stetoskop')) {
    bagian(badan, polos(new THREE.TorusGeometry(0.13, 0.018, 8, 24, Math.PI)), mat.hitam, 0, 0.62, 0.235).rotation.z = Math.PI;
    kotak(badan, 0.03, 0.18, 0.03, mat.hitam, 0.13, 0.5, 0.24);
    bola(badan, 0.05, mat.aksen, 0.13, 0.4, 0.245).scale.z = 0.45;
  }
  if (punya('celemek')) {
    bagian(badan, bulat(0.28, 0.34, 0.035, 0.2), mat.aksen, 0, 0.3, 0.235);
    for (const x of [-1, 1]) kotak(badan, 0.035, 0.24, 0.025, mat.aksen, x * 0.12, 0.56, 0.22).rotation.z = x * 0.18;
    lingkar(0.31, 0.15, 0.055, mat.aksen);
    bagian(pinggul, bulat(0.4, 0.52, 0.035, 0.2), mat.aksen, 0, 0, 0.215);
    kotak(pinggul, 0.22, 0.13, 0.02, mat.garis, 0, -0.08, 0.243);
  }
  if (punya('tabungUdara')) {
    tabung(badan, 0.14, 0.14, 0.55, mat.merah, 0, 0.38, -0.34);
    bola(badan, 0.14, mat.merah, 0, 0.65, -0.34);
  }
  if (punya('pentungan')) tabung(pinggul, 0.035, 0.03, 0.4, mat.hitam, 0.31, -0.13, 0.05);
  if (punya('palangMerah')) {
    const yPalang = punya('kerudung') ? 0.35 : 0.48;
    const zPalang = punya('kerudung') ? 0.212 : 0.235;
    kotak(badan, 0.11, 0.035, 0.02, mat.merah, -0.15, yPalang, zPalang);
    kotak(badan, 0.035, 0.11, 0.02, mat.merah, -0.15, yPalang, zPalang);
  }
  // Aksesori khusus 10 Karakter Hantu Nusantara
  if (punya('pocong')) {
    mat.topi.side = THREE.DoubleSide;
    // Kerudung kain kafan menutupi kepala menyisakan wajah + jambul ikat pocong di puncak
    bagian(kepala, polos(new THREE.SphereGeometry(0.376, 32, 20, 0, Math.PI * 2, Math.PI * 0.28, Math.PI * 0.72)),
      mat.topi, 0, 0, -0.01).rotation.x = Math.PI / 2;
    tabung(kepala, 0.14, 0.07, 0.24, mat.topi, 0, 0.46, -0.02); // ikatan pocong atas kepala
    tabung(kepala, 0.08, 0.08, 0.05, mat.garis, 0, 0.36, -0.02);
    // Kain kafan membungkus rapat badan, pinggul, & kedua kaki menjadi satu siluet
    tabung(badan, 0.365, 0.325, 0.72, mat.jaket, 0, 0.35, 0).scale.z = 0.72;
    tabung(pinggul, 0.31, 0.23, 0.94, mat.jaket, 0, -0.44, 0).scale.z = 0.76;
    for (const ty of [0.16, -0.35, -0.78]) {
      tabung(pinggul, 0.295, 0.295, 0.045, mat.garis, 0, ty, 0).scale.z = 0.78; // ikatan tali kafan
    }
  }
  if (punya('gaunPanjang')) {
    // Gaun putih panjang menjuntai menutupi pinggul hingga mata kaki
    tabung(pinggul, 0.30, 0.42, 0.88, mat.jaket, 0, -0.40, 0).scale.z = 0.80;
  }
  if (punya('lubangPunggung')) {
    // Luka lubang berdarah di punggung Sundel Bolong (terlihat jelas dari belakang -Z)
    const matBolong = new THREE.MeshBasicMaterial({ color: 0x1a0306 });
    const matDarah = new THREE.MeshBasicMaterial({ color: 0x991b1b });
    bagian(badan, polos(new THREE.CylinderGeometry(0.15, 0.15, 0.06, 16)), matDarah, 0, 0.36, -0.215).rotation.x = Math.PI / 2;
    bagian(badan, polos(new THREE.CylinderGeometry(0.115, 0.115, 0.07, 16)), matBolong, 0, 0.36, -0.218).rotation.x = Math.PI / 2;
  }
  if (punya('buluGenderewo')) {
    // Taring mencuat, pendar mata merah, & punuk/bahu berbulu lebat
    for (const s of [-1, 1]) {
      kotak(kepala, 0.028, 0.065, 0.028, mat.putih, s * 0.048, -0.115, 0.335);
      bola(kepala, 0.032, new THREE.MeshBasicMaterial({ color: 0xef4444 }), s * 0.125, 0.01, 0.345);
      bola(badan, 0.22, mat.rambut, s * 0.32, 0.58, -0.04);
    }
    bola(badan, 0.28, mat.rambut, 0, 0.56, -0.18).scale.set(1.25, 0.9, 0.85);
  }
  if (punya('jubahLampor')) {
    // Lampor: keranda mayat berbungkus kain kafan/penutup hijau-hitam yang melayang + 4 lentera api gaib di sudut
    if (pinggul.children && pinggul.children[0]) pinggul.children[0].visible = false;
    for (const ch of (badan.children || [])) { if (ch !== leher) ch.visible = false; }
    for (const sL of [akar.userData.sendi.lenganKiri, akar.userData.sendi.lenganKanan]) {
      if (sL && sL.bahu) sL.bahu.visible = false;
    }
    for (const sK of [akar.userData.sendi.kakiKiri, akar.userData.sendi.kakiKanan]) {
      if (sK && sK.paha) sK.paha.visible = false;
    }
    kepala.visible = false;
    if (leher.children && leher.children[0]) leher.children[0].visible = false;

    const kerandaGrup = new THREE.Group();
    kerandaGrup.position.set(0, 0.25, 0);
    const matKayuKeranda = new THREE.MeshLambertMaterial({ color: 0x3b2416 });
    const matKainKeranda = new THREE.MeshLambertMaterial({ color: 0x114228 });
    const matGarisEmas = new THREE.MeshLambertMaterial({ color: 0xd97706 });
    const matApiGaib = new THREE.MeshBasicMaterial({ color: 0xf97316 });
    const matIntiGaib = new THREE.MeshBasicMaterial({ color: 0xfef08a });

    // Alas papan peti & dua batang pikul panjang di kiri-kanan depan-belakang
    kotak(kerandaGrup, 0.86, 0.28, 2.05, matKayuKeranda, 0, -0.04, 0);
    for (const sx of [-0.46, 0.46]) {
      tabung(kerandaGrup, 0.042, 0.042, 2.75, matKayuKeranda, sx, -0.06, 0).rotation.x = Math.PI / 2;
    }
    // Kain penutup keranda hijau tua melengkung & garis hias kuning pudar + bingkai busur rotan
    tabung(kerandaGrup, 0.42, 0.42, 1.98, matKainKeranda, 0, 0.14, 0).rotation.x = Math.PI / 2;
    kotak(kerandaGrup, 0.88, 0.34, 1.98, matKainKeranda, 0, 0.16, 0);
    kotak(kerandaGrup, 0.90, 0.06, 1.96, matGarisEmas, 0, 0.10, 0);
    for (const bz of [-0.62, 0, 0.62]) {
      kotak(kerandaGrup, 0.92, 0.38, 0.055, matGarisEmas, 0, 0.18, bz);
    }
    // 4 lentera api gaib melayang di empat sudut keranda mayat
    for (const sx of [-0.48, 0.48]) {
      for (const sz of [-1.22, 1.22]) {
        bola(kerandaGrup, 0.085, matApiGaib, sx, 0.16, sz);
        bola(kerandaGrup, 0.045, matIntiGaib, sx, 0.16, sz);
      }
    }
    pinggul.add(kerandaGrup);
    akar.userData.kerandaLampor = kerandaGrup;
  }
  if (punya('apiBanaspati')) {
    // Banaspati: bola api hidup realistis melayang (inti pijar berlapis, kobaran sprite aditif, bara mengorbit, cahaya hangat, & partikel percikan/asap)
    if (pinggul.children && pinggul.children[0]) pinggul.children[0].visible = false;
    for (const ch of (badan.children || [])) { if (ch !== leher) ch.visible = false; }
    for (const sL of [akar.userData.sendi.lenganKiri, akar.userData.sendi.lenganKanan]) {
      if (sL && sL.bahu) sL.bahu.visible = false;
    }
    for (const sK of [akar.userData.sendi.kakiKiri, akar.userData.sendi.kakiKanan]) {
      if (sK && sK.paha) sK.paha.visible = false;
    }
    if (leher.children && leher.children[0]) leher.children[0].visible = false;
    // Sembunyikan seluruh mesh kepala kartun (kulit oranye, telinga, alis, mulut) agar tidak tampil sebagai wajah anak kartun
    for (const ch of (kepala.children || [])) { ch.visible = false; }
    if (typeof badan.position !== 'undefined') badan.position.y = -0.78;

    const { texLidah, texHalo } = _ambilTeksturApiBanaspati(THREE);
    const apiGrup = new THREE.Group();
    apiGrup.position.set(0, 0.28, 0);

    // 1. Inti plasma pijar berlapis tanpa garis tepi hitam (polos + depthWrite: false)
    const matIntiPutih = new THREE.MeshBasicMaterial({ color: 0xfffbeb });
    const matIntiKuning = new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.86, depthWrite: false });
    const matSelubung = new THREE.MeshBasicMaterial({
      color: 0xff5a00,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const intiPutih = bagian(apiGrup, polos(new THREE.SphereGeometry(0.22, 18, 14)), matIntiPutih, 0, 0, 0);
    intiPutih.castShadow = false;
    const intiKuning = bagian(apiGrup, polos(new THREE.SphereGeometry(0.32, 18, 14)), matIntiKuning, 0, 0.02, 0);
    intiKuning.castShadow = false;
    const selubungApi = bagian(apiGrup, polos(new THREE.SphereGeometry(0.43, 18, 14)), matSelubung, 0, 0.04, 0);
    selubungApi.castShadow = false;

    // 2. Sepasang mata bara mistis menyala redup-tajam di dalam inti bola api
    const mataBanaspati = new THREE.Group();
    mataBanaspati.position.set(0, 0.03, 0.24);
    const matMataBara = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const matKoronaMata = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    for (const sisi of [-1, 1]) {
      const mMata = bagian(mataBanaspati, polos(new THREE.SphereGeometry(0.052, 10, 8)), matMataBara, sisi * 0.11, 0, 0);
      mMata.scale.set(1.25, 0.68, 0.48);
      mMata.rotation.z = sisi * -0.26;
      mMata.castShadow = false;
      const mKilau = bagian(mataBanaspati, polos(new THREE.SphereGeometry(0.088, 10, 8)), matKoronaMata, sisi * 0.11, 0, -0.01);
      mKilau.scale.set(1.3, 0.78, 0.45);
      mKilau.rotation.z = sisi * -0.26;
      mKilau.castShadow = false;
    }
    apiGrup.add(mataBanaspati);

    // 3. Halo pijar volumetrik lembut di sekeliling bola api
    let spriteHalo = null;
    if (typeof THREE.Sprite === 'function' && typeof THREE.SpriteMaterial === 'function') {
      const matHalo = new THREE.SpriteMaterial({
        map: texHalo,
        color: 0xff6b00,
        transparent: true,
        opacity: 0.56,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      spriteHalo = new THREE.Sprite(matHalo);
      spriteHalo.position.set(0, 0.10, 0);
      spriteHalo.scale.set(2.05, 2.05, 1);
      apiGrup.add(spriteHalo);
    }

    // 4. Lapisan lidah kobaran api billboard aditif yang menjilat & berkedip organik
    const lidahApi = new THREE.Group();
    const daftarLidah = [];
    const paletLidah = [0xfffbeb, 0xfef08a, 0xfb923c, 0xf97316, 0xef4444];
    for (let i = 0; i < 14; i++) {
      const sudut = (i / 14) * Math.PI * 2;
      const lapisanDalam = i < 5;
      const rad = lapisanDalam ? (0.04 + (i % 3) * 0.05) : (0.14 + (i % 4) * 0.06);
      const bx = Math.cos(sudut) * rad;
      const bz = Math.sin(sudut) * rad;
      const by = lapisanDalam ? (0.18 + (i % 2) * 0.08) : (0.10 + (i % 3) * 0.10);
      const lebarDasar = lapisanDalam ? (0.48 + (i % 2) * 0.14) : (0.52 + (i % 3) * 0.16);
      const tinggiDasar = lapisanDalam ? (0.86 + (i % 3) * 0.18) : (0.95 + (i % 4) * 0.20);
      const warnaLidah = paletLidah[lapisanDalam ? (i % 2) : (1 + (i % 4))];

      let sApi;
      if (typeof THREE.Sprite === 'function' && typeof THREE.SpriteMaterial === 'function') {
        const matSprite = new THREE.SpriteMaterial({
          map: texLidah || texHalo,
          color: warnaLidah,
          transparent: true,
          opacity: lapisanDalam ? 0.86 : 0.72,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        sApi = new THREE.Sprite(matSprite);
        sApi.position.set(bx, by, bz);
        sApi.scale.set(lebarDasar, tinggiDasar, 1);
        lidahApi.add(sApi);
      } else {
        const matAlt = new THREE.MeshBasicMaterial({
          color: warnaLidah,
          transparent: true,
          opacity: 0.72,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        sApi = bagian(lidahApi, polos(new THREE.SphereGeometry(0.18, 10, 8)), matAlt, bx, by, bz);
        sApi.castShadow = false;
      }
      daftarLidah.push({
        obj: sApi,
        bx,
        by,
        bz,
        lebarDasar,
        tinggiDasar,
        opasitasDasar: lapisanDalam ? 0.86 : 0.72,
        fase: i * 1.13,
        kecepatan: 5.5 + (i % 5) * 1.45
      });
    }
    apiGrup.add(lidahApi);

    // 5. Bara pijar kecil yang mengorbit naik di sekitar bola api
    const baraGrup = new THREE.Group();
    const daftarBara = [];
    for (let i = 0; i < 10; i++) {
      const mBara = bagian(
        baraGrup,
        polos(new THREE.SphereGeometry(0.026 + (i % 3) * 0.008, 8, 6)),
        i % 2 === 0 ? matIntiPutih : matIntiKuning,
        0, 0, 0
      );
      mBara.castShadow = false;
      daftarBara.push({
        mesh: mBara,
        radius: 0.36 + (i % 4) * 0.08,
        yDasar: -0.18 + (i % 5) * 0.18,
        fase: (i / 10) * Math.PI * 2,
        kecepatan: 2.2 + (i % 4) * 0.65
      });
    }
    apiGrup.add(baraGrup);

    // 6. Sumber cahaya titik api hangat yang menerangi lingkungan sekitar
    let lampuApi = null;
    if (typeof THREE.PointLight === 'function') {
      lampuApi = new THREE.PointLight(0xff6b1a, 1.35, 9.0, 2);
      lampuApi.position.set(0, 0.12, 0);
      apiGrup.add(lampuApi);
    }

    // 7. Sistem partikel percikan api & asap hangat dari sistem/particle.js
    let partikelApi = null;
    const pastikanPartikel = () => {
      if (partikelApi) return partikelApi;
      if (typeof buatSistemPartikelApi === 'function') {
        partikelApi = buatSistemPartikelApi(THREE, apiGrup, {
          tinggiApi: 1.15,
          radiusApi: 0.45,
          jumlahSparks: 34,
          jumlahAsap: 14,
          jumlahUap: 6
        });
        if (partikelApi.grup && partikelApi.grup.position) {
          partikelApi.grup.position.y = -0.32;
        }
        // Pra-simulasi awal agar percikan bara & kepulan asap langsung terlihat sejak frame pertama
        for (let step = 0; step < 12; step++) {
          partikelApi.perbarui(0.08, { intensitasApi: 1.25 });
        }
        apiBanaspatiState.partikel = partikelApi;
      }
      return partikelApi;
    };

    let waktuLokalApi = 0;
    const perbaruiApiBanaspati = (dt = 0.016, info = {}) => {
      const h = typeof dt === 'number' && Number.isFinite(dt) ? Math.min(0.12, Math.max(0.001, dt)) : 0.016;
      waktuLokalApi = (typeof info.waktu === 'number' && Number.isFinite(info.waktu)) ? info.waktu : (waktuLokalApi + h);
      const tApi = waktuLokalApi;
      const sedangHujan = !!info.hujan;
      const intensitas = sedangHujan ? 0.78 : 1.18 + Math.sin(tApi * 13.7) * 0.12 + Math.cos(tApi * 23.1) * 0.07;

      // Denyut inti bola api
      const denyutInti = 1.0 + Math.sin(tApi * 14.5) * 0.08;
      if (intiPutih.scale && typeof intiPutih.scale.set === 'function') {
        intiPutih.scale.set(denyutInti, denyutInti * (1 + Math.cos(tApi * 17.2) * 0.07), denyutInti);
      }
      const denyutKuning = 1.0 + Math.sin(tApi * 10.2 + 0.8) * 0.10;
      if (intiKuning.scale && typeof intiKuning.scale.set === 'function') {
        intiKuning.scale.set(denyutKuning, denyutKuning * 1.06, denyutKuning);
      }
      const denyutSelubung = 1.0 + Math.cos(tApi * 8.4) * 0.12;
      if (selubungApi.scale && typeof selubungApi.scale.set === 'function') {
        selubungApi.scale.set(denyutSelubung, denyutSelubung * 1.12, denyutSelubung);
      }
      if (spriteHalo) {
        const sHalo = 1.95 + Math.sin(tApi * 9.5) * 0.22;
        if (spriteHalo.scale && typeof spriteHalo.scale.set === 'function') spriteHalo.scale.set(sHalo, sHalo, 1);
        if (spriteHalo.material) spriteHalo.material.opacity = 0.46 + Math.sin(tApi * 15.0) * 0.12;
      }

      // Animasi turbulensi setiap lidah api billboard
      for (let i = 0; i < daftarLidah.length; i++) {
        const ld = daftarLidah[i];
        const f = tApi * ld.kecepatan + ld.fase;
        const nHeight = 1.0 + Math.sin(f) * 0.26 + Math.cos(f * 1.7) * 0.12;
        const nWidth = 1.0 + Math.cos(f * 1.2) * 0.16;
        const goyangX = Math.sin(f * 0.85) * 0.075;
        const goyangZ = Math.cos(f * 0.72) * 0.065;
        if (ld.obj.position) {
          ld.obj.position.x = ld.bx + goyangX;
          ld.obj.position.y = ld.by + (nHeight - 1) * 0.18 + Math.sin(f * 1.3) * 0.05;
          ld.obj.position.z = ld.bz + goyangZ;
        }
        if (ld.obj.scale && typeof ld.obj.scale.set === 'function') {
          ld.obj.scale.set(ld.lebarDasar * nWidth, ld.tinggiDasar * nHeight, 1);
        }
        if (ld.obj.material && ld.obj.material.rotation !== undefined) {
          ld.obj.material.rotation = Math.sin(f * 0.9) * 0.16;
          ld.obj.material.opacity = Math.max(0.28, Math.min(0.95, ld.opasitasDasar * (0.82 + Math.sin(f * 1.5) * 0.22)));
        }
      }

      // Animasi orbit bara pijar
      for (let i = 0; i < daftarBara.length; i++) {
        const b = daftarBara[i];
        const a = tApi * b.kecepatan + b.fase;
        const r = b.radius + Math.sin(tApi * 3.1 + b.fase) * 0.08;
        if (b.mesh.position) {
          b.mesh.position.x = Math.cos(a) * r;
          b.mesh.position.y = b.yDasar + ((tApi * 0.45 + b.fase) % 0.85) - 0.12;
          b.mesh.position.z = Math.sin(a) * r;
        }
      }

      if (lampuApi) {
        lampuApi.intensity = sedangHujan ? 0.8 : 1.15 + Math.sin(tApi * 18.0) * 0.28 + Math.cos(tApi * 29.0) * 0.12;
      }

      const pSys = pastikanPartikel();
      if (pSys && typeof pSys.perbarui === 'function') {
        pSys.perbarui(h, { intensitasApi: intensitas, hujan: sedangHujan });
      }
    };

    const apiBanaspatiState = {
      grup: apiGrup,
      lidah: lidahApi,
      daftarLidah,
      daftarBara,
      spriteHalo,
      lampu: lampuApi,
      partikel: null,
      perbarui: perbaruiApiBanaspati
    };
    pastikanPartikel();
    perbaruiApiBanaspati(0.016, { waktu: 0.1 });

    pinggul.add(apiGrup);
    akar.userData.apiBanaspati = apiBanaspatiState;
  }
  if (punya('kuyang')) {
    // Kuyang: kepala ukuran besar normal (+ rambut panjang terurai) melayang tanpa badan dengan organ dalam menjuntai jelas
    if (pinggul.children && pinggul.children[0]) pinggul.children[0].visible = false;
    for (const ch of (badan.children || [])) { if (ch !== leher) ch.visible = false; }
    for (const sL of [akar.userData.sendi.lenganKiri, akar.userData.sendi.lenganKanan]) {
      if (sL && sL.bahu) sL.bahu.visible = false;
    }
    for (const sK of [akar.userData.sendi.kakiKiri, akar.userData.sendi.kakiKanan]) {
      if (sK && sK.paha) sK.paha.visible = false;
    }
    if (leher.children && leher.children[0]) leher.children[0].visible = false;
    // Perbesar sedikit kepala & turunkan leher agar posisinya pas di tengah bidang pandang
    if (leher.position) leher.position.y = 0.08;
    kepala.scale.multiplyScalar(1.22);

    const matOrgan = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
    const matUrat = new THREE.MeshBasicMaterial({ color: 0x7f1d1d });
    const matJantung = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const organGrup = new THREE.Group();
    organGrup.position.set(0, -0.28, 0.02);
    // Jantung & paru berkilau tepat di bawah rahang/leher yang putus
    bola(organGrup, 0.14, matJantung, -0.07, -0.14, 0.05);
    bola(organGrup, 0.13, matOrgan, 0.08, -0.18, 0.03);
    // 6 untai usus & urat merah gelap panjang menjuntai di udara (sangat jelas terlihat!)
    for (let i = 0; i < 6; i++) {
      const ox = (i - 2.5) * 0.085;
      const pjg = 0.72 + (i % 3) * 0.22;
      const untai = tabung(organGrup, 0.034, 0.018, pjg, i % 2 === 0 ? matOrgan : matUrat, ox, -pjg * 0.5, ((i % 3) - 1) * 0.07);
      untai.rotation.z = (i - 2.5) * 0.05;
      bola(organGrup, 0.052, matOrgan, ox, -pjg * 0.85, ((i % 3) - 1) * 0.06);
    }
    kepala.add(organGrup);
    akar.userData.organKuyang = organGrup;
  }
  if (punya('tengkorak')) {
    // Tulang rusuk & tengkorak pada dada + gerigi rahang
    for (const ry of [0.54, 0.42, 0.30, 0.18]) {
      kotak(badan, 0.44, 0.048, 0.26, mat.kulit, 0, ry, 0.06);
    }
    kotak(badan, 0.075, 0.52, 0.28, mat.kulit, 0, 0.36, 0.06); // tulang dada
    kotak(kepala, 0.18, 0.055, 0.05, mat.putih, 0, -0.145, 0.325); // gigi tengkorak
  }
  if (punya('topiSuster')) {
    kotak(dudukan, 0.42, 0.14, 0.12, mat.topi, 0, 0.36, 0.04);
    kotak(dudukan, 0.09, 0.03, 0.02, mat.merah, 0, 0.36, 0.11);
    kotak(dudukan, 0.03, 0.09, 0.02, mat.merah, 0, 0.36, 0.11);
  }
  if (opsi.gayaHantu) akar.userData.gayaHantu = opsi.gayaHantu;

  if (typeof opsi.tambahan === 'function') {
    opsi.tambahan({ THREE, akar, sendi: akar.userData.sendi, mat, bagian, kotak, bola, tabung, polos, buatSendi: sendi });
  }

  akar.scale.setScalar(opsi.tinggi || 1);
  if (opsi.kepalaBesar) kepala.scale.multiplyScalar(opsi.kepalaBesar);
  if (opsi.lambai === false) { lambai.bahu.rotation.z = -0.12; lambai.siku.rotation.z = 0; }
  return akar;
}
