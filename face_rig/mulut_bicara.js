// Pengolah gerakan mulut saat berbicara dengan dukungan 10 visem fonem:
// A, I, U, E, O, Zz, Tss, Em, eJ, Ek

const DAFTAR_FONEM_BICARA = ['A', 'I', 'U', 'E', 'O', 'Zz', 'Tss', 'Em', 'eJ', 'Ek'];

const VISIM_BICARA = {
  A:   { mode: 'rongga', sx: 1.12, sy: 1.08, y: -0.002, gigi: true,  lidah: true,  gigiRapat: false, getar: 0 },
  I:   { mode: 'rongga', sx: 1.18, sy: 0.46, y: 0.002,  gigi: true,  lidah: false, gigiRapat: false, getar: 0 },
  U:   { mode: 'bulat',  sx: 0.46, sy: 0.56, y: -0.004, gigi: false, lidah: false, gigiRapat: false, getar: 0 },
  E:   { mode: 'rongga', sx: 1.08, sy: 0.70, y: 0,      gigi: true,  lidah: true,  gigiRapat: false, getar: 0 },
  O:   { mode: 'bulat',  sx: 0.78, sy: 1.06, y: -0.004, gigi: false, lidah: false, gigiRapat: false, getar: 0 },
  Zz:  { mode: 'rongga', sx: 1.02, sy: 0.40, y: 0,      gigi: true,  lidah: false, gigiRapat: true,  getar: 0.035 },
  Tss: { mode: 'rongga', sx: 1.10, sy: 0.32, y: 0.001,  gigi: true,  lidah: false, gigiRapat: true,  getar: 0.015 },
  Em:  { mode: 'datar',  sx: 0.88, sy: 0.14, y: -0.002, gigi: false, lidah: false, gigiRapat: false, getar: 0 },
  eJ:  { mode: 'rongga', sx: 0.84, sy: 0.62, y: 0,      gigi: true,  lidah: false, gigiRapat: false, getar: 0 },
  Ek:  { mode: 'rongga', sx: 0.90, sy: 0.78, y: -0.002, gigi: true,  lidah: true,  gigiRapat: false, getar: 0 }
};

// Urutan suku kata bervariasi agar saat bicara otomatis seluruh 10 bentuk mulut muncul alami
const RANGKAIAN_FONEM_BICARA = [
  'Em', 'A', 'Tss', 'I', 'Ek', 'O', 'Zz', 'U', 'eJ', 'E',
  'A', 'I', 'U', 'E', 'O', 'Em', 'eJ', 'A', 'Ek', 'Tss', 'Zz'
];

tambahPengolahWajah('mulut_bicara', (wajah, hasil, state, waktu) => {
  const t = waktu || 0;
  const fonemDipilih = state && state.fonemBicara && VISIM_BICARA[state.fonemBicara] ? state.fonemBicara : null;
  const intensitasManual = state && Number.isFinite(state.bukaMulutManual) ? Math.max(0, Math.min(1, state.bukaMulutManual)) : 0;

  if (state && (state.berbicara || fonemDipilih)) {
    let namaA = fonemDipilih;
    let namaB = fonemDipilih;
    let baur = 0;

    if (!fonemDipilih) {
      const lajuSuku = 6.2;
      const pos = Math.max(0, t * lajuSuku);
      const idx = Math.floor(pos) % RANGKAIAN_FONEM_BICARA.length;
      const idxBerikut = (idx + 1) % RANGKAIAN_FONEM_BICARA.length;
      const fraksi = pos - Math.floor(pos);
      baur = Math.max(0, Math.min(1, (fraksi - 0.55) / 0.45));
      baur = baur * baur * (3 - 2 * baur);
      namaA = RANGKAIAN_FONEM_BICARA[idx];
      namaB = RANGKAIAN_FONEM_BICARA[idxBerikut];
    }

    const vA = VISIM_BICARA[namaA] || VISIM_BICARA.A;
    const vB = VISIM_BICARA[namaB] || vA;
    const aktif = baur < 0.5 ? vA : vB;
    const namaAktif = baur < 0.5 ? namaA : namaB;
    if (state) state.fonemAktif = namaAktif;

    const getar = aktif.getar ? Math.sin(t * 52) * aktif.getar : 0;
    const tambahanManual = intensitasManual * 0.28;

    hasil.mulutMode = aktif.mode;
    hasil.mulutScaleX = vA.sx + (vB.sx - vA.sx) * baur;
    hasil.mulutScaleY = Math.max(0.12, vA.sy + (vB.sy - vA.sy) * baur + getar + tambahanManual);
    hasil.mulutY = vA.y + (vB.y - vA.y) * baur;
    hasil.gigiRapat = !!aktif.gigiRapat;
    hasil.tampilGigi = !!aktif.gigi;
    hasil.tampilLidah = !!aktif.lidah;
    hasil.alisY += Math.max(0, hasil.mulutScaleY - 0.35) * 0.005;
    if (state.berbicara) hasil.kepalaPitch += Math.sin(t * 6.2) * 0.022;
    return;
  }

  if (state) state.fonemAktif = null;
  if (intensitasManual > 0.02) {
    hasil.mulutMode = 'rongga';
    hasil.mulutScaleX = 0.88 + intensitasManual * 0.26;
    hasil.mulutScaleY = 0.24 + intensitasManual * 0.92;
    hasil.gigiRapat = false;
    hasil.tampilGigi = intensitasManual > 0.34;
    hasil.tampilLidah = intensitasManual > 0.54;
  }
});
