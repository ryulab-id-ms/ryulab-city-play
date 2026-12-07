// Mimik wajah Tewas: mata silang (X_X), mulut terkulai terbuka lemas, dan kepala miring tak berdaya

(function () {
  if (typeof tambahEkspresiWajah !== 'function') return;
  tambahEkspresiWajah('tewas', 'Tewas', function (hasil) {
    hasil.mataMode = 'silang';
    hasil.kelopakTutup = 0;
    hasil.sipitBawah = 0;
    hasil.alisY = -0.008;
    hasil.alisMiring = 0.08;

    hasil.mulutMode = 'rongga';
    hasil.mulutScaleX = 0.84;
    hasil.mulutScaleY = 0.64;
    hasil.mulutY = -0.008;
    hasil.tampilGigi = false;
    hasil.tampilLidah = true;

    hasil.kepalaPitch = 0.24;
    hasil.kepalaRoll = 0.30;
    hasil.kepalaYaw = 0.12;
  });
})();

