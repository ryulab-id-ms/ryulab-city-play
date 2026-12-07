// ============================================================================
// SISTEM PARTIKEL API & ASAP 3D (sistem/particle.js)
// Mengelola partikel percikan bara api (fire sparks), kepulan asap api unggun,
// serta uap air saat api disiram air atau padam akibat hujan.
// ============================================================================

const _cacheTeksturPartikelApi = new WeakMap();

function _ambilTeksturPartikelApi(THREE) {
  if (_cacheTeksturPartikelApi.has(THREE)) return _cacheTeksturPartikelApi.get(THREE);
  let tex = null;
  if (typeof document !== 'undefined' && typeof THREE.CanvasTexture === 'function') {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const g = c.getContext('2d');
    if (g && typeof g.createImageData === 'function') {
      const img = g.createImageData(64, 64);
      const d = img.data;
      const mid = 31.5;
      for (let y = 0; y < 64; y++) {
        for (let x = 0; x < 64; x++) {
          const r = Math.hypot(x - mid, y - mid) / mid;
          const a = r >= 1 ? 0 : Math.pow(1 - r * r, 2.0);
          const idx = (y * 64 + x) * 4;
          d[idx] = 255; d[idx + 1] = 255; d[idx + 2] = 255;
          d[idx + 3] = Math.round(a * 255);
        }
      }
      g.putImageData(img, 0, 0);
      tex = new THREE.CanvasTexture(c);
      tex.needsUpdate = true;
    }
  }
  _cacheTeksturPartikelApi.set(THREE, tex);
  return tex;
}

function buatSistemPartikelApi(THREE, induk, opsi = {}) {
  const grup = new THREE.Group();
  if (induk && typeof induk.add === 'function') induk.add(grup);

  const tex = _ambilTeksturPartikelApi(THREE);
  const tinggiApi = opsi.tinggiApi || 1.35;
  const radiusApi = opsi.radiusApi || 0.45;
  const jumlahSparks = opsi.jumlahSparks || 28;
  const jumlahAsap = opsi.jumlahAsap || 18;
  const jumlahUap = opsi.jumlahUap || 16;

  let benih = 31337;
  const acak = () => (benih = (benih * 16807) % 2147483647) / 2147483647;

  const buatSpriteAtauBola = (warna, additive = false, ukuranDasar = 0.1) => {
    let mesh = null;
    if (typeof THREE.Sprite === 'function' && typeof THREE.SpriteMaterial === 'function') {
      const mat = new THREE.SpriteMaterial({
        map: tex || undefined,
        color: warna,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        blending: additive && THREE.AdditiveBlending ? THREE.AdditiveBlending : undefined
      });
      mesh = new THREE.Sprite(mat);
    } else {
      const mat = new THREE.MeshBasicMaterial({ color: warna, transparent: true, opacity: 0.85, depthWrite: false });
      mesh = new THREE.Mesh(new THREE.SphereGeometry(0.5, 6, 5), mat);
    }
    mesh.visible = false;
    if (mesh.scale && typeof mesh.scale.set === 'function') mesh.scale.set(ukuranDasar, ukuranDasar, ukuranDasar);
    grup.add(mesh);
    return mesh;
  };

  // 1. Pool Firespark / Bara Api Betertaburan Ke Atas
  const poolPercikan = [];
  const paletSpark = [0xfffbeb, 0xfef08a, 0xfbbf24, 0xf97316, 0xef4444];
  for (let i = 0; i < jumlahSparks; i++) {
    const m = buatSpriteAtauBola(paletSpark[i % paletSpark.length], true, 0.08);
    poolPercikan.push({
      mesh: m,
      aktif: false,
      umur: 0,
      maksUmur: 1.0,
      vx: 0, vy: 0, vz: 0,
      faseSpiral: acak() * Math.PI * 2,
      ukuran: 0.06
    });
  }

  // 2. Pool Kepulan Asap Abu-abu Hangat Di Atas Api
  const poolAsap = [];
  for (let i = 0; i < jumlahAsap; i++) {
    const m = buatSpriteAtauBola(i % 2 === 0 ? 0x64748b : 0x94a3b8, false, 0.35);
    poolAsap.push({
      mesh: m,
      aktif: false,
      umur: 0,
      maksUmur: 2.2,
      vx: 0, vy: 0, vz: 0,
      ukuranAwal: 0.24,
      ukuranAkhir: 0.95
    });
  }

  // 3. Pool Uap Basah Tebal Ketika Api Disiram Air / Padam Saat Hujan
  const poolUapPadam = [];
  for (let i = 0; i < jumlahUap; i++) {
    const m = buatSpriteAtauBola(0xe2e8f0, false, 0.42);
    poolUapPadam.push({
      mesh: m,
      aktif: false,
      umur: 0,
      maksUmur: 1.6,
      vx: 0, vy: 0, vz: 0,
      ukuranAwal: 0.30,
      ukuranAkhir: 1.35
    });
  }

  const spawnSpark = (intensitas) => {
    const p = poolPercikan.find(it => !it.aktif);
    if (!p) return;
    const ang = acak() * Math.PI * 2;
    const rad = acak() * radiusApi * 0.72;
    p.aktif = true;
    p.umur = 0;
    p.maksUmur = 0.65 + acak() * 0.95;
    p.vx = (acak() - 0.5) * 0.55;
    p.vy = 1.25 + acak() * (1.15 * Math.max(0.4, intensitas));
    p.vz = (acak() - 0.5) * 0.55;
    p.faseSpiral = acak() * Math.PI * 2;
    p.ukuran = 0.055 + acak() * 0.065;
    p.mesh.visible = true;
    if (p.mesh.position && typeof p.mesh.position.set === 'function') {
      p.mesh.position.set(Math.cos(ang) * rad, 0.16 + acak() * 0.35, Math.sin(ang) * rad);
    }
  };

  const spawnAsap = () => {
    const p = poolAsap.find(it => !it.aktif);
    if (!p) return;
    const ang = acak() * Math.PI * 2;
    const rad = acak() * radiusApi * 0.45;
    p.aktif = true;
    p.umur = 0;
    p.maksUmur = 1.8 + acak() * 1.1;
    p.vx = 0.14 + (acak() - 0.5) * 0.22;
    p.vy = 0.85 + acak() * 0.55;
    p.vz = (acak() - 0.5) * 0.22;
    p.ukuranAwal = 0.22 + acak() * 0.14;
    p.ukuranAkhir = 0.85 + acak() * 0.55;
    p.mesh.visible = true;
    if (p.mesh.position && typeof p.mesh.position.set === 'function') {
      p.mesh.position.set(Math.cos(ang) * rad, tinggiApi * 0.72, Math.sin(ang) * rad);
    }
  };

  const spawnUapPadam = (jumlah = 1) => {
    for (let k = 0; k < jumlah; k++) {
      const p = poolUapPadam.find(it => !it.aktif);
      if (!p) break;
      const ang = acak() * Math.PI * 2;
      const rad = acak() * radiusApi * 0.85;
      p.aktif = true;
      p.umur = 0;
      p.maksUmur = 1.2 + acak() * 0.8;
      p.vx = Math.cos(ang) * (0.28 + acak() * 0.32);
      p.vy = 1.05 + acak() * 0.65;
      p.vz = Math.sin(ang) * (0.28 + acak() * 0.32);
      p.ukuranAwal = 0.28 + acak() * 0.18;
      p.ukuranAkhir = 1.25 + acak() * 0.55;
      p.mesh.visible = true;
      if (p.mesh.position && typeof p.mesh.position.set === 'function') {
        p.mesh.position.set(Math.cos(ang) * rad, 0.22 + acak() * 0.25, Math.sin(ang) * rad);
      }
    }
  };

  let timerSpark = 0;
  let timerAsap = 0;
  let timerUap = 0;
  let timerTotal = 0;

  function perbarui(dt = 0.016, opsiUpdate = {}) {
    const langkah = Math.max(0.001, Math.min(0.1, dt || 0.016));
    timerTotal += langkah;
    const intensitas = Math.max(0, Math.min(1, opsiUpdate.intensitasApi !== undefined ? opsiUpdate.intensitasApi : 1));
    const hujan = !!opsiUpdate.hujan;
    const uapBasah = !!opsiUpdate.sedangPadamBasah || (hujan && intensitas > 0.02);

    if (intensitas > 0.08 && !hujan) {
      timerSpark += langkah;
      const intervalSpark = 0.035 + (1 - intensitas) * 0.09;
      while (timerSpark >= intervalSpark) {
        timerSpark -= intervalSpark;
        spawnSpark(intensitas);
      }
      timerAsap += langkah;
      if (timerAsap >= 0.16) {
        timerAsap = 0;
        spawnAsap();
      }
    }

    if (uapBasah) {
      timerUap += langkah;
      if (timerUap >= 0.09) {
        timerUap = 0;
        spawnUapPadam(2);
      }
    }

    // Update percikan api (firespark)
    for (let i = 0; i < poolPercikan.length; i++) {
      const p = poolPercikan[i];
      if (!p.aktif) continue;
      p.umur += langkah;
      if (p.umur >= p.maksUmur) {
        p.aktif = false;
        p.mesh.visible = false;
        continue;
      }
      const f = p.umur / p.maksUmur;
      const goyangX = Math.sin(timerTotal * 8.0 + p.faseSpiral) * 0.45 * langkah;
      const goyangZ = Math.cos(timerTotal * 7.2 + p.faseSpiral) * 0.45 * langkah;
      if (p.mesh.position && typeof p.mesh.position.set === 'function') {
        p.mesh.position.set(
          p.mesh.position.x + p.vx * langkah + goyangX,
          p.mesh.position.y + p.vy * (1 - f * 0.35) * langkah,
          p.mesh.position.z + p.vz * langkah + goyangZ
        );
      }
      const sk = p.ukuran * (1 - f * 0.65);
      if (p.mesh.scale && typeof p.mesh.scale.set === 'function') p.mesh.scale.set(sk, sk, sk);
      if (p.mesh.material && 'opacity' in p.mesh.material) {
        p.mesh.material.opacity = (1 - f) * (0.7 + 0.3 * Math.sin(timerTotal * 22 + i));
      }
    }

    // Update asap api unggun
    for (let i = 0; i < poolAsap.length; i++) {
      const p = poolAsap[i];
      if (!p.aktif) continue;
      p.umur += langkah;
      if (p.umur >= p.maksUmur) {
        p.aktif = false;
        p.mesh.visible = false;
        continue;
      }
      const f = p.umur / p.maksUmur;
      if (p.mesh.position && typeof p.mesh.position.set === 'function') {
        p.mesh.position.set(
          p.mesh.position.x + p.vx * langkah,
          p.mesh.position.y + p.vy * langkah,
          p.mesh.position.z + p.vz * langkah
        );
      }
      const sk = p.ukuranAwal + (p.ukuranAkhir - p.ukuranAwal) * f;
      if (p.mesh.scale && typeof p.mesh.scale.set === 'function') p.mesh.scale.set(sk, sk, sk);
      if (p.mesh.material && 'opacity' in p.mesh.material) {
        const muncul = Math.min(1, f / 0.22);
        p.mesh.material.opacity = 0.32 * muncul * (1 - f);
      }
    }

    // Update uap basah ketika terkena hujan / siram air
    for (let i = 0; i < poolUapPadam.length; i++) {
      const p = poolUapPadam[i];
      if (!p.aktif) continue;
      p.umur += langkah;
      if (p.umur >= p.maksUmur) {
        p.aktif = false;
        p.mesh.visible = false;
        continue;
      }
      const f = p.umur / p.maksUmur;
      if (p.mesh.position && typeof p.mesh.position.set === 'function') {
        p.mesh.position.set(
          p.mesh.position.x + p.vx * langkah,
          p.mesh.position.y + p.vy * (1 - f * 0.25) * langkah,
          p.mesh.position.z + p.vz * langkah
        );
      }
      const sk = p.ukuranAwal + (p.ukuranAkhir - p.ukuranAwal) * f;
      if (p.mesh.scale && typeof p.mesh.scale.set === 'function') p.mesh.scale.set(sk, sk, sk);
      if (p.mesh.material && 'opacity' in p.mesh.material) {
        p.mesh.material.opacity = 0.48 * Math.sin(Math.min(1, f / 0.2) * Math.PI * 0.5) * (1 - f);
      }
    }
  }

  return {
    grup,
    poolPercikan,
    poolAsap,
    poolUapPadam,
    spawnUapPadam,
    perbarui
  };
}

