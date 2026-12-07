// ============================================================================
// SISTEM MATAHARI 3D REALISTIS & BUSUR ASTRONOMIS (dunia/matahari.js)
// - Mengatur posisi matahari sepanjang siklus 24 jam (terbit di Timur saat
//   Sunrise 05:30 -> Pagi -> puncak Siang 12:00 -> Sore -> terbenam di Barat
//   saat Sunset 18:00 -> tersembunyi di bawah cakrawala saat Malam & Dini Hari).
// - Piringan matahari berpendar + korona hangat + halo atmosferik lembut
//   (otomatis meredup saat hujan dan berubah warna emas-merah saat sunrise/sunset).
// ============================================================================

const ATURAN_MATAHARI = {
  jamTerbit: 5.25,          // 05:15 WIB mulai muncul di ufuk timur
  jamPuncak: 12.25,         // 12:15 WIB kulminasi tertinggi
  jamTerbenam: 18.45,       // 18:27 WIB tenggelam di ufuk barat
  elevasiMaksDerajat: 78,   // matahari tropis Indonesia mendekati zenit siang hari
  jarakPeta: 310,
  jarakDunia: 88,
  radiusPiringanPeta: 16.5,
  radiusPiringanDunia: 4.8,
  warnaPerFase: {
    dini_hari: { inti: 0xff6a2a, halo: 0xe64a19, kuatHalo: 0.0 },
    sunrise: { inti: 0xffc069, halo: 0xff7b39, kuatHalo: 0.92 },
    pagi: { inti: 0xfff0b8, halo: 0xffd58a, kuatHalo: 0.72 },
    siang: { inti: 0xfffef0, halo: 0xfff2c2, kuatHalo: 0.64 },
    sore: { inti: 0xffcf7a, halo: 0xff9f4a, kuatHalo: 0.80 },
    sunset: { inti: 0xff783c, halo: 0xe63b2e, kuatHalo: 0.96 },
    malam: { inti: 0xff5a2a, halo: 0xb91c1c, kuatHalo: 0.0 }
  }
};

const _cacheTexMatahari = new WeakMap();

function _ambilTexHaloMatahari(THREE) {
  if (_cacheTexMatahari.has(THREE)) return _cacheTexMatahari.get(THREE);
  if (typeof document === 'undefined' || typeof THREE.CanvasTexture !== 'function') {
    _cacheTexMatahari.set(THREE, null);
    return null;
  }
  const N = 128;
  const c = document.createElement('canvas');
  c.width = N; c.height = N;
  const g = c.getContext('2d');
  if (g && typeof g.createImageData === 'function') {
    const img = g.createImageData(N, N);
    const d = img.data;
    const mid = (N - 1) * 0.5;
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const dx = (x - mid) / mid;
        const dy = (y - mid) / mid;
        const r = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const sinar = 1 + 0.08 * Math.pow(Math.max(0, Math.cos(ang * 8)), 4);
        const a = r >= 1 ? 0 : Math.min(1, (Math.exp(-r * r * 4.8) * 0.85 + Math.pow(1 - r, 2.4) * 0.45) * sinar);
        const idx = (y * N + x) * 4;
        d[idx] = 255;
        d[idx + 1] = Math.round(235 + a * 20);
        d[idx + 2] = Math.round(195 + a * 60);
        d[idx + 3] = Math.round(a * 255);
      }
    }
    g.putImageData(img, 0, 0);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  _cacheTexMatahari.set(THREE, tex);
  return tex;
}

function hitungPosisiMatahari(jamDesimal = 12.25, jarak = ATURAN_MATAHARI.jarakPeta) {
  const jam = ((Number(jamDesimal) || 0) % 24 + 24) % 24;
  const durasiSiang = ATURAN_MATAHARI.jamTerbenam - ATURAN_MATAHARI.jamTerbit;
  const t = (jam - ATURAN_MATAHARI.jamTerbit) / durasiSiang; // 0 saat terbit (+X), 0.5 saat siang, 1 saat terbenam (-X)
  const terlihat = t >= -0.05 && t <= 1.05;
  const sudutBusur = Math.max(-0.12, Math.min(1.12, t)) * Math.PI;
  const elevMaksRad = (ATURAN_MATAHARI.elevasiMaksDerajat * Math.PI) / 180;
  const sinBusur = Math.sin(sudutBusur);
  const cosBusur = Math.cos(sudutBusur);
  const elevRad = sinBusur * elevMaksRad;
  // Timur (+X) -> puncak (+Y, sedikit +Z) -> Barat (-X)
  const ux = cosBusur * Math.cos(elevRad * 0.25);
  const uy = Math.sin(elevRad);
  const uz = 0.28 + 0.16 * Math.sin(sudutBusur);
  const len = Math.hypot(ux, uy, uz) || 1;
  const nx = ux / len, ny = uy / len, nz = uz / len;
  return {
    jam,
    terlihat: terlihat && ny > -0.06,
    elevasiDerajat: Number(((Math.asin(Math.max(-1, Math.min(1, ny))) * 180) / Math.PI).toFixed(1)),
    progresSiang: Math.max(0, Math.min(1, t)),
    arah: [nx, ny, nz],
    posisi: { x: nx * jarak, y: ny * jarak, z: nz * jarak },
    arahCahaya: [nx * 56, Math.max(6, ny * 56), nz * 56]
  };
}

function buatSistemMatahari(THREE, induk, opsi = {}) {
  const grup = new THREE.Group();
  grup.userData = { adalahLangit: true, jenisLangit: 'matahari', abaikanHangus: true };
  if (induk && typeof induk.add === 'function') induk.add(grup);

  const jarak = opsi.jarak || ATURAN_MATAHARI.jarakPeta;
  const rPiringan = opsi.radius || ATURAN_MATAHARI.radiusPiringanPeta;
  const texHalo = _ambilTexHaloMatahari(THREE);

  const matInti = new THREE.MeshBasicMaterial({ color: 0xfffef0, fog: false });
  const inti = new THREE.Mesh(new THREE.SphereGeometry(rPiringan, 18, 14), matInti);
  grup.add(inti);

  const matKorona = new THREE.MeshBasicMaterial({
    color: 0xffd98a,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    fog: false
  });
  const korona = new THREE.Mesh(new THREE.SphereGeometry(rPiringan * 1.48, 16, 12), matKorona);
  grup.add(korona);

  let halo = null;
  let matHalo = null;
  if (typeof THREE.Sprite === 'function' && typeof THREE.SpriteMaterial === 'function') {
    matHalo = new THREE.SpriteMaterial({
      map: texHalo || undefined,
      color: 0xffd58a,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      fog: false,
      blending: THREE.AdditiveBlending !== undefined ? THREE.AdditiveBlending : undefined
    });
    halo = new THREE.Sprite(matHalo);
    halo.scale.set(rPiringan * 6.8, rPiringan * 6.8, 1);
    grup.add(halo);
  }

  let statusTerakhir = hitungPosisiMatahari(12.25, jarak);

  function perbarui(jamDesimal = 12.25, fase = 'siang', opsiU = {}) {
    const fokus = opsiU.fokus || { x: 0, y: 0, z: 0 };
    const hujan = Boolean(opsiU.hujan);
    const jarakAktif = opsiU.jarak || jarak;
    const skalaMode = jarakAktif / jarak;
    const pos = hitungPosisiMatahari(jamDesimal, jarakAktif);
    const warna = ATURAN_MATAHARI.warnaPerFase[fase] || ATURAN_MATAHARI.warnaPerFase.siang;

    const tampil = pos.terlihat && (opsiU.tampil !== false);
    grup.visible = tampil;
    if (tampil) {
      grup.position.set(
        (fokus.x || 0) + pos.posisi.x,
        Math.max(-18, pos.posisi.y),
        (fokus.z || 0) + pos.posisi.z
      );
      const faktorHorizon = pos.elevasiDerajat < 16 ? 1.24 : 1.0;
      const sk = skalaMode * faktorHorizon;
      grup.scale.set(sk, sk, sk);
      if (matInti.color && typeof matInti.color.setHex === 'function') matInti.color.setHex(warna.inti);
      if (matKorona.color && typeof matKorona.color.setHex === 'function') matKorona.color.setHex(warna.halo);
      matKorona.opacity = (hujan ? 0.14 : 0.34) * Math.max(0.25, Math.min(1, (pos.elevasiDerajat + 6) / 14));
      if (matHalo) {
        if (matHalo.color && typeof matHalo.color.setHex === 'function') matHalo.color.setHex(warna.halo);
        matHalo.opacity = (warna.kuatHalo || 0.7) * (hujan ? 0.28 : 1.0) * Math.max(0.2, Math.min(1, (pos.elevasiDerajat + 6) / 12));
      }
    }
    statusTerakhir = { ...pos, fase, tampil, hujan };
    return statusTerakhir;
  }

  return {
    grup,
    inti,
    korona,
    halo,
    perbarui,
    ambilStatus: () => statusTerakhir
  };
}

