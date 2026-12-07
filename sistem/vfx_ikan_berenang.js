// ============================================================================
// VFX IKAN BERENANG, RIAK AIR, PERCIKAN & GELEMBUNG (sistem/vfx_ikan_berenang.js)
// Mengelola cincin riak permukaan air saat ikan berenang dekat permukaan atau
// menyambar umpan, percikan titik air saat ikan ditarik, serta pool gelembung.
// ============================================================================

function buatSistemVfxIkanBerenang(THREE, induk, opsi = {}) {
  const mukaAir = typeof opsi.mukaAir === 'number' ? opsi.mukaAir : -1.2;
  const maxRiak = opsi.maxRiak || 24;
  const maxPercik = opsi.maxPercik || 36;
  const poolRiak = [];
  const poolPercik = [];

  const geoRiak = typeof THREE.TorusGeometry === 'function'
    ? new THREE.TorusGeometry(0.45, 0.032, 6, 18)
    : new THREE.CylinderGeometry(0.45, 0.45, 0.03, 12);
  if (typeof geoRiak.rotateX === 'function') geoRiak.rotateX(Math.PI / 2);

  for (let i = 0; i < maxRiak; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.65 });
    const mesh = new THREE.Mesh(geoRiak, mat);
    mesh.visible = false;
    if (induk && typeof induk.add === 'function') induk.add(mesh);
    poolRiak.push({
      mesh,
      aktif: false,
      umur: 0,
      durasi: 1.2,
      skalaAwal: 0.25,
      skalaAkhir: 1.9
    });
  }

  const geoPercik = new THREE.SphereGeometry(0.055, 6, 5);
  for (let i = 0; i < maxPercik; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: 0xf0f9ff, transparent: true, opacity: 0.85 });
    const mesh = new THREE.Mesh(geoPercik, mat);
    mesh.visible = false;
    if (induk && typeof induk.add === 'function') induk.add(mesh);
    poolPercik.push({
      mesh,
      aktif: false,
      umur: 0,
      durasi: 0.55,
      vx: 0,
      vy: 0,
      vz: 0
    });
  }

  function munculkanRiak(x, z, skala = 1.0) {
    const slot = poolRiak.find(r => !r.aktif);
    if (!slot) return null;
    slot.aktif = true;
    slot.umur = 0;
    slot.durasi = 0.95 + (Math.abs(Math.sin(x + z)) * 0.45);
    slot.skalaAwal = 0.24 * skala;
    slot.skalaAkhir = 1.75 * skala;
    slot.mesh.visible = true;
    slot.mesh.position.x = x;
    slot.mesh.position.y = mukaAir + 0.05;
    slot.mesh.position.z = z;
    if (slot.mesh.scale && typeof slot.mesh.scale.setScalar === 'function') {
      slot.mesh.scale.setScalar(slot.skalaAwal);
    }
    if (slot.mesh.material) slot.mesh.material.opacity = 0.62;
    return slot;
  }

  function munculkanPercikan(x, y, z, jumlah = 4) {
    let dibuat = 0;
    for (let i = 0; i < poolPercik.length && dibuat < jumlah; i++) {
      const p = poolPercik[i];
      if (p.aktif) continue;
      const sud = (dibuat / Math.max(1, jumlah)) * Math.PI * 2 + (x * 0.3);
      p.aktif = true;
      p.umur = 0;
      p.durasi = 0.45 + (dibuat % 3) * 0.1;
      p.vx = Math.cos(sud) * (0.9 + (dibuat % 2) * 0.5);
      p.vy = 1.8 + (dibuat % 3) * 0.45;
      p.vz = Math.sin(sud) * (0.9 + (dibuat % 2) * 0.5);
      p.mesh.visible = true;
      p.mesh.position.x = x;
      p.mesh.position.y = Math.max(mukaAir + 0.05, y);
      p.mesh.position.z = z;
      if (p.mesh.material) p.mesh.material.opacity = 0.85;
      dibuat++;
    }
    return dibuat;
  }

  let timerRiakOtomatis = 0;
  function perbarui(dt, daftarIkan = [], daftarTitikKail = []) {
    const h = Math.min(0.1, Math.max(0.005, dt || 0.016));
    timerRiakOtomatis += h;

    // Pancarkan riak & percikan dari ikan yang dekat permukaan atau sedang terpancing
    if (timerRiakOtomatis >= 0.28) {
      timerRiakOtomatis = 0;
      for (let i = 0; i < daftarIkan.length; i++) {
        const ik = daftarIkan[i];
        if (!ik) continue;
        if (ik.fasePerilaku === 'terpancing' || ik.y > mukaAir - 0.38) {
          munculkanRiak(ik.x, ik.z, ik.fasePerilaku === 'terpancing' ? 1.25 : 0.85);
          if (ik.fasePerilaku === 'terpancing') {
            munculkanPercikan(ik.x, mukaAir + 0.06, ik.z, 3);
          }
        }
      }
      for (let j = 0; j < daftarTitikKail.length; j++) {
        const kl = daftarTitikKail[j];
        if (!kl) continue;
        if (kl.tahap === 'disambar' || kl.tahap === 'tarik_ikan') {
          munculkanRiak(kl.x, kl.z, 1.1);
        }
      }
    }

    // Update riak mengembang lalu memudar
    for (let i = 0; i < poolRiak.length; i++) {
      const r = poolRiak[i];
      if (!r.aktif) continue;
      r.umur += h;
      const p = r.umur / r.durasi;
      if (p >= 1) {
        r.aktif = false;
        r.mesh.visible = false;
        continue;
      }
      const sk = r.skalaAwal + (r.skalaAkhir - r.skalaAwal) * p;
      if (r.mesh.scale && typeof r.mesh.scale.setScalar === 'function') {
        r.mesh.scale.setScalar(sk);
      }
      if (r.mesh.material) {
        r.mesh.material.opacity = Math.max(0, 0.65 * (1 - p));
      }
    }

    // Update percikan balistik jatuh kembali ke air
    for (let i = 0; i < poolPercik.length; i++) {
      const p = poolPercik[i];
      if (!p.aktif) continue;
      p.umur += h;
      const u = p.umur / p.durasi;
      if (u >= 1 || p.mesh.position.y < mukaAir - 0.05) {
        p.aktif = false;
        p.mesh.visible = false;
        continue;
      }
      p.vy -= 8.8 * h;
      p.mesh.position.x += p.vx * h;
      p.mesh.position.y += p.vy * h;
      p.mesh.position.z += p.vz * h;
      if (p.mesh.material) {
        p.mesh.material.opacity = Math.max(0, 0.85 * (1 - u));
      }
    }
  }

  return { poolRiak, poolPercik, munculkanRiak, munculkanPercikan, perbarui };
}

