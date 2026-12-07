// ============================================================================
// FISIKA RENANG & INTERAKSI UMPAN IKAN DANAU (sistem/phisics_ikan.js)
// Mengatur gaya dorong sirip ekor, hambatan air (drag), kemudi kelokan alami,
// kedalaman air di Danau, pencegahan tabrakan tepi danau, serta mekanisme ikan
// menghampiri kail pemancing dan melawan saat ditarik oleh animasi_memancingikan.
// ============================================================================

const ATURAN_PHISICS_IKAN = {
  pusatDanau: { x: -240, z: 190 },
  radiusAirDanau: 38.0,
  mukaAir: -1.2,
  kedalamanMin: 0.24,
  kedalamanMax: 2.15,
  hambatanAir: 2.4,
  lajuBelokMax: 2.3
};

function normalisasiSudutIkan(a) {
  let r = a;
  while (r > Math.PI) r -= Math.PI * 2;
  while (r < -Math.PI) r += Math.PI * 2;
  return r;
}

function buatStateFisikaIkan(opsi = {}) {
  const pusat = opsi.pusat || ATURAN_PHISICS_IKAN.pusatDanau;
  const mukaAir = typeof opsi.mukaAir === 'number' ? opsi.mukaAir : ATURAN_PHISICS_IKAN.mukaAir;
  const sudAwal = typeof opsi.sudutAwal === 'number' ? opsi.sudutAwal : 0;
  const kedalaman = Math.max(ATURAN_PHISICS_IKAN.kedalamanMin, Math.min(ATURAN_PHISICS_IKAN.kedalamanMax, opsi.kedalaman || 0.72));

  return {
    id: opsi.id || 'ikan_danau',
    jenis: opsi.jenis || 'ikanNila',
    nama: opsi.nama || 'Ikan Danau',
    mesh: opsi.mesh || null,
    gelembung: opsi.gelembung || null,
    ukuran: opsi.ukuran || 'sedang',
    skalaDasar: opsi.skalaDasar || 1.0,
    kekuatanTarik: opsi.kekuatanTarik || 1.0,
    x: typeof opsi.x === 'number' ? opsi.x : pusat.x,
    y: typeof opsi.y === 'number' ? opsi.y : (mukaAir - kedalaman),
    z: typeof opsi.z === 'number' ? opsi.z : pusat.z,
    vx: 0,
    vy: 0,
    vz: 0,
    arahY: sudAwal,
    sudutTarget: sudAwal,
    pitchX: 0,
    rollZ: 0,
    kedalamanTarget: kedalaman,
    kecepatanDasar: opsi.kecepatanDasar || 1.15,
    kecepatanKini: 0,
    fase: opsi.fase || 0,
    timerBelok: 0,
    fasePerilaku: 'renang', // 'renang' | 'mendekati_umpan' | 'terpancing'
    pemancingTarget: null,
    pernahMelompat: false
  };
}

function perbaruiFisikaSatuIkan(ent, dt, opsi = {}) {
  if (!ent) return ent;
  const h = Math.min(0.08, Math.max(0.005, dt || 0.016));
  const waktu = typeof opsi.waktu === 'number' ? opsi.waktu : 0;
  const pusat = opsi.pusat || ATURAN_PHISICS_IKAN.pusatDanau;
  const radiusMax = opsi.radiusMax || ATURAN_PHISICS_IKAN.radiusAirDanau;
  const mukaAir = typeof opsi.mukaAir === 'number' ? opsi.mukaAir : ATURAN_PHISICS_IKAN.mukaAir;
  const umpan = opsi.umpan || null; // { x, z, pemancing, tahap } jika sedang ada kail mengundang

  ent.timerBelok -= h;

  // 1. Tentukan perilaku (strike melawan ke tengah danau -> ditarik mendekat -> mendekati umpan -> jelajah bebas)
  if (umpan && umpan.tahap === 'strike_tarik') {
    ent.fasePerilaku = 'terpancing';
    ent.pemancingTarget = umpan.pemancing || null;
  } else if (umpan && umpan.tahap === 'tangkap_lepas_kail') {
    ent.fasePerilaku = 'ditangkap';
    ent.pemancingTarget = umpan.pemancing || null;
  } else if (umpan && umpan.tahap === 'tarik_ikan') {
    ent.fasePerilaku = 'terpancing';
    ent.pemancingTarget = umpan.pemancing || null;
  } else if (umpan && (umpan.tahap === 'tunggu' || umpan.tahap === 'disambar')) {
    ent.fasePerilaku = 'mendekati_umpan';
    ent.pemancingTarget = umpan.pemancing || null;
  } else {
    ent.fasePerilaku = 'renang';
    ent.pemancingTarget = null;
  }

  let dorong = ent.kecepatanDasar * 2.55;
  if (ent.fasePerilaku === 'ditangkap' && umpan) {
    // Ikan berhasil ditarik mendekati tepi & diangkat tangan pemancing untuk dilepas kail
    const tx = umpan.xTepi !== undefined ? umpan.xTepi : umpan.x;
    const tz = umpan.zTepi !== undefined ? umpan.zTepi : umpan.z;
    ent.x += (tx - ent.x) * Math.min(1, h * 5.0);
    ent.z += (tz - ent.z) * Math.min(1, h * 5.0);
    ent.kedalamanTarget = -0.55; // terangkat ke permukaan/tangan pemancing
    ent.sudutTarget = Math.atan2(pusat.x - ent.x, pusat.z - ent.z);
    dorong = 0.2;
  } else if (ent.fasePerilaku === 'terpancing' && umpan) {
    // Selama awal strike (< 48%), ikan melawan menarik kuat ke arah TENGAH DANAU sambil meronta kiri-kanan;
    // setelahnya pemancing berhasil menggulung reel hingga ikan tertarik mendekati tepi.
    const prog = typeof umpan.progres === 'number' ? umpan.progres : 0.5;
    const lawan = prog < 0.48;
    const faktorTarikKeTengah = lawan ? (1.0 - prog * 0.4) : Math.max(0, 1.0 - (prog - 0.48) / 0.52);
    const rxKail = pusat.x - umpan.x;
    const rzKail = pusat.z - umpan.z;
    const lenK = Math.max(1, Math.hypot(rxKail, rzKail));
    const tarikX = umpan.x + (rxKail / lenK) * (10.5 * faktorTarikKeTengah * (ent.kekuatanTarik || 1.0));
    const tarikZ = umpan.z + (rzKail / lenK) * (10.5 * faktorTarikKeTengah * (ent.kekuatanTarik || 1.0));
    const zigZag = Math.sin(waktu * 5.5 + ent.fase) * (lawan ? 2.6 : 1.1);
    const tujuanX = tarikX + (-rzKail / lenK) * zigZag;
    const tujuanZ = tarikZ + (rxKail / lenK) * zigZag;
    const dx = tujuanX - ent.x;
    const dz = tujuanZ - ent.z;
    if (Math.hypot(dx, dz) > 0.2) {
      ent.sudutTarget = Math.atan2(dx, dz);
    }
    dorong = ent.kecepatanDasar * (lawan ? 4.8 : 3.9);
    ent.kedalamanTarget = lawan ? 0.58 : Math.max(0.08, 0.58 - prog * 0.45);
  } else if (ent.fasePerilaku === 'mendekati_umpan' && umpan) {
    const dx = umpan.x - ent.x;
    const dz = umpan.z - ent.z;
    ent.sudutTarget = Math.atan2(dx, dz);
    ent.kedalamanTarget = 0.28;
    dorong = Math.hypot(dx, dz) < 0.7 ? ent.kecepatanDasar * 0.7 : ent.kecepatanDasar * 3.1;
  } else {
    // Kemudi jelajah alami + hindari tepi Danau
    const rx = ent.x - pusat.x;
    const rz = ent.z - pusat.z;
    const r = Math.hypot(rx, rz);
    if (r > radiusMax * 0.78) {
      // Arahkan mulus kembali ke tengah perairan danau
      ent.sudutTarget = Math.atan2(-rx, -rz) + Math.sin(waktu * 0.7 + ent.fase) * 0.45;
      ent.timerBelok = 1.6;
    } else if (ent.timerBelok <= 0) {
      ent.sudutTarget = normalisasiSudutIkan(ent.arahY + Math.sin(waktu * 1.9 + ent.fase * 2.3) * 1.15);
      ent.kedalamanTarget = 0.32 + ((Math.sin(waktu * 0.9 + ent.fase) + 1) * 0.5) * (ATURAN_PHISICS_IKAN.kedalamanMax - 0.55);
      ent.timerBelok = 2.2 + ((Math.abs(Math.cos(ent.fase + waktu)) * 2.0) % 2.5);
    }
  }

  // 2. Rotasi yaw lembut menuju sudutTarget & hitung kemiringan badan saat berbelok (banking roll)
  const selisihSudut = normalisasiSudutIkan(ent.sudutTarget - ent.arahY);
  const batasBelok = ATURAN_PHISICS_IKAN.lajuBelokMax * h * (ent.fasePerilaku === 'terpancing' ? 1.8 : 1.0);
  const deltaBelok = Math.max(-batasBelok, Math.min(batasBelok, selisihSudut));
  ent.arahY = normalisasiSudutIkan(ent.arahY + deltaBelok);
  ent.rollZ += (Math.max(-0.28, Math.min(0.28, -selisihSudut * 0.35)) - ent.rollZ) * Math.min(1, h * 6);

  // 3. Integrasi kecepatan (dorongan renang maju + gaya hambat air kuadratik/linier)
  const fx = Math.sin(ent.arahY) * dorong;
  const fz = Math.cos(ent.arahY) * dorong;
  ent.vx += (fx - ent.vx * ATURAN_PHISICS_IKAN.hambatanAir) * h;
  ent.vz += (fz - ent.vz * ATURAN_PHISICS_IKAN.hambatanAir) * h;

  const targetY = mukaAir - ent.kedalamanTarget;
  const gayaApung = (targetY - ent.y) * 4.5 - ent.vy * 3.2;
  ent.vy += gayaApung * h;

  ent.x += ent.vx * h;
  ent.y += ent.vy * h;
  ent.z += ent.vz * h;

  // Jaga ketat batas kolam Danau agar ikan tidak keluar ke daratan
  const rxAkhir = ent.x - pusat.x;
  const rzAkhir = ent.z - pusat.z;
  const rAkhir = Math.hypot(rxAkhir, rzAkhir);
  if (rAkhir > radiusMax) {
    const skBatas = radiusMax / rAkhir;
    ent.x = pusat.x + rxAkhir * skBatas;
    ent.z = pusat.z + rzAkhir * skBatas;
    ent.arahY = Math.atan2(-rxAkhir, -rzAkhir);
  }
  const yBawah = mukaAir - ATURAN_PHISICS_IKAN.kedalamanMax;
  const yAtas = ent.fasePerilaku === 'ditangkap' ? (mukaAir + 1.15) : (mukaAir + 0.14);
  if (ent.y < yBawah) { ent.y = yBawah; ent.vy = Math.max(0, ent.vy); }
  if (ent.y > yAtas) { ent.y = yAtas; ent.vy = Math.min(0, ent.vy); }

  ent.kecepatanKini = Math.hypot(ent.vx, ent.vz);
  ent.pitchX = Math.max(-0.38, Math.min(0.38, -ent.vy * 0.45));

  // 4. Sinkronkan ke mesh 3D & gelembung udara di atas ikan
  if (ent.mesh && ent.mesh.position) {
    ent.mesh.position.x = ent.x;
    ent.mesh.position.y = ent.y;
    ent.mesh.position.z = ent.z;
    if (ent.mesh.rotation) {
      ent.mesh.rotation.x = ent.pitchX;
      ent.mesh.rotation.y = ent.arahY;
      ent.mesh.rotation.z = ent.rollZ;
    }
  }
  if (ent.gelembung && ent.gelembung.position) {
    ent.gelembung.position.x = ent.x;
    ent.gelembung.position.y = ent.y + 0.08;
    ent.gelembung.position.z = ent.z;
    if (ent.gelembung.userData && ent.gelembung.userData.gelembungAir && typeof ent.gelembung.userData.gelembungAir.perbarui === 'function') {
      ent.gelembung.userData.gelembungAir.perbarui(h, waktu);
    }
  }
  return ent;
}

