// Aturan khusus kamera saat karakter berada di dalam ruangan bangunan
// Menjaga jarak tetap nyaman, FOV cukup lebar, tidak mentok atap, dan tidak terjepit objek rendah ke punggung karakter

const ATURAN_KAMERA_RUANGAN = {
  jarakMin: 2.8,
  jarakMax: 7.8,
  jarakIdeal: 5.0,
  jarakAmanMin: 2.2,
  fovLandscape: 54,
  fovPortrait: 60,
  fovMin: 48,
  tinggiMin: 0.06,
  tinggiMax: 0.46,
  jarakPlafon: 0.85,
  paddingDinding: 0.45,
  tinggiPenghalangMin: 4.5,
  naikJikaSempit: 0.42,
  redamanPosisi: 18
};

const DAFTAR_RUANGAN = [];

function tambahAreaRuangan(opsi) {
  if (!opsi || !Number.isFinite(opsi.x) || !Number.isFinite(opsi.z)) return null;
  const w = opsi.w || 16;
  const d = opsi.d || 12;
  const tinggiPlafon = opsi.tinggiPlafon || 7.2;
  const tebalDinding = opsi.tebalDinding || 0.4;
  const nama = opsi.nama || 'Ruangan';
  const idx = DAFTAR_RUANGAN.findIndex(r => r.nama === nama && Math.abs(r.x - opsi.x) < 1 && Math.abs(r.z - opsi.z) < 1);
  const data = {
    nama,
    x: opsi.x,
    z: opsi.z,
    w,
    d,
    yDasar: Number.isFinite(opsi.yDasar) ? opsi.yDasar : 0,
    tinggiPlafon,
    tebalDinding,
    xMin: opsi.x - w / 2 + tebalDinding * 0.4,
    xMax: opsi.x + w / 2 - tebalDinding * 0.4,
    zMin: opsi.z - d / 2 + tebalDinding * 0.4,
    zMax: opsi.z + d / 2 - tebalDinding * 0.4
  };
  if (idx >= 0) DAFTAR_RUANGAN[idx] = data;
  else DAFTAR_RUANGAN.push(data);
  return data;
}

function ruanganAktif(x, y, z) {
  if (!Number.isFinite(x) || !Number.isFinite(z)) return null;
  const tinggiY = Number.isFinite(y) ? y : 0;
  for (let i = 0; i < DAFTAR_RUANGAN.length; i++) {
    const r = DAFTAR_RUANGAN[i];
    if (
      x >= r.xMin && x <= r.xMax &&
      z >= r.zMin && z <= r.zMax &&
      tinggiY >= r.yDasar - 0.5 &&
      tinggiY <= r.yDasar + r.tinggiPlafon
    ) {
      return r;
    }
  }
  return null;
}

// Penghalang kamera ruangan hanya menghitung dinding luar bangunan,
// mengabaikan rak gondola, meja kasir, keranjang, dan showcase agar rotasi manual tetap mulus tanpa glitch.
function rintanganKameraRuangan(ruangan) {
  if (!ruangan) return [];
  const t = ruangan.tebalDinding || 0.4;
  return [
    { x: ruangan.x - ruangan.w / 2 + t / 2, z: ruangan.z, w: t, d: ruangan.d },
    { x: ruangan.x + ruangan.w / 2 - t / 2, z: ruangan.z, w: t, d: ruangan.d },
    { x: ruangan.x, z: ruangan.z - ruangan.d / 2 + t / 2, w: ruangan.w, d: t },
    { x: ruangan.x, z: ruangan.z + ruangan.d / 2 - t / 2, w: ruangan.w, d: t }
  ];
}

// Menjaga kamera tetap berada di dalam kotak ruangan secara kontinu & mulus (tanpa lonjakan antar sudut)
function jagaBatasDalamRuangan(kx, ky, kz, fx, fy, fz, ruangan, dt = 0.016, stateKamera = null) {
  const pad = ATURAN_KAMERA_RUANGAN.paddingDinding;
  const xMin = ruangan.xMin + pad;
  const xMax = ruangan.xMax - pad;
  const zMin = ruangan.zMin + pad;
  const zMax = ruangan.zMax - pad;
  const dx = kx - fx;
  const dz = kz - fz;
  let tTarget = 1;
  if (kx < xMin && dx < -1e-4) tTarget = Math.min(tTarget, (xMin - fx) / dx);
  if (kx > xMax && dx > 1e-4) tTarget = Math.min(tTarget, (xMax - fx) / dx);
  if (kz < zMin && dz < -1e-4) tTarget = Math.min(tTarget, (zMin - fz) / dz);
  if (kz > zMax && dz > 1e-4) tTarget = Math.min(tTarget, (zMax - fz) / dz);
  tTarget = Math.max(0.24, Math.min(1, tTarget));

  let t = tTarget;
  if (stateKamera) {
    const cur = Number.isFinite(stateKamera.faktorRuangan) ? stateKamera.faktorRuangan : tTarget;
    if (!stateKamera.siap || dt <= 0) {
      t = tTarget;
    } else {
      const laju = tTarget < cur ? 26 : 10;
      t = cur + (tTarget - cur) * (1 - Math.exp(-laju * dt));
      // Pastikan batas dinding tetap dipatuhi agar kamera tidak keluar dinding
      t = Math.min(t, tTarget);
    }
    stateKamera.faktorRuangan = t;
  }

  const nx = Math.max(xMin, Math.min(xMax, fx + dx * t));
  const nz = Math.max(zMin, Math.min(zMax, fz + dz * t));
  const jarakDatar = Math.hypot(nx - fx, nz - fz);

  // Smoothstep lembut saat sangat dekat dinding agar kamera tidak tiba-tiba melompat naik/turun
  const s = Math.max(0, Math.min(1, (ATURAN_KAMERA_RUANGAN.jarakAmanMin - jarakDatar) / ATURAN_KAMERA_RUANGAN.jarakAmanMin));
  const angkatHalus = s * s * (3 - 2 * s) * ATURAN_KAMERA_RUANGAN.naikJikaSempit;

  const plafonMaks = ruangan.yDasar + ruangan.tinggiPlafon - ATURAN_KAMERA_RUANGAN.jarakPlafon;
  const dasarFokus = Number.isFinite(fy) ? fy : (ruangan.yDasar + 1.2);
  const nyTarget = dasarFokus + (ky - dasarFokus) * t + angkatHalus;
  const ny = Math.max(ruangan.yDasar + 0.85, Math.min(plafonMaks, nyTarget));
  return { x: nx, y: ny, z: nz };
}

function sesuaikanKameraRuangan(opsi) {
  const { state, kamera, ruangan, masukBaru } = opsi;
  if (!ruangan || !state) return null;
  const aspek = kamera ? kamera.aspect : 1.77;
  const fovIdeal = aspek < 1 ? ATURAN_KAMERA_RUANGAN.fovPortrait : ATURAN_KAMERA_RUANGAN.fovLandscape;
  if (state.mode !== 'pov1') {
    const jMin = ATURAN_KAMERA_RUANGAN.jarakMin;
    const jMax = ATURAN_KAMERA_RUANGAN.jarakMax;
    if (masukBaru || state.targetJarak > jMax || state.targetJarak < jMin) {
      state.targetJarak = Math.max(jMin, Math.min(jMax, masukBaru ? ATURAN_KAMERA_RUANGAN.jarakIdeal : state.targetJarak));
    }
    state.jarak = Math.max(jMin, Math.min(jMax, masukBaru && !state.siap ? state.targetJarak : state.jarak));
    state.targetTinggi = Math.max(ATURAN_KAMERA_RUANGAN.tinggiMin, Math.min(ATURAN_KAMERA_RUANGAN.tinggiMax, state.targetTinggi));
    state.tinggi = Math.max(ATURAN_KAMERA_RUANGAN.tinggiMin, Math.min(ATURAN_KAMERA_RUANGAN.tinggiMax, state.tinggi));
  }
  return {
    ruangan,
    fovMinimal: fovIdeal,
    rintangan: rintanganKameraRuangan(ruangan),
    jarakAmanMin: ATURAN_KAMERA_RUANGAN.jarakAmanMin,
    redamanPosisi: ATURAN_KAMERA_RUANGAN.redamanPosisi,
    plafonMaks: ruangan.yDasar + ruangan.tinggiPlafon - ATURAN_KAMERA_RUANGAN.jarakPlafon
  };
}
