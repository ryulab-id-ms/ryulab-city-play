// ============================================================================
// VFX RENOVASI BANGUNAN (sistem/vfx/vfx_renovasi.js)
// Efek visual 3 tahap Tukang Bangunan memperbaiki bangunan hangus:
// - bersihkan_puing   : kepulan debu abu-cokelat saat mengangkat puing arang
// - perbaiki_struktur : serpihan kayu / percikan palu saat memaku struktur
// - cat_ulang         : kabut / kilau cat segar cerah saat mengecat ulang dinding
// ============================================================================

function buatVfxRenovasi(THREE, induk, opsi = {}) {
  const grup = new THREE.Group();
  grup.userData = { adalahVfx: true, abaikanHangus: true };
  if (induk && typeof induk.add === 'function') induk.add(grup);

  const jumlah = opsi.jumlah || 16;
  const geo = new THREE.BoxGeometry(0.24, 0.24, 0.24);
  const pool = [];
  for (let i = 0; i < jumlah; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xd6d3d1,
      transparent: true,
      opacity: 0.72,
      depthWrite: false
    });
    const m = new THREE.Mesh(geo, mat);
    m.visible = false;
    grup.add(m);
    pool.push({
      mesh: m,
      aktif: false,
      umur: 0,
      maksUmur: 0.9,
      vx: 0, vy: 0, vz: 0,
      gravitasi: 0,
      ukAwal: 0.5,
      ukAkhir: 1.2
    });
  }

  let ak = 0;
  let benih = 55321;
  const acak = () => (benih = (benih * 16807) % 2147483647) / 2147483647;

  const perbarui = (dt, waktu, cx, cy, cz, tahap = 'bersihkan_puing', aktif = false, radius = 4.5) => {
    const step = Math.min(Math.max(dt || 0, 0), 0.12);
    if (aktif) {
      const laju = tahap === 'perbaiki_struktur' ? 12 : 8.5;
      ak += step * laju;
      while (ak >= 1) {
        ak -= 1;
        const p = pool.find(item => !item.aktif);
        if (!p) break;
        const a = acak() * Math.PI * 2;
        const r = Math.max(1.2, radius * (0.35 + acak() * 0.45));
        p.aktif = true;
        p.umur = 0;

        if (tahap === 'bersihkan_puing') {
          p.maksUmur = 1.05 + acak() * 0.6;
          p.mesh.position.set(cx + Math.cos(a) * r, cy + 0.35 + acak() * 0.4, cz + Math.sin(a) * r);
          p.vx = (acak() - 0.5) * 1.0;
          p.vy = 1.1 + acak() * 0.9;
          p.vz = (acak() - 0.5) * 1.0;
          p.gravitasi = -0.3;
          p.ukAwal = 0.8;
          p.ukAkhir = 2.4;
          if (p.mesh.material && p.mesh.material.color && typeof p.mesh.material.color.setHex === 'function') {
            p.mesh.material.color.setHex(acak() > 0.5 ? 0xa8a29e : 0x78716c);
          }
        } else if (tahap === 'perbaiki_struktur') {
          p.maksUmur = 0.55 + acak() * 0.4;
          p.mesh.position.set(cx + Math.cos(a) * r, cy + 1.4 + acak() * 1.9, cz + Math.sin(a) * r);
          p.vx = Math.cos(a) * (1.4 + acak() * 1.8);
          p.vy = 2.2 + acak() * 1.6;
          p.vz = Math.sin(a) * (1.4 + acak() * 1.8);
          p.gravitasi = -7.5;
          p.ukAwal = 0.55;
          p.ukAkhir = 0.28;
          if (p.mesh.material && p.mesh.material.color && typeof p.mesh.material.color.setHex === 'function') {
            p.mesh.material.color.setHex(acak() > 0.4 ? 0xfbbf24 : 0xd97706);
          }
        } else {
          // cat_ulang — kilau/kabut cat segar putih-biru muda-krem
          p.maksUmur = 0.85 + acak() * 0.55;
          p.mesh.position.set(cx + Math.cos(a) * r, cy + 1.1 + acak() * 2.4, cz + Math.sin(a) * r);
          p.vx = (acak() - 0.5) * 0.55;
          p.vy = 0.75 + acak() * 0.7;
          p.vz = (acak() - 0.5) * 0.55;
          p.gravitasi = 0;
          p.ukAwal = 0.65;
          p.ukAkhir = 1.65;
          if (p.mesh.material && p.mesh.material.color && typeof p.mesh.material.color.setHex === 'function') {
            p.mesh.material.color.setHex(acak() > 0.5 ? 0xfef9c3 : 0xe0f2fe);
          }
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
      p.vy += p.gravitasi * step;
      p.mesh.position.x += p.vx * step;
      p.mesh.position.y += p.vy * step;
      p.mesh.position.z += p.vz * step;
      p.mesh.rotation.x = waktu * 4 + i;
      p.mesh.rotation.y = waktu * 3 - i;
      const sc = p.ukAwal + (p.ukAkhir - p.ukAwal) * u;
      p.mesh.scale.set(sc, sc, sc);
      if (p.mesh.material) p.mesh.material.opacity = Math.max(0, (1 - u) * 0.78);
    }

    grup.visible = aktif || pool.some(p => p.aktif);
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

