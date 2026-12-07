// Dunia kebun teh (desain orisinal). Sumbu y = tinggi.
const jalurX = z => 6 * Math.sin(z * 0.07);
const LOKASI = {
  pabrik: { x: jalurX(-34) + 11, z: -34, r: 9 },
  terowongan: { x: jalurX(44), z: 46, r: 6 }
};
function tinggiTanah(x, z) {
  let h = 2.2 * Math.sin(x * 0.08) * Math.cos(z * 0.06) + 1.0 * Math.sin(x * 0.15 + z * 0.11);
  h += Math.pow(Math.max(0, Math.abs(x) - 36) / 9, 2) * 3;          // perbukitan di tepi
  for (const L of Object.values(LOKASI)) {                           // ratakan lahan bangunan
    const k = Math.min(1, Math.max(0, (Math.hypot(x - L.x, z - L.z) - L.r) / 6));
    h *= k * k * (3 - 2 * k);
  }
  return h;
}

function buatDunia(THREE) {
  const grup = new THREE.Group();
  const bahan = w => new THREE.MeshLambertMaterial({ color: w });
  function benda(induk, geo, mat, x, y, z) {
    const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); induk.add(o); return o;
  }
  const kotak = (i, w, h, d, m, x, y, z) => benda(i, new THREE.BoxGeometry(w, h, d), m, x, y, z);

  // Medan
  const tanah = new THREE.PlaneGeometry(130, 130, 130, 130);
  tanah.rotateX(-Math.PI / 2);
  const p = tanah.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, tinggiTanah(p.getX(i), p.getZ(i)));
  tanah.computeVertexNormals();
  benda(grup, tanah, bahan(0x5d8a3c), 0, 0, 0).receiveShadow = true;

  // Jalan setapak
  const titik = [], indeks = [];
  const langkah = 200;
  for (let i = 0; i <= langkah; i++) {
    const z = -60 + i * (104 / langkah);                             // berhenti di mulut terowongan
    for (const s of [-1.2, 1.2]) {
      const x = jalurX(z) + s;
      titik.push(x, tinggiTanah(x, z) + 0.09, z);
    }
    if (i < langkah) { const a = i * 2; indeks.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  }
  const jalan = new THREE.BufferGeometry();
  jalan.setAttribute('position', new THREE.Float32BufferAttribute(titik, 3));
  jalan.setIndex(indeks); jalan.computeVertexNormals();
  benda(grup, jalan, bahan(0xa98a62), 0, 0, 0).receiveShadow = true;

  const kosong = (x, z, jarak) => Math.abs(x - jalurX(z)) > jarak &&
    Object.values(LOKASI).every(L => Math.hypot(x - L.x, z - L.z) > L.r + 0.5);
  let benih = 7;
  const acak = () => (benih = (benih * 16807) % 2147483647) / 2147483647;

  // Banyak benda serupa digambar sekaligus agar ringan di HP
  const bantu = new THREE.Object3D(), warna = new THREE.Color();
  function sebar(geo, mat, daftar) {
    const m = new THREE.InstancedMesh(geo, mat, daftar.length);
    daftar.forEach((d, i) => {
      bantu.position.set(d.x, d.y, d.z);
      bantu.scale.set(d.sx, d.sy, d.sz);
      bantu.rotation.set(0, d.putar, 0);
      bantu.updateMatrix(); m.setMatrixAt(i, bantu.matrix);
      if (d.w !== undefined) m.setColorAt(i, warna.setHex(d.w));
    });
    m.frustumCulled = false; grup.add(m); return m;
  }

  // Barisan tanaman teh
  const semak = [], hijau = [0x2f6b34, 0x3a7a38, 0x468a3c];
  for (let z = -48; z <= 48; z += 1.7) {
    for (let x = -34; x <= 34; x += 0.95) {
      if (!kosong(x, z, 2.1)) continue;
      semak.push({ x, y: tinggiTanah(x, z) + 0.25, z, sx: 1, sy: 0.75 + acak() * 0.2, sz: 1,
        putar: acak() * 6, w: hijau[Math.floor(acak() * 3)] });
    }
  }
  sebar(new THREE.IcosahedronGeometry(0.6, 1), bahan(0xffffff), semak);

  // Pohon peneduh dan pohon di bukit tepi + daftar kolisi 3D penuh Kebun teh
  const rintangan3D = [
    { x: LOKASI.pabrik.x, yMin: -1, yMax: 10, z: LOKASI.pabrik.z, w: 7.4, d: 11.4, kategori: 'bangunan' },
    { x: LOKASI.terowongan.x - 2.2, yMin: -1, yMax: 4.5, z: LOKASI.terowongan.z - 1.6, w: 1.1, d: 1.6, kategori: 'bangunan' },
    { x: LOKASI.terowongan.x + 2.2, yMin: -1, yMax: 4.5, z: LOKASI.terowongan.z - 1.6, w: 1.1, d: 1.6, kategori: 'bangunan' },
    { x: LOKASI.terowongan.x, yMin: 3.3, yMax: 4.6, z: LOKASI.terowongan.z - 1.6, w: 5.6, d: 1.6, kategori: 'bangunan' }
  ];
  const batang = [], daun = [];
  const pakaiPohonRindang = typeof buatGeometriBatangRindang === 'function' && typeof buatGeometriDaunRindang === 'function';
  const paletRindang = (typeof ATURAN_POHON !== 'undefined' && ATURAN_POHON.rindang && ATURAN_POHON.rindang.paletVariasi) || [0xffffff];
  while (batang.length < 130) {
    const x = acak() * 124 - 62, z = acak() * 124 - 62;
    if (!kosong(x, z, 4) || (Math.abs(x) < 35 && acak() < 0.93)) continue;
    const y = tinggiTanah(x, z), s = 0.8 + acak() * 0.75, rot = acak() * 6.28;
    if (pakaiPohonRindang) {
      const sy = s * (0.92 + acak() * 0.22);
      batang.push({ x, y, z, sx: s, sy, sz: s, putar: rot });
      daun.push({ x, y, z, sx: s, sy, sz: s, putar: rot, w: paletRindang[batang.length % paletRindang.length] });
    } else {
      batang.push({ x, y: y + 1.2 * s, z, sx: s, sy: s, sz: s, putar: 0 });
      daun.push({ x, y: y + 3.2 * s, z, sx: s, sy: s * 1.1, sz: s, putar: rot });
    }
    rintangan3D.push({ x, yMin: y - 0.5, yMax: y + 4.5 * s, z, w: 0.7 * s, d: 0.7 * s, kategori: 'alam' });
  }
  if (pakaiPohonRindang) {
    sebar(buatGeometriBatangRindang(THREE), new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true }), batang);
    sebar(buatGeometriDaunRindang(THREE), new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true }), daun);
  } else {
    sebar(new THREE.CylinderGeometry(0.14, 0.22, 2.4, 7), bahan(0x6b4a31), batang);
    sebar(new THREE.IcosahedronGeometry(1.3, 1), bahan(0x2e5d36), daun);
  }

  // Pabrik teh
  const pabrik = new THREE.Group();
  pabrik.position.set(LOKASI.pabrik.x, 0, LOKASI.pabrik.z);
  pabrik.rotation.y = -Math.PI / 2;                                  // pintu menghadap jalan
  grup.add(pabrik);
  const dinding = bahan(0xe9e0c9), atap = bahan(0xa6452f), gelap = bahan(0x2c3338), kaca = bahan(0x86b6c4);
  kotak(pabrik, 11, 4, 7, dinding, 0, 2, 0);
  for (const s of [-1, 1]) kotak(pabrik, 11.6, 0.2, 4.4, atap, 0, 4.85, s * 1.85).rotation.x = s * 0.45;
  kotak(pabrik, 11, 0.9, 3.4, dinding, 0, 4.4, 0);
  kotak(pabrik, 1.8, 2.5, 0.15, gelap, 0, 1.25, 3.52);
  for (const x of [-4, -2.2, 2.2, 4]) kotak(pabrik, 1.1, 1.1, 0.12, kaca, x, 2.3, 3.52);
  benda(pabrik, new THREE.CylinderGeometry(0.45, 0.6, 5, 10), atap, 4, 6, -2);

  // Mulut terowongan di dalam bukit kecil
  const T = LOKASI.terowongan;
  const goa = new THREE.Group();
  goa.position.set(T.x, 0, T.z); grup.add(goa);
  const batu = bahan(0x8d8a82), lubang = new THREE.MeshBasicMaterial({ color: 0x07090a });
  for (const s of [-1, 1]) kotak(goa, 1, 3.4, 1.4, batu, s * 2.2, 1.7, -1.6);
  kotak(goa, 5.6, 0.9, 1.5, batu, 0, 3.7, -1.6);
  kotak(goa, 3.5, 3.3, 0.2, lubang, 0, 1.65, -1.3);
  benda(goa, new THREE.SphereGeometry(5.5, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    bahan(0x4d7a35), 0, 0, 4.4).scale.set(1.15, 1, 1);

  // Awan
  const awan = [], awanMat = bahan(0xffffff);
  for (let i = 0; i < 24; i++) {
    const x = acak() * 130 - 65, z = acak() * 130 - 65, y = 24 + acak() * 6;
    for (let j = 0; j < 3; j++) awan.push({ x: x + j * 2.4, y: y + (j === 1 ? 0.7 : 0), z, sx: 1, sy: 0.55, sz: 1, putar: 0 });
  }
  sebar(new THREE.IcosahedronGeometry(2.4, 1), awanMat, awan);

  // Hujan: garis jatuh di sekitar tokoh
  const jumlah = 700, tetes = [];
  for (let i = 0; i < jumlah; i++) {
    const x = acak() * 30 - 15, y = acak() * 14, z = acak() * 30 - 15;
    tetes.push(x, y, z, x, y - 0.5, z);
  }
  const geoHujan = new THREE.BufferGeometry();
  geoHujan.setAttribute('position', new THREE.Float32BufferAttribute(tetes, 3));
  const hujan = new THREE.LineSegments(geoHujan,
    new THREE.LineBasicMaterial({ color: 0xcfe0ee, transparent: true, opacity: 0.6 }));
  hujan.visible = false; hujan.frustumCulled = false; grup.add(hujan);

  function setCuaca(nama) {
    hujan.visible = nama === 'hujan';
    awanMat.color.setHex(hujan.visible ? 0x6f7a82 : 0xffffff);
  }
  function perbarui(dt, pusat) {
    if (!hujan.visible) return;
    hujan.position.set(pusat.x, pusat.y - 1, pusat.z);
    const a = geoHujan.attributes.position;
    for (let i = 0; i < a.count; i += 2) {
      let y = a.getY(i) - 18 * dt;
      if (y < 0) y += 14;
      a.setY(i, y); a.setY(i + 1, y - 0.5);
    }
    a.needsUpdate = true;
  }
  return { grup, rintangan3D, setCuaca, perbarui };
}
