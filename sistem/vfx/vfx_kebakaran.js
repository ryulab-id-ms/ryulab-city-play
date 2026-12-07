// ============================================================================
// VFX KEBAKARAN REALISTIS & HANGUS TERISOLASI (sistem/vfx/vfx_kebakaran.js)
// - Partikel api organik berlapis (TANPA kerucut merah kaku!):
//   * Tekstur kanvas lidah api lembut multi-lobus (`texApiLidah`),
//   * Inti api panas putih-kuning menyilaukan + lidah api oranye-merah meliuk
//     naik mengikuti turbulensi angin, memanjang vertikal lalu meruncing hilang,
//   * Percikan bara api berpendar melayang berputar ke atas,
//   * Gumpalan ASAP HITAM PEKAT (`#090b0f`..`#1c2028`) bertekstur awan jelaga
//     membubung tinggi & membesar dengan pantulan cahaya api di dasar kepulan,
//   * Cahaya api dinamis berkedip (`PointLight`, LOD-aware, aman di mock THREE).
// - Efek hangus BEFORE-AFTER terisolasi per bangunan:
//   WAJIB clone material agar cache shared bahan(w) bangunan lain TIDAK ikut hitam!
// ============================================================================

const _cacheTexVfxApi = new WeakMap();

function _buatTeksturKanvasVfx(THREE, ukuran, isiPixelFn) {
  if (typeof document === 'undefined' || typeof THREE.CanvasTexture !== 'function') return null;
  const c = document.createElement('canvas');
  c.width = ukuran;
  c.height = ukuran;
  const g = c.getContext('2d');
  if (g && typeof g.createImageData === 'function') {
    const img = g.createImageData(ukuran, ukuran);
    const data = img.data;
    isiPixelFn(data, ukuran);
    g.putImageData(img, 0, 0);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function _ambilSetTeksturKebakaran(THREE) {
  if (_cacheTexVfxApi.has(THREE)) return _cacheTexVfxApi.get(THREE);
  // 1. Tekstur lidah api organik (siluet api bergelombang meruncing ke atas, inti terang ke ujung lembut)
  const texApiLidah = _buatTeksturKanvasVfx(THREE, 128, (data, N) => {
    for (let y = 0; y < N; y++) {
      // v = 0 di dasar api (bawah), v = 1 di pucuk lidah api (atas) — CanvasTexture flipY=true -> y=0 adalah atas!
      const v = 1 - y / (N - 1);
      for (let x = 0; x < N; x++) {
        const u = (x / (N - 1)) * 2 - 1; // -1 .. +1
        // Goyang organik kiri-kanan + lebar dasar membulat menyempit tajam ke atas seperti nyala api nyata
        const goyang = 0.14 * Math.sin(v * 7.2 + 0.6) * v + 0.06 * Math.sin(v * 14.0);
        const lebar = Math.max(0.02, Math.pow(Math.max(0, 1 - v), 0.72) * (0.68 + 0.34 * Math.sin(Math.min(1, v * 2.4) * Math.PI)));
        const dx = (u - goyang) / lebar;
        const dyBawah = v < 0.24 ? (0.24 - v) / 0.24 : 0;
        const dist = Math.hypot(dx, dyBawah * 1.15);
        // Pinggiran berlekuk seperti jilatan api
        const lekuk = 0.08 * Math.sin(v * 16 + u * 6) * v;
        const dens = Math.max(0, 1 - Math.pow(Math.max(0, dist + lekuk), 1.65)) * Math.pow(Math.max(0, 1 - v * 0.96), 0.45);
        const alpha = Math.max(0, Math.min(1, dens * 1.25));
        // Gradien warna intrinsik: inti bawah putih-kuning -> tengah oranye cerah -> tepi/pucuk merah menyala
        const panas = Math.max(0, Math.min(1, dens * (1.28 - v * 0.68)));
        const r = 255;
        const gg = Math.round(Math.max(0, Math.min(255, 60 + panas * 215)));
        const b = Math.round(Math.max(0, Math.min(255, Math.max(0, (panas - 0.58) / 0.42) * 235)));
        const idx = (y * N + x) * 4;
        data[idx] = r;
        data[idx + 1] = gg;
        data[idx + 2] = b;
        data[idx + 3] = Math.round(alpha * 255);
      }
    }
  });

  // 2. Tekstur gumpalan asap hitam pekat bergumpal (multi-lobus lembut khas kepulan asap kebakaran berat)
  const texAsapPekat = _buatTeksturKanvasVfx(THREE, 128, (data, N) => {
    const lobus = [
      { cx: 0.00, cy: 0.02, rx: 0.48, ry: 0.44, w: 1.00 },
      { cx: -0.24, cy: 0.12, rx: 0.36, ry: 0.34, w: 0.85 },
      { cx: 0.25, cy: 0.08, rx: 0.37, ry: 0.33, w: 0.85 },
      { cx: -0.14, cy: -0.22, rx: 0.35, ry: 0.34, w: 0.82 },
      { cx: 0.18, cy: -0.20, rx: 0.34, ry: 0.32, w: 0.78 },
      { cx: 0.02, cy: 0.24, rx: 0.38, ry: 0.28, w: 0.76 }
    ];
    for (let y = 0; y < N; y++) {
      const ny = (y / (N - 1)) * 2 - 1;
      for (let x = 0; x < N; x++) {
        const nx = (x / (N - 1)) * 2 - 1;
        let dMax = 0;
        for (let k = 0; k < lobus.length; k++) {
          const lb = lobus[k];
          const r = Math.hypot((nx - lb.cx) / lb.rx, (ny - lb.cy) / lb.ry);
          if (r < 1) {
            const val = Math.pow(1 - r * r, 1.55) * lb.w;
            if (val > dMax) dMax = val;
          }
        }
        // Tekstur turbulensi halus di dalam gumpalan asap agar tampak 3D bergumpal
        const turb = 0.86 + 0.14 * Math.sin(nx * 7.5 + ny * 5.2) * Math.cos(nx * 4.1 - ny * 6.8);
        const alpha = Math.max(0, Math.min(1, dMax * turb * 1.18));
        // Shading volume halus (bagian atas agak sedikit lebih terang abu-arang, dasar gelap jelaga pekat)
        const shade = Math.round(212 + (-ny * 26) + (dMax * 18));
        const cVal = Math.max(150, Math.min(255, shade));
        const idx = (y * N + x) * 4;
        data[idx] = cVal;
        data[idx + 1] = cVal;
        data[idx + 2] = cVal;
        data[idx + 3] = Math.round(alpha * 255);
      }
    }
  });

  // 3. Tekstur percikan bara api bulat berpendar lembut
  const texBara = _buatTeksturKanvasVfx(THREE, 64, (data, N) => {
    const mid = (N - 1) * 0.5;
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const r = Math.hypot(x - mid, y - mid) / mid;
        const a = r >= 1 ? 0 : Math.exp(-r * r * 5.2) * Math.pow(1 - r, 1.1);
        const idx = (y * N + x) * 4;
        data[idx] = 255;
        data[idx + 1] = Math.round(180 + a * 75);
        data[idx + 2] = Math.round(50 + a * 180);
        data[idx + 3] = Math.round(Math.max(0, Math.min(1, a)) * 255);
      }
    }
  });

  const paket = { texApiLidah, texAsapPekat, texBara };
  _cacheTexVfxApi.set(THREE, paket);
  return paket;
}

function _bacaRgbMaterial(mat) {
  if (!mat || mat.color === undefined || mat.color === null) return [0.75, 0.75, 0.75];
  const c = mat.color;
  if (typeof c === 'number') {
    return [((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255];
  }
  if (typeof c.r === 'number' && typeof c.g === 'number' && typeof c.b === 'number') {
    return [c.r, c.g, c.b];
  }
  if (typeof c.getHex === 'function') {
    const h = c.getHex();
    return [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
  }
  return [0.75, 0.75, 0.75];
}

function _tulisRgbMaterial(mat, r, g, b) {
  if (!mat || !mat.color) return;
  const rr = Math.max(0, Math.min(1, r));
  const gg = Math.max(0, Math.min(1, g));
  const bb = Math.max(0, Math.min(1, b));
  if (typeof mat.color.setRGB === 'function') {
    mat.color.setRGB(rr, gg, bb);
  } else if (typeof mat.color.setHex === 'function') {
    const hex = (Math.round(rr * 255) << 16) | (Math.round(gg * 255) << 8) | Math.round(bb * 255);
    mat.color.setHex(hex);
  } else {
    mat.color.r = rr;
    mat.color.g = gg;
    mat.color.b = bb;
  }
}

function _cloneMaterialAman(mat) {
  if (!mat) return null;
  if (typeof mat.clone === 'function') {
    return mat.clone();
  }
  const [r, g, b] = _bacaRgbMaterial(mat);
  const warnaBaru = {
    r, g, b,
    getHex() {
      return (Math.round(this.r * 255) << 16) | (Math.round(this.g * 255) << 8) | Math.round(this.b * 255);
    },
    setHex(h) {
      this.r = ((h >> 16) & 255) / 255;
      this.g = ((h >> 8) & 255) / 255;
      this.b = (h & 255) / 255;
    },
    setRGB(nr, ng, nb) {
      this.r = nr; this.g = ng; this.b = nb;
    }
  };
  const klon = Object.assign({}, mat, {
    color: warnaBaru,
    _isClonedHangus: true,
    dispose() { this._disposed = true; }
  });
  if (mat.emissive) {
    klon.emissive = {
      r: 0, g: 0, b: 0,
      setHex(h) {
        this.r = ((h >> 16) & 255) / 255;
        this.g = ((h >> 8) & 255) / 255;
        this.b = (h & 255) / 255;
      },
      setRGB(nr, ng, nb) {
        this.r = nr; this.g = ng; this.b = nb;
      }
    };
  }
  return klon;
}

function _kumpulkanMeshBangunan(daftarGrup) {
  const hasil = [];
  const arr = Array.isArray(daftarGrup) ? daftarGrup : (daftarGrup ? [daftarGrup] : []);
  const telusur = (node) => {
    if (!node) return;
    if (node.userData && (
      node.userData.abaikanHangus ||
      node.userData.adalahKarakter ||
      node.userData.sendi ||
      node.userData.namaTokoh ||
      node.userData.peran ||
      node.userData.daftarOutline ||
      node.userData.adalahVfx ||
      node.userData.adalahPuing ||
      node.userData.adalahPerancah
    )) return;
    if (node.isMesh || (node.geometry && node.material && !node.isSprite)) {
      hasil.push(node);
    }
    if (Array.isArray(node.children)) {
      for (let i = 0; i < node.children.length; i++) telusur(node.children[i]);
    }
  };
  for (const g of arr) telusur(g);
  return hasil;
}

// Terapkan efek hangus / jelaga / plester renovasi HANYA ke mesh bangunan target
function terapkanHangusBangunan(daftarGrup, faktorHangus, sedangTerbakar = false, faktorPlester = 0, waktu = 0) {
  const f = Math.max(0, Math.min(1, Number(faktorHangus) || 0));
  const p = Math.max(0, Math.min(1, Number(faktorPlester) || 0));
  const meshes = _kumpulkanMeshBangunan(daftarGrup);
  let jumlahDiubah = 0;

  for (let i = 0; i < meshes.length; i++) {
    const m = meshes[i];
    if (!m.material) continue;
    m.userData = m.userData || {};

    const adalahArray = Array.isArray(m.material);
    if (!m.userData._matAsli) {
      m.userData._matAsli = m.material;
      if (adalahArray) {
        const klonArr = m.material.map(mt => _cloneMaterialAman(mt));
        m.userData._warnaAsliRgb = m.material.map(mt => _bacaRgbMaterial(mt));
        m.userData._matHangusClone = klonArr;
        m.material = klonArr;
      } else {
        const klon = _cloneMaterialAman(m.material);
        m.userData._warnaAsliRgb = [_bacaRgbMaterial(m.material)];
        m.userData._matHangusClone = klon;
        m.material = klon;
      }
    }

    const daftarMat = Array.isArray(m.material) ? m.material : [m.material];
    const daftarRgb = m.userData._warnaAsliRgb || [[0.75, 0.75, 0.75]];
    const variasi = 0.78 + ((i * 37) % 10) * 0.032;
    const fMesh = Math.max(0, Math.min(1, f * variasi));

    for (let j = 0; j < daftarMat.length; j++) {
      const mt = daftarMat[j];
      const [ar, ag, ab] = daftarRgb[j] || [0.75, 0.75, 0.75];
      if (!mt) continue;
      const cr = 0.08 + ar * 0.07;
      const cg = 0.065 + ag * 0.055;
      const cb = 0.06 + ab * 0.05;
      const pr = 0.62, pg = 0.64, pb = 0.66;

      let r = ar + (cr - ar) * fMesh;
      let g = ag + (cg - ag) * fMesh;
      let b = ab + (cb - ab) * fMesh;

      if (p > 0) {
        r = r + (pr - r) * p * 0.78;
        g = g + (pg - g) * p * 0.78;
        b = b + (pb - b) * p * 0.78;
      }
      _tulisRgbMaterial(mt, r, g, b);

      if (mt.emissive && typeof mt.emissive.setRGB === 'function') {
        if (sedangTerbakar && fMesh > 0.12) {
          const kedip = 0.55 + 0.45 * Math.sin(waktu * 7.5 + i * 1.9);
          const bara = fMesh * kedip * 0.28;
          mt.emissive.setRGB(bara, bara * 0.28, bara * 0.04);
        } else {
          mt.emissive.setRGB(0, 0, 0);
        }
      }
    }

    m.userData._hangusFaktor = f;
    m.userData._plesterFaktor = p;
    jumlahDiubah++;
  }
  return jumlahDiubah;
}

function pulihkanMaterialBangunan(daftarGrup) {
  const meshes = _kumpulkanMeshBangunan(daftarGrup);
  let dipulihkan = 0;
  for (let i = 0; i < meshes.length; i++) {
    const m = meshes[i];
    if (!m.userData || !m.userData._matAsli) continue;
    const klon = m.userData._matHangusClone;
    m.material = m.userData._matAsli;
    if (klon) {
      const arrKlon = Array.isArray(klon) ? klon : [klon];
      for (const k of arrKlon) {
        if (k && typeof k.dispose === 'function') k.dispose();
      }
    }
    delete m.userData._matAsli;
    delete m.userData._matHangusClone;
    delete m.userData._warnaAsliRgb;
    delete m.userData._hangusFaktor;
    delete m.userData._plesterFaktor;
    dipulihkan++;
  }
  return dipulihkan;
}

function spawnPuingKebakaran(THREE, induk, cx, cy, cz, radius = 6, jumlah = 5) {
  const hasil = [];
  if (!induk || typeof induk.add !== 'function') return hasil;
  for (let i = 0; i < jumlah; i++) {
    const sudut = (i / jumlah) * Math.PI * 2 + 0.35;
    const jarak = Math.max(1.8, radius * (0.42 + (i % 2) * 0.24));
    const px = cx + Math.cos(sudut) * jarak;
    const pz = cz + Math.sin(sudut) * jarak;
    let obj = null;
    if (typeof buatProperti === 'function' && typeof DAFTAR_PROPERTI !== 'undefined' && DAFTAR_PROPERTI.puingKebakaran) {
      obj = buatProperti('puingKebakaran', THREE, null, { tanpaLOD: true });
    } else {
      obj = new THREE.Group();
      const matArang = new THREE.MeshLambertMaterial({ color: 0x1c1917 });
      const m = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.22, 1.3), matArang);
      m.position.y = 0.11;
      obj.add(m);
    }
    obj.userData = obj.userData || {};
    obj.userData.adalahPuing = true;
    obj.userData.abaikanHangus = true;
    const s = 0.78 + (i % 3) * 0.22;
    obj.position.set(px, cy, pz);
    obj.rotation.y = sudut * 1.7;
    obj.scale.set(s, s, s);
    obj.userData._skalaDasar = s;
    induk.add(obj);
    hasil.push(obj);
  }
  return hasil;
}

function aturSkalaPuing(daftarPuing, rasioTersisa) {
  const r = Math.max(0, Math.min(1, rasioTersisa));
  if (!Array.isArray(daftarPuing)) return;
  for (const p of daftarPuing) {
    if (!p) continue;
    p.visible = r > 0.03;
    const sd = (p.userData && p.userData._skalaDasar) || 1;
    p.scale.set(sd * (0.35 + 0.65 * r), sd * Math.max(0.05, r), sd * (0.35 + 0.65 * r));
  }
}

function hapusPuingKebakaran(daftarPuing) {
  if (!Array.isArray(daftarPuing)) return;
  for (const p of daftarPuing) {
    if (p && p.parent && typeof p.parent.remove === 'function') p.parent.remove(p);
  }
  daftarPuing.length = 0;
}

// Buat instance VFX kebakaran gedung REALISTIS:
// partikel lidah api organik + inti api terang + gumpalan asap hitam pekat + bara + lampu kedip!
function buatVfxKebakaran(THREE, induk, opsi = {}) {
  const grup = new THREE.Group();
  grup.userData = { adalahVfx: true, abaikanHangus: true, tipeVfx: 'partikel_api_asap_hitam_realistis' };
  if (induk && typeof induk.add === 'function') induk.add(grup);

  const radius = Math.max(2.5, opsi.radius || 5.5);
  const tinggiDasar = Math.max(2.2, opsi.tinggi || 4.2);
  const texSet = _ambilSetTeksturKebakaran(THREE);

  let benih = 77123 + Math.round(radius * 19);
  const acak = () => (benih = (benih * 16807) % 2147483647) / 2147483647;

  // Titik sumber api menyebar natural di dinding, teras, dan atap bangunan
  const jumlahTitik = opsi.jumlahTitik || 9;
  const sumberApi = [];
  for (let i = 0; i < jumlahTitik; i++) {
    const a = (i / jumlahTitik) * Math.PI * 2 + (i % 2) * 0.28;
    const rad = i === 0 ? 0.35 : radius * (0.24 + (i % 3) * 0.22);
    sumberApi.push({
      x: Math.cos(a) * rad,
      y: i < 3 ? tinggiDasar * 0.48 : (i % 2 === 0 ? 0.65 : tinggiDasar * 0.26),
      z: Math.sin(a) * rad,
      skala: i === 0 ? 1.35 : (0.85 + (i % 3) * 0.24),
      fase: i * 1.43 + acak() * 2.0
    });
  }

  const materialDibuat = [];
  const buatSpritePartikel = (tex, warna, additive, opacity) => {
    let m = null;
    if (typeof THREE.Sprite === 'function' && typeof THREE.SpriteMaterial === 'function') {
      const mat = new THREE.SpriteMaterial({
        map: tex || undefined,
        color: warna,
        transparent: true,
        opacity,
        depthWrite: false,
        blending: additive && THREE.AdditiveBlending !== undefined ? THREE.AdditiveBlending : undefined
      });
      materialDibuat.push(mat);
      m = new THREE.Sprite(mat);
    } else {
      const mat = new THREE.MeshBasicMaterial({ color: warna, transparent: true, opacity, depthWrite: false });
      materialDibuat.push(mat);
      m = new THREE.Mesh(new THREE.SphereGeometry(0.55, 6, 5), mat);
    }
    m.visible = false;
    grup.add(m);
    return m;
  };

  // 1. Inti api panas putih-kuning menyala berdenyut di pangkal setiap sumber api (TANPA kerucut!)
  const poolInti = [];
  for (let i = 0; i < sumberApi.length; i++) {
    const src = sumberApi[i];
    const sp = buatSpritePartikel(texSet.texApiLidah, 0xfff8d6, true, 0.92);
    sp.position.set(src.x, src.y + 0.55, src.z);
    poolInti.push({ mesh: sp, src, fase: src.fase });
  }

  // 2. Pool partikel lidah api organik (36 partikel pooled — naik, meliuk, gradien kuning->oranye->merah!)
  const poolLidahApi = [];
  const jmlLidah = opsi.jumlahLidah || 36;
  for (let i = 0; i < jmlLidah; i++) {
    poolLidahApi.push({
      mesh: buatSpritePartikel(texSet.texApiLidah, 0xffb347, true, 0.88),
      aktif: false,
      umur: 0,
      maksUmur: 0.72,
      vx: 0, vy: 0, vz: 0,
      ukAwal: 1.2,
      ukPuncak: 2.3,
      fase: acak() * Math.PI * 2
    });
  }

  // 3. Pool GUMPALAN ASAP HITAM PEKAT membubung tinggi & tebal (42 partikel pooled!)
  const poolAsap = [];
  const paletAsapHitam = [0x090b0f, 0x101318, 0x171a22, 0x1f232c, 0x0d0f14];
  const jmlAsap = opsi.jumlahAsap || 42;
  for (let i = 0; i < jmlAsap; i++) {
    const warnaDasar = paletAsapHitam[i % paletAsapHitam.length];
    poolAsap.push({
      mesh: buatSpritePartikel(texSet.texAsapPekat, warnaDasar, false, 0.86),
      warnaDasar,
      aktif: false,
      umur: 0,
      maksUmur: 4.5 + (i % 5) * 0.7,
      vx: 0, vy: 0, vz: 0,
      ukAwal: 1.5,
      ukAkhir: 6.4,
      fase: acak() * Math.PI * 2
    });
  }

  // 4. Pool percikan bara api berpendar terbang ke atas (28 partikel pooled)
  const poolBara = [];
  const paletBara = [0xfffbeb, 0xfef08a, 0xfb923c, 0xf97316];
  const jmlBara = opsi.jumlahBara || 28;
  for (let i = 0; i < jmlBara; i++) {
    poolBara.push({
      mesh: buatSpritePartikel(texSet.texBara, paletBara[i % paletBara.length], true, 0.95),
      aktif: false,
      umur: 0,
      maksUmur: 1.7,
      vx: 0, vy: 0, vz: 0,
      fase: acak() * Math.PI * 2,
      uk: 0.24
    });
  }

  // 5. Cahaya api dinamis berkedip (PointLight)
  let lampuApi = null;
  if (typeof THREE.PointLight === 'function') {
    lampuApi = new THREE.PointLight(0xff6b1a, 0, Math.max(20, radius * 4.5));
    lampuApi.position.set(0, tinggiDasar * 0.85 + 1.4, 0);
    grup.add(lampuApi);
  }

  let akLidah = 0;
  let akAsap = 0;
  let akBara = 0;

  const aturPosisi = (x, y, z) => {
    grup.position.set(x, y, z);
  };

  const perbarui = (dt, waktu, intensitas = 1, opsiU = {}) => {
    const step = Math.min(Math.max(dt || 0, 0), 0.12);
    const inten = Math.max(0, Math.min(1.5, Number(intensitas) || 0));
    const sisaAsap = Math.max(0, Math.min(1, Number(opsiU.sisaAsap) || 0));
    const jarakKamera = Number(opsiU.jarakKamera) || 0;
    const faktorLod = jarakKamera > 150 ? 0.35 : (jarakKamera > 85 ? 0.68 : 1.0);

    // A. Inti panas api organik di pangkal kebakaran
    for (let i = 0; i < poolInti.length; i++) {
      const it = poolInti[i];
      if (inten <= 0.01) {
        it.mesh.visible = false;
        continue;
      }
      it.mesh.visible = true;
      const kedip = 0.82 + 0.26 * Math.sin(waktu * 14.5 + it.fase) + 0.12 * Math.cos(waktu * 23.1 + i);
      const sx = (1.35 + inten * 1.45) * it.src.skala * (0.92 + 0.14 * Math.sin(waktu * 10.2 + it.fase));
      const sy = sx * (1.35 + 0.35 * kedip);
      it.mesh.position.set(
        it.src.x + Math.sin(waktu * 7.5 + it.fase) * 0.16,
        it.src.y + sy * 0.34,
        it.src.z + Math.cos(waktu * 6.8 + it.fase) * 0.16
      );
      it.mesh.scale.set(sx, sy, 1);
      if (it.mesh.material) {
        it.mesh.material.opacity = Math.min(0.95, (0.55 + 0.38 * inten) * kedip);
      }
    }

    // B. Spawn & animasikan partikel lidah api organik menjilat ke atas!
    if (inten > 0.02) {
      akLidah += step * (34.0 * Math.max(0.35, inten) * faktorLod);
      while (akLidah >= 1) {
        akLidah -= 1;
        const p = poolLidahApi.find(item => !item.aktif);
        if (!p) break;
        const src = sumberApi[Math.floor(acak() * sumberApi.length)];
        p.aktif = true;
        p.umur = 0;
        p.maksUmur = 0.55 + acak() * 0.55;
        p.mesh.position.set(
          src.x + (acak() - 0.5) * 1.35,
          src.y + acak() * 0.5,
          src.z + (acak() - 0.5) * 1.35
        );
        p.vx = 0.35 + (acak() - 0.5) * 1.1;
        p.vy = 2.6 + acak() * 2.4 + inten * 1.6;
        p.vz = (acak() - 0.5) * 1.0;
        p.ukAwal = (0.95 + acak() * 0.65) * src.skala * (0.48 + 0.62 * inten);
        p.ukPuncak = p.ukAwal * (1.45 + acak() * 0.55);
        p.mesh.visible = true;
      }
    }

    for (let i = 0; i < poolLidahApi.length; i++) {
      const p = poolLidahApi[i];
      if (!p.aktif) continue;
      p.umur += step;
      if (p.umur >= p.maksUmur) {
        p.aktif = false;
        p.mesh.visible = false;
        continue;
      }
      const u = p.umur / p.maksUmur;
      // Gerak meliuk naik karena dorongan panas & angin
      p.mesh.position.x += (p.vx + Math.sin(waktu * 9.5 + p.fase + u * 5.0) * 0.95) * step;
      p.mesh.position.y += p.vy * (1 - u * 0.25) * step;
      p.mesh.position.z += (p.vz + Math.cos(waktu * 8.2 + p.fase + u * 4.5) * 0.85) * step;
      // Membesar lalu meruncing memanjang ke atas saat padam
      const kurva = u < 0.3 ? (0.65 + (u / 0.3) * 0.35) : (1 - (u - 0.3) / 0.7 * 0.62);
      const sx = (p.ukAwal + (p.ukPuncak - p.ukAwal) * Math.sin(u * Math.PI)) * kurva;
      const sy = sx * (1.45 + u * 0.85);
      p.mesh.scale.set(sx, sy, 1);
      if (p.mesh.material) {
        p.mesh.material.opacity = Math.max(0, (u < 0.15 ? u / 0.15 : Math.pow(1 - (u - 0.15) / 0.85, 1.35)) * 0.92);
        // Gradien warna realistis: kuning panas -> oranye terang -> merah tua di ujung!
        if (p.mesh.material.color && typeof p.mesh.material.color.setRGB === 'function') {
          const r = 1.0;
          const g = Math.max(0.10, 0.95 - u * 0.86);
          const b = Math.max(0.02, 0.58 - u * 0.95);
          p.mesh.material.color.setRGB(r, g, b);
        }
      }
    }

    // C. Lampu api dinamis berkedip
    if (lampuApi) {
      if (inten > 0.02 && faktorLod > 0.4) {
        lampuApi.visible = true;
        lampuApi.intensity = inten * (2.8 + 1.0 * Math.sin(waktu * 16.3) + 0.5 * Math.cos(waktu * 27.1));
      } else {
        lampuApi.visible = false;
        lampuApi.intensity = 0;
      }
    }

    // D. Spawn & animasikan GUMPALAN ASAP HITAM PEKAT membubung tinggi ke langit!
    const kuatAsap = Math.max(inten, sisaAsap * 0.65);
    if (kuatAsap > 0.02) {
      akAsap += step * (11.5 * kuatAsap * faktorLod);
      while (akAsap >= 1) {
        akAsap -= 1;
        const p = poolAsap.find(item => !item.aktif);
        if (!p) break;
        const src = sumberApi[Math.floor(acak() * sumberApi.length)];
        p.aktif = true;
        p.umur = 0;
        p.maksUmur = 4.2 + acak() * 2.8;
        p.mesh.position.set(
          src.x + (acak() - 0.5) * 1.8,
          src.y + 1.45 + acak() * 1.2,
          src.z + (acak() - 0.5) * 1.8
        );
        p.vx = 0.85 + (acak() - 0.35) * 1.15; // miring terbawa angin
        p.vy = 2.9 + acak() * 2.0 + inten * 1.4;
        p.vz = (acak() - 0.5) * 0.95;
        p.ukAwal = (1.35 + acak() * 0.85) * (0.58 + 0.52 * kuatAsap);
        p.ukAkhir = (5.4 + acak() * 3.1) * (0.62 + 0.58 * kuatAsap);
        p.mesh.visible = true;
      }
    }

    for (let i = 0; i < poolAsap.length; i++) {
      const p = poolAsap[i];
      if (!p.aktif) continue;
      p.umur += step;
      if (p.umur >= p.maksUmur) {
        p.aktif = false;
        p.mesh.visible = false;
        continue;
      }
      const u = p.umur / p.maksUmur;
      p.mesh.position.x += (p.vx + Math.sin(waktu * 1.6 + p.fase + u * 3.0) * 0.65) * step;
      p.mesh.position.y += p.vy * (1 - u * 0.18) * step;
      p.mesh.position.z += (p.vz + Math.cos(waktu * 1.4 + p.fase) * 0.55) * step;
      const sc = p.ukAwal + (p.ukAkhir - p.ukAwal) * Math.pow(u, 0.68);
      p.mesh.scale.set(sc * 1.08, sc * 0.96, 1);
      if (p.mesh.material) {
        // Asap hitam pekat dan tebal: cepat naik ke opacity 0.86 lalu memudar alami di ketinggian puncak
        const kurvaOp = u < 0.14 ? (u / 0.14) : (u < 0.65 ? 1.0 : Math.pow(1 - (u - 0.65) / 0.35, 1.35));
        p.mesh.material.opacity = Math.max(0, kurvaOp * (0.88 * Math.max(0.45, kuatAsap)));
        // Pantulan jingga api redup di pangkal asap (u < 0.16) lalu menjadi HITAM PEKAT jelaga!
        if (p.mesh.material.color && typeof p.mesh.material.color.setRGB === 'function') {
          const r0 = ((p.warnaDasar >> 16) & 255) / 255;
          const g0 = ((p.warnaDasar >> 8) & 255) / 255;
          const b0 = (p.warnaDasar & 255) / 255;
          const pantulApi = (inten > 0.1 && u < 0.16) ? (1 - u / 0.16) * 0.24 * inten : 0;
          p.mesh.material.color.setRGB(
            Math.min(1, r0 + pantulApi),
            Math.min(1, g0 + pantulApi * 0.36),
            Math.min(1, b0 + pantulApi * 0.08)
          );
        }
      }
    }

    // E. Spawn & animasikan percikan bara api
    if (inten > 0.08) {
      akBara += step * (14.0 * inten * faktorLod);
      while (akBara >= 1) {
        akBara -= 1;
        const b = poolBara.find(item => !item.aktif);
        if (!b) break;
        const src = sumberApi[Math.floor(acak() * sumberApi.length)];
        b.aktif = true;
        b.umur = 0;
        b.maksUmur = 1.1 + acak() * 1.3;
        b.mesh.position.set(src.x + (acak() - 0.5) * 1.4, src.y + 0.8 + acak() * 1.2, src.z + (acak() - 0.5) * 1.4);
        b.vx = 0.5 + (acak() - 0.4) * 2.6;
        b.vy = 4.0 + acak() * 3.8;
        b.vz = (acak() - 0.5) * 2.4;
        b.uk = 0.18 + acak() * 0.22;
        b.mesh.visible = true;
      }
    }

    for (let i = 0; i < poolBara.length; i++) {
      const b = poolBara[i];
      if (!b.aktif) continue;
      b.umur += step;
      if (b.umur >= b.maksUmur) {
        b.aktif = false;
        b.mesh.visible = false;
        continue;
      }
      const u = b.umur / b.maksUmur;
      b.mesh.position.x += (b.vx + Math.sin(waktu * 7.2 + b.fase) * 1.55) * step;
      b.mesh.position.y += b.vy * step;
      b.mesh.position.z += (b.vz + Math.cos(waktu * 6.4 + b.fase) * 1.35) * step;
      const sc = b.uk * (1 - u * 0.65);
      b.mesh.scale.set(sc, sc, 1);
      if (b.mesh.material) b.mesh.material.opacity = Math.max(0, (1 - u) * 0.96);
    }

    grup.visible = inten > 0.01 || sisaAsap > 0.01 || poolLidahApi.some(p => p.aktif) || poolAsap.some(p => p.aktif) || poolBara.some(b => b.aktif);
  };

  const hapus = () => {
    if (grup.parent && typeof grup.parent.remove === 'function') grup.parent.remove(grup);
    for (let i = 0; i < materialDibuat.length; i++) {
      if (materialDibuat[i] && typeof materialDibuat[i].dispose === 'function') materialDibuat[i].dispose();
    }
  };

  return {
    grup,
    aturPosisi,
    perbarui,
    hapus,
    poolInti,
    poolLidahApi,
    poolAsap,
    poolBara,
    infoPartikel: { jumlahInti: poolInti.length, jumlahLidah: poolLidahApi.length, jumlahAsapHitam: poolAsap.length, jumlahBara: poolBara.length }
  };
}
