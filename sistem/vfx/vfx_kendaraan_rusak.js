// ============================================================================
// VFX KENDARAAN RUSAK, GELEMBUNG BAN & SELANG DINAMIS
// (sistem/vfx/vfx_kendaraan_rusak.js)
// - Kepulan asap kap mesin putih/abu gelap untuk mobil & motor rusak
// - Gelembung air 3D di bak tambal ban sesuai jumlah lubang bocor (1..4 titik!)
// - Selang fleksibel 3D universal (SPBU dispenser->nozzle, kompresor->ban)
// ============================================================================

function buatVfxAsapMesin(THREE, induk, opsi = {}) {
  const grup = new THREE.Group();
  grup.userData = { adalahVfx: true, abaikanHangus: true };
  if (induk && typeof induk.add === 'function') induk.add(grup);

  const jumlah = opsi.jumlah || 10;
  const geo = new THREE.SphereGeometry(0.28, 6, 5);
  const pool = [];
  for (let i = 0; i < jumlah; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? 0xe2e8f0 : 0x64748b,
      transparent: true,
      opacity: 0.55,
      depthWrite: false
    });
    const m = new THREE.Mesh(geo, mat);
    m.visible = false;
    grup.add(m);
    pool.push({ mesh: m, aktif: false, umur: 0, maksUmur: 1.3, vx: 0, vy: 0, vz: 0 });
  }

  let ak = 0;
  let benih = 91827;
  const acak = () => (benih = (benih * 16807) % 2147483647) / 2147483647;

  const perbarui = (dt, waktu, x, y, z, intensitas = 0, gelap = false) => {
    const step = Math.min(Math.max(dt || 0, 0), 0.12);
    const inten = Math.max(0, Math.min(1, intensitas));
    if (inten > 0.05) {
      ak += step * (5.5 * inten);
      while (ak >= 1) {
        ak -= 1;
        const p = pool.find(item => !item.aktif);
        if (!p) break;
        p.aktif = true;
        p.umur = 0;
        p.maksUmur = 0.9 + acak() * 0.8;
        p.mesh.position.set(x + (acak() - 0.5) * 0.45, y + acak() * 0.15, z + (acak() - 0.5) * 0.45);
        p.vx = (acak() - 0.5) * 0.35;
        p.vy = 0.95 + acak() * 0.65;
        p.vz = (acak() - 0.5) * 0.35;
        if (p.mesh.material && p.mesh.material.color && typeof p.mesh.material.color.setHex === 'function') {
          p.mesh.material.color.setHex(gelap ? 0x334155 : 0xe2e8f0);
        }
        p.mesh.visible = true;
      }
    }

    for (let i = 0; i < pool.length; i++) {
      const p = pool[i];
      if (!p.aktif) continue;
      p.umur += step;
      if (p.umur >= p.maksUmur) { p.aktif = false; p.mesh.visible = false; continue; }
      const u = p.umur / p.maksUmur;
      p.mesh.position.x += (p.vx + Math.sin(waktu * 3 + i) * 0.12) * step;
      p.mesh.position.y += p.vy * step;
      p.mesh.position.z += p.vz * step;
      const sc = 0.48 + u * 1.45;
      p.mesh.scale.set(sc, sc, sc);
      if (p.mesh.material) p.mesh.material.opacity = Math.max(0, (1 - u) * 0.58 * Math.max(0.3, inten));
    }
    grup.visible = inten > 0.05 || pool.some(p => p.aktif);
  };

  const sembunyikan = () => {
    for (const p of pool) { p.aktif = false; p.mesh.visible = false; }
    grup.visible = false;
  };

  const hapus = () => {
    if (grup.parent && typeof grup.parent.remove === 'function') grup.parent.remove(grup);
    if (typeof geo.dispose === 'function') geo.dispose();
  };

  return { grup, perbarui, sembunyikan, hapus };
}

// Gelembung udara 3D di bak air Tambal Ban — memancar dari N lubang bocor!
function buatVfxGelembungBan(THREE, induk) {
  const grup = new THREE.Group();
  grup.userData = { adalahVfx: true, abaikanHangus: true };
  if (induk && typeof induk.add === 'function') induk.add(grup);

  const geo = new THREE.SphereGeometry(0.055, 6, 5);
  const mat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.85, depthWrite: false });
  const butir = [];
  for (let i = 0; i < 16; i++) {
    const m = new THREE.Mesh(geo, mat);
    m.visible = false;
    grup.add(m);
    butir.push({ mesh: m, lubang: i % 4, fase: (i * 0.27) % 1 });
  }

  const offsetLubang = [
    [-0.18, -0.08],
    [0.18, 0.06],
    [-0.04, 0.19],
    [0.09, -0.17]
  ];

  const perbarui = (waktu, x, y, z, jumlahLubang = 1, aktif = false) => {
    grup.visible = Boolean(aktif && jumlahLubang > 0);
    if (!grup.visible) return;
    const jml = Math.max(1, Math.min(4, Math.round(jumlahLubang)));
    for (let i = 0; i < butir.length; i++) {
      const b = butir[i];
      if (b.lubang >= jml) {
        b.mesh.visible = false;
        continue;
      }
      const [ox, oz] = offsetLubang[b.lubang];
      const u = (waktu * 2.1 + b.fase) % 1;
      b.mesh.position.set(
        x + ox + Math.sin(waktu * 9 + i) * 0.025,
        y + u * 0.42,
        z + oz + Math.cos(waktu * 8 + i) * 0.025
      );
      const sc = 0.55 + Math.sin(u * Math.PI) * 0.95;
      b.mesh.scale.set(sc, sc, sc);
      b.mesh.visible = true;
    }
  };

  const sembunyikan = () => {
    grup.visible = false;
    for (const b of butir) b.mesh.visible = false;
  };

  const hapus = () => {
    if (grup.parent && typeof grup.parent.remove === 'function') grup.parent.remove(grup);
    if (typeof geo.dispose === 'function') geo.dispose();
    if (typeof mat.dispose === 'function') mat.dispose();
  };

  return { grup, perbarui, sembunyikan, hapus };
}

// Selang fleksibel 3D bersegmen (dispenser SPBU -> nozzle, kompresor -> ban)
function buatSelangDinamis(THREE, induk, warna = 0x111827, radius = 0.032, jumlahSeg = 7) {
  const grup = new THREE.Group();
  grup.userData = { adalahVfx: true, abaikanHangus: true };
  if (induk && typeof induk.add === 'function') induk.add(grup);

  const geo = new THREE.CylinderGeometry(radius, radius, 1.0, 6);
  const mat = new THREE.MeshLambertMaterial({ color: warna });
  const segmen = [];
  for (let i = 0; i < jumlahSeg; i++) {
    const m = new THREE.Mesh(geo, mat);
    grup.add(m);
    segmen.push(m);
  }
  grup.visible = false;

  const sumbuAtas = new THREE.Vector3(0, 1, 0);
  const vDir = new THREE.Vector3();

  const aturUjung = (ax, ay, az, bx, by, bz, sag = 0.42, tampil = true) => {
    grup.visible = Boolean(tampil);
    if (!tampil) return;
    const titik = (t) => ({
      x: ax + (bx - ax) * t,
      y: ay + (by - ay) * t - 4 * sag * t * (1 - t),
      z: az + (bz - az) * t
    });
    for (let i = 0; i < jumlahSeg; i++) {
      const p1 = titik(i / jumlahSeg);
      const p2 = titik((i + 1) / jumlahSeg);
      const dx = p2.x - p1.x, dy = p2.y - p1.y, dz = p2.z - p1.z;
      const pjg = Math.hypot(dx, dy, dz);
      const m = segmen[i];
      if (pjg < 0.001) { m.visible = false; continue; }
      m.position.set((p1.x + p2.x) * 0.5, (p1.y + p2.y) * 0.5, (p1.z + p2.z) * 0.5);
      m.scale.set(1, pjg * 1.06, 1);
      if (m.quaternion && typeof m.quaternion.setFromUnitVectors === 'function') {
        vDir.set(dx / pjg, dy / pjg, dz / pjg);
        m.quaternion.setFromUnitVectors(sumbuAtas, vDir);
      }
      m.visible = true;
    }
  };

  const hapus = () => {
    if (grup.parent && typeof grup.parent.remove === 'function') grup.parent.remove(grup);
    if (typeof geo.dispose === 'function') geo.dispose();
    if (typeof mat.dispose === 'function') mat.dispose();
  };

  return { grup, aturUjung, hapus };
}

