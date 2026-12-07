// ============================================================================
// SMARTPHONE VIRTUAL CONTROLLER WEB (sistem/smartphone_controller_web.js)
// - Dukungan penuh bermain online di Smartphone / Tablet tanpa keyboard fisik!
// - Menggantikan WASD / Panah lewat Analog Joystick 360° ATAU D-Pad WASD
//   (bisa ditukar 1 tap), plus otomatis beralih ke layout Pedal GAS/REM/TURBO
//   & STIR KIRI/KANAN saat mengemudi mobil/motor/truk/ambulan/damkar/molen!
// - Mendukung seluruh shortcut keyboard: W/A/S/D, Q (Auto Jalan), R/Shift
//   (Lari), Space (Lompat/Naik/Turbo/Wheelie), E (Aksi/Kendaraan/Cukur/SPBU),
//   X (Serang Kombo), Z (Duduk/Berdiri), J (Jongkok), T (Tiarap), L (Lampu),
//   ? (Menu Key Binding), & Esc (Keluar Fullscreen / Tutup Dialog).
// - Multi-touch penuh berbasis pointerId terpisah: ibu jari kiri menggerakkan
//   karakter/stir, ibu jari kanan menekan tombol aksi atau menggeser kamera 3D
//   secara bersamaan tanpa bentrok dan anti tombol nyangkut (anti-stuck)!
// ============================================================================

const ATURAN_SMARTPHONE_CONTROLLER = {
  deadzoneJoystick: 0.14,
  ambangLebarLayarHP: 920,
  radiusJoystickMaks: 46,
  getarHaptikMs: 10,
  petaShortcut: {
    KeyW: { code: 'KeyW', key: 'w', label: 'W', nama: 'Maju / Gas' },
    KeyS: { code: 'KeyS', key: 's', label: 'S', nama: 'Mundur / Rem' },
    KeyA: { code: 'KeyA', key: 'a', label: 'A', nama: 'Kiri' },
    KeyD: { code: 'KeyD', key: 'd', label: 'D', nama: 'Kanan' },
    Space: { code: 'Space', key: ' ', label: 'SPC', nama: 'Lompat / Turbo' },
    KeyE: { code: 'KeyE', key: 'e', label: 'E', nama: 'Aksi / Masuk' },
    KeyX: { code: 'KeyX', key: 'x', label: 'X', nama: 'Serang' },
    KeyR: { code: 'KeyR', key: 'r', label: 'R', nama: 'Lari' },
    ShiftLeft: { code: 'ShiftLeft', key: 'Shift', label: 'SHF', nama: 'Sprint' },
    KeyQ: { code: 'KeyQ', key: 'q', label: 'Q', nama: 'Auto Jalan' },
    KeyZ: { code: 'KeyZ', key: 'z', label: 'Z', nama: 'Duduk' },
    KeyJ: { code: 'KeyJ', key: 'j', label: 'J', nama: 'Jongkok' },
    KeyT: { code: 'KeyT', key: 't', label: 'T', nama: 'Tiarap' },
    KeyL: { code: 'KeyL', key: 'l', label: 'L', nama: 'Lampu' },
    Slash: { code: 'Slash', key: '?', label: '?', nama: 'Key Binding' },
    Escape: { code: 'Escape', key: 'Escape', label: 'ESC', nama: 'Keluar' }
  }
};

function deteksiPerangkatSmartphone(env = {}) {
  const win = env.window !== undefined ? env.window : (typeof window !== 'undefined' ? window : null);
  const nav = env.navigator !== undefined ? env.navigator : (typeof navigator !== 'undefined' ? navigator : null);
  const ua = (nav && typeof nav.userAgent === 'string') ? nav.userAgent : '';
  const uaMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(ua);
  const maxTouch = (nav && typeof nav.maxTouchPoints === 'number') ? nav.maxTouchPoints : 0;
  const coarsePointer = Boolean(win && typeof win.matchMedia === 'function' && win.matchMedia('(pointer: coarse)').matches);
  const onTouch = Boolean(win && 'ontouchstart' in win);
  const punyaSentuh = maxTouch > 0 || coarsePointer || onTouch;
  const lebar = (win && typeof win.innerWidth === 'number') ? win.innerWidth : 1280;
  const tinggi = (win && typeof win.innerHeight === 'number') ? win.innerHeight : 720;
  const layarKecil = lebar <= ATURAN_SMARTPHONE_CONTROLLER.ambangLebarLayarHP;
  const adalahSmartphone = uaMobile || (punyaSentuh && (coarsePointer || layarKecil));
  return {
    adalahSmartphone,
    uaMobile,
    punyaSentuh,
    coarsePointer,
    layarKecil,
    lebar,
    tinggi,
    orientasi: lebar >= tinggi ? 'landscape' : 'portrait'
  };
}

function hitungVektorJoystick(dx, dy, radiusMaks = ATURAN_SMARTPHONE_CONTROLLER.radiusJoystickMaks, deadzone = ATURAN_SMARTPHONE_CONTROLLER.deadzoneJoystick) {
  const r = Math.max(10, Number(radiusMaks) || 46);
  const jarak = Math.hypot(dx, dy);
  const terbatas = Math.min(jarak, r);
  const rasio = terbatas / r;
  const sudut = Math.atan2(dy, dx);
  const knobX = Math.cos(sudut) * terbatas;
  const knobY = Math.sin(sudut) * terbatas;

  if (rasio <= deadzone) {
    return { samping: 0, maju: 0, kekuatan: 0, aktif: false, knobX, knobY };
  }
  const skala = (rasio - deadzone) / (1 - deadzone);
  // Layar Y ke atas negatif -> maju positif
  const samping = Number((Math.cos(sudut) * skala).toFixed(3));
  const maju = Number((-Math.sin(sudut) * skala).toFixed(3));
  return {
    samping: Math.max(-1, Math.min(1, samping)),
    maju: Math.max(-1, Math.min(1, maju)),
    kekuatan: Number(Math.min(1, skala).toFixed(3)),
    aktif: true,
    knobX,
    knobY
  };
}

function _suntikCssSmartphoneController(doc) {
  if (!doc || !doc.head || doc.getElementById('styleSmartphoneControllerWeb')) return;
  const st = doc.createElement('style');
  st.id = 'styleSmartphoneControllerWeb';
  st.textContent = `
    #hudSmartphoneWeb {
      position: absolute;
      inset: 0;
      z-index: 15;
      pointer-events: none;
      user-select: none;
      -webkit-user-select: none;
      -webkit-touch-callout: none;
      touch-action: none;
      font-family: system-ui, -apple-system, sans-serif;
    }
    #hudSmartphoneWeb[hidden] { display: none !important; }
    .hp-zona {
      position: absolute;
      pointer-events: none;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .hp-bar-atas {
      top: 8px;
      left: 8px;
      right: 8px;
      justify-content: space-between;
      align-items: flex-start;
      flex-wrap: nowrap;
    }
    .hp-grup-mini {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
      pointer-events: none;
      max-width: 72%;
    }
    .hp-btn {
      pointer-events: auto;
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
      -webkit-tap-highlight-color: transparent;
      display: inline-flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 1px;
      color: #f1f7f5;
      background: rgba(16, 29, 34, 0.62);
      border: 1.5px solid rgba(155, 231, 196, 0.36);
      backdrop-filter: blur(6px);
      -webkit-backdrop-filter: blur(6px);
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.36);
      transition: transform 0.06s ease, background 0.12s ease, border-color 0.12s ease;
      cursor: pointer;
      padding: 0;
      margin: 0;
      line-height: 1.05;
    }
    .hp-btn:active,
    .hp-btn.ditekan {
      transform: scale(0.92);
      background: rgba(52, 168, 128, 0.72);
      border-color: #a7f3d0;
    }
    .hp-btn.aktif {
      background: rgba(34, 138, 104, 0.80);
      border-color: #6ee7b7;
      box-shadow: 0 0 12px rgba(52, 211, 153, 0.45);
    }
    .hp-btn.sorot-aksi {
      background: rgba(22, 163, 74, 0.82);
      border-color: #bbf7d0;
      box-shadow: 0 0 16px rgba(74, 222, 128, 0.62);
    }
    .hp-btn-mini {
      height: 28px;
      padding: 0 9px;
      border-radius: 999px;
      flex-direction: row;
      gap: 4px;
      font-size: 10.5px;
      font-weight: 700;
      letter-spacing: 0.2px;
    }
    .hp-kiri-bawah {
      left: max(10px, env(safe-area-inset-left));
      bottom: max(12px, env(safe-area-inset-bottom));
      align-items: flex-end;
    }
    .hp-kanan-bawah {
      right: max(10px, env(safe-area-inset-right));
      bottom: max(12px, env(safe-area-inset-bottom));
      flex-direction: column;
      align-items: flex-end;
      gap: 8px;
    }
    /* Joystick Analog 360 */
    .hp-joy-pad {
      pointer-events: auto;
      touch-action: none;
      position: relative;
      width: clamp(104px, 26vw, 126px);
      height: clamp(104px, 26vw, 126px);
      border-radius: 50%;
      background: radial-gradient(circle, rgba(30, 52, 58, 0.48) 0%, rgba(12, 23, 27, 0.68) 100%);
      border: 2px solid rgba(155, 231, 196, 0.42);
      box-shadow: inset 0 0 18px rgba(0, 0, 0, 0.45), 0 6px 20px rgba(0, 0, 0, 0.35);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .hp-joy-pad[hidden] { display: none !important; }
    .hp-joy-arah {
      position: absolute;
      font-size: 9px;
      font-weight: 800;
      color: rgba(203, 245, 229, 0.55);
      pointer-events: none;
    }
    .hp-joy-arah.u { top: 6px; left: 50%; transform: translateX(-50%); }
    .hp-joy-arah.b { bottom: 6px; left: 50%; transform: translateX(-50%); }
    .hp-joy-arah.k { left: 8px; top: 50%; transform: translateY(-50%); }
    .hp-joy-arah.n { right: 8px; top: 50%; transform: translateY(-50%); }
    .hp-joy-knob {
      width: 44%;
      height: 44%;
      border-radius: 50%;
      background: radial-gradient(circle at 35% 30%, #7ee8c4 0%, #2d8a6b 70%, #1c5b46 100%);
      border: 2px solid rgba(236, 253, 245, 0.85);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
      pointer-events: none;
      transform: translate3d(0, 0, 0);
      will-change: transform;
    }
    /* D-Pad WASD Diskrit */
    .hp-dpad {
      pointer-events: none;
      display: grid;
      grid-template-columns: repeat(3, clamp(36px, 9.5vw, 44px));
      grid-template-rows: repeat(3, clamp(36px, 9.5vw, 44px));
      gap: 4px;
    }
    .hp-dpad[hidden] { display: none !important; }
    .hp-dpad-btn {
      border-radius: 10px;
      font-size: 13px;
      font-weight: 800;
    }
    /* Kemudi Mengemudi Kiri/Kanan */
    .hp-stir-mobil {
      pointer-events: none;
      display: flex;
      gap: 10px;
    }
    .hp-stir-mobil[hidden] { display: none !important; }
    .hp-btn-stir {
      width: clamp(54px, 14vw, 66px);
      height: clamp(54px, 14vw, 66px);
      border-radius: 16px;
      font-size: 18px;
      font-weight: 800;
    }
    .hp-btn-stir small { font-size: 9px; opacity: 0.82; font-weight: 700; }
    /* Cluster Aksi Kanan Bawah (Jalan Kaki) */
    .hp-aksi-jalan {
      pointer-events: none;
      display: grid;
      grid-template-columns: repeat(2, auto);
      gap: 8px;
      align-items: center;
      justify-items: center;
    }
    .hp-aksi-jalan[hidden] { display: none !important; }
    .hp-btn-bulat {
      width: clamp(48px, 13vw, 58px);
      height: clamp(48px, 13vw, 58px);
      border-radius: 50%;
      font-size: 11px;
      font-weight: 800;
    }
    .hp-btn-bulat b { font-size: 12.5px; }
    .hp-btn-bulat small { font-size: 8.5px; opacity: 0.88; font-weight: 700; }
    .hp-btn-serang {
      background: rgba(185, 28, 28, 0.68);
      border-color: rgba(252, 165, 165, 0.72);
    }
    .hp-btn-serang:active, .hp-btn-serang.ditekan {
      background: rgba(239, 68, 68, 0.88);
    }
    .hp-btn-lompat {
      background: rgba(14, 116, 144, 0.70);
      border-color: rgba(125, 211, 252, 0.72);
    }
    .hp-btn-lompat:active, .hp-btn-lompat.ditekan {
      background: rgba(56, 189, 248, 0.88);
    }
    /* Cluster Pedal Mengemudi Kanan Bawah */
    .hp-aksi-mobil {
      pointer-events: none;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 7px;
    }
    .hp-aksi-mobil[hidden] { display: none !important; }
    .hp-baris-pedal {
      pointer-events: none;
      display: flex;
      align-items: flex-end;
      gap: 8px;
    }
    .hp-btn-pedal {
      width: clamp(50px, 13.5vw, 60px);
      height: clamp(66px, 16vw, 78px);
      border-radius: 14px;
      font-size: 11px;
      font-weight: 800;
    }
    .hp-btn-pedal b { font-size: 12px; }
    .hp-btn-pedal small { font-size: 8.5px; opacity: 0.86; }
    .hp-btn-gas {
      background: rgba(22, 130, 74, 0.76);
      border-color: rgba(134, 239, 172, 0.78);
    }
    .hp-btn-rem {
      background: rgba(185, 28, 28, 0.72);
      border-color: rgba(252, 165, 165, 0.75);
      height: clamp(54px, 13vw, 64px);
    }
    .hp-btn-turbo {
      width: clamp(46px, 12vw, 54px);
      height: clamp(46px, 12vw, 54px);
      border-radius: 50%;
      background: rgba(217, 119, 6, 0.78);
      border-color: rgba(253, 224, 71, 0.8);
      font-size: 10px;
      font-weight: 800;
    }
    /* Laci Shortcut Pose & Utilitas (Q, Z, J, T, L, ?, Esc) */
    .hp-laci-pose {
      pointer-events: none;
      position: absolute;
      top: 42px;
      right: 8px;
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      gap: 5px;
      max-width: 225px;
    }
    .hp-laci-pose[hidden] { display: none !important; }
    .hp-btn-pose {
      height: 32px;
      min-width: 54px;
      padding: 0 8px;
      border-radius: 10px;
      font-size: 10px;
      font-weight: 700;
      flex-direction: row;
      gap: 4px;
    }
    .hp-btn-pose kbd {
      font: 800 9px/1 monospace;
      padding: 2px 4px;
      border-radius: 4px;
      background: rgba(255, 255, 255, 0.14);
      color: #a7f3d0;
    }
    body.kontrol-hp-aktif #petunjukMobil {
      bottom: auto;
      top: 44px;
      max-width: calc(100% - 24px);
      overflow: hidden;
      text-overflow: ellipsis;
    }
  `;
  doc.head.appendChild(st);
}

function buatSmartphoneControllerWeb(opsi = {}) {
  const controller = opsi.controller || null;
  const wadah = opsi.wadah || null;
  const doc = opsi.document || (typeof document !== 'undefined' ? document : null);
  const win = opsi.window || (typeof window !== 'undefined' ? window : null);
  const deteksiAwal = deteksiPerangkatSmartphone({ window: win, navigator: opsi.navigator });

  const state = {
    aktif: opsi.aktifAwal !== undefined ? Boolean(opsi.aktifAwal) : deteksiAwal.adalahSmartphone,
    modeDeteksi: opsi.aktifAwal !== undefined ? (opsi.aktifAwal ? 'manual_on' : 'manual_off') : 'auto',
    modeGerak: 'joystick', // 'joystick' | 'dpad'
    modeMengemudi: false,
    laciPoseTerbuka: false,
    tombolDitekan: new Set(),
    joystick: { pointerId: null, samping: 0, maju: 0, kekuatan: 0, aktif: false },
    perangkat: deteksiAwal
  };

  let akar = null;
  let elJoyPad = null;
  let elJoyKnob = null;
  let elDPad = null;
  let elStirMobil = null;
  let elAksiJalan = null;
  let elAksiMobil = null;
  let elLaciPose = null;
  let elBtnModeGerak = null;
  let elBtnLaciPose = null;
  let elBtnPanelHp = null;
  let elBtnFullscreenHp = null;
  let elBtnAksiUtama = null;
  const petaElemenTombol = new Map();
  const pointerAktifTombol = new Map();
  const lepasListeners = [];

  function _getar() {
    const nav = opsi.navigator || (typeof navigator !== 'undefined' ? navigator : null);
    if (nav && typeof nav.vibrate === 'function' && ATURAN_SMARTPHONE_CONTROLLER.getarHaptikMs > 0) {
      try { nav.vibrate(ATURAN_SMARTPHONE_CONTROLLER.getarHaptikMs); } catch (_) {}
    }
  }

  function _blurInputAktif() {
    if (!doc || !doc.activeElement) return;
    const tag = (doc.activeElement.tagName || '').toUpperCase();
    if ((tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON') && typeof doc.activeElement.blur === 'function') {
      try { doc.activeElement.blur(); } catch (_) {}
    }
  }

  function _kirimEventKeyboard(jenis, info) {
    if (!info) return;
    const bisaWindowEvent = Boolean(
      opsi.lewatWindow !== false &&
      win &&
      typeof win.dispatchEvent === 'function' &&
      typeof win.KeyboardEvent === 'function'
    );
    if (bisaWindowEvent) {
      const ev = new win.KeyboardEvent(jenis, {
        code: info.code,
        key: info.key,
        repeat: false,
        bubbles: true,
        cancelable: true
      });
      win.dispatchEvent(ev);
      return;
    }
    const evTiruan = { code: info.code, key: info.key, repeat: false, target: null, preventDefault() {} };
    if (controller) {
      if (jenis === 'keydown' && typeof controller.padaKeyDown === 'function') controller.padaKeyDown(evTiruan);
      if (jenis === 'keyup' && typeof controller.padaKeyUp === 'function') controller.padaKeyUp(evTiruan);
    }
    if (typeof opsi.padaEventShortcut === 'function') opsi.padaEventShortcut(jenis, info);
  }

  function tekanShortcut(kode) {
    const info = ATURAN_SMARTPHONE_CONTROLLER.petaShortcut[kode];
    if (!info) return false;
    _blurInputAktif();
    const sudah = state.tombolDitekan.has(kode);
    state.tombolDitekan.add(kode);
    if (!sudah) {
      _kirimEventKeyboard('keydown', info);
      _getar();
    }
    _tandaiVisualTombol(kode, true);
    return true;
  }

  function lepasShortcut(kode) {
    const info = ATURAN_SMARTPHONE_CONTROLLER.petaShortcut[kode];
    if (!info) return false;
    const ada = state.tombolDitekan.has(kode);
    state.tombolDitekan.delete(kode);
    if (ada) {
      _kirimEventKeyboard('keyup', info);
    }
    _tandaiVisualTombol(kode, false);
    return true;
  }

  function ketukShortcut(kode) {
    if (!tekanShortcut(kode)) return false;
    lepasShortcut(kode);
    return true;
  }

  function aturJoystick(dx, dy, radiusMaks = ATURAN_SMARTPHONE_CONTROLLER.radiusJoystickMaks) {
    const h = hitungVektorJoystick(dx, dy, radiusMaks);
    state.joystick.samping = h.samping;
    state.joystick.maju = h.maju;
    state.joystick.kekuatan = h.kekuatan;
    state.joystick.aktif = h.aktif;
    if (controller && typeof controller.aturInputAnalog === 'function') {
      controller.aturInputAnalog(h.samping, h.maju);
    }
    if (elJoyKnob) {
      elJoyKnob.style.transform = `translate3d(${h.knobX.toFixed(1)}px, ${h.knobY.toFixed(1)}px, 0)`;
    }
    return h;
  }

  function resetJoystick() {
    state.joystick.pointerId = null;
    state.joystick.samping = 0;
    state.joystick.maju = 0;
    state.joystick.kekuatan = 0;
    state.joystick.aktif = false;
    if (controller && typeof controller.aturInputAnalog === 'function') {
      controller.aturInputAnalog(0, 0);
    }
    if (elJoyKnob) {
      elJoyKnob.style.transform = 'translate3d(0px, 0px, 0px)';
    }
  }

  function lepasSemua() {
    const salinan = [...state.tombolDitekan];
    for (let i = 0; i < salinan.length; i++) {
      lepasShortcut(salinan[i]);
    }
    pointerAktifTombol.clear();
    resetJoystick();
  }

  function _tandaiVisualTombol(kode, ditekan) {
    const daftar = petaElemenTombol.get(kode);
    if (!daftar) return;
    for (let i = 0; i < daftar.length; i++) {
      daftar[i].classList.toggle('ditekan', Boolean(ditekan));
    }
  }

  function _daftarkanTombolShortcut(elBtn, kode, opsiBtn = {}) {
    if (!elBtn) return;
    if (!petaElemenTombol.has(kode)) petaElemenTombol.set(kode, []);
    petaElemenTombol.get(kode).push(elBtn);

    const mulai = (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (typeof elBtn.setPointerCapture === 'function' && e.pointerId !== undefined) {
        try { elBtn.setPointerCapture(e.pointerId); } catch (_) {}
      }
      if (e.pointerId !== undefined) pointerAktifTombol.set(e.pointerId, kode);
      if (opsiBtn.ketukSaja) {
        _tandaiVisualTombol(kode, true);
        ketukShortcut(kode);
        setTimeout(() => _tandaiVisualTombol(kode, false), 110);
      } else {
        tekanShortcut(kode);
      }
    };
    const selesai = (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.pointerId !== undefined) pointerAktifTombol.delete(e.pointerId);
      if (!opsiBtn.ketukSaja) lepasShortcut(kode);
    };

    elBtn.addEventListener('pointerdown', mulai);
    elBtn.addEventListener('pointerup', selesai);
    elBtn.addEventListener('pointercancel', selesai);
    elBtn.addEventListener('lostpointercapture', selesai);
    elBtn.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  function _buatBtn(kelas, isiHtml, title = '') {
    const b = doc.createElement('button');
    b.type = 'button';
    b.className = 'hp-btn ' + kelas;
    b.innerHTML = isiHtml;
    if (title) b.title = title;
    return b;
  }

  function _sinkronLayoutMode() {
    if (!akar) return;
    akar.hidden = !state.aktif;
    if (doc && doc.body) {
      doc.body.classList.toggle('kontrol-hp-aktif', state.aktif);
    }
    const mengemudi = state.modeMengemudi;
    if (elJoyPad) elJoyPad.hidden = mengemudi || state.modeGerak !== 'joystick';
    if (elDPad) elDPad.hidden = mengemudi || state.modeGerak !== 'dpad';
    if (elStirMobil) elStirMobil.hidden = !mengemudi;
    if (elAksiJalan) elAksiJalan.hidden = mengemudi;
    if (elAksiMobil) elAksiMobil.hidden = !mengemudi;
    if (elLaciPose) elLaciPose.hidden = !state.laciPoseTerbuka;
    if (elBtnModeGerak) {
      elBtnModeGerak.textContent = state.modeGerak === 'joystick' ? 'Mode: Joystick' : 'Mode: WASD';
      elBtnModeGerak.hidden = mengemudi;
    }
    if (elBtnLaciPose) {
      elBtnLaciPose.classList.toggle('aktif', state.laciPoseTerbuka);
    }
  }

  function aturAktif(aktif, manual = true) {
    state.aktif = Boolean(aktif);
    if (manual) state.modeDeteksi = state.aktif ? 'manual_on' : 'manual_off';
    if (!state.aktif) lepasSemua();
    _sinkronLayoutMode();
    if (typeof opsi.padaUbahAktif === 'function') opsi.padaUbahAktif(state.aktif);
    return state.aktif;
  }

  function aturModeGerak(mode) {
    if (mode !== 'joystick' && mode !== 'dpad') return state.modeGerak;
    resetJoystick();
    state.modeGerak = mode;
    _sinkronLayoutMode();
    return state.modeGerak;
  }

  function bangunUI() {
    if (!doc || !wadah || akar) return;
    _suntikCssSmartphoneController(doc);

    akar = doc.createElement('div');
    akar.id = 'hudSmartphoneWeb';
    akar.setAttribute('aria-label', 'Kontrol Layar Sentuh Smartphone');

    // 1. BAR ATAS MINI (Switch Joystick/WASD, Laci Pose Q/Z/J/T/L/?/Esc, Panel/Fullscreen)
    const barAtas = doc.createElement('div');
    barAtas.className = 'hp-zona hp-bar-atas';

    const grupKiriAtas = doc.createElement('div');
    grupKiriAtas.className = 'hp-grup-mini';

    elBtnModeGerak = _buatBtn('hp-btn-mini', 'Mode: Joystick', 'Ganti Joystick 360° / D-Pad WASD');
    elBtnModeGerak.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      aturModeGerak(state.modeGerak === 'joystick' ? 'dpad' : 'joystick');
      _getar();
    });
    grupKiriAtas.appendChild(elBtnModeGerak);

    if (typeof opsi.padaTogglePanel === 'function') {
      elBtnPanelHp = _buatBtn('hp-btn-mini', 'Menu', 'Tampilkan / Sembunyikan Panel Menu');
      elBtnPanelHp.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        opsi.padaTogglePanel();
        _getar();
      });
      grupKiriAtas.appendChild(elBtnPanelHp);
    }

    if (typeof opsi.padaToggleFullscreen === 'function') {
      elBtnFullscreenHp = _buatBtn('hp-btn-mini', 'Full', 'Mode Layar Penuh');
      elBtnFullscreenHp.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        opsi.padaToggleFullscreen();
        _getar();
      });
      grupKiriAtas.appendChild(elBtnFullscreenHp);
    }

    const grupKananAtas = doc.createElement('div');
    grupKananAtas.className = 'hp-grup-mini';
    grupKananAtas.style.justifyContent = 'flex-end';

    elBtnLaciPose = _buatBtn('hp-btn-mini', 'Pose & Tombol ▾', 'Buka shortcut Q, Z, J, T, L, ?, Esc');
    elBtnLaciPose.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      state.laciPoseTerbuka = !state.laciPoseTerbuka;
      _sinkronLayoutMode();
      _getar();
    });
    grupKananAtas.appendChild(elBtnLaciPose);

    barAtas.appendChild(grupKiriAtas);
    barAtas.appendChild(grupKananAtas);
    akar.appendChild(barAtas);

    // 2. LACI POSE & SHORTCUT LENGKAP (Q, Z, J, T, L, ?, Esc)
    elLaciPose = doc.createElement('div');
    elLaciPose.className = 'hp-laci-pose';
    const daftarPose = [
      { kode: 'KeyQ', teks: 'Jalan', ketuk: true },
      { kode: 'KeyZ', teks: 'Duduk', ketuk: true },
      { kode: 'KeyJ', teks: 'Jongkok', ketuk: true },
      { kode: 'KeyT', teks: 'Tiarap', ketuk: true },
      { kode: 'KeyL', teks: 'Lampu', ketuk: true },
      { kode: 'Slash', teks: 'Bantuan', ketuk: true },
      { kode: 'Escape', teks: 'Keluar', ketuk: true }
    ];
    for (let i = 0; i < daftarPose.length; i++) {
      const it = daftarPose[i];
      const info = ATURAN_SMARTPHONE_CONTROLLER.petaShortcut[it.kode];
      const b = _buatBtn('hp-btn-pose', `<kbd>${info.label}</kbd><span>${it.teks}</span>`, info.nama);
      _daftarkanTombolShortcut(b, it.kode, { ketukSaja: it.ketuk });
      elLaciPose.appendChild(b);
    }
    akar.appendChild(elLaciPose);

    // 3. ZONA KIRI BAWAH: JOYSTICK ANALOG 360° + D-PAD WASD + STIR MENGEMUDI
    const kiriBawah = doc.createElement('div');
    kiriBawah.className = 'hp-zona hp-kiri-bawah';

    // 3a. Joystick 360
    elJoyPad = doc.createElement('div');
    elJoyPad.className = 'hp-joy-pad';
    elJoyPad.innerHTML = `
      <span class="hp-joy-arah u">W</span>
      <span class="hp-joy-arah b">S</span>
      <span class="hp-joy-arah k">A</span>
      <span class="hp-joy-arah n">D</span>
      <div class="hp-joy-knob"></div>
    `;
    elJoyKnob = elJoyPad.querySelector('.hp-joy-knob');

    const perbaruiJoyDariEvent = (e) => {
      const rect = elJoyPad.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      const rad = Math.max(26, rect.width * 0.37);
      aturJoystick(e.clientX - cx, e.clientY - cy, rad);
    };
    elJoyPad.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      _blurInputAktif();
      state.joystick.pointerId = e.pointerId;
      if (typeof elJoyPad.setPointerCapture === 'function') {
        try { elJoyPad.setPointerCapture(e.pointerId); } catch (_) {}
      }
      perbaruiJoyDariEvent(e);
    });
    elJoyPad.addEventListener('pointermove', (e) => {
      if (state.joystick.pointerId !== e.pointerId) return;
      e.preventDefault();
      e.stopPropagation();
      perbaruiJoyDariEvent(e);
    });
    const hentiJoy = (e) => {
      if (state.joystick.pointerId !== e.pointerId) return;
      e.preventDefault();
      e.stopPropagation();
      resetJoystick();
    };
    elJoyPad.addEventListener('pointerup', hentiJoy);
    elJoyPad.addEventListener('pointercancel', hentiJoy);
    elJoyPad.addEventListener('lostpointercapture', hentiJoy);
    elJoyPad.addEventListener('contextmenu', (e) => e.preventDefault());
    kiriBawah.appendChild(elJoyPad);

    // 3b. D-Pad WASD 4 Arah
    elDPad = doc.createElement('div');
    elDPad.className = 'hp-dpad';
    const selDPad = [
      null, { kode: 'KeyW', label: '▲', sub: 'W' }, null,
      { kode: 'KeyA', label: '◀', sub: 'A' }, null, { kode: 'KeyD', label: '▶', sub: 'D' },
      null, { kode: 'KeyS', label: '▼', sub: 'S' }, null
    ];
    for (let i = 0; i < selDPad.length; i++) {
      const s = selDPad[i];
      if (!s) {
        const sp = doc.createElement('span');
        elDPad.appendChild(sp);
      } else {
        const b = _buatBtn('hp-dpad-btn', `<span>${s.label}</span><small style="font-size:8px;opacity:0.75;">${s.sub}</small>`, s.sub);
        _daftarkanTombolShortcut(b, s.kode);
        elDPad.appendChild(b);
      }
    }
    kiriBawah.appendChild(elDPad);

    // 3c. Kemudi Mengemudi (Kiri A & Kanan D)
    elStirMobil = doc.createElement('div');
    elStirMobil.className = 'hp-stir-mobil';
    const btnStirKiri = _buatBtn('hp-btn-stir', '<span>◀</span><small>KIRI [A]</small>', 'Belok Kiri [A]');
    const btnStirKanan = _buatBtn('hp-btn-stir', '<span>▶</span><small>KANAN [D]</small>', 'Belok Kanan [D]');
    _daftarkanTombolShortcut(btnStirKiri, 'KeyA');
    _daftarkanTombolShortcut(btnStirKanan, 'KeyD');
    elStirMobil.appendChild(btnStirKiri);
    elStirMobil.appendChild(btnStirKanan);
    kiriBawah.appendChild(elStirMobil);

    akar.appendChild(kiriBawah);

    // 4. ZONA KANAN BAWAH: AKSI JALAN KAKI & PEDAL MENGEMUDI
    const kananBawah = doc.createElement('div');
    kananBawah.className = 'hp-zona hp-kanan-bawah';

    // 4a. Aksi Jalan Kaki (E Aksi, R Lari, X Serang, Space Lompat)
    elAksiJalan = doc.createElement('div');
    elAksiJalan.className = 'hp-aksi-jalan';

    elBtnAksiUtama = _buatBtn('hp-btn-bulat', '<b>AKSI</b><small>[E]</small>', 'Interaksi: Naik Mobil / Cukur / Lift / SPBU [E]');
    _daftarkanTombolShortcut(elBtnAksiUtama, 'KeyE', { ketukSaja: true });

    const btnLari = _buatBtn('hp-btn-bulat', '<b>LARI</b><small>[R]</small>', 'Toggle / Tahan Sprint [R]');
    _daftarkanTombolShortcut(btnLari, 'KeyR');

    const btnSerang = _buatBtn('hp-btn-bulat hp-btn-serang', '<b>SERANG</b><small>[X]</small>', 'Kombo Pukul / Tendang / Injak [X]');
    _daftarkanTombolShortcut(btnSerang, 'KeyX', { ketukSaja: true });

    const btnLompat = _buatBtn('hp-btn-bulat hp-btn-lompat', '<b>LOMPAT</b><small>[SPC]</small>', 'Lompat / Berenang Naik [Space]');
    _daftarkanTombolShortcut(btnLompat, 'Space');

    elAksiJalan.appendChild(elBtnAksiUtama);
    elAksiJalan.appendChild(btnLari);
    elAksiJalan.appendChild(btnSerang);
    elAksiJalan.appendChild(btnLompat);
    kananBawah.appendChild(elAksiJalan);

    // 4b. Pedal Mengemudi (Keluar E, Lampu L, Turbo Space, Rem S, Gas W)
    elAksiMobil = doc.createElement('div');
    elAksiMobil.className = 'hp-aksi-mobil';

    const barisAtasMobil = doc.createElement('div');
    barisAtasMobil.className = 'hp-baris-pedal';
    const btnLampu = _buatBtn('hp-btn-mini', 'Lampu [L]', 'Nyalakan/Matikan Lampu Depan [L]');
    _daftarkanTombolShortcut(btnLampu, 'KeyL', { ketukSaja: true });
    const btnKeluarMobil = _buatBtn('hp-btn-mini sorot-aksi', 'Turun [E]', 'Keluar Kendaraan / Isi Bensin [E]');
    _daftarkanTombolShortcut(btnKeluarMobil, 'KeyE', { ketukSaja: true });
    const btnTurbo = _buatBtn('hp-btn-turbo', '<b>TURBO</b><small>[SPC]</small>', 'Turbo / Wheelie Motor [Space]');
    _daftarkanTombolShortcut(btnTurbo, 'Space');
    barisAtasMobil.appendChild(btnLampu);
    barisAtasMobil.appendChild(btnKeluarMobil);
    barisAtasMobil.appendChild(btnTurbo);

    const barisPedal = doc.createElement('div');
    barisPedal.className = 'hp-baris-pedal';
    const btnRem = _buatBtn('hp-btn-pedal hp-btn-rem', '<b>REM</b><small>MUNDUR [S]</small>', 'Rem / Mundur [S]');
    const btnGas = _buatBtn('hp-btn-pedal hp-btn-gas', '<b>GAS</b><small>MAJU [W]</small>', 'Gas Maju [W]');
    _daftarkanTombolShortcut(btnRem, 'KeyS');
    _daftarkanTombolShortcut(btnGas, 'KeyW');
    barisPedal.appendChild(btnRem);
    barisPedal.appendChild(btnGas);

    elAksiMobil.appendChild(barisAtasMobil);
    elAksiMobil.appendChild(barisPedal);
    kananBawah.appendChild(elAksiMobil);

    akar.appendChild(kananBawah);
    wadah.appendChild(akar);

    // Anti tombol nyangkut bila pindah tab / orientasi berubah / jendela kehilangan fokus
    if (win && typeof win.addEventListener === 'function') {
      const onBlur = () => lepasSemua();
      const onResize = () => {
        state.perangkat = deteksiPerangkatSmartphone({ window: win, navigator: opsi.navigator });
        if (state.modeDeteksi === 'auto') {
          const baru = state.perangkat.adalahSmartphone;
          if (baru !== state.aktif) aturAktif(baru, false);
        }
      };
      win.addEventListener('blur', onBlur);
      win.addEventListener('resize', onResize);
      lepasListeners.push(() => {
        win.removeEventListener('blur', onBlur);
        win.removeEventListener('resize', onResize);
      });
    }
    if (doc && typeof doc.addEventListener === 'function') {
      const onVis = () => { if (doc.hidden) lepasSemua(); };
      doc.addEventListener('visibilitychange', onVis);
      lepasListeners.push(() => doc.removeEventListener('visibilitychange', onVis));
    }

    _sinkronLayoutMode();
  }

  let _tSinkronTerakhir = 0;
  function perbaruiStatus(konteks = {}) {
    const skrg = Date.now();
    if (!konteks.paksa && skrg - _tSinkronTerakhir < 95) return;
    _tSinkronTerakhir = skrg;

    const st = controller && controller.state ? controller.state : null;
    const mengemudi = Boolean(konteks.sedangMengemudi !== undefined ? konteks.sedangMengemudi : (st && st.sedangMengemudi));
    if (mengemudi !== state.modeMengemudi) {
      lepasSemua();
      state.modeMengemudi = mengemudi;
      _sinkronLayoutMode();
    }

    if (!akar || !state.aktif) return;

    const setAktifKode = (kode, nyala) => {
      const daftar = petaElemenTombol.get(kode);
      if (!daftar) return;
      for (let i = 0; i < daftar.length; i++) {
        daftar[i].classList.toggle('aktif', Boolean(nyala));
      }
    };

    if (controller) {
      setAktifKode('KeyR', typeof controller.sedangLari === 'function' ? controller.sedangLari() : false);
      setAktifKode('KeyQ', typeof controller.sedangJalan === 'function' ? controller.sedangJalan() : false);
    }
    if (st) {
      setAktifKode('KeyZ', st.sedangDuduk);
      setAktifKode('KeyJ', st.sedangJongkok);
      setAktifKode('KeyT', st.sedangTiarap);
      setAktifKode('KeyL', st.sedangMengemudi && st.lampuAktif);
      setAktifKode('Space', st.sedangTurbo);
    }
    if (elBtnAksiUtama) {
      const adaPetunjuk = Boolean(konteks.adaInteraksiDekat);
      elBtnAksiUtama.classList.toggle('sorot-aksi', adaPetunjuk);
      const labelAksi = konteks.labelAksi || (adaPetunjuk ? 'NAIK' : 'AKSI');
      const bEl = elBtnAksiUtama.querySelector('b');
      if (bEl && bEl.textContent !== labelAksi) bEl.textContent = labelAksi;
    }
  }

  function hancurkan() {
    lepasSemua();
    for (let i = 0; i < lepasListeners.length; i++) lepasListeners[i]();
    lepasListeners.length = 0;
    if (doc && doc.body) doc.body.classList.remove('kontrol-hp-aktif');
    if (akar && akar.parentNode) akar.parentNode.removeChild(akar);
    akar = null;
  }

  bangunUI();

  return {
    aturan: ATURAN_SMARTPHONE_CONTROLLER,
    state,
    elemen: () => akar,
    aturAktif,
    aturModeGerak,
    aturJoystick,
    resetJoystick,
    tekanShortcut,
    lepasShortcut,
    ketukShortcut,
    lepasSemua,
    perbaruiStatus,
    hancurkan
  };
}

