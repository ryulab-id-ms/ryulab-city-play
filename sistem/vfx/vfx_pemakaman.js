// ============================================================================
// VFX PROSESI PEMAKAMAN & KIBAR BENDERA KUNING (sistem/vfx/vfx_pemakaman.js)
// - 4 mode partikel pooled ringan:
//   * 'air_mandi'    : cipratan air jernih saat memandikan jenazah
//   * 'tanah_gali'   : gumpalan tanah saat menggali & menimbun lubang kuburan
//   * 'serbuk_nisan' : serbuk halus saat Tukang Ukir Nisan memahat nama
//   * 'tabur_bunga'  : kelopak mawar, melati, kamboja & pandan melayang jatuh!
// - animasikanKibarBendera(): gelombang kain 3D pada benderaKuning & benderaKuningTangan
// ============================================================================

function animasikanKibarBendera(objBendera, waktu = 0, kuat = 1.0) {
  if (!objBendera || !objBendera.userData || !Array.isArray(objBendera.userData.segmenKibar)) return;
  const seg = objBendera.userData.segmenKibar;
  for (let i = 0; i < seg.length; i++) {
    const s = seg[i];
    if (!s || !s.rotation) continue;
    const amp = (0.08 + i * 0.09) * kuat;
    s.rotation.y = Math.sin(waktu * (6.5 + kuat * 2.5) - i * 0.85) * amp;
    s.rotation.z = Math.cos(waktu * 5.2 - i * 0.6) * amp * 0.35;
  }
}

function buatVfxPemakaman(THREE, induk, opsi = {}) {
  const grup = new THREE.Group();
  grup.userData = { adalahVfx: true, abaikanHangus: true };
  if (induk && typeof induk.add === 'function') induk.add(grup);

  const jumlah = opsi.jumlah || 20;
  const geo = new THREE.BoxGeometry(0.10, 0.08, 0.10);
  const pool = [];
  for (let i = 0; i < jumlah; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.85,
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
      grav: -4.0,
      uk: 1.0
    });
  }

  let ak = 0;
  let benih = 62819;
  const acak = () => (benih = (benih * 16807) % 2147483647) / 2147483647;
  const paletBunga = [0xdc2626, 0xfefce8, 0xfacc15, 0xffffff, 0xf43f5e, 0x16a34a];

  const setWarna = (m, hex) => {
    if (m.material && m.material.color && typeof m.material.color.setHex === 'function') {
      m.material.color.setHex(hex);
    }
  };

  const perbarui = (dt, waktu, mode, x, y, z, aktif = false) => {
    const step = Math.min(Math.max(dt || 0, 0), 0.12);
    if (aktif) {
      const laju = mode === 'tabur_bunga' ? 14 : (mode === 'tanah_gali' ? 12 : 9);
      ak += step * laju;
      while (ak >= 1) {
        ak -= 1;
        const p = pool.find(item => !item.aktif);
        if (!p) break;
        const a = acak() * Math.PI * 2;
        p.aktif = true;
        p.umur = 0;
        if (mode === 'air_mandi') {
          p.maksUmur = 0.55 + acak() * 0.35;
          p.mesh.position.set(x + (acak() - 0.5) * 0.65, y + 0.35 + acak() * 0.25, z + (acak() - 0.5) * 1.1);
          p.vx = Math.cos(a) * 0.55;
          p.vy = -0.35 + acak() * 0.45;
          p.vz = Math.sin(a) * 0.55;
          p.grav = -5.5;
          p.uk = 0.65;
          setWarna(p.mesh, acak() > 0.4 ? 0xbae6fd : 0xe0f2fe);
        } else if (mode === 'tanah_gali') {
          p.maksUmur = 0.65 + acak() * 0.35;
          p.mesh.position.set(x + (acak() - 0.5) * 0.5, y + 0.2, z + (acak() - 0.5) * 0.9);
          p.vx = 0.95 + (acak() - 0.2) * 1.1;
          p.vy = 1.9 + acak() * 1.3;
          p.vz = (acak() - 0.5) * 1.1;
          p.grav = -8.5;
          p.uk = 0.95 + acak() * 0.45;
          setWarna(p.mesh, acak() > 0.5 ? 0x5c3a21 : 0x78492a);
        } else if (mode === 'serbuk_nisan') {
          p.maksUmur = 0.45 + acak() * 0.3;
          p.mesh.position.set(x + (acak() - 0.5) * 0.25, y + 0.45, z + (acak() - 0.5) * 0.2);
          p.vx = Math.cos(a) * 0.9;
          p.vy = 0.7 + acak() * 0.6;
          p.vz = Math.sin(a) * 0.9;
          p.grav = -4.5;
          p.uk = 0.42;
          setWarna(p.mesh, 0xe7e5e4);
        } else {
          // tabur_bunga
          p.maksUmur = 1.15 + acak() * 0.65;
          p.mesh.position.set(x + (acak() - 0.5) * 0.95, y + 0.85 + acak() * 0.45, z + (acak() - 0.5) * 1.55);
          p.vx = (acak() - 0.5) * 0.45;
          p.vy = -0.35 - acak() * 0.35;
          p.vz = (acak() - 0.5) * 0.45;
          p.grav = -0.85;
          p.uk = 0.78 + acak() * 0.35;
          setWarna(p.mesh, paletBunga[Math.floor(acak() * paletBunga.length)]);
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
      p.vy += p.grav * step;
      p.mesh.position.x += (p.vx + (mode === 'tabur_bunga' ? Math.sin(waktu * 4.5 + i) * 0.22 : 0)) * step;
      p.mesh.position.y = Math.max(0.14, p.mesh.position.y + p.vy * step);
      p.mesh.position.z += (p.vz + (mode === 'tabur_bunga' ? Math.cos(waktu * 4.0 + i) * 0.18 : 0)) * step;
      p.mesh.rotation.set(waktu * 3.5 + i, waktu * 4.2 - i, waktu * 2.1);
      const sc = p.uk * (1 - u * 0.25);
      p.mesh.scale.set(sc, sc * (mode === 'tabur_bunga' ? 0.35 : 1), sc);
      if (p.mesh.material) p.mesh.material.opacity = Math.max(0, (1 - u * 0.85) * 0.9);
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

