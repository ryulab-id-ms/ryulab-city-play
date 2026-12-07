// Mimik wajah Bicara Marah: alis menukik tajam, tatapan kesal, & mulut mengoceh tegas dengan ritme suku kata marah

(function () {
  if (typeof tambahEkspresiWajah !== 'function') return;
  const polaMarah = [
    { mode: 'kesal', sx: 1.12, sy: 0.62, gigi: true,  lidah: true,  rapat: false },
    { mode: 'rongga', sx: 1.06, sy: 0.92, gigi: true,  lidah: true,  rapat: false },
    { mode: 'kesal', sx: 1.16, sy: 0.48, gigi: true,  lidah: false, rapat: true  },
    { mode: 'bulat', sx: 0.72, sy: 0.88, gigi: false, lidah: false, rapat: false },
    { mode: 'rongga', sx: 1.14, sy: 0.78, gigi: true,  lidah: true,  rapat: false }
  ];

  tambahEkspresiWajah('bicara_marah', 'Bicara Marah', function (hasil, waktu, state) {
    const t = waktu || 0;
    const fase = Math.floor(t * 7.8) % polaMarah.length;
    const p = polaMarah[fase];
    const ketuk = Math.abs(Math.sin(t * 11));

    hasil.kelopakTutup = 0.34;
    hasil.sipitBawah = 0.14;
    hasil.alisY = -0.017 - ketuk * 0.004;
    hasil.alisMiring = -0.26;

    hasil.mulutMode = p.mode;
    hasil.mulutScaleX = p.sx;
    hasil.mulutScaleY = p.sy;
    hasil.mulutY = -0.003;
    hasil.gigiRapat = p.rapat;
    hasil.tampilGigi = p.gigi;
    hasil.tampilLidah = p.lidah;
    if (state && state.berbicara) hasil.mulutScaleY += 0.12;

    hasil.kepalaPitch = 0.04 + Math.sin(t * 7.8) * 0.045;
    hasil.kepalaYaw = Math.sin(t * 4.2) * 0.075;
    hasil.kepalaRoll = Math.cos(t * 5.6) * 0.04;
  });
})();

