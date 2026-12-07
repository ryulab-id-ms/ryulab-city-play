// ============================================================================
// VFX SEMPROTAN AIR & SEDOT AIR DAMKAR (sistem/vfx/vfx_semprot_air.js)
// - Aliran semprotan air parabolik bertekanan tinggi (2 selang pemadam + 1 meriam truk)
// - Cipratan butir air & kepulan uap putih tebal saat air menghantam titik api
// - Efek hisap air dari sungai / danau (cincin riak + butiran air tersedot naik ke truk)
// ============================================================================

function buatSemprotanAir(THREE, induk, opsi = {}) {
  const grup = new THREE.Group();
  grup.userData = { adalahVfx: true, abaikanHangus: true };
  if (induk && typeof induk.add === 'function') induk.add(grup);

  const jumlahSegmen = opsi.jumlahSegmen || 14;
  const lebar = opsi.lebar || 0.13;
  const jumlahUap = opsi.jumlahUap || 10;
  const jumlahCipratan = opsi.jumlahCipratan || 10;

  const geoSeg = new THREE.CylinderGeometry(lebar * 0.72, lebar * 1.05, 1.0, 6);
  const matAir = new THREE.MeshBasicMaterial({
    color: opsi.warna || 0xbae6fd,
    transparent: true,
    opacity: 0.78,
    depthWrite: false
  });
  const matInti = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.88,
    depthWrite: false
  });

  const segmen = [];
  for (let i = 0; i < jumlahSegmen; i++) {
    const m = new THREE.Mesh(geoSeg, i % 2 === 0 ? matAir : matInti);
    m.visible = false;
    grup.add(m);
    segmen.push(m);
  }

  // Kerucut semburan di ujung nozel / titik hentaman
  const geoBola = new THREE.SphereGeometry(0.45, 6, 5);
  const poolUap = [];
  for (let i = 0; i < jumlahUap; i++) {
    const matU = new THREE.MeshBasicMaterial({ color: 0xf1f5f9, transparent: true, opacity: 0.55, depthWrite: false });
    const m = new THREE.Mesh(geoBola, matU);
    m.visible = false;
    grup.add(m);
    poolUap.push({ mesh: m, aktif: false, umur: 0, maksUmur: 1.2, vx: 0, vy: 0, vz: 0, uk: 0.6 });
  }

  const poolCipratan = [];
  for (let i = 0; i < jumlahCipratan; i++) {
    const matC = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.75, depthWrite: false });
    const m = new THREE.Mesh(geoBola, matC);
    m.visible = false;
    grup.add(m);
    poolCipratan.push({ mesh: m, aktif: false, umur: 0, maksUmur: 0.6, vx: 0, vy: 0, vz: 0 });
  }

  const sumbuAtas = new THREE.Vector3(0, 1, 0);
  const vA = new THREE.Vector3();
  const vB = new THREE.Vector3();
  const vDir = new THREE.Vector3();
  let akUap = 0;
  let akCip = 0;
  let benih = 44211;
  const acak = () => (benih = (benih * 16807) % 2147483647) / 2147483647;

  const titikBusur = (out, ax, ay, az, bx, by, bz, t, tinggiLengkung, waktu) => {
    const getar = Math.sin(waktu * 24 - t * 14) * 0.08 * t;
    out.set(
      ax + (bx - ax) * t + getar,
      ay + (by - ay) * t + 4 * tinggiLengkung * t * (1 - t),
      az + (bz - az) * t + Math.cos(waktu * 21 - t * 12) * 0.08 * t
    );
  };

  const orientasikanSegmen = (mesh, p1, p2, skalaLebar) => {
    vDir.set(p2.x - p1.x, p2.y - p1.y, p2.z - p1.z);
    const pjg = Math.hypot(vDir.x, vDir.y, vDir.z);
    if (pjg < 0.001) {
      mesh.visible = false;
      return;
    }
    mesh.position.set((p1.x + p2.x) * 0.5, (p1.y + p2.y) * 0.5, (p1.z + p2.z) * 0.5);
    mesh.scale.set(skalaLebar, pjg * 1.08, skalaLebar);
    if (mesh.quaternion && typeof mesh.quaternion.setFromUnitVectors === 'function') {
      vDir.set(vDir.x / pjg, vDir.y / pjg, vDir.z / pjg);
      mesh.quaternion.setFromUnitVectors(sumbuAtas, vDir);
    } else {
      mesh.rotation.y = Math.atan2(vDir.x, vDir.z);
    }
    mesh.visible = true;
  };

  const perbarui = (dt, waktu, asal, target, aktif = true, kenaApi = true) => {
    const step = Math.min(Math.max(dt || 0, 0), 0.12);
    if (aktif && asal && target) {
      const dx = target.x - asal.x;
      const dz = target.z - asal.z;
      const jarakH = Math.hypot(dx, dz);
      const lengkung = Math.min(4.2, Math.max(0.8, jarakH * 0.22));
      const faseAlir = (waktu * 5.2) % 1;

      for (let i = 0; i < jumlahSegmen; i++) {
        const t0 = i / jumlahSegmen;
        const t1 = (i + 1) / jumlahSegmen;
        titikBusur(vA, asal.x, asal.y, asal.z, target.x, target.y, target.z, t0, lengkung, waktu);
        titikBusur(vB, asal.x, asal.y, asal.z, target.x, target.y, target.z, t1, lengkung, waktu);
        const pulsa = 0.82 + 0.30 * Math.sin((t0 - faseAlir) * Math.PI * 6);
        const mekar = 0.65 + t1 * 1.35; // makin melebar di ujung semburan
        orientasikanSegmen(segmen[i], vA, vB, mekar * pulsa);
      }

      // Cipratan air di titik hentaman
      akCip += step * 18;
      while (akCip >= 1) {
        akCip -= 1;
        const c = poolCipratan.find(item => !item.aktif);
        if (!c) break;
        const a = acak() * Math.PI * 2;
        c.aktif = true;
        c.umur = 0;
        c.maksUmur = 0.35 + acak() * 0.35;
        c.mesh.position.set(target.x + (acak() - 0.5) * 0.5, target.y + (acak() - 0.5) * 0.4, target.z + (acak() - 0.5) * 0.5);
        c.vx = Math.cos(a) * (1.8 + acak() * 2.2);
        c.vy = 1.4 + acak() * 2.4;
        c.vz = Math.sin(a) * (1.8 + acak() * 2.2);
        c.mesh.scale.set(0.32, 0.32, 0.32);
        c.mesh.visible = true;
      }

      // Kepulan uap putih saat air menyentuh api panas
      if (kenaApi) {
        akUap += step * 9.5;
        while (akUap >= 1) {
          akUap -= 1;
          const u = poolUap.find(item => !item.aktif);
          if (!u) break;
          u.aktif = true;
          u.umur = 0;
          u.maksUmur = 1.0 + acak() * 0.9;
          u.mesh.position.set(target.x + (acak() - 0.5) * 1.4, target.y + acak() * 0.7, target.z + (acak() - 0.5) * 1.4);
          u.vx = (acak() - 0.5) * 1.1;
          u.vy = 2.4 + acak() * 1.6;
          u.vz = (acak() - 0.5) * 1.1;
          u.uk = 0.8 + acak() * 0.8;
          u.mesh.visible = true;
        }
      }
    } else {
      for (let i = 0; i < jumlahSegmen; i++) segmen[i].visible = false;
    }

    for (const c of poolCipratan) {
      if (!c.aktif) continue;
      c.umur += step;
      if (c.umur >= c.maksUmur) { c.aktif = false; c.mesh.visible = false; continue; }
      c.vy -= 9.5 * step;
      c.mesh.position.x += c.vx * step;
      c.mesh.position.y += c.vy * step;
      c.mesh.position.z += c.vz * step;
      const r = 1 - c.umur / c.maksUmur;
      c.mesh.scale.set(0.35 * r, 0.35 * r, 0.35 * r);
    }

    for (const u of poolUap) {
      if (!u.aktif) continue;
      u.umur += step;
      if (u.umur >= u.maksUmur) { u.aktif = false; u.mesh.visible = false; continue; }
      const t = u.umur / u.maksUmur;
      u.mesh.position.x += u.vx * step;
      u.mesh.position.y += u.vy * step;
      u.mesh.position.z += u.vz * step;
      const sc = u.uk * (0.65 + t * 2.1);
      u.mesh.scale.set(sc, sc, sc);
      if (u.mesh.material) u.mesh.material.opacity = Math.max(0, (1 - t) * 0.56);
    }

    grup.visible = aktif || poolCipratan.some(c => c.aktif) || poolUap.some(u => u.aktif);
  };

  const sembunyikan = () => {
    for (const s of segmen) s.visible = false;
    for (const c of poolCipratan) { c.aktif = false; c.mesh.visible = false; }
    for (const u of poolUap) { u.aktif = false; u.mesh.visible = false; }
    grup.visible = false;
  };

  const hapus = () => {
    if (grup.parent && typeof grup.parent.remove === 'function') grup.parent.remove(grup);
    if (typeof geoSeg.dispose === 'function') geoSeg.dispose();
    if (typeof geoBola.dispose === 'function') geoBola.dispose();
    if (typeof matAir.dispose === 'function') matAir.dispose();
    if (typeof matInti.dispose === 'function') matInti.dispose();
  };

  return { grup, perbarui, sembunyikan, hapus };
}

// Efek sedot air dari sungai / danau ke tangki truk pemadam
function buatEfekSedotAir(THREE, induk) {
  const grup = new THREE.Group();
  grup.userData = { adalahVfx: true, abaikanHangus: true };
  if (induk && typeof induk.add === 'function') induk.add(grup);

  // Selang hisap besar bersegmen dari permukaan air -> pompa truk
  const jumlahSeg = 10;
  const geoSeg = new THREE.CylinderGeometry(0.11, 0.11, 1.0, 7);
  const matSelang = new THREE.MeshLambertMaterial({ color: 0x334155 });
  const matRing = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72, depthWrite: false });
  const segmen = [];
  for (let i = 0; i < jumlahSeg; i++) {
    const m = new THREE.Mesh(geoSeg, matSelang);
    m.visible = false;
    grup.add(m);
    segmen.push(m);
  }

  // Saringan intake di permukaan air + 3 cincin riak sedotan
  const geoSaring = new THREE.CylinderGeometry(0.24, 0.28, 0.34, 8);
  const saringan = new THREE.Mesh(geoSaring, new THREE.MeshLambertMaterial({ color: 0xeab308 }));
  grup.add(saringan);

  const geoRiak = new THREE.TorusGeometry(0.85, 0.06, 6, 16);
  const riak = [];
  for (let i = 0; i < 3; i++) {
    const r = new THREE.Mesh(geoRiak, matRing);
    r.rotation.x = Math.PI / 2;
    grup.add(r);
    riak.push(r);
  }

  // Butiran air bergerak cepat dari sungai menuju truk
  const geoButir = new THREE.SphereGeometry(0.15, 6, 5);
  const butir = [];
  for (let i = 0; i < 12; i++) {
    const b = new THREE.Mesh(geoButir, matRing);
    grup.add(b);
    butir.push(b);
  }

  const sumbuAtas = new THREE.Vector3(0, 1, 0);
  const vDir = new THREE.Vector3();

  const perbarui = (waktu, sumber, pompa, aktif) => {
    grup.visible = Boolean(aktif && sumber && pompa);
    if (!grup.visible) return;

    saringan.position.set(sumber.x, sumber.y + 0.08 + Math.sin(waktu * 6) * 0.04, sumber.z);
    for (let i = 0; i < riak.length; i++) {
      const fase = (1 - ((waktu * 1.4 + i / riak.length) % 1)); // mengecil tersedot ke tengah!
      riak[i].position.set(sumber.x, sumber.y + 0.05, sumber.z);
      const sc = 0.28 + fase * 1.45;
      riak[i].scale.set(sc, sc, 1);
    }

    const posKurva = (t) => ({
      x: sumber.x + (pompa.x - sumber.x) * t,
      y: sumber.y + (pompa.y - sumber.y) * Math.pow(t, 0.72) + Math.sin(t * Math.PI) * 0.55,
      z: sumber.z + (pompa.z - sumber.z) * t
    });

    for (let i = 0; i < jumlahSeg; i++) {
      const p1 = posKurva(i / jumlahSeg);
      const p2 = posKurva((i + 1) / jumlahSeg);
      const dx = p2.x - p1.x, dy = p2.y - p1.y, dz = p2.z - p1.z;
      const pjg = Math.hypot(dx, dy, dz);
      const m = segmen[i];
      if (pjg < 0.001) { m.visible = false; continue; }
      m.position.set((p1.x + p2.x) * 0.5, (p1.y + p2.y) * 0.5, (p1.z + p2.z) * 0.5);
      const getarPompa = 1 + 0.10 * Math.sin(waktu * 20 - i * 1.1);
      m.scale.set(getarPompa, pjg * 1.06, getarPompa);
      if (m.quaternion && typeof m.quaternion.setFromUnitVectors === 'function') {
        vDir.set(dx / pjg, dy / pjg, dz / pjg);
        m.quaternion.setFromUnitVectors(sumbuAtas, vDir);
      }
      m.visible = true;
    }

    for (let i = 0; i < butir.length; i++) {
      const t = (waktu * 1.85 + i / butir.length) % 1;
      const p = posKurva(t);
      butir[i].position.set(p.x, p.y + 0.14, p.z);
      const sc = 0.7 + 0.45 * Math.sin(t * Math.PI);
      butir[i].scale.set(sc, sc, sc);
    }
  };

  const sembunyikan = () => { grup.visible = false; };
  const hapus = () => {
    if (grup.parent && typeof grup.parent.remove === 'function') grup.parent.remove(grup);
    if (typeof geoSeg.dispose === 'function') geoSeg.dispose();
    if (typeof geoSaring.dispose === 'function') geoSaring.dispose();
    if (typeof geoRiak.dispose === 'function') geoRiak.dispose();
    if (typeof geoButir.dispose === 'function') geoButir.dispose();
    if (typeof matSelang.dispose === 'function') matSelang.dispose();
    if (typeof matRing.dispose === 'function') matRing.dispose();
  };

  return { grup, perbarui, sembunyikan, hapus };
}

