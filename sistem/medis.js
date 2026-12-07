// ============================================================================
// SISTEM EVAKUASI MEDIS, AMBULAN, BLANKAR, & PERAWATAN RS (sistem/medis.js)
// Alur realistis bebas tembus kolisi:
// - Siaga: Supir Ambulan di Kursi Standby luar RS, 3 Tim Medis di Ruang Tim Medis,
//   Resepsionis di Lobi (+ blankar), Dokter & Perawat (Suster) di Kamar Periksa.
// - Jemput & Angkat: Ambulan berangkat -> Perawat periksa korban -> 3 Tim Medis
//   mengangkat tubuh korban ke tandu ('angkat_pasien') -> mengangkat tandu ('angkat_tandu')
//   -> mengotong ke pintu belakang ambulan -> 1 Tim Medis naik duluan ke kabin untuk
//   menarik masuk tandu ('tarik_masuk_tandu') sementara 2 dari luar mendorong ('dorong_tandu')
//   -> sisa 2 Tim Medis naik realistis ke dalam kabin ambulan ('naik_ambulan').
// - Serah Terima & Ruang Dokter: Di RS, 2 Tim Medis turun duluan menampung tandu,
//   1 mendorong keluar lalu turun -> Resepsionis membawa blankar keluar pintu RS ->
//   Tim Medis memindahkan pasien dari tandu ke blankar -> blankar didorong melewati
//   pintu RS ke Kamar Periksa -> pasien dipindahkan realistis ke ranjang dokter ->
//   Dokter menempelkan stetoskop & Suster memasang infus -> pasien bangun realistis
//   ('pasien_bangun_blankar'), turun ke lantai, dan berjalan keluar lewat pintu depan RS!
// ============================================================================

const DAFTAR_UNIT_MEDIS = [];

function bersihkanMedis() {
  DAFTAR_UNIT_MEDIS.length = 0;
}

function daftarkanUnitMedis(opsi = {}) {
  const unit = {
    id: opsi.id || `medis_${DAFTAR_UNIT_MEDIS.length + 1}`,
    ambulan: opsi.ambulan || null,
    supir: opsi.supir || null,
    dokter: opsi.dokter || null,
    perawat: opsi.perawat || null,
    resepsionis: opsi.resepsionis || null,
    timMedis: Array.isArray(opsi.timMedis) ? opsi.timMedis : [],
    tandu: opsi.tandu || null,
    blankar: opsi.blankar || null,
    ranjang: opsi.ranjang || null,
    posRumahSakit: opsi.posRumahSakit || { x: 139, y: 0.1, z: -82, rotY: Math.PI / 2 },
    posKursiStandbySupir: opsi.posKursiStandbySupir || { x: 144.2, y: 0.34, z: -89.95, rotY: 0 },
    posResepsionis: opsi.posResepsionis || { x: 150, y: 0.1, z: -106.6, rotY: 0 },
    posDokterAwal: opsi.posDokterAwal || { x: 137.8, y: 0.1, z: -104.8, rotY: Math.PI / 2 },
    posPerawatAwal: opsi.posPerawatAwal || { x: 140.2, y: 0.1, z: -105.9, rotY: -0.45 },
    posTanduAwal: opsi.posTanduAwal || { x: 154.2, y: 0.1, z: -103.6, rotY: 0 },
    posBlankarAwal: opsi.posBlankarAwal || { x: 146.8, y: 0.1, z: -105.2, rotY: 0 },
    posRanjangRS: opsi.posRanjangRS || { x: 139.0, y: 0.1, z: -104.8, rotY: 0 },
    posRuangTimMedis: Array.isArray(opsi.posRuangTimMedis) ? opsi.posRuangTimMedis : [
      { x: 163.06, y: 0.34, z: -101.7, rotY: -Math.PI / 2, duduk: true },
      { x: 163.06, y: 0.34, z: -101.0, rotY: -Math.PI / 2, duduk: true },
      { x: 161.2, y: 0.1, z: -107.2, rotY: Math.PI, duduk: false }
    ],
    misi: null,
    antrean: [],
    totalEvakuasi: 0
  };
  DAFTAR_UNIT_MEDIS.push(unit);
  return unit;
}

function apakahMedisAktif() {
  return DAFTAR_UNIT_MEDIS.some(u => !!u.misi);
}

function apakahAktorSedangBertugasMedis(aktor) {
  if (!aktor) return false;
  for (let i = 0; i < DAFTAR_UNIT_MEDIS.length; i++) {
    const u = DAFTAR_UNIT_MEDIS[i];
    if (u.supir === aktor || u.dokter === aktor || u.perawat === aktor || u.resepsionis === aktor) return true;
    if (u.timMedis.includes(aktor)) return true;
  }
  return false;
}

function _titikParkirAmbulan(targetPos) {
  const px = targetPos.x || 0, pz = targetPos.z || 0;
  let kand = null;
  if (Math.abs(px - 84) <= 13 && Math.abs(pz - (-35)) <= 10) {
    kand = { x: 84, z: -13.5, rotY: Math.PI / 2 };
  } else if (Math.abs(px - 130) <= 14 && Math.abs(pz - (-30)) <= 10) {
    kand = { x: 128, z: -12.5, rotY: Math.PI / 2 };
  } else if (typeof titikTerdekatDiJalan === 'function' && typeof grafJalan === 'function') {
    const gf = grafJalan();
    const tj = titikTerdekatDiJalan(px, pz, gf);
    if (tj && Number.isFinite(tj.x) && tj.sisi) {
      const a = gf.simpul[tj.sisi.u], b = gf.simpul[tj.sisi.v];
      let dx = b.x - a.x, dz = b.z - a.z;
      const len = Math.hypot(dx, dz) || 1;
      dx /= len; dz /= len;
      // Normal konsisten sisi -Z / -X (pinggir jalan sisi bangunan, berseberangan dengan mobil polisi di +2.85)
      let nx = -dz, nz = dx;
      if (Math.abs(dx) >= Math.abs(dz)) { nx = 0; nz = -1; }
      else { nx = -1; nz = 0; }
      const geser = tj.sisi.jenis === 'tol' ? -6.0 : (tj.sisi.jenis === 'setapak' ? 0 : -2.75);
      kand = { x: tj.x + nx * geser, z: tj.z + nz * geser, rotY: Math.atan2(dx, dz) };
    }
  }
  if (!kand) kand = { x: px + 4.5, z: pz - 5.5, rotY: 0 };

  // Hindari menumpuk di titik yang sama dengan mobil polisi bila sedang bertugas di lokasi yang sama
  if (typeof DAFTAR_UNIT_POLISI_AI !== 'undefined') {
    for (let i = 0; i < DAFTAR_UNIT_POLISI_AI.length; i++) {
      const up = DAFTAR_UNIT_POLISI_AI[i];
      const posRef = up.titikParkirTKP || (up.mobilPolisi && up.mobilPolisi.position);
      if (posRef && Math.hypot(kand.x - posRef.x, kand.z - posRef.z) < 9.0) {
        const ax = Math.sin(kand.rotY || 0), az = Math.cos(kand.rotY || 0);
        kand.x -= (Math.abs(ax) > 0.2 ? Math.sign(ax) : 1) * 9.5;
        kand.z -= (Math.abs(az) > 0.2 ? Math.sign(az) : 0) * 9.5;
      }
    }
  }
  return kand;
}

function _buatJalurAmbulan(dari, ke) {
  const jalur = [{ x: dari.x, z: dari.z }];
  const dariRS = Math.hypot(dari.x - 150, dari.z - (-82)) < 34;
  const keRS = Math.hypot((ke.x || 0) - 150, (ke.z || 0) - (-82)) < 34 && Math.hypot(dari.x - (ke.x || 0), dari.z - (ke.z || 0)) > 20;
  const titikMasukJalan = dariRS ? { x: 128, z: -140 } : { x: dari.x, z: dari.z };
  const titikKeluarJalan = keRS ? { x: 128, z: -140 } : { x: ke.x, z: ke.z };
  if (dariRS) {
    jalur.push({ x: 128, z: -82 });
    jalur.push({ x: 128, z: -140 });
  }
  if (typeof cariRuteJalan === 'function') {
    const r = cariRuteJalan(titikMasukJalan, titikKeluarJalan);
    if (r && Array.isArray(r.titik)) {
      for (let i = 0; i < r.titik.length; i++) {
        jalur.push({ x: r.titik[i].x, z: r.titik[i].z });
      }
    }
  }
  if (keRS) {
    jalur.push({ x: 128, z: -140 });
    jalur.push({ x: 128, z: -82 });
  }
  jalur.push({ x: ke.x, z: ke.z });
  return jalur;
}

function _duniaDariLokalAmbulan(amb, lx, ly, lz, lRotY = 0) {
  const ry = (amb && amb.rotation && amb.rotation.y) || 0;
  const s = Math.sin(ry), c = Math.cos(ry);
  return {
    x: amb.position.x + s * lz + c * lx,
    y: amb.position.y + ly,
    z: amb.position.z + c * lz - s * lx,
    rotY: ry + lRotY
  };
}

function _lerp(a, b, t) {
  const f = Math.max(0, Math.min(1, t));
  return a + (b - a) * f;
}

function _smooth(t) {
  const f = Math.max(0, Math.min(1, t));
  return f * f * (3 - 2 * f);
}

function _apakahAmbulanTidakWajar(amb, opsi = {}) {
  if (typeof apakahKendaraanTidakWajar === 'function') {
    return apakahKendaraanTidakWajar(amb, opsi);
  }
  if (!amb || !amb.position) return true;
  const x = amb.position.x, y = amb.position.y, z = amb.position.z;
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) return true;
  if (Math.abs(x) > 360 || Math.abs(z) > 360 || y < -0.35) return true;
  if (typeof opsi.pijakanDasar === 'function') {
    const py = opsi.pijakanDasar(x, z);
    if (py === null || py === undefined || py < -0.35) return true;
  } else if (typeof diAir === 'function' && diAir(x, z)) {
    return true;
  }
  const rot = amb.rotation || {};
  const kd = (amb.userData && amb.userData.kendaraan) || {};
  if (Math.abs(rot.x || 0) > 0.38 || Math.abs(rot.z || 0) > 0.38 || Math.abs(kd.rollJatuh || 0) > 0.38) return true;
  return false;
}

function _cariTitikJalanRayaTerdekat(pos = { x: 0, z: 0 }, opsi = {}) {
  const px = pos.x || 0, pz = pos.z || 0;
  const cekDaratan = (tx, tz) => {
    if (typeof opsi.pijakanDasar === 'function') {
      const py = opsi.pijakanDasar(tx, tz);
      if (py === null || py === undefined || py < -0.35) return null;
      return py;
    }
    if (typeof diAir === 'function' && diAir(tx, tz)) return null;
    return 0.1;
  };
  let terbaik = null;
  let minJarak = Infinity;
  if (typeof grafJalan === 'function') {
    const gf = grafJalan();
    if (gf && Array.isArray(gf.sisi) && Array.isArray(gf.simpul)) {
      for (let i = 0; i < gf.sisi.length; i++) {
        const s = gf.sisi[i];
        if (!s || s.jenis === 'setapak') continue;
        const a = gf.simpul[s.u], b = gf.simpul[s.v];
        if (!a || !b) continue;
        const dx = b.x - a.x, dz = b.z - a.z;
        const pjg2 = dx * dx + dz * dz || 1;
        const t = Math.max(0.08, Math.min(0.92, ((px - a.x) * dx + (pz - a.z) * dz) / pjg2));
        for (const tc of [t, 0.5]) {
          const jx = a.x + dx * tc, jz = a.z + dz * tc;
          const pjg = Math.sqrt(pjg2);
          const ux = dx / pjg, uz = dz / pjg;
          const nx = Math.abs(ux) >= Math.abs(uz) ? 0 : -1;
          const nz = Math.abs(ux) >= Math.abs(uz) ? -1 : 0;
          const geser = s.jenis === 'tol' ? 5.6 : 2.65;
          for (const gCoba of [geser, -geser, 0]) {
            const cx = jx + nx * gCoba, cz = jz + nz * gCoba;
            const py = cekDaratan(cx, cz);
            if (py === null) continue;
            const d = Math.hypot(cx - px, cz - pz);
            if (d < minJarak) {
              minJarak = d;
              terbaik = { x: cx, y: py, z: cz, rotY: Math.atan2(ux, uz) };
            }
          }
        }
      }
    }
  }
  if (!terbaik) {
    const pyDef = cekDaratan(128, -140);
    terbaik = { x: 128, y: pyDef !== null ? pyDef : 0.1, z: -140, rotY: Math.PI };
  }
  return terbaik;
}

function _respawnAmbulanKeJalanRaya(unit, opsi = {}) {
  const amb = unit && unit.ambulan;
  if (!amb || !amb.position) return null;
  const pt = _cariTitikJalanRayaTerdekat(amb.position, opsi);
  amb.position.set(pt.x, pt.y, pt.z);
  if (amb.rotation) {
    if (typeof amb.rotation.set === 'function') amb.rotation.set(0, pt.rotY, 0);
    else { amb.rotation.x = 0; amb.rotation.y = pt.rotY; amb.rotation.z = 0; }
  }
  const kd = amb.userData && amb.userData.kendaraan;
  if (kd) {
    kd.rollJatuh = 0;
    kd.sudutWheelie = 0;
    kd.kecepatan = 0;
  }
  if (typeof putarRodaMobil === 'function') {
    putarRodaMobil(amb, 0, 0, { kecepatan: 0, aktif: false, lampuAktif: false, sudutWheelie: 0 });
  }
  if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(amb);
  return pt;
}

function panggilTimMedis(targetData) {
  if (!targetData || !DAFTAR_UNIT_MEDIS.length) return false;
  const unit = DAFTAR_UNIT_MEDIS[0];
  if (!unit.ambulan) return false;
  if (unit.misi) {
    if (unit.misi.target !== targetData && !unit.antrean.includes(targetData)) {
      unit.antrean.push(targetData);
    }
    return true;
  }

  const amb = unit.ambulan;
  const posKorban = targetData.posisiDunia || (typeof _ambilPosisiDuniaAktor === 'function' ? _ambilPosisiDuniaAktor(targetData.karakter) : { x: 0, y: 0.1, z: 0 });
  const titikParkir = _titikParkirAmbulan(posKorban);
  const jalurPergi = _buatJalurAmbulan(unit.posRumahSakit, titikParkir);
  const jKeRS = amb.position
    ? Math.hypot((amb.position.x || 0) - unit.posRumahSakit.x, (amb.position.z || 0) - unit.posRumahSakit.z)
    : 999;
  const tidakWajar = _apakahAmbulanTidakWajar(amb, {});
  const ambulanDiTempatRS = jKeRS <= 10.5 && !tidakWajar;

  if (ambulanDiTempatRS && amb.rotation) {
    if (typeof amb.rotation.set === 'function') amb.rotation.set(0, unit.posRumahSakit.rotY || Math.PI / 2, 0);
    else { amb.rotation.x = 0; amb.rotation.z = 0; }
  }

  unit.misi = {
    target: targetData,
    statusAwalKorban: targetData.status || 'pingsan',
    fase: ambulanDiTempatRS ? 'berangkat' : 'supir_cari_ambulan',
    waktuFase: 0,
    subTahap: 0,
    pernahRespawnJalan: false,
    navSupir: { arahHindar: 1, timerDetour: 0, jalurDetour: [], posCheck: null, timerStuck: 0, waktuStuckTotal: 0, lewatiAktorTimer: 0 },
    titikParkir,
    asalKorban: { x: posKorban.x, y: posKorban.y, z: posKorban.z },
    jalurPergi,
    jalurPulang: jalurPergi.slice().reverse().map(p => ({ ...p })),
    jalurJemputRS: [],
    jalurBlankarKeluar: [
      { x: 147.8, z: -102.5 },
      { x: 150.0, z: -98.5 },
      { x: 150.0, z: -93.8 },
      { x: 149.2, z: -88.0 }
    ],
    jalurBlankarMasuk: [
      { x: 150.0, z: -93.8 },
      { x: 150.0, z: -100.4 },
      { x: 144.6, z: -100.4 },
      { x: 141.6, z: -100.4 },
      { x: unit.posRanjangRS.x + 1.45, z: unit.posRanjangRS.z }
    ],
    jalurTanduPulangRS: [
      { x: 150.0, z: -93.8 },
      { x: 150.0, z: -100.4 },
      { x: 155.4, z: -100.4 },
      { x: unit.posTanduAwal.x, z: unit.posTanduAwal.z }
    ],
    idxJalur: 0,
    idxBlankarKeluar: 0,
    idxBlankarMasuk: 0,
    idxTanduPulang: 0
  };

  if (amb.userData && amb.userData.mobilAmbulan) {
    amb.userData.mobilAmbulan.aturSirine(ambulanDiTempatRS);
    amb.userData.mobilAmbulan.aturPintuBelakang(0);
  }
  return true;
}

function _gerakMenuju(obj, tx, tz, kec, dt, yTanah = null) {
  if (!obj || !obj.position) return true;
  const dx = tx - obj.position.x;
  const dz = tz - obj.position.z;
  const jarak = Math.hypot(dx, dz);
  if (jarak <= 0.18) return true;
  const langkah = Math.min(jarak, kec * dt);
  const nx = obj.position.x + (dx / jarak) * langkah;
  const nz = obj.position.z + (dz / jarak) * langkah;
  const ny = yTanah !== null ? yTanah : obj.position.y;
  obj.position.set(nx, ny, nz);
  if (obj.rotation) obj.rotation.y = Math.atan2(dx, dz);
  return jarak - langkah <= 0.18;
}

function _tempatkanAktorDunia(obj, pos, modeAnim, waktu, dt = 0.016) {
  if (!obj || !obj.position || !pos) return;
  obj.visible = true;
  obj.position.set(pos.x, pos.y, pos.z);
  if (obj.rotation && pos.rotY !== undefined) obj.rotation.y = pos.rotY;
  if (modeAnim && typeof animasikan === 'function') animasikan(obj, modeAnim, waktu, dt);
}

function _apakahKursiStandbyTerisiOrangLain(unit, opsi = {}) {
  const ks = unit.posKursiStandbySupir;
  if (typeof ambilInfoTempatDuduk === 'function' && typeof apakahSlotKursiPenuh === 'function') {
    const info = ambilInfoTempatDuduk('rs_kursi_standby', 0);
    if (info && info.slot && apakahSlotKursiPenuh(info.slot, { abaikan: unit.supir, aktor: opsi.aktor })) {
      return true;
    }
  }
  const pem = opsi.pemain || (typeof orang !== 'undefined' ? orang : null);
  if (pem && pem !== unit.supir && pem.visible !== false && pem.position) {
    if (Math.hypot((pem.position.x || 0) - ks.x, (pem.position.z || 0) - ks.z) <= 0.60 &&
        Math.abs((pem.position.y || 0) - ks.y) <= 0.45) {
      return true;
    }
  }
  return false;
}

function _kosongkanKursiSupirJikaMiliknya(unit) {
  if (typeof ambilInfoTempatDuduk === 'function') {
    const info = ambilInfoTempatDuduk('rs_kursi_standby', 0);
    if (info && info.slot && info.slot.penghuni === unit.supir) {
      info.slot.penghuni = null;
    }
  }
}

function _tempatkanSupirStandbyAtauTunggu(unit, waktu, opsi = {}) {
  if (!unit.supir || !unit.supir.position) return;
  const ks = unit.posKursiStandbySupir;
  if (_apakahKursiStandbyTerisiOrangLain(unit, opsi)) {
    // Kursi standby sedang diduduki orang lain -> Supir menunggu berdiri di samping sampai kosong (bebas tumpang tindih)
    _tempatkanAktorDunia(unit.supir, { x: ks.x - 1.15, y: 0.1, z: ks.z + 0.55, rotY: 0.55 }, 'diam', waktu);
    return;
  }
  _tempatkanAktorDunia(unit.supir, ks, 'duduk_tunggu', waktu);
  if (typeof aturPenghuniTempatDuduk === 'function') {
    aturPenghuniTempatDuduk('rs_kursi_standby', unit.supir, 0);
  }
}

function _tempatkanSupirDiAmbulan(unit, waktu) {
  if (!unit.supir || !unit.ambulan) return;
  _kosongkanKursiSupirJikaMiliknya(unit);
  const kd = (unit.ambulan.userData && unit.ambulan.userData.kendaraan) || {};
  const kursi = (kd.kursiSupir && typeof kd.kursiSupir.x === 'number') ? kd.kursiSupir : { x: 0.52, y: 0.36, z: 0.86 };
  const p = _duniaDariLokalAmbulan(unit.ambulan, kursi.x, kursi.y, kursi.z, 0);
  _tempatkanAktorDunia(unit.supir, p, 'duduk', waktu);
}

function _posisikanKruDiKabinAmbulan(unit, waktu, ikutkanTim = [true, true, true], ikutPerawat = true) {
  const amb = unit.ambulan;
  if (!amb) return;
  const ambData = amb.userData && amb.userData.mobilAmbulan;
  const slots = (ambData && ambData.slotKabinKru) || [
    { x: -0.78, y: 0.42, z: -0.68, rotY: Math.PI / 2 },
    { x: 0.78, y: 0.42, z: -1.18, rotY: -Math.PI / 2 },
    { x: -0.78, y: 0.42, z: -1.68, rotY: Math.PI / 2 },
    { x: 0.78, y: 0.42, z: -1.88, rotY: -Math.PI / 2 }
  ];
  for (let i = 0; i < unit.timMedis.length && i < 3; i++) {
    if (!ikutkanTim[i]) continue;
    const p = _duniaDariLokalAmbulan(amb, slots[i].x, slots[i].y, slots[i].z, slots[i].rotY);
    _tempatkanAktorDunia(unit.timMedis[i], p, 'duduk_tunggu', waktu + i * 0.25);
  }
  if (ikutPerawat && unit.perawat) {
    const sP = slots[3] || slots[1];
    const p = _duniaDariLokalAmbulan(amb, sP.x, sP.y, sP.z, sP.rotY);
    _tempatkanAktorDunia(unit.perawat, p, 'duduk_tunggu', waktu + 0.8);
  }
}

function _posisikanStandbyRS(unit, waktu, opsi = {}, denganSupir = true) {
  if (denganSupir) _tempatkanSupirStandbyAtauTunggu(unit, waktu, opsi);
  if (unit.resepsionis && unit.resepsionis.position) {
    _tempatkanAktorDunia(unit.resepsionis, unit.posResepsionis, 'diam', waktu);
  }
  if (unit.dokter && unit.dokter.position) {
    if (unit.dokter.userData && unit.dokter.userData.alatStetoskop) unit.dokter.userData.alatStetoskop.visible = false;
    _tempatkanAktorDunia(unit.dokter, unit.posDokterAwal, 'diam', waktu);
  }
  if (unit.perawat && unit.perawat.position) {
    if (unit.perawat.userData && unit.perawat.userData.alatInfus) unit.perawat.userData.alatInfus.visible = false;
    _tempatkanAktorDunia(unit.perawat, unit.posPerawatAwal, 'diam', waktu);
  }
  for (let k = 0; k < unit.timMedis.length; k++) {
    const pt = unit.posRuangTimMedis[k] || unit.posRuangTimMedis[0];
    _tempatkanAktorDunia(unit.timMedis[k], pt, pt.duduk ? 'duduk_tunggu' : 'diam', waktu + k * 0.35);
  }
  if (unit.tandu && unit.tandu.position) {
    unit.tandu.visible = true;
    unit.tandu.position.set(unit.posTanduAwal.x, unit.posTanduAwal.y, unit.posTanduAwal.z);
    if (unit.tandu.rotation) unit.tandu.rotation.y = unit.posTanduAwal.rotY || 0;
  }
  if (unit.blankar && unit.blankar.position) {
    unit.blankar.visible = true;
    unit.blankar.position.set(unit.posBlankarAwal.x, unit.posBlankarAwal.y, unit.posBlankarAwal.z);
    if (unit.blankar.rotation) unit.blankar.rotation.y = unit.posBlankarAwal.rotY || 0;
  }
}

function _susunTimGotongTandu(unit, tx, ty, tz, rotY, modeAnim, waktu, progresAnim = null) {
  if (unit.tandu && unit.tandu.position) {
    unit.tandu.visible = true;
    unit.tandu.position.set(tx, ty, tz);
    if (unit.tandu.rotation) unit.tandu.rotation.y = rotY;
  }
  const offsetTim = [
    { dMaju: 1.06, dSisi: 0.0, hadap: rotY },
    { dMaju: -1.04, dSisi: -0.34, hadap: rotY },
    { dMaju: -1.04, dSisi: 0.34, hadap: rotY }
  ];
  const s = Math.sin(rotY), c = Math.cos(rotY);
  for (let i = 0; i < unit.timMedis.length && i < 3; i++) {
    const tm = unit.timMedis[i];
    const of = offsetTim[i];
    tm.visible = true;
    tm.position.set(
      tx + s * of.dMaju + c * of.dSisi,
      Math.max(0.1, ty - 0.14),
      tz + c * of.dMaju - s * of.dSisi
    );
    if (tm.rotation) tm.rotation.y = of.hadap;
    const tPakai = progresAnim !== null ? progresAnim : (waktu + i * 0.12);
    if (modeAnim && typeof animasikan === 'function') animasikan(tm, modeAnim, tPakai);
  }
}

function _posisikanResepsionisDorongBlankar(unit, bx, by, bz, rotY, modeAnim, waktu) {
  if (unit.blankar && unit.blankar.position) {
    unit.blankar.visible = true;
    unit.blankar.position.set(bx, by, bz);
    if (unit.blankar.rotation) unit.blankar.rotation.y = rotY;
  }
  if (unit.resepsionis && unit.resepsionis.position) {
    const s = Math.sin(rotY), c = Math.cos(rotY);
    unit.resepsionis.visible = true;
    unit.resepsionis.position.set(bx + s * 1.18, by, bz + c * 1.18);
    if (unit.resepsionis.rotation) unit.resepsionis.rotation.y = rotY + Math.PI;
    if (typeof animasikan === 'function') animasikan(unit.resepsionis, modeAnim, waktu);
  }
}

function _gerakBlankarDiJalur(unit, jalur, kunciIdx, dt, kec, modeAnim, waktu) {
  const m = unit.misi;
  const bPos = unit.blankar.position;
  const wp = jalur[Math.min(m[kunciIdx], jalur.length - 1)];
  const dx = wp.x - bPos.x, dz = wp.z - bPos.z;
  const dist = Math.hypot(dx, dz);
  if (dist <= 0.20) {
    if (m[kunciIdx] + 1 < jalur.length) {
      m[kunciIdx] += 1;
      return false;
    }
    return true;
  }
  const st = Math.min(dist, kec * dt);
  const nx = bPos.x + (dx / dist) * st;
  const nz = bPos.z + (dz / dist) * st;
  // +Z blankar adalah pegangan dorong Resepsionis -> agar -Z blankar menghadap depan arah jalan, rotY = atan2(-dx, -dz)
  const rotBlankar = Math.atan2(-dx, -dz);
  _posisikanResepsionisDorongBlankar(unit, nx, 0.1, nz, rotBlankar, modeAnim, waktu);
  return false;
}

function _gerakAmbulanDiJalur(unit, jalur, dt, kec, opsi = {}) {
  const amb = unit.ambulan;
  if (!amb || !amb.position || !jalur.length) return true;
  const m = unit.misi;
  const pt = jalur[Math.min(m.idxJalur, jalur.length - 1)];
  const dx = pt.x - amb.position.x;
  const dz = pt.z - amb.position.z;
  const jarak = Math.hypot(dx, dz);
  if (jarak <= 0.45) {
    if (m.idxJalur + 1 < jalur.length) {
      m.idxJalur += 1;
      return false;
    }
    return true;
  }
  const step = Math.min(jarak, kec * dt);
  const nx = amb.position.x + (dx / jarak) * step;
  const nz = amb.position.z + (dz / jarak) * step;
  const pyRaw = typeof opsi.pijakanDasar === 'function' ? opsi.pijakanDasar(nx, nz) : null;
  const ny = (pyRaw !== null && pyRaw !== undefined && pyRaw >= -0.35) ? pyRaw : Math.max(0.1, amb.position.y);
  const rotTarget = Math.atan2(dx, dz);
  amb.position.set(nx, ny, nz);
  if (amb.rotation) {
    if (typeof amb.rotation.set === 'function') amb.rotation.set(0, rotTarget, 0);
    else { amb.rotation.x = 0; amb.rotation.y = rotTarget; amb.rotation.z = 0; }
  }
  const kd = amb.userData && amb.userData.kendaraan;
  if (kd) {
    kd.rollJatuh = 0;
    kd.sudutWheelie = 0;
  }
  if (typeof putarRodaMobil === 'function') {
    putarRodaMobil(amb, step, 0, { kecepatan: kec, aktif: true, lampuAktif: true });
  }
  if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(amb);
  return false;
}

function perbaruiMedis(dt = 0.016, opsi = {}) {
  const langkah = Math.max(0.001, Math.min(0.1, dt || 0.016));
  const waktu = opsi.waktu || 0;

  for (let i = 0; i < DAFTAR_UNIT_MEDIS.length; i++) {
    const unit = DAFTAR_UNIT_MEDIS[i];
    const amb = unit.ambulan;
    if (!amb) continue;
    const ambData = amb.userData && amb.userData.mobilAmbulan;

    if (ambData && typeof ambData.perbaruiSirine === 'function') {
      ambData.perbaruiSirine(waktu);
    }

    if (!unit.misi) {
      _posisikanStandbyRS(unit, waktu, opsi);
      if (unit.antrean.length) {
        panggilTimMedis(unit.antrean.shift());
      }
      continue;
    }

    const m = unit.misi;
    m.waktuFase += langkah;
    const target = m.target;
    const korban = target && target.karakter;
    const ryAmb = (amb.rotation && amb.rotation.y) || 0;
    const belakangAmb = _duniaDariLokalAmbulan(amb, 0, 0, -3.9, ryAmb);
    belakangAmb.rotY = ryAmb;

    // Resepsionis & Dokter di RS tetap siaga sebelum fase masing-masing
    if (m.fase !== 'turun_ambulan' && m.fase !== 'pindah_ke_blankar' && m.fase !== 'dorong_blankar_rs' && m.fase !== 'pindah_ke_ranjang') {
      if (unit.resepsionis && typeof animasikan === 'function') animasikan(unit.resepsionis, 'diam', waktu);
    }
    if (m.fase !== 'perawatan_rs' && m.fase !== 'pasien_bangun' && unit.dokter) {
      _tempatkanAktorDunia(unit.dokter, unit.posDokterAwal, 'diam', waktu);
    }

    if (m.fase === 'supir_cari_ambulan') {
      _kosongkanKursiSupirJikaMiliknya(unit);
      _posisikanStandbyRS(unit, waktu, opsi, false);
      if (korban && typeof animasikan === 'function') {
        animasikan(korban, target && target.status === 'tewas' ? 'terkapar_tewas' : 'terkapar_pingsan', waktu);
      }
      const tidakWajar = _apakahAmbulanTidakWajar(amb, opsi);
      const pSupir = _duniaDariLokalAmbulan(amb, 1.55, 0, 0.85, 0);
      const sup = unit.supir;
      if (!sup || !sup.position) {
        if (tidakWajar) _respawnAmbulanKeJalanRaya(unit, opsi);
        m.jalurJemputRS = _buatJalurAmbulan(amb.position, unit.posRumahSakit);
        m.idxJalur = 0;
        m.fase = 'supir_kembali_rs';
        m.waktuFase = 0;
      } else {
        const jAmb = Math.hypot((amb.position.x || 0) - sup.position.x, (amb.position.z || 0) - sup.position.z);
        const jPintu = Math.hypot(pSupir.x - sup.position.x, pSupir.z - sup.position.z);
        if (tidakWajar && (jAmb <= 18.0 || m.waktuFase >= 4.0)) {
          _respawnAmbulanKeJalanRaya(unit, opsi);
          m.pernahRespawnJalan = true;
          if (m.navSupir) m.navSupir.jalurDetour = [];
        } else if (jPintu <= 2.35) {
          if (_apakahAmbulanTidakWajar(amb, opsi)) {
            _respawnAmbulanKeJalanRaya(unit, opsi);
            m.pernahRespawnJalan = true;
          }
          m.fase = 'supir_naik_ambulan';
          m.waktuFase = 0;
        } else {
          const destCari = tidakWajar ? { x: amb.position.x, z: amb.position.z } : pSupir;
          if (typeof navigasiLangkahAI === 'function') {
            const resCari = navigasiLangkahAI(sup, destCari, langkah, {
              kecepatan: 7.8, pijakanDasar: opsi.pijakanDasar, aktor: opsi.aktor, pemain: opsi.pemain, kolisi3D: true, stateNav: m.navSupir
            });
            if (typeof animasikan === 'function') animasikan(sup, resCari.menungguPintu ? 'diam' : 'lari', waktu, langkah);
            if (tidakWajar && resCari.dilewatiKarenaMacet) {
              _respawnAmbulanKeJalanRaya(unit, opsi);
              m.pernahRespawnJalan = true;
              if (m.navSupir) m.navSupir.jalurDetour = [];
            }
          } else {
            const dxS = destCari.x - sup.position.x, dzS = destCari.z - sup.position.z;
            const dS = Math.hypot(dxS, dzS) || 1;
            const nxS = sup.position.x + (dxS / dS) * Math.min(dS, 7.8 * langkah);
            const nzS = sup.position.z + (dzS / dS) * Math.min(dS, 7.8 * langkah);
            const pyS = typeof opsi.pijakanDasar === 'function' ? opsi.pijakanDasar(nxS, nzS) : 0.1;
            if (tidakWajar && (pyS === null || pyS === undefined)) {
              _respawnAmbulanKeJalanRaya(unit, opsi);
              m.pernahRespawnJalan = true;
            } else {
              _gerakMenuju(sup, destCari.x, destCari.z, 7.8, langkah, pyS ?? 0.1);
              if (typeof animasikan === 'function') animasikan(sup, 'lari', waktu, langkah);
            }
          }
        }
      }

    } else if (m.fase === 'supir_naik_ambulan') {
      _posisikanStandbyRS(unit, waktu, opsi, false);
      if (korban && typeof animasikan === 'function') {
        animasikan(korban, target && target.status === 'tewas' ? 'terkapar_tewas' : 'terkapar_pingsan', waktu);
      }
      const pSupir = _duniaDariLokalAmbulan(amb, 1.55, 0, 0.85, 0);
      const pr = Math.min(1, m.waktuFase / 0.75);
      if (unit.supir) {
        _tempatkanAktorDunia(unit.supir, { x: pSupir.x, y: Math.max(0.1, amb.position.y), z: pSupir.z, rotY: Math.atan2(amb.position.x - pSupir.x, amb.position.z - pSupir.z) }, 'masuk_mobil', pr, langkah);
      }
      if (m.waktuFase >= 0.75) {
        if (ambData) ambData.aturSirine(true);
        m.jalurJemputRS = _buatJalurAmbulan(amb.position, unit.posRumahSakit);
        m.idxJalur = 0;
        m.fase = 'supir_kembali_rs';
        m.waktuFase = 0;
      }

    } else if (m.fase === 'supir_kembali_rs') {
      _posisikanStandbyRS(unit, waktu, opsi, false);
      _tempatkanSupirDiAmbulan(unit, waktu);
      if (korban && typeof animasikan === 'function') {
        animasikan(korban, target && target.status === 'tewas' ? 'terkapar_tewas' : 'terkapar_pingsan', waktu);
      }
      const sampaiRS = _gerakAmbulanDiJalur(unit, m.jalurJemputRS, langkah, 19.0, opsi);
      if (sampaiRS) {
        amb.position.set(unit.posRumahSakit.x, unit.posRumahSakit.y || 0.1, unit.posRumahSakit.z);
        if (amb.rotation) {
          const rotRS = unit.posRumahSakit.rotY || Math.PI / 2;
          if (typeof amb.rotation.set === 'function') amb.rotation.set(0, rotRS, 0);
          else { amb.rotation.x = 0; amb.rotation.y = rotRS; amb.rotation.z = 0; }
        }
        if (typeof putarRodaMobil === 'function') {
          putarRodaMobil(amb, 0, 0, { kecepatan: 0, aktif: false, lampuAktif: true, sudutWheelie: 0 });
        }
        if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(amb);
        if (ambData) ambData.aturPintuBelakang(1);
        m.fase = 'muat_kru_rs';
        m.waktuFase = 0;
      }

    } else if (m.fase === 'muat_kru_rs') {
      _tempatkanSupirDiAmbulan(unit, waktu);
      if (ambData) ambData.aturPintuBelakang(1);
      if (korban && typeof animasikan === 'function') {
        animasikan(korban, target && target.status === 'tewas' ? 'terkapar_tewas' : 'terkapar_pingsan', waktu);
      }
      const pr = _smooth(Math.min(1, m.waktuFase / 1.35));
      for (let k = 0; k < unit.timMedis.length && k < 3; k++) {
        const aw = unit.posRuangTimMedis[k] || unit.posRuangTimMedis[0];
        const xM = _lerp(aw.x, belakangAmb.x + (k - 1) * 0.45, pr);
        const zM = _lerp(aw.z, belakangAmb.z, pr);
        _tempatkanAktorDunia(unit.timMedis[k], { x: xM, y: 0.1, z: zM, rotY: Math.atan2(belakangAmb.x - aw.x, belakangAmb.z - aw.z) }, pr > 0.72 ? 'naik_ambulan' : 'lari', pr > 0.72 ? (pr - 0.72) / 0.28 : waktu, langkah);
      }
      if (unit.perawat) {
        const awP = unit.posPerawatAwal;
        const xP = _lerp(awP.x, belakangAmb.x + 0.55, pr);
        const zP = _lerp(awP.z, belakangAmb.z, pr);
        _tempatkanAktorDunia(unit.perawat, { x: xP, y: 0.1, z: zP, rotY: Math.atan2(belakangAmb.x - awP.x, belakangAmb.z - awP.z) }, pr > 0.72 ? 'naik_ambulan' : 'lari', pr > 0.72 ? (pr - 0.72) / 0.28 : waktu, langkah);
      }
      if (unit.tandu) {
        const pT = _duniaDariLokalAmbulan(amb, 0, 0.58, _lerp(-3.5, -1.28, pr), 0);
        unit.tandu.visible = true;
        unit.tandu.position.set(pT.x, pT.y, pT.z);
        if (unit.tandu.rotation) unit.tandu.rotation.y = pT.rotY;
      }
      if (m.waktuFase >= 1.35) {
        if (ambData) {
          ambData.aturPintuBelakang(0);
          ambData.aturSirine(true);
        }
        m.jalurPergi = _buatJalurAmbulan(unit.posRumahSakit, m.titikParkir);
        m.jalurPulang = m.jalurPergi.slice().reverse().map(p => ({ ...p }));
        m.idxJalur = 0;
        m.fase = 'berangkat';
        m.waktuFase = 0;
      }

    } else if (m.fase === 'berangkat') {
      if (m.idxJalur === 0 && m.waktuFase <= 0.25 && _apakahAmbulanTidakWajar(amb, opsi)) {
        m.fase = 'supir_cari_ambulan';
        m.waktuFase = 0;
        _posisikanStandbyRS(unit, waktu, opsi, false);
        if (ambData) ambData.aturSirine(false);
        continue;
      }
      _tempatkanSupirDiAmbulan(unit, waktu);
      _posisikanKruDiKabinAmbulan(unit, waktu);
      if (unit.tandu) {
        const pT = _duniaDariLokalAmbulan(amb, 0, 0.58, -1.28, 0);
        unit.tandu.visible = true;
        unit.tandu.position.set(pT.x, pT.y, pT.z);
        if (unit.tandu.rotation) unit.tandu.rotation.y = pT.rotY;
      }
      const sampai = _gerakAmbulanDiJalur(unit, m.jalurPergi, langkah, 18.0, opsi);
      if (sampai) {
        m.fase = 'periksa';
        m.waktuFase = 0;
        m.idxJalur = 0;
        if (ambData) ambData.aturPintuBelakang(1);
        if (unit.tandu) {
          unit.tandu.visible = true;
          unit.tandu.position.set(belakangAmb.x, amb.position.y + 0.16, belakangAmb.z);
          if (unit.tandu.rotation) unit.tandu.rotation.y = ryAmb;
        }
        if (unit.perawat) {
          unit.perawat.visible = true;
          unit.perawat.position.set(belakangAmb.x + 0.7, amb.position.y, belakangAmb.z);
        }
      }

    } else if (m.fase === 'periksa') {
      _tempatkanSupirDiAmbulan(unit, waktu);
      const kPos = m.asalKorban;
      const pSampai = _gerakMenuju(unit.perawat, kPos.x + 0.90, kPos.z + 0.25, 4.8, langkah, kPos.y);
      const tPos = unit.tandu ? unit.tandu.position : belakangAmb;
      const dxT = (kPos.x - 0.85) - tPos.x;
      const dzT = (kPos.z + 0.35) - tPos.z;
      const jT = Math.hypot(dxT, dzT);
      const tanduSampai = jT <= 0.28;
      const rotSiap = Math.atan2(belakangAmb.x - kPos.x, belakangAmb.z - kPos.z);
      if (!tanduSampai) {
        const sT = Math.min(jT, 4.6 * langkah);
        _susunTimGotongTandu(unit, tPos.x + (dxT / jT) * sT, kPos.y + 0.22, tPos.z + (dzT / jT) * sT, Math.atan2(dxT, dzT), 'gotong_tandu', waktu);
      } else {
        _susunTimGotongTandu(unit, kPos.x - 0.85, kPos.y + 0.08, kPos.z + 0.35, rotSiap, 'diam', waktu);
      }
      if (unit.perawat) {
        if (pSampai && unit.perawat.rotation) unit.perawat.rotation.y = Math.atan2(kPos.x - unit.perawat.position.x, kPos.z - unit.perawat.position.z);
        if (typeof animasikan === 'function') animasikan(unit.perawat, pSampai ? 'periksa_medis' : 'jalan', waktu);
      }
      if (korban && typeof animasikan === 'function') {
        animasikan(korban, target && target.status === 'tewas' ? 'terkapar_tewas' : 'terkapar_pingsan', waktu);
      }

      if (pSampai && tanduSampai && m.waktuFase >= 1.35) {
        if (target) target.status = 'ditangani_medis';
        m.fase = 'angkat_ke_tandu';
        m.waktuFase = 0;
        m.rotTanduAwal = rotSiap;
      }

    } else if (m.fase === 'angkat_ke_tandu') {
      // Tim Medis secara realistis membungkuk mengangkat korban dari tanah ke atas matras tandu, lalu mengangkat tandu
      _tempatkanSupirDiAmbulan(unit, waktu);
      const kPos = m.asalKorban;
      const tPos = unit.tandu.position;
      const rotG = m.rotTanduAwal || 0;
      const durAngkatPasien = 0.85;
      const durAngkatTandu = 0.45;

      if (m.waktuFase < durAngkatPasien) {
        const p = _smooth(m.waktuFase / durAngkatPasien);
        const lengkung = Math.sin(p * Math.PI) * 0.48;
        const px = _lerp(kPos.x, tPos.x, p);
        const pz = _lerp(kPos.z, tPos.z, p);
        const py = _lerp(kPos.y, kPos.y + 0.08 + 0.74, p) + lengkung;
        for (let k = 0; k < unit.timMedis.length && k < 3; k++) {
          const sx = (k - 1) * 0.55;
          const kx = _lerp(kPos.x, tPos.x, 0.4) + Math.cos(rotG) * 0.68 + Math.sin(rotG) * sx;
          const kz = _lerp(kPos.z, tPos.z, 0.4) - Math.sin(rotG) * 0.68 + Math.cos(rotG) * sx;
          _tempatkanAktorDunia(unit.timMedis[k], { x: kx, y: kPos.y, z: kz, rotY: rotG - Math.PI / 2 }, 'angkat_pasien', m.waktuFase / durAngkatPasien);
        }
        if (korban && typeof _aturPosisiDuniaAktor === 'function') {
          _aturPosisiDuniaAktor(korban, px, py, pz, rotG);
          if (typeof animasikan === 'function') animasikan(korban, 'terkapar_tandu', waktu, p > 0.4 ? 1 : langkah);
        }
      } else {
        const p2 = _smooth((m.waktuFase - durAngkatPasien) / durAngkatTandu);
        const yT = kPos.y + _lerp(0.08, 0.24, p2);
        _susunTimGotongTandu(unit, tPos.x, yT, tPos.z, rotG, 'angkat_tandu', waktu, p2);
        if (korban && typeof _aturPosisiDuniaAktor === 'function') {
          _aturPosisiDuniaAktor(korban, tPos.x, yT + 0.74, tPos.z, rotG);
          if (typeof animasikan === 'function') animasikan(korban, 'terkapar_tandu', waktu, 1);
        }
      }
      if (unit.perawat && typeof animasikan === 'function') animasikan(unit.perawat, 'diam', waktu);

      if (m.waktuFase >= durAngkatPasien + durAngkatTandu) {
        m.fase = 'mengotong';
        m.waktuFase = 0;
      }

    } else if (m.fase === 'mengotong') {
      _tempatkanSupirDiAmbulan(unit, waktu);
      const tPos = unit.tandu.position;
      const dx = belakangAmb.x - tPos.x;
      const dz = belakangAmb.z - tPos.z;
      const jarak = Math.hypot(dx, dz);
      const sT = Math.min(jarak, 4.4 * langkah);
      const nx = jarak > 0.18 ? tPos.x + (dx / jarak) * sT : belakangAmb.x;
      const nz = jarak > 0.18 ? tPos.z + (dz / jarak) * sT : belakangAmb.z;
      const rotG = jarak > 0.1 ? Math.atan2(dx, dz) : ryAmb;
      const ny = typeof opsi.pijakanDasar === 'function' ? (opsi.pijakanDasar(nx, nz) ?? m.asalKorban.y) : m.asalKorban.y;
      const yTandu = ny + 0.24;
      _susunTimGotongTandu(unit, nx, yTandu, nz, rotG, 'gotong_tandu', waktu);

      if (korban && typeof _aturPosisiDuniaAktor === 'function') {
        _aturPosisiDuniaAktor(korban, nx, yTandu + 0.74, nz, rotG);
        if (typeof animasikan === 'function') animasikan(korban, 'terkapar_tandu', waktu, 1);
      }
      if (unit.perawat) {
        const pP = _duniaDariLokalAmbulan(amb, 0.95, 0, -3.2, 0);
        const sP = _gerakMenuju(unit.perawat, pP.x, pP.z, 4.8, langkah, ny);
        if (typeof animasikan === 'function') animasikan(unit.perawat, sP ? 'diam' : 'jalan', waktu);
      }

      if (jarak <= 0.25) {
        m.fase = 'muat_ambulan';
        m.waktuFase = 0;
      }

    } else if (m.fase === 'muat_ambulan') {
      // Tahap 1: 1 Tim Medis masuk duluan ke kabin; Tahap 2: tarik dari dalam + 2 dorong dari luar; Tahap 3: sisa 2 naik masuk kabin
      _tempatkanSupirDiAmbulan(unit, waktu);
      if (ambData) ambData.aturPintuBelakang(1);
      if (unit.perawat) {
        const pKabinP = _duniaDariLokalAmbulan(amb, 0.78, 0.42, -1.88, -Math.PI / 2);
        _tempatkanAktorDunia(unit.perawat, pKabinP, 'duduk_tunggu', waktu);
      }

      const d1 = 0.75, d2 = 1.60, d3 = 2.35;
      if (m.waktuFase < d1) {
        const f = _smooth(m.waktuFase / d1);
        const pM0 = _duniaDariLokalAmbulan(amb, _lerp(0.32, 0.0, f), _lerp(0.10, 0.48, f), _lerp(-3.1, -0.45, f), f * Math.PI);
        _tempatkanAktorDunia(unit.timMedis[0], pM0, 'naik_ambulan', f);

        const pT = _duniaDariLokalAmbulan(amb, 0, 0.28, -3.6, 0);
        if (unit.tandu) {
          unit.tandu.position.set(pT.x, pT.y, pT.z);
          if (unit.tandu.rotation) unit.tandu.rotation.y = pT.rotY;
        }
        if (korban && typeof _aturPosisiDuniaAktor === 'function') {
          _aturPosisiDuniaAktor(korban, pT.x, pT.y + 0.74, pT.z, pT.rotY);
          if (typeof animasikan === 'function') animasikan(korban, 'terkapar_tandu', waktu, 1);
        }
        for (const [idx, sx] of [[1, -0.34], [2, 0.34]]) {
          const pL = _duniaDariLokalAmbulan(amb, sx, 0.1, -4.65, 0);
          _tempatkanAktorDunia(unit.timMedis[idx], pL, 'gotong_tandu', waktu);
        }
      } else if (m.waktuFase < d2) {
        const f = _smooth((m.waktuFase - d1) / (d2 - d1));
        const lzT = _lerp(-3.6, -1.28, f);
        const lyT = _lerp(0.28, 0.58, f);
        const pT = _duniaDariLokalAmbulan(amb, 0, lyT, lzT, 0);
        if (unit.tandu) {
          unit.tandu.position.set(pT.x, pT.y, pT.z);
          if (unit.tandu.rotation) unit.tandu.rotation.y = pT.rotY;
        }
        if (korban && typeof _aturPosisiDuniaAktor === 'function') {
          _aturPosisiDuniaAktor(korban, pT.x, pT.y + 0.74, pT.z, pT.rotY);
          if (typeof animasikan === 'function') animasikan(korban, 'terkapar_tandu', waktu, 1);
        }
        // Tim Medis #0 di dalam kabin menarik tandu masuk
        const pM0 = _duniaDariLokalAmbulan(amb, -0.45 * f, 0.46, _lerp(-0.45, -0.25, f), Math.PI);
        _tempatkanAktorDunia(unit.timMedis[0], pM0, 'tarik_masuk_tandu', f);
        // Tim Medis #1 & #2 di luar mendorong masuk ke kabin
        for (const [idx, sx] of [[1, -0.34], [2, 0.34]]) {
          const pL = _duniaDariLokalAmbulan(amb, sx, 0.1, _lerp(-4.65, -3.15, f), 0);
          _tempatkanAktorDunia(unit.timMedis[idx], pL, 'dorong_tandu', f);
        }
      } else if (m.waktuFase < d3) {
        const f = _smooth((m.waktuFase - d2) / (d3 - d2));
        const pT = _duniaDariLokalAmbulan(amb, 0, 0.58, -1.28, 0);
        if (unit.tandu) {
          unit.tandu.position.set(pT.x, pT.y, pT.z);
          if (unit.tandu.rotation) unit.tandu.rotation.y = pT.rotY;
        }
        if (korban && typeof _aturPosisiDuniaAktor === 'function') {
          _aturPosisiDuniaAktor(korban, pT.x, pT.y + 0.74, pT.z, pT.rotY);
          if (typeof animasikan === 'function') animasikan(korban, 'terkapar_tandu', waktu, 1);
        }
        const p0 = _duniaDariLokalAmbulan(amb, -0.78, 0.42, -0.68, Math.PI / 2);
        _tempatkanAktorDunia(unit.timMedis[0], p0, 'duduk_tunggu', waktu);
        const p1 = _duniaDariLokalAmbulan(amb, _lerp(0.34, 0.78, f), _lerp(0.10, 0.42, f), _lerp(-3.15, -1.18, f), _lerp(0, -Math.PI / 2, f));
        _tempatkanAktorDunia(unit.timMedis[1], p1, 'naik_ambulan', f);
        const p2 = _duniaDariLokalAmbulan(amb, _lerp(-0.34, -0.78, f), _lerp(0.10, 0.42, f), _lerp(-3.25, -1.68, f), _lerp(0, Math.PI / 2, f));
        _tempatkanAktorDunia(unit.timMedis[2], p2, 'naik_ambulan', f);
      } else {
        if (ambData) ambData.aturPintuBelakang(0);
        m.fase = 'kembali_rs';
        m.waktuFase = 0;
        m.idxJalur = 0;
      }

    } else if (m.fase === 'kembali_rs') {
      _tempatkanSupirDiAmbulan(unit, waktu);
      _posisikanKruDiKabinAmbulan(unit, waktu);
      const pT = _duniaDariLokalAmbulan(amb, 0, 0.58, -1.28, 0);
      if (unit.tandu) {
        unit.tandu.visible = true;
        unit.tandu.position.set(pT.x, pT.y, pT.z);
        if (unit.tandu.rotation) unit.tandu.rotation.y = pT.rotY;
      }
      if (korban && typeof _aturPosisiDuniaAktor === 'function') {
        _aturPosisiDuniaAktor(korban, pT.x, pT.y + 0.74, pT.z, pT.rotY);
        if (typeof animasikan === 'function') animasikan(korban, 'terkapar_tandu', waktu, 1);
      }
      const sampaiRS = _gerakAmbulanDiJalur(unit, m.jalurPulang, langkah, 18.0, opsi);
      if (sampaiRS) {
        amb.position.set(unit.posRumahSakit.x, unit.posRumahSakit.y, unit.posRumahSakit.z);
        if (amb.rotation) amb.rotation.y = unit.posRumahSakit.rotY || Math.PI / 2;
        if (typeof sinkronKotakKendaraan === 'function') sinkronKotakKendaraan(amb);
        if (ambData) {
          ambData.aturSirine(false);
          ambData.aturPintuBelakang(1);
        }
        m.fase = 'turun_ambulan';
        m.waktuFase = 0;
        m.idxBlankarKeluar = 0;
        m.blankarKeluarSampai = false;
      }

    } else if (m.fase === 'turun_ambulan') {
      // Supir ke Kursi Standby; Resepsionis mendorong blankar keluar RS; 2 Tim Medis turun duluan menampung tandu -> 1 turun -> pindah
      _tempatkanSupirStandbyAtauTunggu(unit, waktu, opsi);
      if (ambData) ambData.aturPintuBelakang(1);

      if (!m.blankarKeluarSampai) {
        m.blankarKeluarSampai = _gerakBlankarDiJalur(unit, m.jalurBlankarKeluar, 'idxBlankarKeluar', langkah, 5.4, 'dorong_blankar', waktu);
      } else {
        _posisikanResepsionisDorongBlankar(unit, 149.2, 0.1, -88.0, 0, 'diam', waktu);
      }

      const d1 = 0.65, d2 = 1.40, d3 = 2.05;
      if (m.waktuFase < d1) {
        const f = _smooth(m.waktuFase / d1);
        const p1 = _duniaDariLokalAmbulan(amb, _lerp(0.78, 0.34, f), _lerp(0.42, 0.10, f), _lerp(-1.18, -3.55, f), _lerp(-Math.PI / 2, 0, f));
        _tempatkanAktorDunia(unit.timMedis[1], p1, 'naik_ambulan', f);
        const p2 = _duniaDariLokalAmbulan(amb, _lerp(-0.78, -0.34, f), _lerp(0.42, 0.10, f), _lerp(-1.68, -3.55, f), _lerp(Math.PI / 2, 0, f));
        _tempatkanAktorDunia(unit.timMedis[2], p2, 'naik_ambulan', f);
        const p0 = _duniaDariLokalAmbulan(amb, 0, 0.46, -0.35, Math.PI);
        _tempatkanAktorDunia(unit.timMedis[0], p0, 'diam', waktu);
        const pT = _duniaDariLokalAmbulan(amb, 0, 0.58, -1.28, 0);
        if (unit.tandu) { unit.tandu.position.set(pT.x, pT.y, pT.z); if (unit.tandu.rotation) unit.tandu.rotation.y = pT.rotY; }
        if (korban && typeof _aturPosisiDuniaAktor === 'function') _aturPosisiDuniaAktor(korban, pT.x, pT.y + 0.74, pT.z, pT.rotY);
      } else if (m.waktuFase < d2) {
        const f = _smooth((m.waktuFase - d1) / (d2 - d1));
        const pT = _duniaDariLokalAmbulan(amb, 0, _lerp(0.58, 0.24, f), _lerp(-1.28, -3.85, f), 0);
        if (unit.tandu) { unit.tandu.position.set(pT.x, pT.y, pT.z); if (unit.tandu.rotation) unit.tandu.rotation.y = pT.rotY; }
        if (korban && typeof _aturPosisiDuniaAktor === 'function') _aturPosisiDuniaAktor(korban, pT.x, pT.y + 0.74, pT.z, pT.rotY);
        const p0 = _duniaDariLokalAmbulan(amb, 0, _lerp(0.46, 0.42, f), _lerp(-0.35, -2.55, f), Math.PI);
        _tempatkanAktorDunia(unit.timMedis[0], p0, 'dorong_tandu', f);
        for (const [idx, sx] of [[1, -0.34], [2, 0.34]]) {
          const pL = _duniaDariLokalAmbulan(amb, sx, 0.1, _lerp(-3.55, -4.90, f), Math.PI);
          _tempatkanAktorDunia(unit.timMedis[idx], pL, 'tarik_masuk_tandu', f);
        }
      } else if (m.waktuFase < d3) {
        const f = _smooth((m.waktuFase - d2) / (d3 - d2));
        const pTargetT = { x: _lerp(belakangAmb.x, 147.8, f), y: 0.24, z: _lerp(belakangAmb.z, -88.0, f) };
        const rotT = Math.atan2(147.8 - belakangAmb.x, -88.0 - belakangAmb.z);
        _susunTimGotongTandu(unit, pTargetT.x, pTargetT.y, pTargetT.z, rotT, f < 0.3 ? 'naik_ambulan' : 'gotong_tandu', waktu);
        if (korban && typeof _aturPosisiDuniaAktor === 'function') _aturPosisiDuniaAktor(korban, pTargetT.x, pTargetT.y + 0.74, pTargetT.z, rotT);
        if (unit.perawat) {
          _gerakMenuju(unit.perawat, 148.6, -91.2, 5.4, langkah, 0.1);
          if (typeof animasikan === 'function') animasikan(unit.perawat, 'jalan', waktu);
        }
      } else if (m.blankarKeluarSampai) {
        if (ambData) ambData.aturPintuBelakang(0);
        m.fase = 'pindah_ke_blankar';
        m.waktuFase = 0;
      }

    } else if (m.fase === 'pindah_ke_blankar') {
      // Tim Medis mengangkat pasien dari tandu ke atas blankar secara realistis
      _tempatkanSupirStandbyAtauTunggu(unit, waktu, opsi);
      _posisikanResepsionisDorongBlankar(unit, 149.2, 0.1, -88.0, 0, 'diam', waktu);
      const durPindah = 1.05;
      const p = _smooth(Math.min(1, m.waktuFase / durPindah));
      const lengkung = Math.sin(p * Math.PI) * 0.45;
      if (unit.tandu) { unit.tandu.position.set(147.8, 0.14, -88.0); if (unit.tandu.rotation) unit.tandu.rotation.y = 0; }
      for (let k = 0; k < unit.timMedis.length && k < 3; k++) {
        _tempatkanAktorDunia(unit.timMedis[k], { x: 148.5, y: 0.1, z: -88.7 + k * 0.7, rotY: Math.PI / 2 }, 'angkat_pasien', p);
      }
      if (korban && typeof _aturPosisiDuniaAktor === 'function') {
        _aturPosisiDuniaAktor(korban, _lerp(147.8, 149.2, p), _lerp(0.88, 0.86, p) + lengkung, -88.0, 0);
        if (typeof animasikan === 'function') animasikan(korban, 'terkapar_tandu', waktu, 1);
      }
      if (unit.perawat) {
        _gerakMenuju(unit.perawat, unit.posPerawatAwal.x, unit.posPerawatAwal.z, 5.8, langkah, 0.1);
        if (typeof animasikan === 'function') animasikan(unit.perawat, 'jalan', waktu);
      }
      if (m.waktuFase >= durPindah) {
        m.fase = 'dorong_blankar_rs';
        m.waktuFase = 0;
        m.idxBlankarMasuk = 0;
        m.idxTanduPulang = 0;
        m.blankarMasukSampai = false;
        m.tanduPulangSampai = false;
      }

    } else if (m.fase === 'dorong_blankar_rs') {
      // Resepsionis mendorong blankar melewati pintu RS menuju Kamar Periksa Dokter; Tim Medis mengembalikan tandu ke Ruang Tim Medis
      _tempatkanSupirStandbyAtauTunggu(unit, waktu, opsi);
      if (!m.blankarMasukSampai) {
        m.blankarMasukSampai = _gerakBlankarDiJalur(unit, m.jalurBlankarMasuk, 'idxBlankarMasuk', langkah, 5.2, 'dorong_blankar', waktu);
      } else {
        _posisikanResepsionisDorongBlankar(unit, unit.posRanjangRS.x + 1.45, 0.1, unit.posRanjangRS.z, 0, 'diam', waktu);
      }
      const bPos = unit.blankar.position;
      if (korban && typeof _aturPosisiDuniaAktor === 'function') {
        const bRot = (unit.blankar.rotation && unit.blankar.rotation.y) || 0;
        _aturPosisiDuniaAktor(korban, bPos.x, bPos.y + 0.76, bPos.z, bRot);
        if (typeof animasikan === 'function') animasikan(korban, 'terkapar_tandu', waktu, 1);
      }
      if (!m.tanduPulangSampai) {
        const tp = unit.tandu.position;
        const wpt = m.jalurTanduPulangRS[Math.min(m.idxTanduPulang, m.jalurTanduPulangRS.length - 1)];
        const dx = wpt.x - tp.x, dz = wpt.z - tp.z;
        const j = Math.hypot(dx, dz);
        if (j <= 0.28) {
          if (m.idxTanduPulang + 1 < m.jalurTanduPulangRS.length) m.idxTanduPulang += 1;
          else m.tanduPulangSampai = true;
        } else {
          const st = Math.min(j, 5.2 * langkah);
          _susunTimGotongTandu(unit, tp.x + (dx / j) * st, 0.22, tp.z + (dz / j) * st, Math.atan2(dx, dz), 'gotong_tandu', waktu);
        }
      } else {
        unit.tandu.position.set(unit.posTanduAwal.x, unit.posTanduAwal.y, unit.posTanduAwal.z);
        if (unit.tandu.rotation) unit.tandu.rotation.y = unit.posTanduAwal.rotY || 0;
        for (let k = 0; k < unit.timMedis.length; k++) {
          const pt = unit.posRuangTimMedis[k] || unit.posRuangTimMedis[0];
          _tempatkanAktorDunia(unit.timMedis[k], pt, pt.duduk ? 'duduk_tunggu' : 'diam', waktu + k * 0.35);
        }
      }
      if (unit.perawat) {
        const pSamp = _gerakMenuju(unit.perawat, unit.posRanjangRS.x, unit.posRanjangRS.z + 1.45, 5.5, langkah, 0.1);
        if (typeof animasikan === 'function') animasikan(unit.perawat, pSamp ? 'diam' : 'jalan', waktu);
      }
      if (m.blankarMasukSampai && m.tanduPulangSampai) {
        m.fase = 'pindah_ke_ranjang';
        m.waktuFase = 0;
      }

    } else if (m.fase === 'pindah_ke_ranjang') {
      // Gerakan realistis memindahkan pasien dari blankar ke ranjang pasien dokter di Kamar Periksa
      _tempatkanSupirStandbyAtauTunggu(unit, waktu, opsi);
      const durPindahR = 0.95;
      const p = _smooth(Math.min(1, m.waktuFase / durPindahR));
      const lengkung = Math.sin(p * Math.PI) * 0.42;
      _posisikanResepsionisDorongBlankar(unit, unit.posRanjangRS.x + 1.45, 0.1, unit.posRanjangRS.z, 0, 'angkat_pasien', p);
      if (unit.perawat) {
        _tempatkanAktorDunia(unit.perawat, { x: unit.posRanjangRS.x + 0.65, y: 0.1, z: unit.posRanjangRS.z - 1.35, rotY: 0 }, 'angkat_pasien', p);
      }
      for (let k = 0; k < unit.timMedis.length; k++) {
        const pt = unit.posRuangTimMedis[k] || unit.posRuangTimMedis[0];
        _tempatkanAktorDunia(unit.timMedis[k], pt, pt.duduk ? 'duduk_tunggu' : 'diam', waktu + k * 0.35);
      }
      if (korban && typeof _aturPosisiDuniaAktor === 'function') {
        _aturPosisiDuniaAktor(korban, _lerp(unit.posRanjangRS.x + 1.45, unit.posRanjangRS.x, p), _lerp(0.86, 0.78, p) + lengkung, unit.posRanjangRS.z, 0);
        if (typeof animasikan === 'function') animasikan(korban, 'pasien_dirawat', waktu, 1);
      }
      if (m.waktuFase >= durPindahR) {
        m.fase = 'perawatan_rs';
        m.waktuFase = 0;
      }

    } else if (m.fase === 'perawatan_rs') {
      // Supir di Kursi Standby, 3 Tim Medis di Ruang Tim Medis, Resepsionis & blankar kembali ke Lobi
      _tempatkanSupirStandbyAtauTunggu(unit, waktu, opsi);
      _tempatkanAktorDunia(unit.resepsionis, unit.posResepsionis, 'diam', waktu);
      if (unit.blankar && unit.blankar.position) {
        unit.blankar.position.set(unit.posBlankarAwal.x, unit.posBlankarAwal.y, unit.posBlankarAwal.z);
        if (unit.blankar.rotation) unit.blankar.rotation.y = unit.posBlankarAwal.rotY || 0;
      }
      if (unit.tandu && unit.tandu.position) {
        unit.tandu.visible = true;
        unit.tandu.position.set(unit.posTanduAwal.x, unit.posTanduAwal.y, unit.posTanduAwal.z);
        if (unit.tandu.rotation) unit.tandu.rotation.y = unit.posTanduAwal.rotY || 0;
      }
      for (let k = 0; k < unit.timMedis.length; k++) {
        const pt = unit.posRuangTimMedis[k] || unit.posRuangTimMedis[0];
        _tempatkanAktorDunia(unit.timMedis[k], pt, pt.duduk ? 'duduk_tunggu' : 'diam', waktu + k * 0.35);
      }

      if (unit.dokter && unit.dokter.position) {
        unit.dokter.position.set(unit.posRanjangRS.x - 0.95, 0.1, unit.posRanjangRS.z - 0.15);
        if (unit.dokter.rotation) unit.dokter.rotation.y = Math.PI / 2;
        if (unit.dokter.userData && unit.dokter.userData.alatStetoskop) unit.dokter.userData.alatStetoskop.visible = true;
        if (typeof animasikan === 'function') animasikan(unit.dokter, 'dokter_stetoskop', waktu);
      }
      if (unit.perawat && unit.perawat.position) {
        unit.perawat.visible = true;
        unit.perawat.position.set(unit.posRanjangRS.x + 0.95, 0.1, unit.posRanjangRS.z - 0.10);
        if (unit.perawat.rotation) unit.perawat.rotation.y = -Math.PI / 2;
        if (unit.perawat.userData && unit.perawat.userData.alatInfus) unit.perawat.userData.alatInfus.visible = true;
        if (typeof animasikan === 'function') animasikan(unit.perawat, 'suster_infus', waktu);
      }
      if (korban && typeof _aturPosisiDuniaAktor === 'function') {
        _aturPosisiDuniaAktor(korban, unit.posRanjangRS.x, 0.78, unit.posRanjangRS.z, 0);
        if (typeof animasikan === 'function') animasikan(korban, 'pasien_dirawat', waktu);
      }

      if (m.waktuFase >= 1.8 && target) {
        target.memar = false;
        target.terluka = false;
        target.hp = target.hpMaks;
        target.hitCount = 0;
        target.hitJatuhCount = 0;
      }

      if (m.waktuFase >= 2.4) {
        if (unit.dokter && unit.dokter.userData && unit.dokter.userData.alatStetoskop) unit.dokter.userData.alatStetoskop.visible = false;
        if (unit.perawat && unit.perawat.userData && unit.perawat.userData.alatInfus) unit.perawat.userData.alatInfus.visible = false;
        // Jika korban adalah warga sipil NPC (terdaftar di DAFTAR_NPC_AI) yang berstatus TEWAS & fitur auto pemakaman aktif,
        // teruskan ke Ruang Jenazah RS -> prosesi pemakaman 14 fase! (Pingsan/Penjahat/Polisi/Hansip tetap pulih normal.)
        const adalahWargaSipil = !!(korban && (
          (typeof DAFTAR_NPC_AI !== 'undefined' && DAFTAR_NPC_AI.some(n => n && n.karakter === korban)) ||
          (typeof apakahAktorTukangParkir === 'function' && apakahAktorTukangParkir(korban))
        ));
        const dikecualikan = !!(
          !target || target.tanpaPemakaman ||
          (korban && korban.userData && (korban.userData.peranPenjahat || korban.userData.peranPolisi || korban.userData.peranHansip || korban.userData.entriTrafficMotor))
        );
        if (m.statusAwalKorban === 'tewas' && adalahWargaSipil && !dikecualikan &&
            typeof terimaJenazahDariMedis === 'function' && terimaJenazahDariMedis(target, { alasan: 'Korban tewas dirujuk dari IGD RS' })) {
          unit.totalEvakuasi += 1;
          unit.misi = null;
          continue;
        }
        m.fase = 'pasien_bangun';
        m.waktuFase = 0;
      }

    } else if (m.fase === 'pasien_bangun') {
      // Pasien sadar bangun duduk dari ranjang/blankar lalu turun ke lantai dan bersiap berjalan keluar pintu depan RS
      _tempatkanSupirStandbyAtauTunggu(unit, waktu, opsi);
      _tempatkanAktorDunia(unit.resepsionis, unit.posResepsionis, 'diam', waktu);
      _tempatkanAktorDunia(unit.dokter, unit.posDokterAwal, 'diam', waktu);
      _tempatkanAktorDunia(unit.perawat, unit.posPerawatAwal, 'diam', waktu);
      for (let k = 0; k < unit.timMedis.length; k++) {
        const pt = unit.posRuangTimMedis[k] || unit.posRuangTimMedis[0];
        _tempatkanAktorDunia(unit.timMedis[k], pt, pt.duduk ? 'duduk_tunggu' : 'diam', waktu + k * 0.35);
      }

      const durBangun = 1.35;
      const p = Math.min(1, m.waktuFase / durBangun);
      if (korban && typeof _aturPosisiDuniaAktor === 'function') {
        const turunF = p >= 0.46 ? _smooth((p - 0.46) / 0.54) : 0;
        const px = _lerp(unit.posRanjangRS.x, unit.posRanjangRS.x + 1.15, turunF);
        const py = _lerp(0.78, 0.10, turunF);
        _aturPosisiDuniaAktor(korban, px, py, unit.posRanjangRS.z, 0);
        if (typeof animasikan === 'function') animasikan(korban, 'pasien_bangun_blankar', p, langkah);
      }

      if (m.waktuFase >= durBangun) {
        if (target && korban) {
          if (typeof _aturPosisiDuniaAktor === 'function') {
            _aturPosisiDuniaAktor(korban, unit.posRanjangRS.x + 1.15, 0.1, unit.posRanjangRS.z, Math.PI / 2);
          }
          const adalahPolisiAtauHansip = !!(korban.userData && (korban.userData.peranPolisi || korban.userData.peranHansip));
          const adalahPenjahat = !!(korban.userData && korban.userData.peranPenjahat);
          const adalahPengemudiTraffic = !!(korban.userData && korban.userData.entriTrafficMotor);
          const punyaPengejaranTertunda = adalahPolisiAtauHansip && (
            (typeof apakahAktorBertugasPolisi === 'function' && apakahAktorBertugasPolisi(korban)) ||
            (typeof apakahAktorBertugasHansip === 'function' && apakahAktorBertugasHansip(korban))
          );
          // Penjahat & pengendara motor korban laka keluar pintu depan RS (pengemudi langsung jalan ke Kantor Polisi mengambil motornya!)
          const asalPenjaraKantorPolisi = target.asalDunia && target.asalDunia.x >= 134 && target.asalDunia.x <= 156 && target.asalDunia.z <= -176;
          const hentiKeluarRS = punyaPengejaranTertunda || adalahPenjahat || asalPenjaraKantorPolisi || adalahPengemudiTraffic;
          // Rute pulang melewati pintu Kamar Periksa (144.6, -100.4) -> Lobi -> Pintu Depan RS (150, -94.2) -> lurus keluar kanopi & bebas dari Ambulan (z = -76.5) -> Jalan -> Tempat Asal
          const ruteLuar = hentiKeluarRS
            ? []
            : (typeof rencanakanRuteKeluarMasuk === 'function'
              ? rencanakanRuteKeluarMasuk({ x: 150.0, z: -76.5 }, target.asalDunia)
              : _buatJalurAmbulan({ x: 150.0, z: -76.5 }, target.asalDunia));
          target.hentiDiDepanRS = hentiKeluarRS;
          if (adalahPenjahat || asalPenjaraKantorPolisi || adalahPengemudiTraffic) {
            target.asalDunia = { x: 150.0, y: 0.1, z: -76.5, rotY: 0 };
          }
          target.jalurPulang = [
            { x: 141.6, z: -100.4 },
            { x: 144.6, z: -100.4 },
            { x: 150.0, z: -98.5 },
            { x: 150.0, z: -94.2 },
            { x: 150.0, z: -90.5 },
            { x: 150.0, z: -85.0 },
            { x: 150.0, z: -76.5 },
            ...ruteLuar
          ];
          target.indeksPulang = 0;
          target.status = 'sembuh_pulang';
          target.sudahPanggilMedis = false;
          target.timerMedisTunggu = 0;
        }
        unit.totalEvakuasi += 1;
        unit.misi = null;
      }
    }
  }
  const aktifUnit = DAFTAR_UNIT_MEDIS.find(u => !!u.misi);
  return {
    aktif: !!aktifUnit,
    fase: aktifUnit ? aktifUnit.misi.fase : 'siaga'
  };
}
