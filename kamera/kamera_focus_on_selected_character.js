// ============================================================================
// SISTEM FOKUS KAMERA KE KARAKTER TERPILIH (kamera/kamera_focus_on_selected_character.js)
// Mengatur pemilihan karakter target yang diikuti kamera (Polisi, Hansip, Penjahat,
// Tim Medis, Warga NPC, atau Default Karakter Utama), serta menyediakan kendali
// lengkap seluruh mode POV, Preset Shot, Lensa FOV, Putar Auto, Getar, & Reset
// langsung dari modul & UI panel Fokus Kamera Karakter.
// ============================================================================

const FOKUS_KARAKTER_DEFAULT_ID = 'utama';

function ambilTransformDuniaKarakter(obj) {
  if (!obj || !obj.position) return { x: 0, y: 0.1, z: 0, rotY: 0, skalaY: 0.72 };
  if (typeof _ambilPosisiDuniaAktor === 'function') {
    const p = _ambilPosisiDuniaAktor(obj);
    return {
      x: Number.isFinite(p.x) ? p.x : 0,
      y: Number.isFinite(p.y) ? p.y : 0.1,
      z: Number.isFinite(p.z) ? p.z : 0,
      rotY: Number.isFinite(p.rotY) ? p.rotY : 0,
      skalaY: (obj.scale && Number.isFinite(obj.scale.y) && obj.scale.y > 0) ? obj.scale.y : 0.72
    };
  }
  let x = Number.isFinite(obj.position.x) ? obj.position.x : 0;
  let y = Number.isFinite(obj.position.y) ? obj.position.y : 0.1;
  let z = Number.isFinite(obj.position.z) ? obj.position.z : 0;
  let rotY = Number.isFinite(obj.rotation && obj.rotation.y) ? obj.rotation.y : 0;
  let cur = obj.parent;
  let pengaman = 0;
  while (cur && typeof cur !== 'function' && pengaman++ < 12) {
    const px = Number.isFinite(cur.position && cur.position.x) ? cur.position.x : 0;
    const py = Number.isFinite(cur.position && cur.position.y) ? cur.position.y : 0;
    const pz = Number.isFinite(cur.position && cur.position.z) ? cur.position.z : 0;
    const pry = Number.isFinite(cur.rotation && cur.rotation.y) ? cur.rotation.y : 0;
    const c = Math.cos(pry), s = Math.sin(pry);
    const nx = x * c + z * s + px;
    const nz = -x * s + z * c + pz;
    x = nx; y += py; z = nz; rotY += pry;
    cur = cur.parent;
  }
  return {
    x, y, z, rotY,
    skalaY: (obj.scale && Number.isFinite(obj.scale.y) && obj.scale.y > 0) ? obj.scale.y : 0.72
  };
}

function kumpulkanDaftarFokusKarakter(opsi = {}) {
  const daftar = [];
  const sudahObjek = new Set();
  const sudahId = new Set();
  const namaUtama = opsi.namaUtama ||
    (opsi.karakterUtama && opsi.karakterUtama.userData && opsi.karakterUtama.userData.nama) ||
    'Utama';

  daftar.push({
    id: FOKUS_KARAKTER_DEFAULT_ID,
    label: `Default: ${namaUtama} (Utama)`,
    peran: 'Karakter Utama',
    aktor: opsi.karakterUtama || null,
    adalahUtama: true
  });
  if (opsi.karakterUtama) sudahObjek.add(opsi.karakterUtama);
  sudahId.add(FOKUS_KARAKTER_DEFAULT_ID);

  const tambahEntri = (idDasar, label, peran, aktor) => {
    if (!aktor || !aktor.position || sudahObjek.has(aktor)) return;
    let id = String(idDasar || '').trim().toLowerCase().replace(/[^a-z0-9_]+/g, '_');
    if (!id) id = `karakter_${daftar.length + 1}`;
    let idxUnik = 2;
    const idAsal = id;
    while (sudahId.has(id)) {
      id = `${idAsal}_${idxUnik++}`;
    }
    sudahId.add(id);
    sudahObjek.add(aktor);
    daftar.push({ id, label, peran, aktor, adalahUtama: false });
  };

  if (typeof DAFTAR_UNIT_POLISI_AI !== 'undefined' && Array.isArray(DAFTAR_UNIT_POLISI_AI)) {
    DAFTAR_UNIT_POLISI_AI.forEach((u, i) => {
      const sfx = i > 0 ? ` ${i + 1}` : '';
      tambahEntri(`polisi${i ? '_' + (i + 1) : ''}`, `Polisi${sfx}`, 'Keamanan', u.polisi);
      tambahEntri(`penjahat${i ? '_' + (i + 1) : ''}`, `Penjahat${sfx}`, 'Kriminal', u.penjahat);
    });
  }
  if (typeof DAFTAR_POLISI_LALULINTAS !== 'undefined' && Array.isArray(DAFTAR_POLISI_LALULINTAS)) {
    DAFTAR_POLISI_LALULINTAS.forEach((u, i) => {
      const sfx = i > 0 ? ` ${i + 1}` : '';
      tambahEntri(`polisi_lalulintas${i ? '_' + (i + 1) : ''}`, `Polisi Lalu Lintas${sfx}`, 'Lalu Lintas', u.polisi);
    });
  }
  if (typeof DAFTAR_HANSIP_AI !== 'undefined' && Array.isArray(DAFTAR_HANSIP_AI)) {
    DAFTAR_HANSIP_AI.forEach((h, i) => {
      const sfx = i > 0 ? ` ${i + 1}` : '';
      tambahEntri(`hansip${i ? '_' + (i + 1) : ''}`, `Hansip${sfx}`, 'Pos Ronda', h.hansip);
    });
  }
  if (typeof DAFTAR_UNIT_MEDIS !== 'undefined' && Array.isArray(DAFTAR_UNIT_MEDIS)) {
    DAFTAR_UNIT_MEDIS.forEach((m) => {
      tambahEntri('supir_ambulan', 'Supir Ambulan', 'Medis', m.supir);
      tambahEntri('dokter_rs', 'Dokter RS', 'Medis', m.dokter);
      tambahEntri('perawat_rs', 'Perawat RS', 'Medis', m.perawat);
      tambahEntri('resepsionis_rs', 'Resepsionis RS', 'Medis', m.resepsionis);
      if (Array.isArray(m.timMedis)) {
        m.timMedis.forEach((tm, idxTm) => {
          tambahEntri(`tim_medis_${idxTm + 1}`, `Tim Medis ${idxTm + 1}`, 'Medis', tm);
        });
      }
    });
  }
  if (typeof DAFTAR_NPC_AI !== 'undefined' && Array.isArray(DAFTAR_NPC_AI)) {
    DAFTAR_NPC_AI.forEach((n, idx) => {
      const nama = n.nama || (n.karakter && n.karakter.userData && n.karakter.userData.nama) || `Warga ${idx + 1}`;
      tambahEntri(n.id || `npc_${nama}`, nama, 'Warga Kota', n.karakter);
    });
  }
  const sumberAktor = Array.isArray(opsi.aktorBangunan) ? opsi.aktorBangunan : [];
  for (let i = 0; i < sumberAktor.length; i++) {
    const a = sumberAktor[i];
    if (!a || !a.userData || !a.userData.sendi || sudahObjek.has(a)) continue;
    const nm = a.userData.nama || (
      a.userData.peranPolisiLaluLintas ? 'Polisi Lalu Lintas'
        : (a.userData.peranPolisi ? 'Polisi'
          : (a.userData.peranPenjahat ? 'Penjahat'
            : (a.userData.peranTukangCukur ? 'Tukang Cukur'
              : (a.userData.peranKasir ? 'Kasir Supermarket' : `Karakter ${daftar.length + 1}`))))
    );
    tambahEntri(`aktor_${nm}`, nm, 'Karakter Peta', a);
  }

  return daftar;
}

function ambilDaftarModePOVFokus() {
  if (typeof ATURAN_KAMERA !== 'undefined' && ATURAN_KAMERA.mode) {
    return Object.entries(ATURAN_KAMERA.mode).map(([id, cfg]) => ({
      id,
      nama: cfg.nama || id,
      deskripsi: cfg.deskripsi || ''
    }));
  }
  return [
    { id: 'orbit', nama: 'Orbit Bebas', deskripsi: '' },
    { id: 'keliling', nama: 'Putar Otomatis', deskripsi: '' },
    { id: 'ikuti', nama: 'Ikuti Belakang', deskripsi: '' },
    { id: 'pov1', nama: 'POV Mata', deskripsi: '' },
    { id: 'bahu', nama: 'POV Bahu Kanan', deskripsi: '' },
    { id: 'bahuKiri', nama: 'POV Bahu Kiri', deskripsi: '' },
    { id: 'depan', nama: 'POV Depan (Vlog)', deskripsi: '' },
    { id: 'samping', nama: 'Tampak Samping', deskripsi: '' },
    { id: 'rendah', nama: 'Sudut Rendah', deskripsi: '' },
    { id: 'objek', nama: 'Inspeksi Objek', deskripsi: '' },
    { id: 'atas', nama: 'Dari Atas', deskripsi: '' },
    { id: 'drone', nama: 'Drone Panorama', deskripsi: '' },
    { id: 'sinematik', nama: 'Sinematik', deskripsi: '' }
  ];
}

function ambilDaftarShotPOVFokus() {
  if (typeof ATURAN_KAMERA !== 'undefined' && ATURAN_KAMERA.shot) {
    return Object.entries(ATURAN_KAMERA.shot).map(([id, cfg]) => ({
      id,
      nama: cfg.nama || id
    }));
  }
  return [
    { id: 'auto', nama: 'Shot: Otomatis' },
    { id: 'closeup', nama: 'Close-up (Wajah)' },
    { id: 'medium', nama: 'Medium (Pinggang)' },
    { id: 'full', nama: 'Full (Seluruh Badan)' },
    { id: 'wide', nama: 'Wide (Lingkungan)' }
  ];
}

function ambilDaftarLensaPOVFokus() {
  if (typeof ATURAN_KAMERA !== 'undefined' && ATURAN_KAMERA.proyeksi && ATURAN_KAMERA.proyeksi.presetLensa) {
    return Object.entries(ATURAN_KAMERA.proyeksi.presetLensa).map(([id, cfg]) => ({
      id,
      nama: cfg.nama || id,
      fov: cfg.fov ?? null
    }));
  }
  return [
    { id: 'auto', nama: 'Otomatis', fov: null },
    { id: 'lebar', nama: 'Lebar (58°)', fov: 58 },
    { id: 'normal', nama: 'Normal (35°)', fov: 35 },
    { id: 'tele', nama: 'Tele (24°)', fov: 24 }
  ];
}

function buatPengelolaFokusKarakterKamera(opsiAwal = {}) {
  const state = {
    idTerpilih: opsiAwal.idTerpilih || FOKUS_KARAKTER_DEFAULT_ID,
    idTerakhirResolved: FOKUS_KARAKTER_DEFAULT_ID,
    modePov: opsiAwal.modePov || 'orbit',
    shot: opsiAwal.shot || 'auto',
    lensa: opsiAwal.lensa || 'auto',
    putarOtomatis: !!opsiAwal.putarOtomatis,
    karakterTersembunyiKepalaLalu: null,
    posLaluDunia: null,
    targetTerakhirAsli: null,
    proxyKamera: {
      position: {
        x: 0, y: 0.1, z: 0,
        set(nx, ny, nz) { this.x = nx; this.y = ny; this.z = nz; },
        copy(v) { if (v) { this.x = v.x || 0; this.y = v.y || 0; this.z = v.z || 0; } }
      },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 0.72, y: 0.72, z: 0.72 },
      userData: {}
    }
  };

  function pulihkanKepalaJikaGanti(aktorBaru) {
    const prev = state.karakterTersembunyiKepalaLalu;
    if (prev && prev !== aktorBaru && prev.userData && prev.userData.sendi && prev.userData.sendi.kepala) {
      prev.userData.sendi.kepala.visible = true;
    }
    state.karakterTersembunyiKepalaLalu = aktorBaru || null;
  }

  function pilihKarakter(id, opsiPilih = {}) {
    const targetId = id ? String(id) : FOKUS_KARAKTER_DEFAULT_ID;
    const berubah = state.idTerpilih !== targetId;
    state.idTerpilih = targetId;
    if (berubah) {
      state.posLaluDunia = null;
      const pk = opsiPilih.pengontrolKamera;
      if (pk && pk.state && pk.state.mode === 'sinematik') {
        pk.state.sinematik = null;
      }
    }
    return state.idTerpilih;
  }

  function resetKeDefault(opsiReset = {}) {
    return pilihKarakter(FOKUS_KARAKTER_DEFAULT_ID, opsiReset);
  }

  function aturModePOV(mode, opsiMode = {}) {
    const pengontrolKamera = opsiMode.pengontrolKamera || null;
    const karakterAktif = opsiMode.karakterFokus || state.targetTerakhirAsli || opsiMode.karakterUtama || null;
    const diPeta = !!opsiMode.diPeta;
    const aturanMode = (typeof ATURAN_KAMERA !== 'undefined' && ATURAN_KAMERA.mode && ATURAN_KAMERA.mode[mode]) || null;
    state.modePov = mode || 'orbit';

    if (!pengontrolKamera) return state.modePov;
    const tr = karakterAktif ? ambilTransformDuniaKarakter(karakterAktif) : { x: 0, y: 0.1, z: 0, rotY: 0, skalaY: 0.72 };

    if (mode === 'objek') {
      const posF = {
        x: tr.x,
        y: tr.y + 1.15 * tr.skalaY,
        z: tr.z,
        w: 1.8,
        h: 2.5,
        d: 1.8
      };
      if (typeof pengontrolKamera.fokusKeObjek === 'function') {
        pengontrolKamera.fokusKeObjek(posF, { diPeta, instan: !!opsiMode.instan });
      } else {
        pengontrolKamera.aturMode('objek', { diPeta, fokusObjek: posF, ...opsiMode });
      }
      return state.modePov;
    }

    if (mode === 'sinematik') {
      if (pengontrolKamera.state) pengontrolKamera.state.sinematik = null;
    }

    const opsiAtur = { diPeta, ...opsiMode };
    if (aturanMode && aturanMode.offsetArahKarakter !== undefined && opsiAtur.sudut === undefined && karakterAktif) {
      opsiAtur.sudut = tr.rotY + aturanMode.offsetArahKarakter;
    }
    if (typeof pengontrolKamera.aturMode === 'function') {
      pengontrolKamera.aturMode(mode, opsiAtur);
    }
    return state.modePov;
  }

  function aturShotPOV(shot, opsiShot = {}) {
    state.shot = shot || 'auto';
    const pk = opsiShot.pengontrolKamera || null;
    const k = opsiShot.karakterFokus || state.targetTerakhirAsli || opsiShot.karakterUtama || null;
    const sk = opsiShot.skala ?? (k ? ambilTransformDuniaKarakter(k).skalaY : 1);
    if (pk && typeof pk.aturShot === 'function') {
      pk.aturShot(state.shot, sk);
    }
    return state.shot;
  }

  function aturLensaPOV(lensaId, opsiLensa = {}) {
    state.lensa = lensaId || 'auto';
    const pk = opsiLensa.pengontrolKamera || null;
    const p = ambilDaftarLensaPOVFokus().find(l => l.id === state.lensa);
    if (pk && typeof pk.aturFov === 'function') {
      pk.aturFov(p ? p.fov : null);
    }
    return state.lensa;
  }

  function aturPutarOtomatisFokus(aktif, opsiPutar = {}) {
    state.putarOtomatis = !!aktif;
    const pk = opsiPutar.pengontrolKamera || null;
    if (pk && typeof pk.aturPutarOtomatis === 'function') {
      pk.aturPutarOtomatis(state.putarOtomatis);
    }
    return state.putarOtomatis;
  }

  function guncangKameraFokus(intensitas = 0.35, durasi = 0.6, opsiG = {}) {
    const pk = opsiG.pengontrolKamera || null;
    if (pk && typeof pk.guncang === 'function') pk.guncang(intensitas, durasi);
  }

  function resetKameraFokus(opsiR = {}) {
    state.shot = 'auto';
    state.lensa = 'auto';
    state.putarOtomatis = false;
    const pk = opsiR.pengontrolKamera || null;
    if (pk && typeof pk.reset === 'function') {
      pk.reset({ diPeta: !!opsiR.diPeta, instan: !!opsiR.instan });
      if (typeof pk.aturFov === 'function') pk.aturFov(null);
    }
    if (opsiR.kembalikanKarakterDefault) {
      resetKeDefault({ pengontrolKamera: pk });
    }
    return { modePov: pk && pk.state ? pk.state.mode : state.modePov, shot: state.shot, lensa: state.lensa };
  }

  function perbarui(dt = 0.016, konteks = {}) {
    const langkah = Math.max(0.001, Math.min(0.25, dt || 0.016));
    const karakterUtama = konteks.karakterUtama || null;
    const gerakUtama = konteks.gerakUtama || 'diam';
    const daftar = kumpulkanDaftarFokusKarakter({
      karakterUtama,
      namaUtama: konteks.namaUtama,
      aktorBangunan: konteks.aktorBangunan
    });

    let entri = daftar.find(e => e.id === state.idTerpilih) || null;
    if (!entri || (!entri.adalahUtama && (!entri.aktor || !entri.aktor.position))) {
      entri = daftar[0];
    }

    const adalahDefault = !entri || entri.adalahUtama || !entri.aktor;
    state.idTerakhirResolved = entri ? entri.id : FOKUS_KARAKTER_DEFAULT_ID;

    const pk = konteks.pengontrolKamera || null;
    if (pk && pk.state) {
      state.modePov = pk.state.mode || state.modePov;
      state.shot = pk.state.shot || state.shot;
      state.putarOtomatis = !!pk.state.putarOtomatis;
    }

    if (adalahDefault) {
      pulihkanKepalaJikaGanti(karakterUtama);
      state.targetTerakhirAsli = karakterUtama;
      state.posLaluDunia = null;
      if (pk && pk.state && pk.state.mode === 'objek' && karakterUtama && karakterUtama.position) {
        const trU = ambilTransformDuniaKarakter(karakterUtama);
        pk.state.fokusObjek = { x: trU.x, y: trU.y + 1.15 * trU.skalaY, z: trU.z };
      }
      return {
        idTerpilih: FOKUS_KARAKTER_DEFAULT_ID,
        label: entri ? entri.label : 'Default: Karakter Utama',
        adalahDefault: true,
        karakterKamera: karakterUtama,
        targetAsli: karakterUtama,
        gerakKamera: gerakUtama,
        modePov: state.modePov,
        shot: state.shot,
        lensa: state.lensa,
        daftar
      };
    }

    const target = entri.aktor;
    state.targetTerakhirAsli = target;
    pulihkanKepalaJikaGanti(target);
    const tr = ambilTransformDuniaKarakter(target);
    const p = state.proxyKamera;
    p.position.x = tr.x;
    p.position.y = tr.y;
    p.position.z = tr.z;
    p.rotation.y = tr.rotY;
    p.scale.setScalar ? p.scale.setScalar(tr.skalaY) : (p.scale.x = p.scale.y = p.scale.z = tr.skalaY);
    p.userData = target.userData || {};

    if (pk && pk.state && pk.state.mode === 'objek') {
      pk.state.fokusObjek = { x: tr.x, y: tr.y + 1.15 * tr.skalaY, z: tr.z };
    }

    let gerakTarget = 'diam';
    if (state.posLaluDunia) {
      const ds = Math.hypot(tr.x - state.posLaluDunia.x, tr.z - state.posLaluDunia.z) / langkah;
      if (ds >= 5.2) gerakTarget = 'lari';
      else if (ds >= 0.45) gerakTarget = 'jalan';
    }
    state.posLaluDunia = { x: tr.x, y: tr.y, z: tr.z };

    return {
      idTerpilih: entri.id,
      label: entri.label,
      adalahDefault: false,
      karakterKamera: p,
      targetAsli: target,
      transformDunia: tr,
      gerakKamera: gerakTarget,
      modePov: state.modePov,
      shot: state.shot,
      lensa: state.lensa,
      daftar
    };
  }

  return {
    state,
    pilihKarakter,
    resetKeDefault,
    aturModePOV,
    aturShotPOV,
    aturLensaPOV,
    aturPutarOtomatisFokus,
    guncangKameraFokus,
    resetKameraFokus,
    ambilTransformDuniaKarakter,
    ambilDaftarModePOVFokus,
    ambilDaftarShotPOVFokus,
    ambilDaftarLensaPOVFokus,
    perbarui
  };
}

// Pembangun UI lengkap di panel Fokus Kamera Karakter (Karakter + semua 13 POV, Shot, Lensa, & Aksi Kamera)
function buatMenuFokusKarakterUI(pengelola, elemen = {}, callback = {}) {
  const doc = elemen.document || (typeof document !== 'undefined' ? document : null);
  const pilihKarakterEl = elemen.pilihFokusKarakter || null;
  const daftarKarakterEl = elemen.daftarFokusKarakter || null;
  const statusEl = elemen.statusFokusKarakter || null;
  const pilihPovEl = elemen.pilihPovFokusKarakter || null;
  const grupPovEl = elemen.grupPovFokusKarakter || null;
  const pilihShotEl = elemen.pilihShotFokusKarakter || null;
  const pilihLensaEl = elemen.pilihLensaFokusKarakter || null;
  const tombolPutarEl = elemen.tombolPutarFokusKarakter || null;
  const tombolGetarEl = elemen.tombolGetarFokusKarakter || null;
  const tombolResetEl = elemen.tombolResetFokusKarakter || null;
  const tombolDefaultEl = elemen.tombolFokusDefault || null;
  const tombolRefreshEl = elemen.tombolRefreshFokusKarakter || null;

  let kunciDaftarLalu = '';
  let idAktifLalu = '';
  let modePovLalu = '';

  const ambilKonteks = () => (typeof callback.ambilKonteks === 'function' ? callback.ambilKonteks() : {}) || {};

  function isiOpsiKameraLengkap() {
    if (!doc) return;
    const modes = ambilDaftarModePOVFokus();
    if (pilihPovEl && pilihPovEl.options && !pilihPovEl.options.length) {
      modes.forEach(m => {
        const opt = doc.createElement('option');
        opt.value = m.id;
        opt.textContent = 'POV: ' + m.nama;
        pilihPovEl.appendChild(opt);
      });
    }
    if (grupPovEl && !grupPovEl.children.length) {
      modes.forEach(m => {
        const btn = doc.createElement('button');
        btn.type = 'button';
        btn.dataset.povId = m.id;
        btn.textContent = m.nama;
        btn.title = m.deskripsi || m.nama;
        btn.onclick = () => terapkanPOV(m.id);
        grupPovEl.appendChild(btn);
      });
    }
    if (pilihShotEl && pilihShotEl.options && !pilihShotEl.options.length) {
      ambilDaftarShotPOVFokus().forEach(s => {
        const opt = doc.createElement('option');
        opt.value = s.id;
        opt.textContent = s.nama;
        pilihShotEl.appendChild(opt);
      });
    }
    if (pilihLensaEl && pilihLensaEl.options && !pilihLensaEl.options.length) {
      ambilDaftarLensaPOVFokus().forEach(l => {
        const opt = doc.createElement('option');
        opt.value = l.id;
        opt.textContent = 'Lensa: ' + l.nama;
        pilihLensaEl.appendChild(opt);
      });
    }
  }

  function terapkanKarakter(id, opsiFokus = {}) {
    const k = ambilKonteks();
    pengelola.pilihKarakter(id || FOKUS_KARAKTER_DEFAULT_ID, { pengontrolKamera: k.pengontrolKamera });
    const h = pengelola.perbarui(0.016, k);
    if (opsiFokus.ubahMode !== false && !h.adalahDefault && k.pengontrolKamera && k.pengontrolKamera.state && k.pengontrolKamera.state.jarak > 80) {
      const mTujuan = k.pengontrolKamera.state.mode === 'orbit' ? 'ikuti' : k.pengontrolKamera.state.mode;
      pengelola.aturModePOV(mTujuan, { ...k, jarak: 9.0, tinggi: 0.25, instan: false });
    }
    sinkron(h.daftar, h.idTerpilih);
    if (typeof callback.padaUbah === 'function') callback.padaUbah(h);
    return h;
  }

  function terapkanPOV(mode, opsiMode = {}) {
    const k = ambilKonteks();
    const hSementara = pengelola.perbarui(0.016, k);
    const hasilMode = pengelola.aturModePOV(mode, {
      ...k,
      karakterFokus: hSementara.karakterKamera || hSementara.targetAsli,
      ...opsiMode
    });
    sinkron(hSementara.daftar, hSementara.idTerpilih);
    if (typeof callback.padaUbah === 'function') callback.padaUbah({ ...hSementara, modePov: hasilMode });
    return hasilMode;
  }

  function terapkanShot(shotId) {
    const k = ambilKonteks();
    const hSementara = pengelola.perbarui(0.016, k);
    const hasilShot = pengelola.aturShotPOV(shotId, {
      ...k,
      karakterFokus: hSementara.karakterKamera || hSementara.targetAsli
    });
    sinkron(hSementara.daftar, hSementara.idTerpilih);
    if (typeof callback.padaUbah === 'function') callback.padaUbah({ ...hSementara, shot: hasilShot });
    return hasilShot;
  }

  function terapkanLensa(lensaId) {
    const k = ambilKonteks();
    pengelola.aturLensaPOV(lensaId, k);
    sinkron();
    if (typeof callback.padaUbah === 'function') callback.padaUbah({ lensa: lensaId });
    return lensaId;
  }

  function sinkron(daftarBaru = null, idTerpilihArg = null) {
    isiOpsiKameraLengkap();
    const k = ambilKonteks();
    const pk = k.pengontrolKamera || null;
    const daftar = Array.isArray(daftarBaru) ? daftarBaru : kumpulkanDaftarFokusKarakter(k);
    const idTerpilih = idTerpilihArg || pengelola.state.idTerakhirResolved || FOKUS_KARAKTER_DEFAULT_ID;
    const entriAktif = daftar.find(e => e.id === idTerpilih) || daftar[0];
    const modeAktif = (pk && pk.state && pk.state.mode) || pengelola.state.modePov || 'orbit';
    const shotAktif = (pk && pk.state && pk.state.shot) || pengelola.state.shot || 'auto';
    const lensaAktif = pengelola.state.lensa || 'auto';
    const putarAktif = !!(pk && pk.state ? pk.state.putarOtomatis : pengelola.state.putarOtomatis);
    const modeObj = ambilDaftarModePOVFokus().find(m => m.id === modeAktif);

    if (statusEl) {
      const labelKar = entriAktif ? entriAktif.label : 'Default: Karakter Utama';
      const labelPov = modeObj ? modeObj.nama : modeAktif;
      statusEl.textContent = `Fokus: ${labelKar} • POV: ${labelPov}`;
    }

    if (doc && pilihKarakterEl && daftarKarakterEl) {
      const kunciBaru = daftar.map(d => `${d.id}:${d.label}`).join('|');
      if (kunciBaru !== kunciDaftarLalu) {
        kunciDaftarLalu = kunciBaru;
        pilihKarakterEl.innerHTML = '';
        daftarKarakterEl.innerHTML = '';
        daftar.forEach(item => {
          const opt = doc.createElement('option');
          opt.value = item.id;
          opt.textContent = `${item.label}${item.adalahUtama ? '' : ' (' + item.peran + ')'}`;
          pilihKarakterEl.appendChild(opt);

          const btn = doc.createElement('button');
          btn.type = 'button';
          btn.dataset.fokusId = item.id;
          btn.textContent = item.adalahUtama ? 'Default (Utama)' : item.label;
          btn.title = `${item.label} • ${item.peran}`;
          btn.setAttribute('aria-pressed', item.id === idTerpilih);
          btn.onclick = () => terapkanKarakter(item.id, { ubahMode: true });
          daftarKarakterEl.appendChild(btn);
        });
        idAktifLalu = idTerpilih;
      } else if (idAktifLalu !== idTerpilih) {
        idAktifLalu = idTerpilih;
        Array.from(daftarKarakterEl.children).forEach(b => {
          b.setAttribute('aria-pressed', b.dataset.fokusId === idTerpilih);
        });
      }
      if (pilihKarakterEl.value !== idTerpilih) pilihKarakterEl.value = idTerpilih;
    }

    if (pilihPovEl && pilihPovEl.value !== modeAktif) pilihPovEl.value = modeAktif;
    if (grupPovEl && modePovLalu !== modeAktif) {
      modePovLalu = modeAktif;
      Array.from(grupPovEl.children).forEach(b => {
        b.setAttribute('aria-pressed', b.dataset.povId === modeAktif);
      });
    }
    if (pilihShotEl && pilihShotEl.value !== shotAktif) pilihShotEl.value = shotAktif;
    if (pilihLensaEl && pilihLensaEl.value !== lensaAktif) pilihLensaEl.value = lensaAktif;
    if (tombolPutarEl) tombolPutarEl.setAttribute('aria-pressed', putarAktif);
    if (tombolDefaultEl) tombolDefaultEl.setAttribute('aria-pressed', idTerpilih === FOKUS_KARAKTER_DEFAULT_ID);
  }

  if (pilihKarakterEl) pilihKarakterEl.onchange = () => terapkanKarakter(pilihKarakterEl.value, { ubahMode: true });
  if (pilihPovEl) pilihPovEl.onchange = () => terapkanPOV(pilihPovEl.value);
  if (pilihShotEl) pilihShotEl.onchange = () => terapkanShot(pilihShotEl.value);
  if (pilihLensaEl) pilihLensaEl.onchange = () => terapkanLensa(pilihLensaEl.value);
  if (tombolPutarEl) {
    tombolPutarEl.onclick = () => {
      const k = ambilKonteks();
      const pk = k.pengontrolKamera;
      const targetPutar = pk && pk.state ? !pk.state.putarOtomatis : !pengelola.state.putarOtomatis;
      pengelola.aturPutarOtomatisFokus(targetPutar, k);
      sinkron();
      if (typeof callback.padaUbah === 'function') callback.padaUbah({ putarOtomatis: targetPutar });
    };
  }
  if (tombolGetarEl) {
    tombolGetarEl.onclick = () => {
      const k = ambilKonteks();
      pengelola.guncangKameraFokus(0.35, 0.6, k);
    };
  }
  if (tombolResetEl) {
    tombolResetEl.onclick = () => {
      const k = ambilKonteks();
      pengelola.resetKameraFokus(k);
      sinkron();
      if (typeof callback.padaUbah === 'function') callback.padaUbah({ reset: true });
    };
  }
  if (tombolDefaultEl) tombolDefaultEl.onclick = () => terapkanKarakter(FOKUS_KARAKTER_DEFAULT_ID, { ubahMode: false });
  if (tombolRefreshEl) tombolRefreshEl.onclick = () => { kunciDaftarLalu = ''; sinkron(); };

  isiOpsiKameraLengkap();
  return {
    sinkron,
    terapkanKarakter,
    terapkanPOV,
    terapkanShot,
    terapkanLensa
  };
}
