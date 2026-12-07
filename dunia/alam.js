// P6: kebun teh, hutan, camping ground, air terjun (pabrik ada di bangunan/pabrik.js)
Object.assign(TERBANGUN, { 'Kebun teh': 8, 'Hutan': 14, 'Camping ground': 9, 'Air terjun': 14 });
const TENDA = [[223, 165, 0xd9473f], [235, 155, 0x2f6fb3], [247, 165, 0xe8a91f]];
for (const [x, z] of TENDA) RINTANGAN.push([x, z, 4, 4, { punya3D: true }]);
let KOLISI_ALAM_SUDAH = false;

function buatAlam(THREE, grup) {
  const bahan = w => new THREE.MeshLambertMaterial({ color: w });
  function benda(geo, mat, x, y, z) {
    const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); grup.add(o); return o;
  }
  const kotak = (w, h, d, warna, x, y, z) => benda(new THREE.BoxGeometry(w, h, d), bahan(warna), x, y, z);
  const tabung = (a, b, t, n, warna, x, y, z) => benda(new THREE.CylinderGeometry(a, b, t, n), bahan(warna), x, y, z);
  let benih = 11;
  const acak = () => (benih = (benih * 16807) % 2147483647) / 2147483647;
  const bantu = new THREE.Object3D();
  const warnaInst = typeof THREE.Color === 'function' ? new THREE.Color() : null;
  function sebar(geo, warnaAtauMat, daftar, paletTint = null) {
    const mat = (warnaAtauMat && typeof warnaAtauMat === 'object') ? warnaAtauMat : bahan(warnaAtauMat);
    const m = new THREE.InstancedMesh(geo, mat, daftar.length);
    daftar.forEach((d, i) => {
      bantu.position.set(d[0], d[1], d[2]);
      bantu.scale.set(d[3], d[5] || d[3], d[3]);
      bantu.rotation.set(0, d[4], 0);
      bantu.updateMatrix();
      m.setMatrixAt(i, bantu.matrix);
      if (paletTint && warnaInst && typeof m.setColorAt === 'function') {
        m.setColorAt(i, warnaInst.setHex(paletTint[i % paletTint.length]));
      }
    });
    if (m.instanceMatrix) m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.frustumCulled = false; grup.add(m);
    return m;
  }
  const jauhDariJalan = (x, z, sela) => JALAN.every(([jenis, t]) =>
    t.every((b, i) => i === 0 || jarakRuas(x, z, t[i - 1], b) > JENIS_JALAN[jenis].lebar / 2 + sela));

  // Kebun teh berbaris
  const teh = [[], []];
  for (let z = 150, baris = 0; z <= 236; z += 2, baris++) {
    for (let x = -98; x <= 28; x += 1.5) {
      if (!jauhDariJalan(x, z, 1) || Math.hypot(x + 40, z - 175) < 5) continue;
      teh[baris % 2].push([x, tinggiPeta(x, z) + 0.35, z, 0.85 + acak() * 0.2, acak() * 6]);
    }
  }
  const semak = new THREE.IcosahedronGeometry(0.85, 0);
  sebar(semak, 0x2f7a35, teh[0]); sebar(semak, 0x479442, teh[1]);

  // Hutan pinus/cemara realistis berlapis 5 tingkat + akar banir (hanya 2 Draw Call via InstancedMesh!)
  const batang = [], daun = [];
  const tambahKolisiAlam = (!KOLISI_ALAM_SUDAH && typeof tambahKolisi3D === 'function')
    ? (x, y, z, w, h, d) => tambahKolisi3D(x, y, z, w, h, d, { kategori: 'alam' })
    : () => {};
  if (!KOLISI_ALAM_SUDAH && typeof tambahKolisi3D === 'function') {
    for (const [tx, tz] of TENDA) tambahKolisiAlam(tx, 0, tz, 4.0, 2.9, 4.0);
    tambahKolisiAlam(235, 0, 169, 2.6, 1.4, 2.6); // batu & api unggun
    for (const s of [-1, 1]) tambahKolisiAlam(235 + s * 3.4, 0, 169, 0.9, 0.85, 3.1); // batang duduk
  }
  const pakaiPohonRealistis = typeof buatGeometriBatangCemara === 'function' && typeof buatGeometriDaunCemara === 'function';
  for (let n = 0; n < 900 && batang.length < 420; n++) {
    const x = 120 + (acak() - 0.5) * 120, z = 205 + (acak() - 0.5) * 120;
    if (z < 146 || !jauhDariJalan(x, z, 2.5) || Math.hypot(x - 120, z - 200) < 7 || Math.hypot(x - 235, z - 165) < 28) continue;
    const y = tinggiPeta(x, z), s = 0.82 + acak() * 0.68, sy = s * (0.90 + acak() * 0.24), rot = acak() * 6.28;
    if (pakaiPohonRealistis) {
      batang.push([x, y, z, s, rot, sy]);
      daun.push([x, y, z, s, rot, sy]);
    } else {
      batang.push([x, y + 1 * s, z, s, rot]);
      daun.push([x, y + 4.2 * s, z, s, rot]);
    }
    tambahKolisiAlam(x, y - 0.2, z, 0.75 * s, 5.2 * s, 0.75 * s);
  }
  if (pakaiPohonRealistis) {
    const matPohonVC = () => new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true });
    sebar(buatGeometriBatangCemara(THREE), matPohonVC(), batang);
    sebar(buatGeometriDaunCemara(THREE), matPohonVC(), daun, ATURAN_POHON.cemara.paletVariasi);
  } else {
    sebar(new THREE.CylinderGeometry(0.25, 0.35, 2.4, 6), 0x6b4a31, batang);
    sebar(new THREE.ConeGeometry(2.1, 5.4, 7), 0x23593a, daun);
  }

  // Camping ground: tenda realistis, api unggun berlapis (+ particle firespark & asap), & batang kayu duduk (masing-masing dari properti/)
  const daftarApiUnggun = [];
  for (let iT = 0; iT < TENDA.length; iT++) {
    const [x, z, w] = TENDA[iT];
    const yT = tinggiPeta(x, z);
    const hadapApi = Math.atan2(235 - x, 169 - z);
    if (typeof buatProperti === 'function') {
      buatProperti('tenda', THREE, grup, { x, y: yT, z, warna: w, putarY: hadapApi, jarakLOD: 240 });
    } else {
      benda(new THREE.ConeGeometry(2.9, 2.8, 4), bahan(w), x, yT + 1.4, z).rotation.y = Math.PI / 4;
    }
  }
  const yApi = tinggiPeta(235, 169);
  if (typeof buatProperti === 'function') {
    const uApi = buatProperti('apiUnggun', THREE, grup, { x: 235, y: yApi, z: 169, tanpaLOD: true });
    if (uApi && uApi.userData && uApi.userData.apiUnggun) daftarApiUnggun.push(uApi.userData.apiUnggun);
    for (const s of [-1, 1]) {
      const yBt = tinggiPeta(235 + s * 3.4, 169);
      buatProperti('batangDuduk', THREE, grup, { x: 235 + s * 3.4, y: yBt, z: 169 });
    }
  } else {
    for (let n = 0; n < 8; n++) {
      const a = n * Math.PI / 4;
      const batuApi = benda(new THREE.IcosahedronGeometry(0.35, 0), bahan(0x8d8a82), 235 + Math.sin(a) * 1.3, 0.3, 169 + Math.cos(a) * 1.3);
      batuApi.userData.jarakLOD = 140;
    }
    const api = benda(new THREE.ConeGeometry(0.8, 2, 7), new THREE.MeshBasicMaterial({ color: 0xff8a1f }), 235, 1.2, 169);
    api.userData.jarakLOD = 220;
    for (const s of [-1, 1]) {
      const duduk = tabung(0.35, 0.35, 3, 8, 0x6b4a31, 235 + s * 3.4, 0.45, 169);
      duduk.rotation.x = Math.PI / 2;
      duduk.userData.jarakLOD = 180;
    }
  }

  // Tinggi permukaan jaring medan (sama persis dengan segitiga tanah yang digambar)
  function tinggiJaring(x, z) {
    const i = Math.floor((x + 400) / 4), j = Math.floor((z + 400) / 4);
    const x0 = i * 4 - 400, z0 = j * 4 - 400, fx = (x - x0) / 4, fz = (z - z0) / 4;
    const b = tinggiPeta(x0, z0 + 4), d = tinggiPeta(x0 + 4, z0);
    if (fx + fz <= 1) { const a = tinggiPeta(x0, z0); return a + (d - a) * fx + (b - a) * fz; }
    const c2 = tinggiPeta(x0 + 4, z0 + 4);
    return c2 + (b - c2) * (1 - fx) + (d - c2) * (1 - fz);
  }
  // Titik di lereng: m = jarak dari kolam ke arah puncak, sisi = geser ke samping
  const R2 = Math.SQRT1_2;
  const lereng = (m, sisi, angkat) => {
    const x = KOLAM[0] - m * R2 + sisi * R2, z = KOLAM[1] - m * R2 - sisi * R2;
    return [x, Math.max(tinggiJaring(x, z), MUKA_AIR) + angkat, z];
  };
  // Lembaran air menempel di tebing, menyempit ke arah hulu
  const lebar = m => m < 22 ? 7 : Math.max(2, 7 - (m - 22) * 0.2);
  const titik = [];
  for (let m = 7; m < 48; m += 0.8) {
    for (let k = 0; k < 6; k++) {
      const a = k / 6 - 0.5, b = (k + 1) / 6 - 0.5;
      const p1 = lereng(m, a * lebar(m), 0.5), p2 = lereng(m, b * lebar(m), 0.5);
      const p3 = lereng(m + 0.8, a * lebar(m + 0.8), 0.5), p4 = lereng(m + 0.8, b * lebar(m + 0.8), 0.5);
      titik.push(...p1, ...p2, ...p3, ...p3, ...p2, ...p4);
    }
  }
  const lembar = new THREE.BufferGeometry();
  lembar.setAttribute('position', new THREE.Float32BufferAttribute(titik, 3));
  lembar.computeVertexNormals();
  benda(lembar, new THREE.MeshBasicMaterial({ color: 0x7cc7ec, side: THREE.DoubleSide }), 0, 0, 0);

  // Batu di kedua sisi aliran dan buih di dasar (digabung ke InstancedMesh agar hemat ~60 Draw Call!)
  const batu = bahan(0x77726a), buih = bahan(0xffffff);
  const daftarBatu = [];
  for (let n = 0; n < 44; n++) {
    const sisi = (n % 2 ? 1 : -1) * (5 + acak() * 3), s2 = 0.7 + acak() * 1.4;
    const p = lereng(8 + acak() * 30, sisi, 0);
    daftarBatu.push([p[0], p[1], p[2], s2, acak() * 6.28, s2 * (0.75 + acak() * 0.35)]);
    tambahKolisiAlam(p[0], p[1] - s2, p[2], s2 * 1.6, s2 * 1.8, s2 * 1.6);
  }
  if (daftarBatu.length) sebar(new THREE.IcosahedronGeometry(1.0, 0), batu, daftarBatu);
  KOLISI_ALAM_SUDAH = true;
  let kaki = 7;                                                      // titik air jatuh menyentuh kolam
  while (kaki < 30 && tinggiJaring(KOLAM[0] - kaki * R2, KOLAM[1] - kaki * R2) < MUKA_AIR) kaki += 0.5;
  const daftarBuihDasar = [];
  for (let n = 0; n < 16; n++) {
    const p = lereng(kaki - acak() * 2, (acak() - 0.5) * 7, 0.3);
    const sb = 0.6 + acak() * 0.7;
    daftarBuihDasar.push([p[0], p[1], p[2], sb, acak() * 6.28, sb * 0.65]);
  }
  if (daftarBuihDasar.length) sebar(new THREE.IcosahedronGeometry(1.0, 0), buih, daftarBuihDasar);

  // Garis air yang bergerak: jatuh di tebing, lalu mengalir ke sungai dan danau (1 InstancedMesh menggantikan ~190 Mesh!)
  const garis = [];
  const tambahGaris = (jalur, laju, jumlah, sebaran, ukuran) => {
    const panjang = [0];
    for (let i = 1; i < jalur.length; i++) {
      panjang.push(panjang[i - 1] + Math.hypot(...jalur[i].map((v, k) => v - jalur[i - 1][k])));
    }
    for (let n = 0; n < jumlah; n++) {
      garis.push({
        jalur, panjang, laju, geser: acak() * panjang[panjang.length - 1],
        dx: (acak() - 0.5) * sebaran, dz: (acak() - 0.5) * sebaran,
        sx: ukuran[0], sy: ukuran[1], sz: ukuran[2]
      });
    }
  };
  const jatuh = [];
  for (let m = 40; m >= kaki; m -= 1) jatuh.push(lereng(m, 0, 0.85));
  tambahGaris(jatuh, 14, 30, 4, [0.3, 1.1, 0.3]);
  for (const t of ALIRAN) tambahGaris(t.map(([x, z]) => [x, MUKA_AIR + 0.12, z]), 6, 40, 4, [0.7, 0.08, 0.7]);
  const meshGarisAir = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), buih, Math.max(1, garis.length));
  meshGarisAir.frustumCulled = false;
  grup.add(meshGarisAir);

  let waktu = 0;
  let _akumGaris = 99;
  function perbarui(dt, opsi = {}) {
    waktu += dt;
    _akumGaris += dt;
    const hujanAktif = !!(opsi && opsi.hujan);
    if (_akumGaris >= 0.033) {
      _akumGaris = 0;
      for (let idxG = 0; idxG < garis.length; idxG++) {
        const g = garis[idxG];
        const total = g.panjang[g.panjang.length - 1], d = (g.geser + waktu * g.laju) % total;
        let i = 1;
        while (i < g.jalur.length - 1 && g.panjang[i] < d) i++;
        const a = g.jalur[i - 1], b = g.jalur[i], k = (d - g.panjang[i - 1]) / (g.panjang[i] - g.panjang[i - 1] || 1);
        bantu.position.set(a[0] + (b[0] - a[0]) * k + g.dx, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k + g.dz);
        bantu.scale.set(g.sx, g.sy, g.sz);
        bantu.rotation.set(0, 0, 0);
        bantu.updateMatrix();
        meshGarisAir.setMatrixAt(idxG, bantu.matrix);
      }
      if (meshGarisAir.instanceMatrix) meshGarisAir.instanceMatrix.needsUpdate = true;
    }
    for (let ia = 0; ia < daftarApiUnggun.length; ia++) {
      daftarApiUnggun[ia].perbarui(dt, { hujan: hujanAktif });
    }
  }
  return { perbarui, daftarApiUnggun };
}
