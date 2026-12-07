// ============================================================================
// PEMBUAT JALAN SETAPAK ORGANIK & SEAMLESS (dunia/jalan_setapak.js)
// Menghaluskan belokan setapak, memakai tutup ujung melengkung anti-lubang bukit
// dengan cincin tengah, menyatu rapat di bawah tepi pelat pondasi & jalan beraspal
// tanpa celah segitiga rumput, serta mendaftarkan kotak kolisi koridor setapak.
// ============================================================================

const ATURAN_JALAN_SETAPAK = {
  radiusBelok: 7.5,
  segmenBelok: 10,
  panjangLangkah: 1.0,
  lebarBahu: 0.48,
  turunBahu: -0.14,
  warnaTengah: 0xb19168,
  warnaBahu: 0x8d7653,
  warnaBatu: 0x7c7f82
};

function haluskanJalurSetapak(titik, radius = 7.5, segmen = 10) {
  if (typeof haluskanKurvaJalan === 'function') {
    return haluskanKurvaJalan(titik, radius, segmen);
  }
  if (typeof haluskanJalurJalanRaya === 'function') {
    return haluskanJalurJalanRaya(titik, radius, segmen);
  }
  return titik ? titik.slice() : [];
}

function buatJalanSetapak(THREE, alat, { daftarJalan, aturanJenis, tinggiTanah, fungsiJaringTanah, fungsiDiJembatan, bahan }) {
  const { benda, segiEmpat, ambilMatJalan } = alat;
  const segiTiga = alat.segiTiga || ((w, o, a, b, c) => segiEmpat(w, o, a, a, b, c));
  const catatKolisi = typeof tambahKolisi3D === 'function' ? tambahKolisi3D : null;
  const A = ATURAN_JALAN_SETAPAK;
  const cfg = aturanJenis.setapak;
  if (!cfg) return;
  const { lebar, warna, angkat, offset } = cfg;
  const mukaAir = typeof MUKA_AIR !== 'undefined' ? MUKA_AIR : -1.2;
  const geoBatu = typeof THREE.DodecahedronGeometry === 'function' ? new THREE.DodecahedronGeometry(0.15, 0) : new THREE.BoxGeometry(0.26, 0.12, 0.22);
  const matBatu = bahan(A.warnaBatu);

  // Jarak masuk (positif = di dalam pelat pondasi lengkung yang cocok 1:1 dengan dasar_pondasi.js)
  const jarakMasukLahan = (x, z) => {
    if (typeof LOKASI_PETA === 'undefined') return -999;
    let maksMasuk = -999;
    for (let i = 0; i < LOKASI_PETA.length; i++) {
      const L = LOKASI_PETA[i];
      if (!L.r) continue;
      const hw = (L.w || L.r * 2) * 0.5;
      const hd = (L.d || L.r * 2) * 0.5;
      const r = Math.min(2.2, hw * 0.35, hd * 0.35);
      const ax = Math.abs(x - L.x);
      const az = Math.abs(z - L.z);
      const qx = Math.max(0, ax - (hw - r));
      const qz = Math.max(0, az - (hd - r));
      const masuk = (qx === 0 && qz === 0)
        ? Math.min(hw - ax, hd - az)
        : (r - Math.hypot(qx, qz));
      if (masuk > maksMasuk) maksMasuk = masuk;
    }
    return maksMasuk;
  };

  // Hitung jalur jalan raya/tol halus sekali untuk pemangkasan dan penyelipan mulus
  const jalurBesarHalus = [];
  for (const [j, seg] of daftarJalan) {
    if (j === 'setapak') continue;
    const hw = ((aturanJenis[j] && aturanJenis[j].lebar) || 8) * 0.5;
    const hAngkat = (aturanJenis[j] && aturanJenis[j].angkat) || 0.20;
    const halusSeg = typeof haluskanJalurJalanRaya === 'function'
      ? haluskanJalurJalanRaya(seg, j === 'tol' ? 14 : 9, 10)
      : seg;
    jalurBesarHalus.push({ hw, angkat: hAngkat, seg: halusSeg });
  }

  const infoJalanBesar = (x, z) => {
    let maksMasuk = -999;
    let targetAngkat = 0.20;
    if (typeof jarakRuas !== 'function') return { masuk: maksMasuk, angkat: targetAngkat };
    for (let k = 0; k < jalurBesarHalus.length; k++) {
      const jb = jalurBesarHalus[k];
      for (let i = 1; i < jb.seg.length; i++) {
        const masuk = jb.hw - jarakRuas(x, z, jb.seg[i - 1], jb.seg[i]);
        if (masuk > maksMasuk) {
          maksMasuk = masuk;
          targetAngkat = jb.angkat;
        }
      }
    }
    return { masuk: maksMasuk, angkat: targetAngkat };
  };

  for (const [jenis, mentah] of daftarJalan) {
    if (jenis !== 'setapak') continue;
    const defJalan = typeof DAFTAR_JALAN !== 'undefined' ? DAFTAR_JALAN.find(d => d.titik === mentah) : null;
    const rBelok = (defJalan && defJalan.radiusTikungan) || A.radiusBelok;
    const kurva = haluskanJalurSetapak(mentah, rBelok, A.segmenBelok);
    const pts = [];
    for (let i = 1; i < kurva.length; i++) {
      const [ax, az] = kurva[i - 1], [bx, bz] = kurva[i];
      const len = Math.hypot(bx - ax, bz - az);
      if (len < 0.01) continue;
      const n = Math.max(1, Math.ceil(len / A.panjangLangkah));
      const awal = i === 1 ? 0 : 1;
      for (let k = awal; k <= n; k++) {
        const f = k / n;
        pts.push([ax + (bx - ax) * f, az + (bz - az) * f]);
      }
    }
    if (pts.length < 2) continue;

    const normal = typeof hitungFrameKurvaJalan === 'function' ? hitungFrameKurvaJalan(pts) : [];

    const setengah = lebar / 2;
    const tepiBahu = setengah + A.lebarBahu;
    const tinggiTitikSetapak = (px, pz, x, z, naik = 0, luar = false) => {
      const yTitik = Math.max(fungsiJaringTanah(x, z, tinggiTanah), mukaAir);
      const masukLahan = jarakMasukLahan(x, z);
      const { masuk: masukAspal, angkat: angkatAspal } = infoJalanBesar(x, z);

      if (luar) {
        const ySisi = masukLahan > -0.25 ? Math.min(yTitik, 0.04) : yTitik;
        const ySisiJalan = masukAspal > -0.75 ? Math.min(ySisi, yTitik + angkatAspal - 0.14) : ySisi;
        return ySisiJalan + naik;
      }

      const yPusat = Math.max(fungsiJaringTanah(px, pz, tinggiTanah), mukaAir);
      const yBasis = Math.max(yTitik, yPusat - 0.02);
      let tinggiTambah = angkat;
      if (masukLahan > -0.15) {
        // Selipkan tipis di bawah bibir atas pelat pondasi (0.08m) agar rata menyambung tanpa celah segitiga atau lidah menonjol
        tinggiTambah = masukLahan > 0.12 ? 0.064 : 0.074;
      } else if (masukAspal > -0.70) {
        // Selipkan di bawah lapisan aspal & bahu jalan raya (0.20m) sehingga tepi diagonal 100% rapat
        tinggiTambah = Math.min(angkat, angkatAspal - 0.06);
      }
      return yBasis + tinggiTambah + naik;
    };

    const titikSetapak = (idx, geser, naik = 0, luar = false) => {
      const [px, pz] = pts[idx];
      const [nx, nz] = normal[idx];
      const x = px + nx * geser;
      const z = pz + nz * geser;
      return [x, tinggiTitikSetapak(px, pz, x, z, naik, luar), z];
    };

    // Tutup ujung membulat mengikuti kontur lereng bukit dengan cincin tengah agar tidak berlubang/sobek di lereng curam
    const buatTutupMedan = (idx, arahKeluar) => {
      const [ux, uz] = pts[idx];
      if (tinggiTanah(ux, uz) < -0.7 || fungsiDiJembatan(ux, uz)) return;
      if (jarakMasukLahan(ux, uz) > 0.45 || infoJalanBesar(ux, uz).masuk > 0.70) return;
      const [nx, nz] = normal[idx];
      const fx = arahKeluar * nz;
      const fz = arahKeluar * -nx;
      const rMid = setengah * 0.50;
      const seg = 10;

      // Cari puncak lokal medan di sekitar ujung agar pusat & cincin tengah tidak tertembus punggungan jaring tanah 4x4m
      let maksPunggung = Math.max(fungsiJaringTanah(ux, uz, tinggiTanah), mukaAir);
      for (let s = 0; s <= 4; s++) {
        const ang = -Math.PI * 0.5 + (s / 4) * Math.PI;
        const gx = ux + (fx * Math.cos(ang) + nx * Math.sin(ang)) * rMid;
        const gz = uz + (fz * Math.cos(ang) + nz * Math.sin(ang)) * rMid;
        maksPunggung = Math.max(maksPunggung, fungsiJaringTanah(gx, gz, tinggiTanah));
      }
      const yPusat = Math.max(tinggiTitikSetapak(ux, uz, ux, uz, 0.010, false), maksPunggung + angkat + 0.015);
      const pusatAtas = [ux, yPusat, uz];

      for (let s = 0; s < seg; s++) {
        const a0 = -Math.PI * 0.5 + (s / seg) * Math.PI;
        const a1 = -Math.PI * 0.5 + ((s + 1) / seg) * Math.PI;
        const arah = (ang) => {
          const c = Math.cos(ang), sn = Math.sin(ang);
          return [fx * c + nx * sn, fz * c + nz * sn];
        };
        const [d0x, d0z] = arah(a0);
        const [d1x, d1z] = arah(a1);
        const m0x = ux + d0x * rMid, m0z = uz + d0z * rMid;
        const m1x = ux + d1x * rMid, m1z = uz + d1z * rMid;
        const p0x = ux + d0x * setengah, p0z = uz + d0z * setengah;
        const p1x = ux + d1x * setengah, p1z = uz + d1z * setengah;
        const o0x = ux + d0x * tepiBahu, o0z = uz + d0z * tepiBahu;
        const o1x = ux + d1x * tepiBahu, o1z = uz + d1z * tepiBahu;

        const vM0 = [m0x, Math.max(tinggiTitikSetapak(ux, uz, m0x, m0z, 0.008, false), (yPusat + tinggiTitikSetapak(ux, uz, p0x, p0z, 0, false)) * 0.5 + 0.012), m0z];
        const vM1 = [m1x, Math.max(tinggiTitikSetapak(ux, uz, m1x, m1z, 0.008, false), (yPusat + tinggiTitikSetapak(ux, uz, p1x, p1z, 0, false)) * 0.5 + 0.012), m1z];
        const vP0 = [p0x, tinggiTitikSetapak(ux, uz, p0x, p0z, 0, false), p0z];
        const vP1 = [p1x, tinggiTitikSetapak(ux, uz, p1x, p1z, 0, false), p1z];
        const vO0 = [o0x, tinggiTitikSetapak(ux, uz, o0x, o0z, A.turunBahu, true), o0z];
        const vO1 = [o1x, tinggiTitikSetapak(ux, uz, o1x, o1z, A.turunBahu, true), o1z];

        segiTiga(warna, offset, pusatAtas, vM0, vM1);
        segiEmpat(warna, offset, vM0, vM1, vP0, vP1);
        segiEmpat(A.warnaBahu, offset + 1, vP0, vP1, vO0, vO1);
      }
    };

    buatTutupMedan(0, -1);
    buatTutupMedan(pts.length - 1, 1);

    let kolisiAwal = null;
    let kolisiAkhir = null;
    let dirPrev = null;
    const buangKolisi = () => {
      if (!catatKolisi || !kolisiAwal || !kolisiAkhir) {
        kolisiAwal = null;
        kolisiAkhir = null;
        dirPrev = null;
        return;
      }
      const dx = kolisiAkhir[0] - kolisiAwal[0];
      const dz = kolisiAkhir[2] - kolisiAwal[2];
      const lenSeg = Math.hypot(dx, dz);
      if (lenSeg > 0.35) {
        const cx = (kolisiAwal[0] + kolisiAkhir[0]) * 0.5;
        const cz = (kolisiAwal[2] + kolisiAkhir[2]) * 0.5;
        const yAtas = (kolisiAwal[1] + kolisiAkhir[1]) * 0.5;
        const miring = Math.abs(kolisiAkhir[1] - kolisiAwal[1]) > 0.08;
        catatKolisi(cx, yAtas - 0.30, cz, lebar, 0.30, lenSeg, {
          kategori: 'jalan',
          rotY: Math.atan2(dx, dz),
          kemiringan: miring
        });
      }
      kolisiAwal = null;
      kolisiAkhir = null;
      dirPrev = null;
    };

    for (let i = 0; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) * 0.5;
      const mz = (pts[i][1] + pts[i + 1][1]) * 0.5;
      if (tinggiTanah(mx, mz) < -0.7 || fungsiDiJembatan(mx, mz)) {
        buangKolisi();
        continue;
      }
      // Hanya pangkas jika ujung-ujung dan titik tengah benar-benar sudah menyelip jauh di dalam pelat pondasi atau jalan aspal
      const dalamSemuaLahan =
        jarakMasukLahan(pts[i][0], pts[i][1]) > 0.65 &&
        jarakMasukLahan(mx, mz) > 0.65 &&
        jarakMasukLahan(pts[i + 1][0], pts[i + 1][1]) > 0.65;
      const dalamSemuaJalan =
        infoJalanBesar(pts[i][0], pts[i][1]).masuk > 0.90 &&
        infoJalanBesar(mx, mz).masuk > 0.90 &&
        infoJalanBesar(pts[i + 1][0], pts[i + 1][1]).masuk > 0.90;
      if (dalamSemuaLahan || dalamSemuaJalan) {
        buangKolisi();
        continue;
      }

      const y0 = tinggiTitikSetapak(pts[i][0], pts[i][1], pts[i][0], pts[i][1], 0, false);
      const y1 = tinggiTitikSetapak(pts[i + 1][0], pts[i + 1][1], pts[i + 1][0], pts[i + 1][1], 0, false);
      const dxi = pts[i + 1][0] - pts[i][0];
      const dzi = pts[i + 1][1] - pts[i][1];
      const li = Math.hypot(dxi, dzi) || 1;
      const uxi = dxi / li, uzi = dzi / li;
      if (kolisiAwal && dirPrev) {
        const dotDir = dirPrev[0] * uxi + dirPrev[1] * uzi;
        const panjNow = Math.hypot(pts[i + 1][0] - kolisiAwal[0], pts[i + 1][1] - kolisiAwal[2]);
        if (dotDir < 0.996 || panjNow > 6.5 || Math.abs(y1 - kolisiAwal[1]) > 0.25) {
          buangKolisi();
        }
      }
      if (!kolisiAwal) kolisiAwal = [pts[i][0], y0, pts[i][1]];
      kolisiAkhir = [pts[i + 1][0], y1, pts[i + 1][1]];
      dirPrev = [uxi, uzi];

      segiEmpat(A.warnaBahu, offset + 1,
        titikSetapak(i, -tepiBahu, A.turunBahu, true), titikSetapak(i + 1, -tepiBahu, A.turunBahu, true),
        titikSetapak(i, -setengah, 0), titikSetapak(i + 1, -setengah, 0)
      );
      segiEmpat(A.warnaBahu, offset + 1,
        titikSetapak(i, setengah, 0), titikSetapak(i + 1, setengah, 0),
        titikSetapak(i, tepiBahu, A.turunBahu, true), titikSetapak(i + 1, tepiBahu, A.turunBahu, true)
      );

      segiEmpat(warna, offset,
        titikSetapak(i, -setengah, 0), titikSetapak(i + 1, -setengah, 0),
        titikSetapak(i, setengah, 0), titikSetapak(i + 1, setengah, 0)
      );
      segiEmpat(A.warnaTengah, offset - 1,
        titikSetapak(i, -setengah * 0.52, 0.004), titikSetapak(i + 1, -setengah * 0.52, 0.004),
        titikSetapak(i, setengah * 0.52, 0.004), titikSetapak(i + 1, setengah * 0.52, 0.004)
      );

      if (i % 6 === 2 && jarakMasukLahan(mx, mz) < -0.55 && infoJalanBesar(mx, mz).masuk < -0.60) {
        const sisi = (i % 2 === 0) ? 1 : -1;
        const [bx, by, bz] = titikSetapak(i, sisi * (setengah + 0.16), -0.04, true);
        const batu = benda(geoBatu, matBatu, bx, by + 0.06, bz);
        if (batu.scale) batu.scale.set(1.05, 0.50, 1.25);
        if (batu.rotation) batu.rotation.y = i * 0.8;
      }
    }
    buangKolisi();
  }
}
